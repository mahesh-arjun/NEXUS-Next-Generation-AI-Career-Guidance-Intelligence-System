/**
 * @fileoverview Custom state management hook and pure state transition reducers for NEXUS OS.
 * Encapsulates localStorage persistence, online/offline network status detection,
 * AbortController request cancellation (race condition prevention), and auditable state mutations.
 */

'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { APP_CONFIG } from '@/lib/nexus-config';
import { INITIAL_DEMO_STATE } from '@/lib/nexus-demo-data';
import {
  calculateCareerReadiness,
  recalculateRoadmapForCareer,
} from '@/lib/nexus-engine';
import { validateAndParseImportedState } from '@/lib/nexus-security';
import {
  NexusServiceResult,
  requestAgentChat,
  requestCareerDiscovery,
  requestOpportunityGrounding,
  requestProjectGeneration,
  requestRoadmapRecalculation,
} from '@/lib/nexus-service';
import {
  CloudAuthUser,
  deleteCloudWorkspace,
  ensureUserAccountDoc,
  loadCloudWorkspace,
  saveCloudWorkspace,
  subscribeToCloudWorkspace,
} from '@/lib/nexus-cloud-sync';
import {
  applyOnboardingToNexusState,
  OnboardingFormInput,
  OnboardingGuidanceAnalysis,
} from '@/lib/nexus-onboarding';
import {
  AssessmentResponses,
  NexusAppState,
  OpportunityGroundingResult,
  RoadmapMilestone,
  StudentProfile,
} from '@/lib/nexus-types';
import { getCurrentIsoDate } from '@/lib/utils';

export type CloudSyncStatus =
  | 'local-only'
  | 'needs-verification'
  | 'syncing'
  | 'synced'
  | 'error';

const CLOUD_SAVE_DEBOUNCE_MS = 800;

/**
 * Helper to prepend a dated decision audit entry to state history.
 */
function withAuditEntry(
  history: NexusAppState['decisionHistory'],
  action: string,
  rationale: string
): NexusAppState['decisionHistory'] {
  return [{ timestamp: getCurrentIsoDate(), action, rationale }, ...history];
}

/**
 * Pure state transition: cycles a roadmap milestone status (Not Started -> In Progress -> Completed -> Not Started).
 *
 * @param prev - Current application state.
 * @param milestoneId - Target milestone ID.
 * @returns Updated immutable NexusAppState with audit log entry.
 */
export function applyMilestoneToggle(
  prev: NexusAppState,
  milestoneId: string
): NexusAppState {
  const nextRoadmap = prev.roadmap.map((m) => {
    if (m.id !== milestoneId) return m;
    const nextStatus: RoadmapMilestone['status'] =
      m.status === 'Completed'
        ? 'Not Started'
        : m.status === 'In Progress'
          ? 'Completed'
          : 'In Progress';
    return { ...m, status: nextStatus };
  });

  return {
    ...prev,
    roadmap: nextRoadmap,
    decisionHistory: withAuditEntry(
      prev.decisionHistory,
      `Updated Milestone Status (${milestoneId})`,
      'Milestone progress toggled by student.'
    ),
  };
}

/**
 * Pure state transition: sets a specific status for a roadmap milestone.
 *
 * @param prev - Current application state.
 * @param id - Target milestone ID.
 * @param status - New status value.
 * @returns Updated immutable NexusAppState.
 */
export function applyMilestoneStatusUpdate(
  prev: NexusAppState,
  id: string,
  status: RoadmapMilestone['status']
): NexusAppState {
  return {
    ...prev,
    roadmap: prev.roadmap.map((m) => (m.id === id ? { ...m, status } : m)),
    decisionHistory: withAuditEntry(
      prev.decisionHistory,
      `Milestone Set to ${status}`,
      `Updated milestone ${id} status in Roadmap timeline.`
    ),
  };
}

/**
 * Pure state transition: switches target career and recalculates roadmap while preserving completed milestones.
 *
 * @param prev - Current application state.
 * @param careerName - New primary target career name.
 * @returns Updated immutable NexusAppState.
 */
export function applyTargetCareerSwitch(
  prev: NexusAppState,
  careerName: string
): NexusAppState {
  const updatedRoadmap = recalculateRoadmapForCareer(
    prev.roadmap,
    careerName,
    prev.profile.dailyStudyHours
  );

  return {
    ...prev,
    profile: {
      ...prev.profile,
      primaryTargetCareer: careerName,
      lastUpdated: new Date().toISOString(),
    },
    roadmap: updatedRoadmap,
    decisionHistory: withAuditEntry(
      prev.decisionHistory,
      `Target Career Switched to ${careerName}`,
      'Recalculated roadmap milestones while preserving previously completed milestones.'
    ),
  };
}

/**
 * Pure state transition: approves an AI agent profile/roadmap proposal.
 *
 * @param prev - Current application state.
 * @param msgId - Chat message ID containing the pending proposal.
 * @returns Updated immutable NexusAppState.
 */
export function applyAgentProposalApproval(
  prev: NexusAppState,
  msgId: string
): NexusAppState {
  const proposal = prev.chatHistory.find(
    (m) => m.id === msgId
  )?.pendingProfileProposal;
  if (!proposal || proposal.applied) return prev;

  const updatedProfile = { ...prev.profile };
  let updatedRoadmap = [...prev.roadmap];

  if (proposal.field === 'primaryTargetCareer') {
    updatedProfile.primaryTargetCareer = proposal.newValue;
    updatedRoadmap = recalculateRoadmapForCareer(
      prev.roadmap,
      proposal.newValue,
      prev.profile.dailyStudyHours
    );
  } else if (proposal.field === 'dailyStudyHours') {
    const hrs = Math.max(
      APP_CONFIG.MIN_DAILY_STUDY_HOURS,
      Number(proposal.newValue) || APP_CONFIG.DEFAULT_DAILY_STUDY_HOURS
    );
    updatedProfile.dailyStudyHours = hrs;
    updatedRoadmap = recalculateRoadmapForCareer(
      prev.roadmap,
      prev.profile.primaryTargetCareer,
      hrs
    );
  }

  return {
    ...prev,
    profile: updatedProfile,
    roadmap: updatedRoadmap,
    chatHistory: prev.chatHistory.map((m) =>
      m.id === msgId && m.pendingProfileProposal
        ? {
            ...m,
            pendingProfileProposal: {
              ...m.pendingProfileProposal,
              applied: true,
            },
          }
        : m
    ),
    decisionHistory: withAuditEntry(
      prev.decisionHistory,
      `Approved AI Proposal: ${proposal.description}`,
      `Updated ${proposal.field} to ${proposal.newValue}`
    ),
  };
}

/**
 * Custom React hook managing the full NEXUS OS state lifecycle, localStorage sync,
 * optional verified Firebase Firestore cloud persistence, offline detection,
 * and race-condition-safe async API actions.
 *
 * @param authUser - Optional authenticated Firebase user for cloud progress sync.
 * @param authReady - True once initial Firebase auth state has resolved.
 * @returns State, derived readiness metrics, cloud sync status, network status, and action handlers.
 */
export function useNexusState(
  authUser: CloudAuthUser | null = null,
  authReady = true
) {
  const [state, setState] = useState<NexusAppState>(INITIAL_DEMO_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] =
    useState<CloudSyncStatus>('local-only');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [groundingResult, setGroundingResult] =
    useState<OpportunityGroundingResult | null>(null);

  const activeAbortController = useRef<AbortController | null>(null);
  const stateRef = useRef<NexusAppState>(state);
  const cloudHydratedUidRef = useRef<string | null>(null);
  const suppressNextPushRef = useRef(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  /**
   * Executes an async NEXUS service request with automatic cancellation of any
   * stale in-flight operation, unified busy state, and error banner reporting.
   */
  const runTrackedRequest = useCallback(
    async <T,>(
      requestFn: (signal: AbortSignal) => Promise<NexusServiceResult<T>>,
      onSuccess: (data: T, source?: string) => void
    ): Promise<void> => {
      if (activeAbortController.current) {
        activeAbortController.current.abort();
      }
      const controller = new AbortController();
      activeAbortController.current = controller;

      setIsBusy(true);
      setErrorBanner(null);

      const res = await requestFn(controller.signal);
      if (res.cancelled) return;

      if (res.ok && res.data !== undefined) {
        onSuccess(res.data, res.source);
      } else if (res.error) {
        setErrorBanner(res.error);
      }
      setIsBusy(false);
    },
    []
  );

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(APP_CONFIG.STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as NexusAppState;
          if (parsed && parsed.profile && Array.isArray(parsed.roadmap)) {
            setState(parsed);
          }
        }
      } catch {
        // Fallback to clean demo state on corrupted localStorage
      } finally {
        setHydrated(true);
      }
    });

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    if (typeof window !== 'undefined') {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        queueMicrotask(() => setIsOffline(true));
      }
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      activeAbortController.current?.abort();
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore browser storage quota errors
    }
  }, [state, hydrated]);

  // Cloud hydration + real-time Firestore listener when a verified user is signed in
  useEffect(() => {
    if (!hydrated || !authReady) return;

    if (!authUser) {
      cloudHydratedUidRef.current = null;
      queueMicrotask(() => setCloudSyncStatus('local-only'));
      return;
    }

    if (!authUser.emailVerified) {
      cloudHydratedUidRef.current = null;
      queueMicrotask(() => setCloudSyncStatus('needs-verification'));
      return;
    }

    let cancelled = false;
    let unsubscribeSnapshot: (() => void) | null = null;

    const bootstrapCloudWorkspace = async () => {
      setCloudSyncStatus('syncing');
      try {
        await ensureUserAccountDoc(authUser);
        if (cancelled) return;

        const remoteState = await loadCloudWorkspace(authUser.uid);
        if (cancelled) return;

        if (remoteState) {
          suppressNextPushRef.current = true;
          setState(remoteState);
        } else {
          const current = stateRef.current;
          const initialToPersist: NexusAppState =
            current.profile.isDemoProfile && authUser.displayName
              ? {
                  ...current,
                  profile: {
                    ...current.profile,
                    name: authUser.displayName,
                    isDemoProfile: false,
                    lastUpdated: new Date().toISOString(),
                  },
                }
              : current;

          if (initialToPersist !== current) {
            suppressNextPushRef.current = true;
            setState(initialToPersist);
          }
          await saveCloudWorkspace(authUser, initialToPersist);
        }

        if (cancelled) return;
        cloudHydratedUidRef.current = authUser.uid;
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());

        unsubscribeSnapshot = subscribeToCloudWorkspace(
          authUser.uid,
          (incomingRemote) => {
            suppressNextPushRef.current = true;
            setState(incomingRemote);
            setCloudSyncStatus('synced');
            setLastSyncedAt(new Date().toISOString());
          },
          (msg) => {
            setCloudSyncStatus('error');
            setErrorBanner(msg);
          }
        );
      } catch {
        if (!cancelled) {
          setCloudSyncStatus('error');
          setErrorBanner(
            'Cloud sync encountered an error. Your progress remains safely saved locally in this browser.'
          );
        }
      }
    };

    void bootstrapCloudWorkspace();

    return () => {
      cancelled = true;
      unsubscribeSnapshot?.();
    };
  }, [hydrated, authReady, authUser]);

  // Debounced auto-save to Firestore whenever local state mutates
  useEffect(() => {
    if (!hydrated || !authReady || !authUser || !authUser.emailVerified) return;
    if (cloudHydratedUidRef.current !== authUser.uid) return;

    if (suppressNextPushRef.current) {
      suppressNextPushRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      setCloudSyncStatus('syncing');
      void saveCloudWorkspace(authUser, state)
        .then(() => {
          setCloudSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
        })
        .catch(() => {
          setCloudSyncStatus('error');
        });
    }, CLOUD_SAVE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [state, hydrated, authReady, authUser]);

  const readiness = useMemo(
    () => calculateCareerReadiness(state.profile, state.roadmap),
    [state.profile, state.roadmap]
  );

  const handleToggleMilestone = useCallback((milestoneId: string) => {
    setState((prev) => applyMilestoneToggle(prev, milestoneId));
  }, []);

  const handleUpdateMilestoneStatus = useCallback(
    (id: string, status: RoadmapMilestone['status']) => {
      setState((prev) => applyMilestoneStatusUpdate(prev, id, status));
    },
    []
  );

  const handleAddMilestone = useCallback((ms: RoadmapMilestone) => {
    setState((prev) => ({
      ...prev,
      roadmap: [...prev.roadmap, ms],
      decisionHistory: withAuditEntry(
        prev.decisionHistory,
        `Added Custom Milestone: ${ms.title}`,
        ms.measurableOutcome
      ),
    }));
  }, []);

  const handleSelectTargetCareer = useCallback((careerName: string) => {
    setState((prev) => applyTargetCareerSwitch(prev, careerName));
  }, []);

  const handleSaveAssessment = useCallback((updated: AssessmentResponses) => {
    setState((prev) => ({ ...prev, assessment: updated }));
  }, []);

  const handleRunDiscovery = useCallback(
    (updated: AssessmentResponses) =>
      runTrackedRequest(
        (signal) =>
          requestCareerDiscovery(state.profile, updated, undefined, undefined, signal),
        (data, source) => {
          if (!data.recommendations) return;
          setState((prev) => ({
            ...prev,
            assessment: updated,
            careerRecommendations: data.recommendations,
            decisionHistory: withAuditEntry(
              prev.decisionHistory,
              'Completed Multi-Step Career Discovery Assessment',
              `Generated ${data.recommendations.length} tailored pathways (${source}).`
            ),
          }));
        }
      ),
    [runTrackedRequest, state.profile]
  );

  const handleRecalculateRoadmapAI = useCallback(
    () =>
      runTrackedRequest(
        (signal) =>
          requestRoadmapRecalculation(
            state.profile,
            state.roadmap,
            undefined,
            undefined,
            signal
          ),
        (data) => {
          if (data.roadmap) {
            setState((prev) => ({ ...prev, roadmap: data.roadmap }));
          }
        }
      ),
    [runTrackedRequest, state.profile, state.roadmap]
  );

  const handleUpdateSkillProficiency = useCallback(
    (skillId: string, newLevel: number) => {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          skills: prev.profile.skills.map((s) =>
            s.id === skillId ? { ...s, currentLevel: newLevel } : s
          ),
        },
      }));
    },
    []
  );

  const handleGenerateProject = useCallback(
    (difficulty: 'Beginner' | 'Intermediate' | 'Advanced', focusSkill: string) =>
      runTrackedRequest(
        (signal) =>
          requestProjectGeneration(
            state.profile,
            difficulty,
            focusSkill,
            undefined,
            undefined,
            signal
          ),
        (data) => {
          if (!data.project) return;
          setState((prev) => ({
            ...prev,
            projects: [data.project, ...prev.projects],
            decisionHistory: withAuditEntry(
              prev.decisionHistory,
              `Generated Project Spec: ${data.project.title}`,
              `${difficulty} project targeting ${focusSkill}`
            ),
          }));
        }
      ),
    [runTrackedRequest, state.profile]
  );

  const handleToggleProjectStep = useCallback(
    (projectId: string, stepIndex: number) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const updatedMilestones = p.developmentMilestones.map((m, i) =>
            i === stepIndex ? { ...m, completed: !m.completed } : m
          );
          const allDone = updatedMilestones.every((m) => m.completed);
          const anyDone = updatedMilestones.some((m) => m.completed);
          return {
            ...p,
            developmentMilestones: updatedMilestones,
            status: allDone
              ? 'Completed'
              : anyDone
                ? 'In Progress'
                : 'Recommended',
          };
        }),
      }));
    },
    []
  );

  const handleToggleBookmarkOpportunity = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id ? { ...o, bookmarked: !o.bookmarked } : o
      ),
    }));
  }, []);

  const handleRunLiveGrounding = useCallback(
    (query: string) =>
      runTrackedRequest(
        (signal) =>
          requestOpportunityGrounding(
            state.profile,
            query,
            undefined,
            undefined,
            signal
          ),
        (data) => setGroundingResult(data)
      ),
    [runTrackedRequest, state.profile]
  );

  const handleLogDailyStudy = useCallback(
    (day: string, completedHours: number) => {
      setState((prev) => ({
        ...prev,
        weeklyActivityHours: prev.weeklyActivityHours.map((d) =>
          d.day === day ? { ...d, completedHours } : d
        ),
      }));
    },
    []
  );

  const handleSendAgentMessage = useCallback(
    async (msgText: string) => {
      const studentMsg = {
        id: `msg-user-${Date.now()}`,
        role: 'student' as const,
        timestamp: new Date().toISOString(),
        content: msgText,
      };
      setState((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, studentMsg],
      }));

      await runTrackedRequest(
        (signal) =>
          requestAgentChat(
            msgText,
            state.profile,
            state.roadmap,
            undefined,
            undefined,
            signal
          ),
        (data) => {
          if (data.reply) {
            setState((prev) => ({
              ...prev,
              chatHistory: [...prev.chatHistory, data.reply],
            }));
          }
        }
      );
    },
    [runTrackedRequest, state.profile, state.roadmap]
  );

  const handleAcceptAgentProposal = useCallback((msgId: string) => {
    setState((prev) => applyAgentProposalApproval(prev, msgId));
  }, []);

  const handleCompleteOnboarding = useCallback(
    (input: OnboardingFormInput, guidance: OnboardingGuidanceAnalysis) => {
      setState((prev) => applyOnboardingToNexusState(prev, input, guidance));
    },
    []
  );

  const handleUpdateProfile = useCallback((updated: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profile: updated,
      roadmap: recalculateRoadmapForCareer(
        prev.roadmap,
        updated.primaryTargetCareer,
        updated.dailyStudyHours
      ),
      decisionHistory: withAuditEntry(
        prev.decisionHistory,
        `Updated Student Profile (${updated.name})`,
        `Target: ${updated.primaryTargetCareer}, Study Pace: ${updated.dailyStudyHours}h/day`
      ),
    }));
  }, []);

  const handleImportStateJSON = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      const parsed = validateAndParseImportedState(rawJson, INITIAL_DEMO_STATE);
      if (!parsed.valid) {
        return { ok: false, message: parsed.error };
      }
      setState(parsed.state);
      return {
        ok: true,
        message: `Successfully imported and validated career memory for ${parsed.state.profile.name}.`,
      };
    },
    []
  );

  const handleResetToDemo = useCallback(() => {
    window.localStorage.setItem(
      APP_CONFIG.STORAGE_KEY,
      JSON.stringify(INITIAL_DEMO_STATE)
    );
    setState(INITIAL_DEMO_STATE);
  }, []);

  const handleForceCloudSync = useCallback(async () => {
    if (!authUser || !authUser.emailVerified) return;
    setCloudSyncStatus('syncing');
    try {
      await ensureUserAccountDoc(authUser);
      await saveCloudWorkspace(authUser, stateRef.current);
      setCloudSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
    } catch {
      setCloudSyncStatus('error');
      setErrorBanner(
        'Manual cloud sync failed. Check your connection and try again.'
      );
    }
  }, [authUser]);

  const handleClearCustomData = useCallback(() => {
    window.localStorage.removeItem(APP_CONFIG.STORAGE_KEY);
    setState(INITIAL_DEMO_STATE);
    if (authUser && authUser.emailVerified) {
      void deleteCloudWorkspace(authUser.uid).catch(() => {
        // Ignore cloud delete failure if doc was already absent
      });
    }
  }, [authUser]);

  return {
    state,
    readiness,
    isBusy,
    isOffline,
    errorBanner,
    setErrorBanner,
    cloudSyncStatus,
    lastSyncedAt,
    handleForceCloudSync,
    groundingResult,
    handleToggleMilestone,
    handleUpdateMilestoneStatus,
    handleAddMilestone,
    handleSelectTargetCareer,
    handleSaveAssessment,
    handleRunDiscovery,
    handleRecalculateRoadmapAI,
    handleUpdateSkillProficiency,
    handleGenerateProject,
    handleToggleProjectStep,
    handleToggleBookmarkOpportunity,
    handleRunLiveGrounding,
    handleLogDailyStudy,
    handleSendAgentMessage,
    handleAcceptAgentProposal,
    handleCompleteOnboarding,
    handleUpdateProfile,
    handleImportStateJSON,
    handleResetToDemo,
    handleClearCustomData,
  };
}
