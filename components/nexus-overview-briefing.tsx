/**
 * @fileoverview Main 12-column Overview Intelligence Grid sub-component for NEXUS OS.
 * Displays the Weekly Career Intelligence Briefing, Active Roadmap Milestones,
 * Skill-Gap Telemetry bars, and Recommended Projects & Opportunity Matches.
 */

'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CareerReadinessSummary,
  NavigationSection,
  OpportunityRecord,
  ProjectSpecification,
  RoadmapMilestone,
  SkillGapItem,
  WeeklyBriefingReport,
} from '@/lib/nexus-types';
import { AccessibleProgressBar } from './nexus-problem-banner';

export interface OverviewIntelligenceGridProps {
  weeklyBriefing: WeeklyBriefingReport;
  readiness: CareerReadinessSummary;
  roadmap: RoadmapMilestone[];
  skillGaps: SkillGapItem[];
  projects: ProjectSpecification[];
  opportunities: OpportunityRecord[];
  onNavigate: (section: NavigationSection) => void;
  onToggleMilestone: (milestoneId: string) => void;
}

/**
 * Renders the 2-column intelligence breakdown below the Overview KPI strip.
 *
 * @param props - OverviewIntelligenceGridProps.
 * @returns 12-column responsive intelligence grid JSX element.
 */
export function OverviewIntelligenceGrid({
  weeklyBriefing,
  readiness,
  roadmap,
  skillGaps,
  projects,
  opportunities,
  onNavigate,
  onToggleMilestone,
}: OverviewIntelligenceGridProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-6">
        <section
          aria-label="Weekly Career Intelligence Briefing"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-5"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-50">
                Weekly Career Intelligence Briefing
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Synthesized from live roadmap state ·{' '}
                <span className="font-mono">{weeklyBriefing.generatedAt}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              aria-label="Open full career roadmap"
              className="text-xs text-sky-400 hover:text-sky-300 font-medium flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Open Full Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div>
            <h3 className="text-xs font-medium text-slate-400 mb-2">
              Top 3 Highest-Priority Weekly Actions
            </h3>
            <div className="divide-y divide-white/[0.06]">
              {weeklyBriefing.topThreePriorityActions.map((act, idx) => (
                <div
                  key={act.title}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-sm font-medium text-slate-100">
                      <span className="font-mono text-sky-400 mr-2">
                        0{idx + 1}.
                      </span>
                      {act.title}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed pl-7">
                      {act.reason}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
                    ~{act.estimatedHours}h/wk
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/[0.07]">
            <div>
              <span className="block text-xs font-semibold text-amber-300">
                Identified Obstacles & Risks
              </span>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                {weeklyBriefing.potentialObstacles.map((obs) => (
                  <li key={obs} className="flex gap-2">
                    <span className="text-slate-600" aria-hidden="true">
                      –
                    </span>
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="block text-xs font-semibold text-sky-300">
                Recommended Strategy Adjustments
              </span>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                {weeklyBriefing.suggestedAdjustments.map((adj) => (
                  <li key={adj} className="flex gap-2">
                    <span className="text-slate-600" aria-hidden="true">
                      –
                    </span>
                    <span>{adj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section
          aria-label="Active Roadmap Milestones"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-50">
              Active Roadmap Milestones
            </h2>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {readiness.completedMilestones} of {readiness.totalMilestones}{' '}
              Completed
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {roadmap.slice(0, 4).map((ms: RoadmapMilestone) => (
              <div
                key={ms.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span>{ms.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ms.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {ms.estimatedDurationWeeks} wks
                    </span>
                  </div>
                  <div className="text-sm font-medium text-slate-100 truncate">
                    {ms.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMilestone(ms.id)}
                  aria-label={`Toggle status for ${ms.title}. Current status: ${ms.status}`}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 border ${
                    ms.status === 'Completed'
                      ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                      : ms.status === 'In Progress'
                        ? 'bg-sky-500/12 text-sky-300 border-sky-500/30 hover:bg-sky-500/20'
                        : 'bg-white/[0.04] text-slate-300 border-white/[0.1] hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {ms.status}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <section
          aria-label="Skill-Gap Telemetry Overview"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-50">
              Skill-Gap Telemetry
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('learning')}
              aria-label="Open Learning Intelligence Study Plan"
              className="text-xs text-sky-400 hover:text-sky-300 font-medium whitespace-nowrap"
            >
              Study Plan →
            </button>
          </div>

          <div className="space-y-4">
            {skillGaps.slice(0, 5).map((item) => (
              <div key={item.skillName} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-200 font-medium truncate">
                    {item.skillName}
                  </span>
                  <span className="font-mono tabular-nums text-slate-400 shrink-0">
                    <span className="text-slate-100">
                      {item.currentProficiency}%
                    </span>{' '}
                    / {item.targetRequirement}%{' '}
                    <span className="text-amber-300">
                      (+{item.gapPercentage}%)
                    </span>
                  </span>
                </div>
                <AccessibleProgressBar
                  label={`${item.skillName} proficiency ${item.currentProficiency}% of ${item.targetRequirement}% target`}
                  value={item.currentProficiency}
                  secondaryValue={item.gapPercentage}
                />
              </div>
            ))}
          </div>
        </section>

        <section
          aria-label="Recommended Projects and Opportunity Matches"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-50">
              Projects & Opportunity Matches
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              aria-label="Explore all career opportunities"
              className="text-xs text-sky-400 hover:text-sky-300 font-medium whitespace-nowrap"
            >
              Explore All →
            </button>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {projects.slice(0, 2).map((proj) => (
              <div key={proj.id} className="py-3 first:pt-0 space-y-1">
                <div className="text-[11px] text-sky-400 font-mono tabular-nums">
                  Project Studio · {proj.difficulty} · ~{proj.estimatedHours}h ·
                  Est. ₹{proj.estimatedCostINR}
                </div>
                <div className="text-sm font-medium text-slate-100">
                  {proj.title}
                </div>
              </div>
            ))}

            {opportunities.slice(0, 2).map((opp) => (
              <div key={opp.id} className="py-3 last:pb-0 space-y-1">
                <div className="text-[11px] text-amber-300 font-mono">
                  {opp.type} · {opp.verificationStatus}
                </div>
                <div className="text-sm font-medium text-slate-100">
                  {opp.name}
                </div>
                <div className="text-xs text-slate-400">
                  {opp.organisation} · {opp.deadline}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
