/**
 * @fileoverview Typed client API service layer for NEXUS OS.
 * Provides timeout-protected, AbortSignal-cancellable, dependency-injectable
 * request wrappers for all backend intelligence actions (/api/nexus).
 */

import { APP_CONFIG } from './nexus-config';
import { createSafeErrorMessage, sanitizeTextInput } from './nexus-security';
import {
  AgentMessage,
  AssessmentResponses,
  CareerRecommendation,
  ProjectSpecification,
  RoadmapMilestone,
  StudentProfile,
  WeeklyBriefingReport,
} from './nexus-types';

export interface NexusServiceResult<T> {
  ok: boolean;
  data?: T;
  source?: string;
  error?: string;
  cancelled?: boolean;
}

export type FetchFunction = (
  input: string,
  init?: RequestInit
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<Record<string, unknown>>;
}>;

/**
 * Executes a timeout-bounded, AbortSignal-aware POST request to the NEXUS backend API endpoint.
 *
 * @param payload - Structured JSON body sent to /api/nexus.
 * @param fetcher - Injectable fetch implementation (defaults to globalThis.fetch).
 * @param timeoutMs - Maximum request duration in milliseconds before aborting.
 * @param signal - Optional AbortSignal to cancel stale in-flight requests and prevent race conditions.
 * @returns Normalized NexusServiceResult object without throwing unhandled exceptions.
 */
async function postToNexusApi<T>(
  payload: Record<string, unknown>,
  fetcher: FetchFunction = globalThis.fetch as unknown as FetchFunction,
  timeoutMs: number = APP_CONFIG.DEFAULT_API_TIMEOUT_MS,
  signal?: AbortSignal
): Promise<NexusServiceResult<T>> {
  if (signal?.aborted) {
    return {
      ok: false,
      cancelled: true,
      error: 'Request was cancelled by a newer operation.',
    };
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let onAbortHandler: (() => void) | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error('NETWORK_TIMEOUT'));
    }, timeoutMs);

    if (signal) {
      onAbortHandler = () => {
        reject(new Error('REQUEST_ABORTED'));
      };
      signal.addEventListener('abort', onAbortHandler, { once: true });
    }
  });

  const cleanup = () => {
    if (timeoutId) clearTimeout(timeoutId);
    if (signal && onAbortHandler) {
      signal.removeEventListener('abort', onAbortHandler);
    }
  };

  try {
    const response = await Promise.race([
      fetcher(APP_CONFIG.API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal,
      }),
      timeoutPromise,
    ]);

    cleanup();

    const json = await response.json();

    if (!response.ok) {
      const errMsg =
        typeof json.error === 'string'
          ? json.error
          : `Request failed with status ${response.status}.`;
      return { ok: false, error: errMsg };
    }

    return {
      ok: true,
      data: json as unknown as T,
      source: typeof json.source === 'string' ? json.source : 'nexus-api',
    };
  } catch (err) {
    cleanup();
    if (
      signal?.aborted ||
      (err instanceof Error &&
        (err.message === 'REQUEST_ABORTED' || err.name === 'AbortError'))
    ) {
      return {
        ok: false,
        cancelled: true,
        error: 'Request was cancelled by a newer operation.',
      };
    }

    const isTimeout =
      err instanceof Error && err.message === 'NETWORK_TIMEOUT';
    return {
      ok: false,
      error: isTimeout
        ? 'The request took too long due to a slow network connection. Your local progress is safe.'
        : createSafeErrorMessage(err),
    };
  }
}

/**
 * Sends a student prompt to the NEXUS multi-agent career advisor.
 *
 * @param message - Untrusted user prompt text.
 * @param profile - Current student profile context.
 * @param roadmap - Current roadmap milestones.
 * @param fetcher - Optional mock fetch implementation for unit testing.
 * @param timeoutMs - Optional custom timeout in milliseconds.
 * @param signal - Optional AbortSignal for race-condition cancellation.
 * @returns Service result containing the structured AgentMessage reply.
 */
export async function requestAgentChat(
  message: string,
  profile: StudentProfile,
  roadmap: RoadmapMilestone[],
  fetcher?: FetchFunction,
  timeoutMs?: number,
  signal?: AbortSignal
): Promise<NexusServiceResult<{ reply: AgentMessage }>> {
  const cleanMessage = sanitizeTextInput(message);
  if (!cleanMessage) {
    return {
      ok: false,
      error: 'Please enter a valid question or command before submitting.',
    };
  }

  return postToNexusApi<{ reply: AgentMessage }>(
    {
      action: 'chat',
      message: cleanMessage,
      profile,
      roadmap,
    },
    fetcher,
    timeoutMs,
    signal
  );
}

/**
 * Requests multi-pathway career discovery recommendations based on profile and assessment responses.
 *
 * @param profile - Student profile.
 * @param assessment - Completed multi-step discovery questionnaire responses.
 * @param fetcher - Optional mock fetch implementation.
 * @param timeoutMs - Optional custom timeout in milliseconds.
 * @param signal - Optional AbortSignal for race-condition cancellation.
 * @returns Service result containing ranked CareerRecommendation items.
 */
export async function requestCareerDiscovery(
  profile: StudentProfile,
  assessment: AssessmentResponses,
  fetcher?: FetchFunction,
  timeoutMs?: number,
  signal?: AbortSignal
): Promise<NexusServiceResult<{ recommendations: CareerRecommendation[] }>> {
  return postToNexusApi<{ recommendations: CareerRecommendation[] }>(
    {
      action: 'discover_careers',
      profile,
      assessment,
    },
    fetcher,
    timeoutMs,
    signal
  );
}

/**
 * Requests an adaptive roadmap recalculation for the student's target career and study pace.
 *
 * @param profile - Student profile with primaryTargetCareer and dailyStudyHours.
 * @param roadmap - Existing roadmap milestones (completed milestones are preserved).
 * @param fetcher - Optional mock fetch implementation.
 * @param timeoutMs - Optional custom timeout in milliseconds.
 * @param signal - Optional AbortSignal for race-condition cancellation.
 * @returns Service result containing updated RoadmapMilestone array.
 */
export async function requestRoadmapRecalculation(
  profile: StudentProfile,
  roadmap: RoadmapMilestone[],
  fetcher?: FetchFunction,
  timeoutMs?: number,
  signal?: AbortSignal
): Promise<NexusServiceResult<{ roadmap: RoadmapMilestone[] }>> {
  return postToNexusApi<{ roadmap: RoadmapMilestone[] }>(
    {
      action: 'generate_roadmap',
      profile,
      roadmap,
    },
    fetcher,
    timeoutMs,
    signal
  );
}

/**
 * Requests a tailored engineering project specification matched to skill and INR budget.
 *
 * @param profile - Student profile.
 * @param difficulty - Desired project complexity tier.
 * @param focusSkill - Target technical skill to verify through the project.
 * @param fetcher - Optional mock fetch implementation.
 * @param timeoutMs - Optional custom timeout in milliseconds.
 * @param signal - Optional AbortSignal for race-condition cancellation.
 * @returns Service result containing the generated ProjectSpecification.
 */
export async function requestProjectGeneration(
  profile: StudentProfile,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  focusSkill: string,
  fetcher?: FetchFunction,
  timeoutMs?: number,
  signal?: AbortSignal
): Promise<NexusServiceResult<{ project: ProjectSpecification }>> {
  const cleanSkill = sanitizeTextInput(focusSkill, 100);
  if (!cleanSkill) {
    return { ok: false, error: 'Target skill is required to generate a project.' };
  }

  return postToNexusApi<{ project: ProjectSpecification }>(
    {
      action: 'generate_project',
      profile,
      projectParams: { difficulty, focusSkill: cleanSkill },
    },
    fetcher,
    timeoutMs,
    signal
  );
}

/**
 * Requests live Google Search grounding verification for Indian student opportunities.
 *
 * @param profile - Student profile.
 * @param opportunityQuery - Search query for hackathons, fellowships, or internships.
 * @param fetcher - Optional mock fetch implementation.
 * @param timeoutMs - Optional custom timeout in milliseconds.
 * @param signal - Optional AbortSignal for race-condition cancellation.
 * @returns Service result containing grounded summary and verified source links.
 */
export async function requestOpportunityGrounding(
  profile: StudentProfile,
  opportunityQuery: string,
  fetcher?: FetchFunction,
  timeoutMs?: number,
  signal?: AbortSignal
): Promise<
  NexusServiceResult<{
    source: string;
    summary: string;
    groundedLinks: { uri: string; title: string }[];
    verifiedAt: string;
  }>
> {
  return postToNexusApi(
    {
      action: 'ground_opportunities',
      profile,
      opportunityQuery: sanitizeTextInput(opportunityQuery, 200),
    },
    fetcher,
    timeoutMs,
    signal
  );
}

/**
 * Requests a synthesized weekly career intelligence briefing report.
 *
 * @param profile - Student profile.
 * @param roadmap - Current roadmap milestones.
 * @param fetcher - Optional mock fetch implementation.
 * @param timeoutMs - Optional custom timeout in milliseconds.
 * @param signal - Optional AbortSignal for race-condition cancellation.
 * @returns Service result containing the WeeklyBriefingReport.
 */
export async function requestWeeklyBriefing(
  profile: StudentProfile,
  roadmap: RoadmapMilestone[],
  fetcher?: FetchFunction,
  timeoutMs?: number,
  signal?: AbortSignal
): Promise<NexusServiceResult<{ briefing: WeeklyBriefingReport }>> {
  return postToNexusApi<{ briefing: WeeklyBriefingReport }>(
    {
      action: 'weekly_briefing',
      profile,
      roadmap,
    },
    fetcher,
    timeoutMs,
    signal
  );
}
