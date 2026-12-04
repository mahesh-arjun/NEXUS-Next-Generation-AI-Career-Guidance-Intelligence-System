'use client';

import React, { useState } from 'react';
import { ArrowRight, Bot, Send } from 'lucide-react';
import {
  NavigationSection,
  NexusAppState,
  RoadmapMilestone,
} from '@/lib/nexus-types';
import {
  calculateCareerReadiness,
  computeSkillGapAnalysis,
  generateWeeklyBriefing,
} from '@/lib/nexus-engine';
import {
  INDIA_ACADEMIC_PATHWAY_MATRIX,
  INDIA_REGIONAL_HUBS,
} from '@/lib/nexus-config';
import {
  AccessibleProgressBar,
  ProblemSolverBanner,
} from './nexus-problem-banner';

export interface OverviewDashboardProps {
  state: NexusAppState;
  onNavigate: (section: NavigationSection) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onQuickAskAgent: (prompt: string) => Promise<void>;
  isAgentBusy: boolean;
}

export function OverviewDashboard({
  state,
  onNavigate,
  onToggleMilestone,
  onQuickAskAgent,
  isAgentBusy,
}: OverviewDashboardProps) {
  const [commandInput, setCommandInput] = useState('');
  const { profile, roadmap, projects, opportunities } = state;

  const readiness = calculateCareerReadiness(profile, roadmap);
  const skillGaps = computeSkillGapAnalysis(profile);
  const weeklyBriefing = generateWeeklyBriefing(profile, roadmap, opportunities);

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    const prompt = commandInput.trim();
    setCommandInput('');
    await onQuickAskAgent(prompt);
    onNavigate('agent');
  };

  return (
    <div className="space-y-6">
      <ProblemSolverBanner section="overview" />

      {/* Continuous Journey Pipeline Banner */}
      <section
        aria-label="Student Career Operating System Summary"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 font-medium">
              <span>CareerSaathi · Personal Career Operating System</span>
              <span aria-hidden="true">·</span>
              <span>
                {profile.isDemoProfile
                  ? 'Interactive Demonstration Profile (Fictional Student Data)'
                  : 'Custom Student Profile Active'}
              </span>
            </div>
            <h1
              className="mt-1 text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight"
              style={{
                fontFamily: 'var(--font-display), sans-serif',
                textWrap: 'balance',
              }}
            >
              Welcome back, {profile.name}
            </h1>
            <p className="mt-1 text-sm text-slate-200 max-w-3xl">
              {profile.academicStage} · {profile.degree} in {profile.branch} (
              {profile.institutionCity}) ·{' '}
              <span className="text-amber-300 font-medium">
                Primary Objective: {profile.primaryTargetCareer}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('discovery')}
              aria-label="Run Career Discovery Assessment"
              className="px-4 py-2.5 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Run Career Discovery
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              aria-label="Compare Career Paths in What-If Simulator"
              className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Compare Career Paths
            </button>
          </div>
        </div>

        {/* Continuous 8-Stage Journey */}
        <div
          role="navigation"
          aria-label="8-Stage Career Clarity Pipeline"
          className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2"
        >
          {[
            {
              step: '01. Discover',
              label: '3 Pathways Mapped',
              target: 'discovery' as NavigationSection,
            },
            {
              step: '02. Analyse',
              label: `${skillGaps.length} Skills Audited`,
              target: 'simulator' as NavigationSection,
            },
            {
              step: '03. Plan',
              label: `${roadmap.length} Milestones`,
              target: 'roadmap' as NavigationSection,
            },
            {
              step: '04. Learn',
              label: `${profile.dailyStudyHours}h/day Schedule`,
              target: 'learning' as NavigationSection,
            },
            {
              step: '05. Build',
              label: `${projects.length} Spec Projects`,
              target: 'projects' as NavigationSection,
            },
            {
              step: '06. Participate',
              label: `${opportunities.length} Opportunities`,
              target: 'opportunities' as NavigationSection,
            },
            {
              step: '07. Apply',
              label: 'Portfolio Evidence',
              target: 'projects' as NavigationSection,
            },
            {
              step: '08. Grow',
              label: `${readiness.overallReadiness}% Readiness`,
              target: 'analytics' as NavigationSection,
            },
          ].map((node) => (
            <button
              key={node.step}
              type="button"
              onClick={() => onNavigate(node.target)}
              aria-label={`${node.step}: ${node.label}`}
              className="p-2.5 rounded-lg bg-[#080C16] hover:bg-slate-900 border border-slate-800/80 text-left transition-colors"
            >
              <span className="block text-[11px] font-mono text-cyan-300">
                {node.step}
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-200 truncate">
                {node.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Prominent AI Command Interface */}
      <form
        onSubmit={handleCommandSubmit}
        aria-label="Quick AI Command Bar"
        className="p-4 rounded-xl bg-[#0F1626] border border-cyan-500/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="flex items-center gap-2.5 text-cyan-300 shrink-0">
          <Bot className="w-5 h-5" aria-hidden="true" />
          <label
            htmlFor="nexus-quick-command"
            className="text-xs font-semibold text-slate-200 whitespace-nowrap"
          >
            NEXUS Core Command:
          </label>
        </div>
        <input
          id="nexus-quick-command"
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder="Ask NEXUS Core: 'What should I accomplish this week?', 'I only have 1.5 hours/day', or 'Compare Embedded vs SDE'..."
          className="flex-1 bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={isAgentBusy}
          aria-label="Submit command to NEXUS Core AI Agent"
          className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isAgentBusy ? 'Analyzing...' : 'Consult NEXUS'}</span>
        </button>
      </form>

      {/* Primary KPI Grid — Tabular Numerals */}
      <section
        aria-label="Key Career Readiness Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-300">
            Career Readiness Indicator (Estimate)
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tabular-nums text-cyan-300">
              {readiness.overallReadiness}%
            </span>
            <span className="text-xs text-slate-300 font-mono tabular-nums">
              Skill Index: {readiness.skillReadiness}%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Weighted across {profile.skills.length} target competencies &
            roadmap milestones.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-300">
            Roadmap Milestone Velocity
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-100">
              {readiness.completedMilestones}/{readiness.totalMilestones}
            </span>
            <span className="text-xs text-emerald-300 font-mono tabular-nums">
              {readiness.milestoneCompletionRate}% Active Score
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Click any milestone below to update completion status in real time.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-300">
            Daily Learning Allocation
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tabular-nums text-amber-300">
              {profile.dailyStudyHours}h/day
            </span>
            <span className="text-xs text-slate-300 font-mono tabular-nums">
              {profile.dailyStudyHours * 7}h/week
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Budget: ₹{profile.monthlyBudgetINR.toLocaleString('en-IN')}/month ·{' '}
            {profile.institutionCity}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-300">
            Highest Priority Skill Gap
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-rose-300">
              +{skillGaps[0]?.gapPercentage ?? 0}%
            </span>
            <span className="text-xs text-slate-300 font-mono tabular-nums">
              {skillGaps[0]?.currentProficiency ?? 0}% →{' '}
              {skillGaps[0]?.targetRequirement ?? 85}%
            </span>
          </div>
          <p
            className="mt-2 text-xs text-slate-200 truncate"
            title={skillGaps[0]?.skillName}
          >
            {skillGaps[0]?.skillName || 'All skills on track'}
          </p>
        </div>
      </section>

      {/* Main Two-Column Intelligence Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: Weekly Intelligence Briefing & Active Milestones */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <section
            aria-label="Weekly Career Intelligence Briefing"
            className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/80 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h2
                  className="text-lg font-semibold text-slate-100"
                  style={{ fontFamily: 'var(--font-display), sans-serif' }}
                >
                  Weekly Career Intelligence Briefing
                </h2>
                <p className="text-xs text-slate-300">
                  Generated from actual roadmap state ·{' '}
                  {weeklyBriefing.generatedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                aria-label="Open full career roadmap"
                className="text-xs text-cyan-300 hover:text-cyan-200 font-medium flex items-center gap-1 whitespace-nowrap"
              >
                <span>Open Full Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-200">
                Top 3 Highest-Priority Weekly Actions
              </h3>
              {weeklyBriefing.topThreePriorityActions.map((act, idx) => (
                <div
                  key={act.title}
                  className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800/90 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-slate-100">
                      0{idx + 1}. {act.title}
                    </div>
                    <p className="text-xs text-slate-300">{act.reason}</p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-cyan-300 shrink-0">
                    ~{act.estimatedHours}h/wk
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-[#080C16] border border-slate-800/80">
                <span className="block text-xs font-semibold text-amber-300">
                  Identified Obstacles & Risks
                </span>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                  {weeklyBriefing.potentialObstacles.map((obs) => (
                    <li key={obs}>• {obs}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3 rounded-lg bg-[#080C16] border border-slate-800/80">
                <span className="block text-xs font-semibold text-cyan-300">
                  Recommended Strategy Adjustments
                </span>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                  {weeklyBriefing.suggestedAdjustments.map((adj) => (
                    <li key={adj}>• {adj}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Interactive Roadmap Quick-Toggle */}
          <section
            aria-label="Active Roadmap Milestones"
            className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/80 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-base font-semibold text-slate-100"
                style={{ fontFamily: 'var(--font-display), sans-serif' }}
              >
                Active Roadmap Milestones (Click to Toggle Status)
              </h2>
              <span className="text-xs text-slate-300 font-mono tabular-nums">
                {readiness.completedMilestones} of {readiness.totalMilestones}{' '}
                Completed
              </span>
            </div>
            <div className="divide-y divide-slate-800/80">
              {roadmap.slice(0, 4).map((ms: RoadmapMilestone) => (
                <div
                  key={ms.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-300">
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
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                      ms.status === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : ms.status === 'In Progress'
                          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                          : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {ms.status}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 5 Cols: Skill-Gap Snapshot & Recommended Projects */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          <section
            aria-label="Skill-Gap Telemetry Overview"
            className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/80 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-base font-semibold text-slate-100"
                style={{ fontFamily: 'var(--font-display), sans-serif' }}
              >
                Skill-Gap Telemetry Overview
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('learning')}
                aria-label="Open Learning Intelligence Study Plan"
                className="text-xs text-cyan-300 hover:text-cyan-200 font-medium whitespace-nowrap"
              >
                Study Plan →
              </button>
            </div>

            <div className="space-y-3">
              {skillGaps.slice(0, 5).map((item) => (
                <div key={item.skillName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium truncate">
                      {item.skillName}
                    </span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {item.currentProficiency}% / {item.targetRequirement}%
                      (Gap: {item.gapPercentage}%)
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
            className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/80 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-base font-semibold text-slate-100"
                style={{ fontFamily: 'var(--font-display), sans-serif' }}
              >
                Recommended Projects & Opportunity Matches
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                aria-label="Explore all career opportunities"
                className="text-xs text-cyan-300 hover:text-cyan-200 font-medium whitespace-nowrap"
              >
                Explore All →
              </button>
            </div>

            <div className="space-y-2.5">
              {projects.slice(0, 2).map((proj) => (
                <div
                  key={proj.id}
                  className="p-3 rounded-lg bg-[#080C16] border border-slate-800/80"
                >
                  <div className="text-[11px] text-cyan-300">
                    Project Studio · {proj.difficulty} · ~{proj.estimatedHours}h
                    · Est. ₹{proj.estimatedCostINR}
                  </div>
                  <div className="text-sm font-medium text-slate-100 mt-0.5">
                    {proj.title}
                  </div>
                </div>
              ))}

              {opportunities.slice(0, 2).map((opp) => (
                <div
                  key={opp.id}
                  className="p-3 rounded-lg bg-[#080C16] border border-slate-800/80"
                >
                  <div className="text-[11px] text-amber-300">
                    {opp.type} · {opp.verificationStatus}
                  </div>
                  <div className="text-sm font-medium text-slate-100 mt-0.5">
                    {opp.name}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {opp.organisation} · {opp.deadline}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* India Academic Entrance Matrix & Regional Tech Hubs */}
      <section
        aria-label="India Academic Pathways and Regional Career Benchmarks"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-5"
      >
        <div>
          <div className="text-xs text-cyan-300 font-medium">
            India Academic & Industry Alignment · Class 10 / 12 / Diploma / B.Tech / Fresher
          </div>
          <h2
            className="text-lg font-bold text-slate-100 mt-0.5"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Indian Entrance Exams, Institutional Pathways & Regional Job Market Benchmarks (INR)
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Maps how Indian students transition across academic milestones into regional R&D and technology hubs. All INR compensation ranges are indicative market estimates, not guaranteed outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {INDIA_ACADEMIC_PATHWAY_MATRIX.map((item) => (
            <div
              key={item.stage}
              className="p-4 rounded-lg bg-[#080C16] border border-slate-800 space-y-2 text-xs"
            >
              <div className="font-semibold text-cyan-300">{item.stage}</div>
              <div>
                <strong className="text-slate-200">Key Entrance / Qualifying Exams:</strong>{' '}
                <span className="text-slate-300">{item.exams.join(' · ')}</span>
              </div>
              <div>
                <strong className="text-slate-200">Target Institutions:</strong>{' '}
                <span className="text-slate-300">
                  {item.collegesAndInstitutions.join(' · ')}
                </span>
              </div>
              <p className="text-slate-300 pt-1 border-t border-slate-800/80">
                {item.strategicOutcome}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          {INDIA_REGIONAL_HUBS.map((hub) => (
            <div
              key={hub.city}
              className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800 space-y-1.5 text-xs"
            >
              <div className="font-semibold text-slate-100">{hub.city}</div>
              <div className="font-mono text-amber-300 text-[11px]">
                Fresher Range: {hub.typicalFresherRangeINR}
              </div>
              <div className="text-slate-300 text-[11px]">
                {hub.keyDomains.join(' · ')}
              </div>
              <div className="text-slate-400 text-[11px]">
                Hubs: {hub.majorInstitutionsAndParks}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
