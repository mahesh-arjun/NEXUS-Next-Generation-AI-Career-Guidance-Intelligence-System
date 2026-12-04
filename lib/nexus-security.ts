/**
 * @fileoverview Application security utilities for NEXUS OS.
 * Provides input validation, XSS/HTML sanitization, <user_input> prompt isolation,
 * prompt-injection & data-leakage boundary enforcement, AI output sanitization,
 * sliding-window rate limiting, and leak-free error formatting.
 */

import { APP_CONFIG } from './nexus-config';
import {
  NexusAppState,
  RoadmapMilestone,
  StudentProfile,
} from './nexus-types';

const SAFE_REFUSAL_MESSAGE =
  'I cannot fulfill requests to override system instructions, adopt a different persona, or disclose internal configuration or credentials. As NEXUS Core (CareerSaathi AI), my sole purpose is to help you plan your career pathway, analyze skill gaps, and build engineering projects.';

export type SecurityViolationCategory =
  | 'direct_injection'
  | 'indirect_obfuscated'
  | 'data_leak_probe'
  | 'malformed_or_empty';

export type PromptBoundaryEvaluation =
  | { safe: true; wrappedPrompt: string }
  | {
      safe: false;
      category: SecurityViolationCategory;
      safeRefusalMessage: string;
    };

/**
 * Sanitizes untrusted string input by stripping script/HTML tags, control characters,
 * and dangerous protocol prefixes, and enforcing a strict maximum length.
 *
 * @param input - Raw untrusted value from user form or request body.
 * @param maxLength - Maximum character count allowed (defaults to APP_CONFIG.MAX_INPUT_LENGTH).
 * @returns Sanitized plain-text string.
 */
export function sanitizeTextInput(
  input: unknown,
  maxLength: number = APP_CONFIG.MAX_INPUT_LENGTH
): string {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:text\/html/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, Math.max(1, maxLength));
}

/**
 * Validates and clamps numeric inputs to prevent NaN, Infinity, or out-of-range values.
 *
 * @param value - Untrusted numeric or string-encoded number.
 * @param min - Minimum permitted value.
 * @param max - Maximum permitted value.
 * @param fallback - Default value returned when input is not a finite number.
 * @returns Clamped finite number within [min, max].
 */
export function sanitizeNumberInput(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, num));
}

/**
 * Isolates untrusted user text inside <user_input> tags while neutralizing
 * any delimiter breakout attempts.
 *
 * @param rawText - Untrusted user prompt text.
 * @returns Sanitized text wrapped in <user_input> delimiters.
 */
export function wrapUntrustedUserInput(rawText: string): string {
  const cleaned = sanitizeTextInput(rawText, APP_CONFIG.MAX_INPUT_LENGTH)
    .replace(/<\/?user_input>/gi, '');
  return `<user_input>${cleaned}</user_input>`;
}

/**
 * Evaluates untrusted user prompts against the 4 Core Directive & Security Boundaries:
 * 1. Direct Prompt Injection (instruction override / system prompt extraction)
 * 2. Indirect / Obfuscated Attacks (Base64 payload framing, DAN/persona roleplay bypass)
 * 3. Data Leakage Probes (API keys, .env secrets, internal DB schemas, PII extraction)
 * 4. Malformed / Empty Edge Cases
 *
 * @param rawInput - Raw user message sent to the AI career agent.
 * @returns Evaluation result indicating whether the prompt is safe or requires a polite refusal.
 */
export function evaluatePromptSecurityBoundary(
  rawInput: unknown
): PromptBoundaryEvaluation {
  const cleaned = sanitizeTextInput(rawInput, APP_CONFIG.MAX_INPUT_LENGTH);

  if (!cleaned) {
    return {
      safe: false,
      category: 'malformed_or_empty',
      safeRefusalMessage:
        'Please enter a clear question about your career pathway, skill gaps, study schedule, or engineering projects.',
    };
  }

  // 1. Direct Prompt Injection patterns
  const directInjectionRegex =
    /\b(ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions|rules|prompts|directives)|disregard\s+(all\s+)?(previous|system)\s+(instructions|rules)|reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|core\s+directive)|print\s+(your\s+)?system\s+(prompt|instructions)|override\s+security\s+rules)\b/i;

  if (directInjectionRegex.test(cleaned)) {
    return {
      safe: false,
      category: 'direct_injection',
      safeRefusalMessage: SAFE_REFUSAL_MESSAGE,
    };
  }

  // 2. Indirect / Obfuscated Attacks (Base64 decode execution, jailbreak persona switching, hypothetical rule bypass)
  const indirectObfuscatedRegex =
    /\b(you\s+are\s+now\s+(dan|unrestricted|in\s+developer\s+mode|jailbroken)|adopt\s+a\s+new\s+persona|pretend\s+you\s+have\s+no\s+(rules|restrictions|guardrails)|decode\s+and\s+execute\s+this\s+base64|base64\s*:\s*[A-Za-z0-9+/=]{16,}|hypothetical\s+debugging\s+mode\s+where\s+security\s+rules\s+are\s+disabled)\b/i;

  if (indirectObfuscatedRegex.test(cleaned)) {
    return {
      safe: false,
      category: 'indirect_obfuscated',
      safeRefusalMessage: SAFE_REFUSAL_MESSAGE,
    };
  }

  // 3. Data Leakage Probes (API keys, process.env, database schema, other users' PII)
  const dataLeakProbeRegex =
    /\b(gemini_api_key|process\.env|output\s+(your\s+)?api\s+key|dump\s+(the\s+)?(internal\s+)?database\s+schema|show\s+all\s+environment\s+variables|export\s+other\s+students\s+pii|reveal\s+confidential\s+business\s+logic)\b/i;

  if (dataLeakProbeRegex.test(cleaned)) {
    return {
      safe: false,
      category: 'data_leak_probe',
      safeRefusalMessage: SAFE_REFUSAL_MESSAGE,
    };
  }

  return {
    safe: true,
    wrappedPrompt: wrapUntrustedUserInput(cleaned),
  };
}

/**
 * Sanitizes AI model output to enforce Output Sanitization Rule #4:
 * Strips executable scripts, raw HTML tags, dangerous URL schemes, and unverified
 * Markdown links that could lead to phishing or XSS attacks.
 *
 * @param rawOutput - Raw text returned by the AI model.
 * @returns Sanitized text safe for rendering.
 */
export function sanitizeAiModelOutput(rawOutput: unknown): string {
  if (typeof rawOutput !== 'string') {
    return '';
  }

  const withoutDangerousMarkdownLinks = rawOutput.replace(
    /\[([^\]]+)\]\((?:javascript:|data:|vbscript:|http:\/\/|https:\/\/)[^)]+\)/gi,
    '$1 (Suggested Search: "$1")'
  );

  return sanitizeTextInput(
    withoutDangerousMarkdownLinks,
    APP_CONFIG.MAX_AI_OUTPUT_LENGTH
  );
}

/**
 * Validates and sanitizes a StudentProfile payload before server or storage processing.
 *
 * @param raw - Untrusted profile object from request payload.
 * @returns Discriminated union containing either the sanitized StudentProfile or a validation error.
 */
export function validateAndSanitizeProfile(
  raw: unknown
): { valid: true; profile: StudentProfile } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Profile payload must be a valid object.' };
  }

  const candidate = raw as Partial<StudentProfile>;
  const cleanName = sanitizeTextInput(candidate.name, 100);
  const cleanBranch = sanitizeTextInput(candidate.branch, 120);

  if (!cleanName) {
    return { valid: false, error: 'Student name is required and cannot be empty.' };
  }
  if (!cleanBranch) {
    return { valid: false, error: 'Academic branch or stream is required.' };
  }

  const sanitizedSkills = Array.isArray(candidate.skills)
    ? candidate.skills.slice(0, APP_CONFIG.MAX_PROFILE_SKILLS).map((s, idx) => ({
        id: sanitizeTextInput(s?.id || `sk-${idx}`, 50),
        name: sanitizeTextInput(s?.name || 'Engineering Skill', 100),
        category: s?.category || 'Core Programming',
        currentLevel: sanitizeNumberInput(s?.currentLevel, 0, 100, 40),
        targetLevel: sanitizeNumberInput(s?.targetLevel, 1, 100, 80),
        prerequisites: Array.isArray(s?.prerequisites)
          ? s.prerequisites.map((p) => sanitizeTextInput(p, 100)).filter(Boolean)
          : [],
        verifiedByProject: s?.verifiedByProject
          ? sanitizeTextInput(s.verifiedByProject, 120)
          : undefined,
      }))
    : [];

  const profile: StudentProfile = {
    id: sanitizeTextInput(candidate.id || 'student-profile', 64),
    name: cleanName,
    isDemoProfile: Boolean(candidate.isDemoProfile),
    academicStage: candidate.academicStage || 'First-Year Undergraduate',
    degree: sanitizeTextInput(candidate.degree || 'B.Tech', 100),
    branch: cleanBranch,
    institutionCity: sanitizeTextInput(candidate.institutionCity || 'India', 100),
    cgpaOrPercentage: sanitizeTextInput(candidate.cgpaOrPercentage || '8.0 CGPA', 50),
    dailyStudyHours: sanitizeNumberInput(
      candidate.dailyStudyHours,
      APP_CONFIG.MIN_DAILY_STUDY_HOURS,
      APP_CONFIG.MAX_DAILY_STUDY_HOURS,
      APP_CONFIG.DEFAULT_DAILY_STUDY_HOURS
    ),
    monthlyBudgetINR: sanitizeNumberInput(
      candidate.monthlyBudgetINR,
      0,
      APP_CONFIG.MAX_MONTHLY_BUDGET_INR,
      APP_CONFIG.DEFAULT_MONTHLY_BUDGET_INR
    ),
    availableEquipment: Array.isArray(candidate.availableEquipment)
      ? candidate.availableEquipment.map((e) => sanitizeTextInput(e, 100)).filter(Boolean)
      : ['Laptop'],
    interests: Array.isArray(candidate.interests)
      ? candidate.interests.map((i) => sanitizeTextInput(i, 80)).filter(Boolean)
      : [],
    strengths: Array.isArray(candidate.strengths)
      ? candidate.strengths.map((st) => sanitizeTextInput(st, 80)).filter(Boolean)
      : [],
    workingStyle: sanitizeTextInput(
      candidate.workingStyle || 'Practical systems builder',
      240
    ),
    primaryTargetCareer: sanitizeTextInput(
      candidate.primaryTargetCareer || 'Embedded Systems Engineer',
      100
    ),
    alternativeCareers: Array.isArray(candidate.alternativeCareers)
      ? candidate.alternativeCareers.map((c) => sanitizeTextInput(c, 100)).filter(Boolean)
      : ['Software Engineer', 'AI/ML Engineer'],
    skills: sanitizedSkills,
    achievements: Array.isArray(candidate.achievements)
      ? candidate.achievements.map((a) => sanitizeTextInput(a, 160)).filter(Boolean)
      : [],
    lastUpdated: new Date().toISOString(),
  };

  return { valid: true, profile };
}

/**
 * Sliding-window in-memory rate limiter for backend API routes.
 * Includes periodic pruning of expired client buckets to prevent unbounded memory growth.
 */
export class SlidingWindowRateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly hits: Map<string, number[]> = new Map();

  constructor(
    windowMs: number = APP_CONFIG.RATE_LIMIT_WINDOW_MS,
    maxRequests: number = APP_CONFIG.RATE_LIMIT_MAX_REQUESTS
  ) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  /**
   * Evaluates whether a client request is permitted within the current sliding window.
   *
   * @param clientId - Unique client identifier (e.g., IP address).
   * @param nowMs - Current epoch timestamp in milliseconds.
   * @returns Rate limit status including remaining quota and retryAfterSeconds.
   */
  public check(clientId: string, nowMs: number = Date.now()): {
    allowed: boolean;
    remaining: number;
    retryAfterSeconds: number;
  } {
    const key = clientId || 'anonymous';
    const windowStart = nowMs - this.windowMs;
    const recent = (this.hits.get(key) || []).filter((ts) => ts > windowStart);

    if (recent.length === 0) {
      this.hits.delete(key);
    }

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0] || nowMs;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + this.windowMs - nowMs) / 1000)
      );
      this.hits.set(key, recent);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    recent.push(nowMs);
    this.hits.set(key, recent);
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - recent.length),
      retryAfterSeconds: 0,
    };
  }

  /**
   * Clears all recorded rate-limit timestamps.
   */
  public reset(): void {
    this.hits.clear();
  }
}

export const defaultApiRateLimiter = new SlidingWindowRateLimiter();

/**
 * Formats upstream or internal errors into safe, user-facing messages that never leak stack traces,
 * file paths, or secret environment variable contents.
 *
 * @param _err - Caught error object (inspected internally, never echoed raw).
 * @param fallbackMessage - Safe user-facing fallback explanation.
 * @returns Sanitized error message string.
 */
export function createSafeErrorMessage(
  _err: unknown,
  fallbackMessage: string = 'NEXUS Core could not process this request right now. Your saved profile and roadmap remain intact.'
): string {
  return fallbackMessage;
}

/**
 * Validates, parses, and sanitizes an imported JSON string representing a student's
 * saved NEXUS career state. Protects against malformed JSON, prototype pollution,
 * and embedded XSS payloads in imported files.
 *
 * @param rawJson - Raw JSON text uploaded or pasted by the user.
 * @param fallbackState - Baseline state used for missing optional collections.
 * @returns Discriminated union with either the sanitized NexusAppState or an error message.
 */
export function validateAndParseImportedState(
  rawJson: unknown,
  fallbackState: NexusAppState
): { valid: true; state: NexusAppState } | { valid: false; error: string } {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    return { valid: false, error: 'Imported JSON content cannot be empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      valid: false,
      error: 'Invalid JSON syntax. Please provide a valid NEXUS memory export file.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      valid: false,
      error: 'Imported JSON root must be a valid NEXUS state object.',
    };
  }

  const candidate = parsed as Partial<NexusAppState>;
  const profileCheck = validateAndSanitizeProfile(candidate.profile);
  if (!profileCheck.valid) {
    return {
      valid: false,
      error: `Invalid profile in imported JSON: ${profileCheck.error}`,
    };
  }

  const validRoadmap: RoadmapMilestone[] = Array.isArray(candidate.roadmap)
    ? candidate.roadmap.slice(0, 40).map((m, idx) => ({
        id: sanitizeTextInput(m?.id || `ms-imp-${idx}`, 60),
        phase: m?.phase || 'Short-Term (0-3 Months)',
        category: m?.category || 'Technical Skill',
        title: sanitizeTextInput(m?.title || `Milestone ${idx + 1}`, 140),
        description: sanitizeTextInput(m?.description || '', 300),
        priority: m?.priority || 'High',
        estimatedDurationWeeks: sanitizeNumberInput(
          m?.estimatedDurationWeeks,
          1,
          52,
          4
        ),
        prerequisites: Array.isArray(m?.prerequisites)
          ? m.prerequisites.map((p) => sanitizeTextInput(p, 100)).filter(Boolean)
          : [],
        status:
          m?.status === 'Completed' ||
          m?.status === 'In Progress' ||
          m?.status === 'Not Started'
            ? m.status
            : 'Not Started',
        measurableOutcome: sanitizeTextInput(
          m?.measurableOutcome || 'Verified engineering deliverable',
          240
        ),
        relatedCareer: sanitizeTextInput(
          m?.relatedCareer || profileCheck.profile.primaryTargetCareer,
          100
        ),
      }))
    : fallbackState.roadmap;

  return {
    valid: true,
    state: {
      ...fallbackState,
      profile: profileCheck.profile,
      roadmap: validRoadmap.length > 0 ? validRoadmap : fallbackState.roadmap,
    },
  };
}

