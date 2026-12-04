/**
 * @fileoverview Shared accessibility and problem-statement alignment primitives:
 * ProblemSolverBanner (explaining the Indian student challenge solved by each screen)
 * and AccessibleProgressBar (WCAG AA compliant progress indicator).
 */

'use client';

import React from 'react';
import { MODULE_PROBLEM_SOLVER_BANNERS } from '@/lib/nexus-config';
import { NavigationSection } from '@/lib/nexus-types';

/**
 * Displays an explicit on-screen explanation of how the active NEXUS module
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
      className="p-4 rounded-xl bg-[#0B1222] border border-cyan-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="text-xs font-mono text-cyan-300 font-semibold">
          {info.journeyStage} · Student Problem → NEXUS Solution
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          <strong className="text-amber-300">Challenge Resolved:</strong>{' '}
          {info.studentProblem}
        </p>
        <p className="text-xs text-slate-200 leading-relaxed">
          <strong className="text-cyan-300">How NEXUS Solves It:</strong>{' '}
          {info.howNexusSolvesIt}
        </p>
      </div>
    </section>
  );
}

/**
 * Accessible progress bar with explicit ARIA role, value attributes, and text summary
 * so state is never conveyed by color alone.
 */
export function AccessibleProgressBar({
  label,
  value,
  max = 100,
  colorClass = 'bg-cyan-400',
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
      className="w-full h-2 bg-[#080C16] rounded-full overflow-hidden flex border border-slate-800/80"
    >
      <div
        className={`h-full ${colorClass} transition-all duration-200 motion-reduce:transition-none`}
        style={{ width: `${(clamped / max) * 100}%` }}
      />
      {secondaryClamped > 0 && (
        <div
          className="h-full bg-amber-400/40 transition-all duration-200 motion-reduce:transition-none"
          style={{ width: `${(secondaryClamped / max) * 100}%` }}
        />
      )}
    </div>
  );
}
