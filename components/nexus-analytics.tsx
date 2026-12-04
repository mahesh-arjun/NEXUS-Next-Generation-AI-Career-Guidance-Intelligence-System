/**
 * @fileoverview Progress & Competency Analytics module for NEXUS OS.
 * Visualizes skill proficiency vs. benchmarks, weekly planned vs. completed study hours
 * with crisp reference gridlines, and an auditable decision history derived strictly from state.
 */

'use client';

import React from 'react';
import { ENGINE_CONSTANTS } from '@/lib/nexus-config';
import { NexusAppState } from '@/lib/nexus-types';
import {
  calculateCareerReadiness,
  computeSkillGapAnalysis,
} from '@/lib/nexus-engine';
import {
  AccessibleProgressBar,
  ProblemSolverBanner,
} from './nexus-problem-banner';

export interface ProgressAnalyticsModuleProps {
  state: NexusAppState;
  onLogDailyStudy: (day: string, completedHours: number) => void;
}

/**
 * Renders competency gap progress bars, weekly study execution chart, and decision history.
 *
 * @param props - ProgressAnalyticsModuleProps.
 * @returns ProgressAnalyticsModule JSX element.
 */
export function ProgressAnalyticsModule({
  state,
  onLogDailyStudy,
}: ProgressAnalyticsModuleProps) {
  const { profile, roadmap, projects, weeklyActivityHours } = state;
  const readiness = calculateCareerReadiness(profile, roadmap);
  const gaps = computeSkillGapAnalysis(profile);

  const completedProjects = projects.filter(
    (p) => p.status === 'Completed'
  ).length;
  const inProgressProjects = projects.filter(
    (p) => p.status === 'In Progress'
  ).length;

  const totalWeeklyPlanned = weeklyActivityHours.reduce(
    (acc, d) => acc + d.plannedHours,
    0
  );
  const totalWeeklyCompleted = weeklyActivityHours.reduce(
    (acc, d) => acc + d.completedHours,
    0
  );

  return (
    <div className="space-y-7">
      {/* Header + Unified 3-Column KPI Strip */}
      <section
        aria-label="Competency and Execution Summary"
        className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
      >
        <div className="p-6 border-b border-white/[0.07]">
          <div className="text-xs text-sky-400 font-medium">
            Authentic Progress Telemetry · Derived Strictly from Stored State
          </div>
          <h2 className="text-xl font-bold text-slate-50 mt-1">
            Competency & Execution Analytics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            All visualizations reflect your stored skill proficiencies, roadmap
            milestone states, and logged weekly study hours.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07]">
          <div className="p-6">
            <span className="text-xs text-slate-400">
              Overall Readiness Score
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-sky-400 mt-1.5">
              {readiness.overallReadiness}%
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              65% Skill Proficiency Weight + 35% Milestone Velocity
            </p>
          </div>

          <div className="p-6">
            <span className="text-xs text-slate-400">
              Weekly Study Execution
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-emerald-400 mt-1.5">
              {totalWeeklyCompleted.toFixed(1)}h{' '}
              <span className="text-lg text-slate-500">
                / {totalWeeklyPlanned.toFixed(1)}h
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              {Math.round(
                (totalWeeklyCompleted / Math.max(1, totalWeeklyPlanned)) * 100
              )}
              % weekly schedule adherence
            </p>
          </div>

          <div className="p-6">
            <span className="text-xs text-slate-400">
              Portfolio Project Status
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-amber-300 mt-1.5">
              {completedProjects} Done · {inProgressProjects} Active
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              Out of {projects.length} total architected project specs
            </p>
          </div>
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-label="Skill Proficiency vs Target Benchmark"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-5"
        >
          <h3 className="text-base font-semibold text-slate-50">
            Skill Proficiency vs. Target Career Requirement
          </h3>
          {profile.skills.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No skills recorded yet. Add skills in Settings & Memory to view
              proficiency analytics.
            </div>
          ) : (
            <div className="space-y-4">
              {gaps.map((g) => (
                <div key={g.skillName} className="space-y-1.5">
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="text-slate-200 font-medium truncate">
                      {g.skillName}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400 shrink-0">
                      Current:{' '}
                      <span className="text-slate-100">
                        {g.currentProficiency}%
                      </span>{' '}
                      · Target: {g.targetRequirement}%
                    </span>
                  </div>
                  <AccessibleProgressBar
                    label={`${g.skillName}: current ${g.currentProficiency}%, target ${g.targetRequirement}%`}
                    value={g.currentProficiency}
                    secondaryValue={g.gapPercentage}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          aria-label="Weekly Study Hours Planned vs Completed"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-50">
                Weekly Study Hours (Planned vs. Completed)
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Click +0.5h beneath any day to log study progress
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-xs bg-white/15 inline-block"
                />
                Planned
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-xs bg-sky-400 inline-block"
                />
                Completed
              </span>
            </div>
          </div>

          <div className="relative pt-2">
            {/* Subtle horizontal reference gridlines */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-2 h-36 flex flex-col justify-between pointer-events-none"
            >
              {[4, 2, 0].map((mark) => (
                <div
                  key={mark}
                  className="border-b border-dashed border-white/[0.06] w-full flex justify-end"
                >
                  <span className="text-[10px] font-mono text-slate-600 -mt-3">
                    {mark}h
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2 items-end relative z-10">
              {weeklyActivityHours.map((item) => {
                const maxH = ENGINE_CONSTANTS.ANALYTICS_MAX_DAILY_CHART_HOURS;
                const plannedPct = Math.min(
                  100,
                  (item.plannedHours / maxH) * 100
                );
                const completedPct = Math.min(
                  100,
                  (item.completedHours / maxH) * 100
                );
                return (
                  <div
                    key={item.day}
                    className="flex flex-col items-center space-y-2.5"
                  >
                    <div
                      role="img"
                      aria-label={`${item.day}: ${item.completedHours} hours completed out of ${item.plannedHours} hours planned`}
                      className="w-full flex items-end justify-center gap-1.5 h-36 px-1"
                    >
                      <div
                        className="w-3 bg-white/15 rounded-t-sm transition-all duration-200"
                        style={{ height: `${plannedPct}%` }}
                      />
                      <div
                        className="w-3 bg-sky-400 rounded-t-sm transition-all duration-200"
                        style={{ height: `${completedPct}%` }}
                      />
                    </div>
                    <div className="text-center">
                      <span className="block text-xs font-medium text-slate-200">
                        {item.day}
                      </span>
                      <span className="block text-[11px] font-mono tabular-nums text-sky-400">
                        {item.completedHours}h
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={`Log 0.5 study hours for ${item.day}`}
                      onClick={() =>
                        onLogDailyStudy(
                          item.day,
                          Number(
                            (
                              item.completedHours +
                              ENGINE_CONSTANTS.DAILY_STUDY_LOG_INCREMENT
                            ).toFixed(1)
                          )
                        )
                      }
                      className="px-2 py-1 text-[10px] font-mono bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 rounded-md border border-white/[0.09] transition-colors"
                    >
                      +0.5h
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Decision & Milestone Audit Log */}
      <section
        aria-label="Adaptive Career Memory and Decision Audit Log"
        className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-4"
      >
        <h3 className="text-base font-semibold text-slate-50">
          Adaptive Career Memory & Decision Audit Log
        </h3>
        <div className="divide-y divide-white/[0.06] text-xs">
          {state.decisionHistory.map((d, idx) => (
            <div
              key={idx}
              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <span className="font-medium text-slate-100">{d.action}</span>
                <p className="text-slate-400 mt-0.5">{d.rationale}</p>
              </div>
              <span className="font-mono tabular-nums text-slate-500 shrink-0">
                {d.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>

      <ProblemSolverBanner section="analytics" />
    </div>
  );
}
