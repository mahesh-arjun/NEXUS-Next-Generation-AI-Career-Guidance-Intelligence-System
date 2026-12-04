/**
 * @fileoverview Shared accessibility and problem-statement alignment primitives:
 * ProblemSolverBanner (quiet architectural strip explaining the Indian student challenge solved by each screen)
 * and AccessibleProgressBar (WCAG AA compliant progress indicator).
 */

'use client';

import React from 'react';
import { MODULE_PROBLEM_SOLVER_BANNERS } from '@/lib/nexus-config';
import { NavigationSection } from '@/lib/nexus-types';

/**
 * Displays an explicit, whisper-quiet architectural strip explaining how the active NEXUS module
 * solves a real Indian student problem along the path from career confusion to career clarity.
 */
export function ProblemSolverBanner({
  section,
}: {
  section: NavigationSection;
}) {
  const info =
    MODULE_PROBLEM_SOLVER_BANNERS[section] ||
    MODULE_PROBLEM_SOLVER_BANNERS.overview;

  return (
    <section
      aria-label={`How ${info.journeyStage} solves your career challenge`}
      className="px-4 py-3 rounded-lg bg-white/[0.02] border border-white/[0.07] grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start"
    >
      <div className="lg:col-span-3">
        <div className="text-[11px] font-mono text-sky-400 font-medium">
          {info.journeyStage}
        </div>
        <div className="text-xs text-slate-400 mt-0.5">
          Student Problem → NEXUS Solution
        </div>
      </div>
      <div className="lg:col-span-4 text-xs text-slate-300 leading-relaxed">
        <strong className="text-amber-300 font-medium">
          Challenge Resolved:
        </strong>{' '}
        {info.studentProblem}
      </div>
      <div className="lg:col-span-5 text-xs text-slate-200 leading-relaxed">
        <strong className="text-sky-300 font-medium">
          How NEXUS Solves It:
        </strong>{' '}
        {info.howNexusSolvesIt}
      </div>
    </section>
  );
}

/**
 * Accessible progress bar with explicit ARIA role, value attributes, and high-contrast track
 * so state is never conveyed by color alone.
 */
export function AccessibleProgressBar({
  label,
  value,
  max = 100,
  colorClass = 'bg-sky-400',
  secondaryValue,
}: {
  label: string;
  value: number;
  max?: number;
  colorClass?: string;
  secondaryValue?: number;
}) {
  const clamped = Math.min(max, Math.max(0, Math.round(value)));
  const secondaryClamped = secondaryValue
    ? Math.min(max - clamped, Math.max(0, Math.round(secondaryValue)))
    : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={max}
      className="w-full h-1.5 bg-white/[0.07] rounded-full overflow-hidden flex"
    >
      <div
        className={`h-full ${colorClass} rounded-full transition-all duration-200 motion-reduce:transition-none`}
        style={{ width: `${(clamped / max) * 100}%` }}
      />
      {secondaryClamped > 0 && (
        <div
          className="h-full bg-amber-400/35 transition-all duration-200 motion-reduce:transition-none"
          style={{ width: `${(secondaryClamped / max) * 100}%` }}
        />
      )}
    </div>
  );
}
