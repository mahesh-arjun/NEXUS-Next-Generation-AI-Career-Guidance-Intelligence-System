/**
 * @fileoverview Server-side HTTP transport route (/api/nexus) for NEXUS OS.
 * Enforces sliding-window rate limiting, student profile schema validation,
 * and delegates business logic to modular action handlers in lib/nexus-api-handlers.ts.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  dispatchNexusApiAction,
  extractClientIp,
  NexusApiRequestBody,
} from '@/lib/nexus-api-handlers';
import {
  createSafeErrorMessage,
  defaultApiRateLimiter,
  validateAndSanitizeProfile,
} from '@/lib/nexus-security';

/**
 * Handles POST requests for all NEXUS career intelligence actions.
 *
 * @param req - Incoming Next.js HTTP request.
 * @returns JSON response with appropriate HTTP status and rate-limit headers.
 */
export async function POST(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers);
    const rateCheck = defaultApiRateLimiter.check(clientIp);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit exceeded. Please wait ${rateCheck.retryAfterSeconds} seconds before sending another request.`,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateCheck.retryAfterSeconds),
          },
        }
      );
    }

    const body = (await req.json()) as NexusApiRequestBody;
    const validation = validateAndSanitizeProfile(body.profile);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const result = await dispatchNexusApiAction(body, validation.profile);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { error: createSafeErrorMessage(error) },
      { status: 500 }
    );
  }
}
