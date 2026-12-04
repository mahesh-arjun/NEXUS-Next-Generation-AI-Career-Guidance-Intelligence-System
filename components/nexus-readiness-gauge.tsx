/**
 * @fileoverview Circular SVG Career Readiness Gauge sub-component for the NEXUS Overview Hero.
 * Displays overall readiness percentage alongside skill and milestone completion sub-metrics.
 */

'use client';

import React from 'react';
import { CareerReadinessSummary } from '@/lib/nexus-types';

const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export interface ReadinessGaugeProps {
  readiness: CareerReadinessSummary;
}

/**
 * Renders an accessible circular SVG readiness gauge with tabular telemetry breakdown.
 *
 * @param props - ReadinessGaugeProps containing computed readiness summary.
 * @returns Circular readiness gauge JSX element.
 */
export function ReadinessGauge({ readiness }: ReadinessGaugeProps) {
  const ringOffset =
    RING_CIRCUMFERENCE -
    (readiness.overallReadiness / 100) * RING_CIRCUMFERENCE;

  return (
    <div className="flex items-center gap-5 lg:pl-6 lg:border-l border-white/[0.07] shrink-0">
      <div className="relative w-24 h-24 shrink-0">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full -rotate-90"
          role="img"
          aria-label={`Overall career readiness ${readiness.overallReadiness} percent`}
        >
          <circle
            cx="50"
            cy="50"
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="7"
          />
          <circle
            cx="50"
            cy="50"
            r={RING_RADIUS}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={ringOffset}
            className="transition-all duration-300 motion-reduce:transition-none"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold font-mono tabular-nums text-slate-50">
            {readiness.overallReadiness}%
          </span>
          <span className="text-[10px] text-slate-400">Readiness</span>
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="text-slate-400">Readiness Breakdown</div>
        <div className="font-mono tabular-nums text-slate-200">
          Skill Index:{' '}
          <span className="text-sky-400 font-semibold">
            {readiness.skillReadiness}%
          </span>
        </div>
        <div className="font-mono tabular-nums text-slate-200">
          Milestones:{' '}
          <span className="text-emerald-400 font-semibold">
            {readiness.completedMilestones}/{readiness.totalMilestones}
          </span>
        </div>
        <div className="text-[11px] text-slate-400">Indicative Estimate</div>
      </div>
    </div>
  );
}
