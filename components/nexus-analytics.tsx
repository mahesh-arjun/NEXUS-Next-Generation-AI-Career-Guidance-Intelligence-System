/**
 * @fileoverview Progress & Competency Analytics module for NEXUS OS.
 * Visualizes skill proficiency vs. benchmarks, weekly planned vs. completed study hours,
 * and an auditable decision history derived strictly from stored state.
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
 * Renders competency gap progress bars, weekly study execution bars, and decision history.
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
    <div className="space-y-6">
      <ProblemSolverBanner section="analytics" />

      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90">
        <div className="text-xs text-cyan-300 font-medium">
          Authentic Progress Telemetry · Derived Strictly from Stored
          Application State
        </div>
        <h2
          className="text-xl font-bold text-slate-100 mt-1"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Competency & Execution Analytics
        </h2>
        <p className="text-xs text-slate-300 mt-0.5">
          All visualizations reflect your real stored skill proficiencies,
          roadmap milestone states, and logged weekly study hours.
        </p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-300">
            Overall Readiness Score
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-cyan-300 mt-1">
            {readiness.overallReadiness}%
          </div>
          <p className="text-xs text-slate-300 mt-1">
            65% Skill Proficiency Weight + 35% Milestone Velocity
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-300">Weekly Study Execution</span>
          <div className="text-3xl font-bold font-mono tabular-nums text-emerald-300 mt-1">
            {totalWeeklyCompleted.toFixed(1)}h / {totalWeeklyPlanned.toFixed(1)}
            h
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {Math.round(
              (totalWeeklyCompleted / Math.max(1, totalWeeklyPlanned)) * 100
            )}
            % weekly schedule adherence
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-300">
            Portfolio Project Status
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-amber-300 mt-1">
            {completedProjects} Done · {inProgressProjects} Active
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Out of {projects.length} total architected project specs
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-label="Skill Proficiency vs Target Benchmark"
          className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
        >
          <h3
            className="text-base font-semibold text-slate-100"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Skill Proficiency vs. Target Career Requirement
          </h3>
          {profile.skills.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-300">
              No skills recorded yet. Add skills in Settings & Memory to view
              proficiency analytics.
            </div>
          ) : (
            <div className="space-y-3">
              {gaps.map((g) => (
                <div key={g.skillName} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">
                      {g.skillName}
                    </span>
                    <span className="font-mono tabular-nums text-slate-300">
                      Current: {g.currentProficiency}% · Target:{' '}
                      {g.targetRequirement}%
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
          className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3
              className="text-base font-semibold text-slate-100"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              Weekly Study Hours (Planned vs. Completed)
            </h3>
            <span className="text-xs text-slate-300">
              Click +0.5h to log today&apos;s study
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 pt-2 items-end h-48">
            {weeklyActivityHours.map((item) => {
              const maxH = ENGINE_CONSTANTS.ANALYTICS_MAX_DAILY_CHART_HOURS;
              const plannedPct = Math.min(100, (item.plannedHours / maxH) * 100);
              const completedPct = Math.min(
                100,
                (item.completedHours / maxH) * 100
              );
              return (
                <div
                  key={item.day}
                  className="flex flex-col items-center justify-end h-full space-y-2"
                >
                  <div
                    role="img"
                    aria-label={`${item.day}: ${item.completedHours} hours completed out of ${item.plannedHours} hours planned`}
                    className="w-full flex items-end justify-center gap-1 h-32 bg-[#080C16] p-1.5 rounded-lg border border-slate-800/80"
                  >
                    <div
                      className="w-3 bg-slate-700 rounded-sm transition-all"
                      style={{ height: `${plannedPct}%` }}
                    />
                    <div
                      className="w-3 bg-cyan-400 rounded-sm transition-all"
                      style={{ height: `${completedPct}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <span className="block text-xs font-medium text-slate-200">
                      {item.day}
                    </span>
                    <span className="block text-[11px] font-mono tabular-nums text-cyan-300">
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
                    className="px-2 py-0.5 text-[10px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-100 rounded border border-slate-700"
                  >
                    +0.5h
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Decision & Milestone Audit Log */}
      <section
        aria-label="Adaptive Career Memory and Decision Audit Log"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3"
      >
        <h3
          className="text-base font-semibold text-slate-100"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Adaptive Career Memory & Decision Audit Log
        </h3>
        <div className="divide-y divide-slate-800/80 text-xs">
          {state.decisionHistory.map((d, idx) => (
            <div
              key={idx}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <span className="font-semibold text-slate-100">{d.action}</span>
                <p className="text-slate-300 mt-0.5">{d.rationale}</p>
              </div>
              <span className="font-mono text-slate-300 shrink-0">
                {d.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
