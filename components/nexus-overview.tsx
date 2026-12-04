/**
 * @fileoverview Overview Command Center dashboard for NEXUS OS.
 * Orchestrates the student hero, circular readiness gauge, 8-stage clarity pipeline,
 * quick AI command bar, unified KPI strip, intelligence grid, and India benchmarks.
 */

'use client';

import React, { useMemo, useState } from 'react';
import { Bot, FileDown, Send } from 'lucide-react';
import { NavigationSection, NexusAppState } from '@/lib/nexus-types';
import {
  calculateCareerReadiness,
  computeSkillGapAnalysis,
  formatCareerDossierMarkdown,
  generateWeeklyBriefing,
} from '@/lib/nexus-engine';
import { ENGINE_CONSTANTS } from '@/lib/nexus-config';
import { downloadTextFile } from '@/lib/utils';
import { ProblemSolverBanner } from './nexus-problem-banner';
import { ReadinessGauge } from './nexus-readiness-gauge';
import { OverviewIntelligenceGrid } from './nexus-overview-briefing';
import { IndiaAcademicAndRegionalBenchmarks } from './nexus-india-benchmarks';

export interface OverviewDashboardProps {
  state: NexusAppState;
  onNavigate: (section: NavigationSection) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onQuickAskAgent: (prompt: string) => Promise<void>;
  isAgentBusy: boolean;
}

/**
 * Renders the primary NEXUS Overview Command Center.
 *
 * @param props - OverviewDashboardProps containing application state and navigation callbacks.
 * @returns Overview dashboard JSX element.
 */
export function OverviewDashboard({
  state,
  onNavigate,
  onToggleMilestone,
  onQuickAskAgent,
  isAgentBusy,
}: OverviewDashboardProps) {
  const [commandInput, setCommandInput] = useState('');
  const { profile, roadmap, projects, opportunities } = state;

  const readiness = useMemo(
    () => calculateCareerReadiness(profile, roadmap),
    [profile, roadmap]
  );
  const skillGaps = useMemo(
    () => computeSkillGapAnalysis(profile),
    [profile]
  );
  const weeklyBriefing = useMemo(
    () => generateWeeklyBriefing(profile, roadmap, opportunities),
    [profile, roadmap, opportunities]
  );

  const pipelineStages: {
    step: string;
    label: string;
    target: NavigationSection;
  }[] = [
    { step: '01. Discover', label: '3 Pathways Mapped', target: 'discovery' },
    {
      step: '02. Analyse',
      label: `${skillGaps.length} Skills Audited`,
      target: 'simulator',
    },
    {
      step: '03. Plan',
      label: `${roadmap.length} Milestones`,
      target: 'roadmap',
    },
    {
      step: '04. Learn',
      label: `${profile.dailyStudyHours}h/day Schedule`,
      target: 'learning',
    },
    {
      step: '05. Build',
      label: `${projects.length} Spec Projects`,
      target: 'projects',
    },
    {
      step: '06. Participate',
      label: `${opportunities.length} Opportunities`,
      target: 'opportunities',
    },
    { step: '07. Apply', label: 'Portfolio Evidence', target: 'projects' },
    {
      step: '08. Grow',
      label: `${readiness.overallReadiness}% Readiness`,
      target: 'analytics',
    },
  ];

  const handleDownloadDossier = () => {
    downloadTextFile(
      formatCareerDossierMarkdown(state),
      `nexus_career_dossier_${profile.name.replace(/\s+/g, '_')}.md`,
      'text/markdown'
    );
  };

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    const prompt = commandInput.trim();
    setCommandInput('');
    await onQuickAskAgent(prompt);
    onNavigate('agent');
  };

  return (
    <div className="space-y-7">
      <section
        aria-label="Student Career Operating System Summary"
        className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
      >
        <div className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="text-sky-400 font-medium">
                CareerSaathi · Personal Career Operating System
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {profile.isDemoProfile
                  ? 'Interactive Demonstration Profile (Fictional Student Data)'
                  : 'Custom Student Profile Active'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight text-balance">
              Welcome back, {profile.name}
            </h1>

            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {profile.academicStage} · {profile.degree} in {profile.branch} (
              {profile.institutionCity}) ·{' '}
              <span className="text-slate-100 font-medium">
                Primary Objective: {profile.primaryTargetCareer}
              </span>
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                aria-label="Compare Career Paths in What-If Simulator"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Compare Career Paths
              </button>
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                aria-label="Run Career Discovery Assessment"
                className="px-4 py-2 text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Run Career Discovery
              </button>
              <button
                type="button"
                onClick={handleDownloadDossier}
                aria-label="Download Student Career Dossier as Markdown"
                className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors duration-150 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <FileDown
                  className="w-3.5 h-3.5 text-sky-400"
                  aria-hidden="true"
                />
                <span>Export Career Dossier (.md)</span>
              </button>
            </div>
          </div>

          <ReadinessGauge readiness={readiness} />
        </div>

        <div
          role="navigation"
          aria-label="8-Stage Career Clarity Pipeline"
          className="border-t border-white/[0.07] bg-white/[0.015] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06]"
        >
          {pipelineStages.map((node) => (
            <button
              key={node.step}
              type="button"
              onClick={() => onNavigate(node.target)}
              aria-label={`${node.step}: ${node.label}`}
              className="px-3.5 py-3 hover:bg-white/[0.04] text-left transition-colors duration-150 group"
            >
              <span className="block text-[11px] font-mono text-sky-400 group-hover:text-sky-300">
                {node.step}
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-300 group-hover:text-slate-100 truncate">
                {node.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <form
        onSubmit={handleCommandSubmit}
        aria-label="Quick AI Command Bar"
        className="p-2 pl-4 rounded-xl bg-[#10141E] border border-white/[0.1] focus-within:border-sky-400/60 transition-colors flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="flex items-center gap-2.5 text-sky-400 shrink-0 pt-1.5 sm:pt-0">
          <Bot className="w-4 h-4" aria-hidden="true" />
          <label
            htmlFor="nexus-quick-command"
            className="text-xs font-semibold text-slate-200 whitespace-nowrap"
          >
            NEXUS Core Command
          </label>
        </div>
        <input
          id="nexus-quick-command"
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder="Ask NEXUS Core: 'What should I accomplish this week?', 'I only have 1.5 hours/day', or 'Compare Embedded vs SDE'..."
          className="flex-1 bg-transparent px-2 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isAgentBusy}
          aria-label="Submit command to NEXUS Core AI Agent"
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg flex items-center justify-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isAgentBusy ? 'Analyzing...' : 'Consult NEXUS'}</span>
        </button>
      </form>

      <section
        aria-label="Key Career Readiness Metrics"
        className="rounded-xl bg-[#10141E] border border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07]"
      >
        <div className="p-5">
          <span className="text-xs text-slate-400">
            Career Readiness Indicator (Estimate)
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-sky-400">
              {readiness.overallReadiness}%
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              Skills {readiness.skillReadiness}%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Weighted across {profile.skills.length} competencies & roadmap
            milestones.
          </p>
        </div>

        <div className="p-5">
          <span className="text-xs text-slate-400">
            Roadmap Milestone Velocity
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-50">
              {readiness.completedMilestones}/{readiness.totalMilestones}
            </span>
            <span className="text-xs text-emerald-400 font-mono tabular-nums">
              {readiness.milestoneCompletionRate}% Active
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Toggle any milestone below to recalculate readiness live.
          </p>
        </div>

        <div className="p-5">
          <span className="text-xs text-slate-400">
            Daily Learning Allocation
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-amber-300">
              {profile.dailyStudyHours}h/day
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {profile.dailyStudyHours * ENGINE_CONSTANTS.DAYS_PER_WEEK}h/week
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Budget: ₹{profile.monthlyBudgetINR.toLocaleString('en-IN')}/mo ·{' '}
            {profile.institutionCity}
          </p>
        </div>

        <div className="p-5">
          <span className="text-xs text-slate-400">
            Highest Priority Skill Gap
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-rose-400">
              +{skillGaps[0]?.gapPercentage ?? 0}%
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {skillGaps[0]?.currentProficiency ?? 0}% →{' '}
              {skillGaps[0]?.targetRequirement ?? 85}%
            </span>
          </div>
          <p
            className="mt-2 text-xs text-slate-200 truncate font-medium"
            title={skillGaps[0]?.skillName}
          >
            {skillGaps[0]?.skillName || 'All skills on track'}
          </p>
        </div>
      </section>

      <OverviewIntelligenceGrid
        weeklyBriefing={weeklyBriefing}
        readiness={readiness}
        roadmap={roadmap}
        skillGaps={skillGaps}
        projects={projects}
        opportunities={opportunities}
        onNavigate={onNavigate}
        onToggleMilestone={onToggleMilestone}
      />

      <IndiaAcademicAndRegionalBenchmarks />
      <ProblemSolverBanner section="overview" />
    </div>
  );
}
