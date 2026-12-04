/**
 * @fileoverview Blueprint-synchronized Firestore cloud persistence and real-time sync
 * layer for NEXUS OS. Enforces volumetric bounds, strict native Map/List shapes,
 * and server timestamps matching firebase-blueprint.json and firestore.rules.
 */

import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { INITIAL_DEMO_STATE } from './nexus-demo-data';
import { sanitizeNumberInput, sanitizeTextInput } from './nexus-security';
import { NexusAppState, StudentProfile } from './nexus-types';

export const CLOUD_SCHEMA_VERSION = 1;
export const PRIMARY_WORKSPACE_ID = 'primary';

export const BLUEPRINT_LIMITS = {
  MAX_ID_LEN: 128,
  MAX_EMAIL_LEN: 254,
  MAX_DISPLAY_NAME_LEN: 100,
  MAX_STAGE_LEN: 80,
  MAX_BRANCH_LEN: 120,
  MAX_CAREER_LEN: 120,
  MAX_SKILLS: 30,
  MAX_RECOMMENDATIONS: 15,
  MAX_ROADMAP: 60,
  MAX_PROJECTS: 40,
  MAX_OPPORTUNITIES: 60,
  MAX_WEEKLY_HOURS: 14,
  MAX_CHAT_HISTORY: 100,
  MAX_DECISION_HISTORY: 100,
  MIN_STUDY_HOURS: 0.5,
  MAX_STUDY_HOURS: 12,
  MIN_BUDGET_INR: 0,
  MAX_BUDGET_INR: 500_000,
} as const;

export interface CloudAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  authProvider: 'password' | 'google.com';
}

export interface UserAccountWritePayload {
  uid: string;
  email: string;
  displayName: string;
  authProvider: 'password' | 'google.com';
}

export interface CareerWorkspaceWritePayload {
  ownerId: string;
  schemaVersion: number;
  profile: StudentProfile;
  assessment: NexusAppState['assessment'];
  careerRecommendations: NexusAppState['careerRecommendations'];
  roadmap: NexusAppState['roadmap'];
  projects: NexusAppState['projects'];
  opportunities: NexusAppState['opportunities'];
  weeklyActivityHours: NexusAppState['weeklyActivityHours'];
  chatHistory: NexusAppState['chatHistory'];
  decisionHistory: NexusAppState['decisionHistory'];
}

/**
 * Recursively strips keys with undefined values so Firestore native Map/List writes never fail.
 *
 * @param value - Any serializable object, array, or primitive.
 * @returns Clean structure without undefined object keys.
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        clean[key] = stripUndefinedDeep(val);
      }
    }
    return clean as T;
  }
  return value;
}

/**
 * Sanitizes and shapes a StudentProfile strictly to the 19 whitelisted keys
 * enforced by firestore.rules and firebase-blueprint.json.
 *
 * @param profile - Candidate student profile.
 * @returns Blueprint-compliant StudentProfile.
 */
export function sanitizeProfileForCloud(profile: StudentProfile): StudentProfile {
  const cleanId =
    sanitizeTextInput(profile.id, BLUEPRINT_LIMITS.MAX_ID_LEN) ||
    'student-profile';
  const cleanName =
    sanitizeTextInput(profile.name, BLUEPRINT_LIMITS.MAX_DISPLAY_NAME_LEN) ||
    'NEXUS Student';
  const cleanStage = (sanitizeTextInput(
    profile.academicStage,
    BLUEPRINT_LIMITS.MAX_STAGE_LEN
  ) || INITIAL_DEMO_STATE.profile.academicStage) as StudentProfile['academicStage'];
  const cleanBranch =
    sanitizeTextInput(profile.branch, BLUEPRINT_LIMITS.MAX_BRANCH_LEN) ||
    'General Engineering';
  const cleanCareer =
    sanitizeTextInput(
      profile.primaryTargetCareer,
      BLUEPRINT_LIMITS.MAX_CAREER_LEN
    ) || 'Software Engineer';

  return stripUndefinedDeep<StudentProfile>({
    id: cleanId,
    name: cleanName,
    isDemoProfile: Boolean(profile.isDemoProfile),
    academicStage: cleanStage,
    degree: sanitizeTextInput(profile.degree, 100),
    branch: cleanBranch,
    institutionCity: sanitizeTextInput(profile.institutionCity, 120),
    cgpaOrPercentage: sanitizeTextInput(profile.cgpaOrPercentage, 40),
    dailyStudyHours: sanitizeNumberInput(
      profile.dailyStudyHours,
      BLUEPRINT_LIMITS.MIN_STUDY_HOURS,
      BLUEPRINT_LIMITS.MAX_STUDY_HOURS,
      INITIAL_DEMO_STATE.profile.dailyStudyHours
    ),
    monthlyBudgetINR: sanitizeNumberInput(
      profile.monthlyBudgetINR,
      BLUEPRINT_LIMITS.MIN_BUDGET_INR,
      BLUEPRINT_LIMITS.MAX_BUDGET_INR,
      INITIAL_DEMO_STATE.profile.monthlyBudgetINR
    ),
    availableEquipment: Array.isArray(profile.availableEquipment)
      ? profile.availableEquipment.slice(0, 20).map((s) => sanitizeTextInput(s, 80))
      : [],
    interests: Array.isArray(profile.interests)
      ? profile.interests.slice(0, 20).map((s) => sanitizeTextInput(s, 80))
      : [],
    strengths: Array.isArray(profile.strengths)
      ? profile.strengths.slice(0, 20).map((s) => sanitizeTextInput(s, 80))
      : [],
    workingStyle: sanitizeTextInput(profile.workingStyle, 140),
    primaryTargetCareer: cleanCareer,
    alternativeCareers: Array.isArray(profile.alternativeCareers)
      ? profile.alternativeCareers.slice(0, 10).map((s) => sanitizeTextInput(s, 100))
      : [],
    skills: Array.isArray(profile.skills)
      ? profile.skills.slice(0, BLUEPRINT_LIMITS.MAX_SKILLS)
      : [],
    achievements: Array.isArray(profile.achievements)
      ? profile.achievements.slice(0, 30).map((s) => sanitizeTextInput(s, 160))
      : [],
    lastUpdated:
      sanitizeTextInput(profile.lastUpdated, 64) || new Date().toISOString(),
  });
}

/**
 * Builds a validated UserAccount payload matching /users/{userId} rules.
 *
 * @param user - Authenticated user context.
 * @returns Blueprint-compliant UserAccountWritePayload.
 */
export function buildUserAccountPayload(
  user: CloudAuthUser
): UserAccountWritePayload {
  const fallbackName = user.email ? user.email.split('@')[0] : 'NEXUS Student';
  return {
    uid: user.uid,
    email: sanitizeTextInput(user.email || '', BLUEPRINT_LIMITS.MAX_EMAIL_LEN),
    displayName:
      sanitizeTextInput(
        user.displayName || fallbackName,
        BLUEPRINT_LIMITS.MAX_DISPLAY_NAME_LEN
      ) || 'NEXUS Student',
    authProvider: user.authProvider,
  };
}

/**
 * Builds a volumetric-bounded native Map/List workspace payload matching
 * /users/{userId}/workspaces/{workspaceId} rules.
 *
 * @param userId - Authenticated owner UID.
 * @param state - Local NEXUS OS state.
 * @returns Blueprint-compliant CareerWorkspaceWritePayload.
 */
export function buildCareerWorkspacePayload(
  userId: string,
  state: NexusAppState
): CareerWorkspaceWritePayload {
  return stripUndefinedDeep<CareerWorkspaceWritePayload>({
    ownerId: userId,
    schemaVersion: CLOUD_SCHEMA_VERSION,
    profile: sanitizeProfileForCloud(state.profile),
    assessment: state.assessment,
    careerRecommendations: (state.careerRecommendations || []).slice(
      0,
      BLUEPRINT_LIMITS.MAX_RECOMMENDATIONS
    ),
    roadmap: (state.roadmap || []).slice(0, BLUEPRINT_LIMITS.MAX_ROADMAP),
    projects: (state.projects || []).slice(0, BLUEPRINT_LIMITS.MAX_PROJECTS),
    opportunities: (state.opportunities || []).slice(
      0,
      BLUEPRINT_LIMITS.MAX_OPPORTUNITIES
    ),
    weeklyActivityHours: (state.weeklyActivityHours || []).slice(
      0,
      BLUEPRINT_LIMITS.MAX_WEEKLY_HOURS
    ),
    chatHistory: (state.chatHistory || []).slice(-BLUEPRINT_LIMITS.MAX_CHAT_HISTORY),
    decisionHistory: (state.decisionHistory || []).slice(
      0,
      BLUEPRINT_LIMITS.MAX_DECISION_HISTORY
    ),
  });
}

/**
 * Rehydrates a NexusAppState object safely from a raw Firestore document snapshot map.
 *
 * @param rawData - Firestore document data map.
 * @returns Reconstructed NexusAppState or null if required fields are missing.
 */
export function extractNexusStateFromCloudDoc(
  rawData: Record<string, unknown> | undefined
): NexusAppState | null {
  if (!rawData || typeof rawData !== 'object') return null;
  const profile = rawData.profile as StudentProfile | undefined;
  if (!profile || typeof profile.name !== 'string' || !Array.isArray(rawData.roadmap)) {
    return null;
  }
  return {
    profile: { ...INITIAL_DEMO_STATE.profile, ...profile },
    assessment:
      (rawData.assessment as NexusAppState['assessment']) ||
      INITIAL_DEMO_STATE.assessment,
    careerRecommendations: Array.isArray(rawData.careerRecommendations)
      ? (rawData.careerRecommendations as NexusAppState['careerRecommendations'])
      : INITIAL_DEMO_STATE.careerRecommendations,
    roadmap: rawData.roadmap as NexusAppState['roadmap'],
    projects: Array.isArray(rawData.projects)
      ? (rawData.projects as NexusAppState['projects'])
      : INITIAL_DEMO_STATE.projects,
    opportunities: Array.isArray(rawData.opportunities)
      ? (rawData.opportunities as NexusAppState['opportunities'])
      : INITIAL_DEMO_STATE.opportunities,
    weeklyActivityHours: Array.isArray(rawData.weeklyActivityHours)
      ? (rawData.weeklyActivityHours as NexusAppState['weeklyActivityHours'])
      : INITIAL_DEMO_STATE.weeklyActivityHours,
    chatHistory: Array.isArray(rawData.chatHistory)
      ? (rawData.chatHistory as NexusAppState['chatHistory'])
      : INITIAL_DEMO_STATE.chatHistory,
    decisionHistory: Array.isArray(rawData.decisionHistory)
      ? (rawData.decisionHistory as NexusAppState['decisionHistory'])
      : INITIAL_DEMO_STATE.decisionHistory,
  };
}

/**
 * Creates or updates the parent /users/{uid} account document required by the Master Gate.
 *
 * @param user - Verified authenticated user.
 */
export async function ensureUserAccountDoc(user: CloudAuthUser): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const payload = buildUserAccountPayload(user);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: payload.displayName,
        email: payload.email,
        authProvider: payload.authProvider,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Loads the student's saved primary workspace from Firestore.
 *
 * @param userId - Authenticated student UID.
 * @returns Persisted NexusAppState or null if none exists yet.
 */
export async function loadCloudWorkspace(
  userId: string
): Promise<NexusAppState | null> {
  const path = `users/${userId}/workspaces/${PRIMARY_WORKSPACE_ID}`;
  const ref = doc(db, 'users', userId, 'workspaces', PRIMARY_WORKSPACE_ID);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return extractNexusStateFromCloudDoc(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Persists the student's current NEXUS OS progress to Firestore while enforcing
 * Master Gate parent document existence and immutable createdAt/ownerId fields.
 *
 * @param user - Verified authenticated user.
 * @param state - Current application state.
 */
export async function saveCloudWorkspace(
  user: CloudAuthUser,
  state: NexusAppState
): Promise<void> {
  const path = `users/${user.uid}/workspaces/${PRIMARY_WORKSPACE_ID}`;
  const ref = doc(db, 'users', user.uid, 'workspaces', PRIMARY_WORKSPACE_ID);
  const payload = buildCareerWorkspacePayload(user.uid, state);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        schemaVersion: payload.schemaVersion,
        profile: payload.profile,
        assessment: payload.assessment,
        careerRecommendations: payload.careerRecommendations,
        roadmap: payload.roadmap,
        projects: payload.projects,
        opportunities: payload.opportunities,
        weeklyActivityHours: payload.weeklyActivityHours,
        chatHistory: payload.chatHistory,
        decisionHistory: payload.decisionHistory,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Subscribes to live Firestore workspace changes for real-time cross-device sync.
 *
 * @param userId - Authenticated student UID.
 * @param onRemoteState - Callback receiving sanitized remote NexusAppState updates.
 * @param onSyncError - Optional error notification callback after structured logging.
 * @returns Unsubscribe function.
 */
export function subscribeToCloudWorkspace(
  userId: string,
  onRemoteState: (state: NexusAppState) => void,
  onSyncError?: (message: string) => void
): Unsubscribe {
  const path = `users/${userId}/workspaces/${PRIMARY_WORKSPACE_ID}`;
  const ref = doc(db, 'users', userId, 'workspaces', PRIMARY_WORKSPACE_ID);

  return onSnapshot(
    ref,
    (snapshot) => {
      if (snapshot.metadata.hasPendingWrites || !snapshot.exists()) return;
      const hydrated = extractNexusStateFromCloudDoc(
        snapshot.data() as Record<string, unknown>
      );
      if (hydrated) {
        onRemoteState(hydrated);
      }
    },
    (error) => {
      onSyncError?.('Real-time cloud sync paused due to a permissions or network issue.');
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

/**
 * Deletes the student's cloud workspace document when requested from Settings.
 *
 * @param userId - Verified authenticated student UID.
 */
export async function deleteCloudWorkspace(userId: string): Promise<void> {
  const path = `users/${userId}/workspaces/${PRIMARY_WORKSPACE_ID}`;
  const ref = doc(db, 'users', userId, 'workspaces', PRIMARY_WORKSPACE_ID);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
