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
  requestAgentChat,
  requestCareerDiscovery,
  requestOpportunityGrounding,
  requestProjectGeneration,
  requestRoadmapRecalculation,
} from '@/lib/nexus-service';
import {
  AssessmentResponses,
  NexusAppState,
  RoadmapMilestone,
  StudentProfile,
} from '@/lib/nexus-types';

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
    decisionHistory: [
      {
        timestamp: new Date().toISOString().split('T')[0],
        action: `Updated Milestone Status (${milestoneId})`,
        rationale: 'Milestone progress toggled by student.',
      },
      ...prev.decisionHistory,
    ],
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
    decisionHistory: [
      {
        timestamp: new Date().toISOString().split('T')[0],
        action: `Milestone Set to ${status}`,
        rationale: `Updated milestone ${id} status in Roadmap timeline.`,
      },
      ...prev.decisionHistory,
    ],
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
    decisionHistory: [
      {
        timestamp: new Date().toISOString().split('T')[0],
        action: `Target Career Switched to ${careerName}`,
        rationale:
          'Recalculated roadmap milestones while preserving previously completed milestones.',
      },
      ...prev.decisionHistory,
    ],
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
  const targetMsg = prev.chatHistory.find((m) => m.id === msgId);
  const proposal = targetMsg?.pendingProfileProposal;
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
    decisionHistory: [
      {
        timestamp: new Date().toISOString().split('T')[0],
        action: `Approved AI Proposal: ${proposal.description}`,
        rationale: `Updated ${proposal.field} to ${proposal.newValue}`,
      },
      ...prev.decisionHistory,
    ],
  };
}

/**
 * Custom React hook managing the full NEXUS OS state lifecycle, localStorage sync,
 * offline detection, and race-condition-safe async API actions.
 *
 * @returns State, derived readiness metrics, network status, and action handlers.
 */
export function useNexusState() {
  const [state, setState] = useState<NexusAppState>(INITIAL_DEMO_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [groundingResult, setGroundingResult] = useState<{
    source: string;
    summary: string;
    groundedLinks: { uri: string; title: string }[];
    verifiedAt: string;
  } | null>(null);

  const activeAbortController = useRef<AbortController | null>(null);

  /**
   * Cancels any in-flight API request and creates a fresh AbortController.
   */
  const createRequestSignal = (): AbortSignal => {
    if (activeAbortController.current) {
      activeAbortController.current.abort();
    }
    const controller = new AbortController();
    activeAbortController.current = controller;
    return controller.signal;
  };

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
      if (activeAbortController.current) {
        activeAbortController.current.abort();
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        APP_CONFIG.STORAGE_KEY,
        JSON.stringify(state)
      );
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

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
      decisionHistory: [
        {
          timestamp: new Date().toISOString().split('T')[0],
          action: `Added Custom Milestone: ${ms.title}`,
          rationale: ms.measurableOutcome,
        },
        ...prev.decisionHistory,
      ],
    }));
  }, []);

  const handleSelectTargetCareer = useCallback((careerName: string) => {
    setState((prev) => applyTargetCareerSwitch(prev, careerName));
  }, []);

  const handleSaveAssessment = useCallback((updated: AssessmentResponses) => {
    setState((prev) => ({ ...prev, assessment: updated }));
  }, []);

  const handleRunDiscovery = async (updated: AssessmentResponses) => {
    const signal = createRequestSignal();
    setIsBusy(true);
    setErrorBanner(null);
    const res = await requestCareerDiscovery(
      state.profile,
      updated,
      undefined,
      undefined,
      signal
    );
    if (res.cancelled) return;
    if (res.ok && res.data?.recommendations) {
      const recs = res.data.recommendations;
      setState((prev) => ({
        ...prev,
        assessment: updated,
        careerRecommendations: recs,
        decisionHistory: [
          {
            timestamp: new Date().toISOString().split('T')[0],
            action: 'Completed Multi-Step Career Discovery Assessment',
            rationale: `Generated ${recs.length} tailored pathways (${res.source}).`,
          },
          ...prev.decisionHistory,
        ],
      }));
    } else if (res.error) {
      setErrorBanner(res.error);
    }
    setIsBusy(false);
  };

  const handleRecalculateRoadmapAI = async () => {
    const signal = createRequestSignal();
    setIsBusy(true);
    setErrorBanner(null);
    const res = await requestRoadmapRecalculation(
      state.profile,
      state.roadmap,
      undefined,
      undefined,
      signal
    );
    if (res.cancelled) return;
    if (res.ok && res.data?.roadmap) {
      const nextRoadmap = res.data.roadmap;
      setState((prev) => ({ ...prev, roadmap: nextRoadmap }));
    } else if (res.error) {
      setErrorBanner(res.error);
    }
    setIsBusy(false);
  };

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

  const handleGenerateProject = async (
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
    focusSkill: string
  ) => {
    const signal = createRequestSignal();
    setIsBusy(true);
    setErrorBanner(null);
    const res = await requestProjectGeneration(
      state.profile,
      difficulty,
      focusSkill,
      undefined,
      undefined,
      signal
    );
    if (res.cancelled) return;
    if (res.ok && res.data?.project) {
      const newProj = res.data.project;
      setState((prev) => ({
        ...prev,
        projects: [newProj, ...prev.projects],
        decisionHistory: [
          {
            timestamp: new Date().toISOString().split('T')[0],
            action: `Generated Project Spec: ${newProj.title}`,
            rationale: `${difficulty} project targeting ${focusSkill}`,
          },
          ...prev.decisionHistory,
        ],
      }));
    } else if (res.error) {
      setErrorBanner(res.error);
    }
    setIsBusy(false);
  };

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

  const handleRunLiveGrounding = async (query: string) => {
    const signal = createRequestSignal();
    setIsBusy(true);
    setErrorBanner(null);
    const res = await requestOpportunityGrounding(
      state.profile,
      query,
      undefined,
      undefined,
      signal
    );
    if (res.cancelled) return;
    if (res.ok && res.data) {
      setGroundingResult(res.data);
    } else if (res.error) {
      setErrorBanner(res.error);
    }
    setIsBusy(false);
  };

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

  const handleSendAgentMessage = async (msgText: string) => {
    const signal = createRequestSignal();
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

    setIsBusy(true);
    setErrorBanner(null);
    const res = await requestAgentChat(
      msgText,
      state.profile,
      state.roadmap,
      undefined,
      undefined,
      signal
    );
    if (res.cancelled) return;
    if (res.ok && res.data?.reply) {
      const reply = res.data.reply;
      setState((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, reply],
      }));
    } else if (res.error) {
      setErrorBanner(res.error);
    }
    setIsBusy(false);
  };

  const handleAcceptAgentProposal = useCallback((msgId: string) => {
    setState((prev) => applyAgentProposalApproval(prev, msgId));
  }, []);

  const handleUpdateProfile = useCallback((updated: StudentProfile) => {
    setState((prev) => {
      const recalc = recalculateRoadmapForCareer(
        prev.roadmap,
        updated.primaryTargetCareer,
        updated.dailyStudyHours
      );
      return {
        ...prev,
        profile: updated,
        roadmap: recalc,
        decisionHistory: [
          {
            timestamp: new Date().toISOString().split('T')[0],
            action: `Updated Student Profile (${updated.name})`,
            rationale: `Target: ${updated.primaryTargetCareer}, Study Pace: ${updated.dailyStudyHours}h/day`,
          },
          ...prev.decisionHistory,
        ],
      };
    });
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

  const handleClearCustomData = useCallback(() => {
    window.localStorage.removeItem(APP_CONFIG.STORAGE_KEY);
    setState(INITIAL_DEMO_STATE);
  }, []);

  return {
    state,
    readiness,
    isBusy,
    isOffline,
    errorBanner,
    setErrorBanner,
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
    handleUpdateProfile,
    handleImportStateJSON,
    handleResetToDemo,
    handleClearCustomData,
  };
}

