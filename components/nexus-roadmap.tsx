/**
 * @fileoverview Dynamic Career Roadmap module for NEXUS OS.
 * Renders interactive timeline milestones, phase filters, target career switching,
 * and custom milestone creation while preserving completed milestones.
 */

'use client';

import React, { useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import {
  ROADMAP_PHASE_FILTERS,
  SUPPORTED_CAREER_TARGETS,
} from '@/lib/nexus-config';
import { RoadmapMilestone, StudentProfile } from '@/lib/nexus-types';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface RoadmapIntelligenceModuleProps {
  profile: StudentProfile;
  roadmap: RoadmapMilestone[];
  onUpdateMilestoneStatus: (
    id: string,
    status: RoadmapMilestone['status']
  ) => void;
  onAddMilestone: (ms: RoadmapMilestone) => void;
  onSwitchCareerTarget: (career: string) => void;
  onRecalculateWithAI: () => Promise<void>;
  isRecalculating: boolean;
}

/**
 * Interactive career roadmap timeline and milestone manager.
 *
 * @param props - RoadmapIntelligenceModuleProps.
 * @returns Roadmap module JSX element.
 */
export function RoadmapIntelligenceModule({
  profile,
  roadmap,
  onUpdateMilestoneStatus,
  onAddMilestone,
  onSwitchCareerTarget,
  onRecalculateWithAI,
  isRecalculating,
}: RoadmapIntelligenceModuleProps) {
  const [phaseFilter, setPhaseFilter] = useState<string>('All');
  const [newTitle, setNewTitle] = useState('');
  const [newOutcome, setNewOutcome] = useState('');
  const [newPhase, setNewPhase] =
    useState<RoadmapMilestone['phase']>('Short-Term (0-3 Months)');
  const [formError, setFormError] = useState('');

  const filtered =
    phaseFilter === 'All'
      ? roadmap
      : roadmap.filter((m) => m.phase === phaseFilter);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newOutcome.trim()) {
      setFormError('Both Milestone Title and Measurable Outcome are required.');
      return;
    }
    setFormError('');
    onAddMilestone({
      id: `ms-custom-${Date.now()}`,
      phase: newPhase,
      category: 'Technical Skill',
      title: newTitle.trim(),
      description: `Custom student milestone aligned with ${profile.primaryTargetCareer}.`,
      priority: 'High',
      estimatedDurationWeeks: 3,
      prerequisites: [],
      status: 'Not Started',
      measurableOutcome: newOutcome.trim(),
      relatedCareer: profile.primaryTargetCareer,
    });
    setNewTitle('');
    setNewOutcome('');
  };

  return (
    <div className="space-y-7">
      <section
        aria-label="Roadmap Target Career Control"
        className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="space-y-1">
          <div className="text-xs text-sky-400 font-medium">
            Dynamic Career Roadmap · Preserves Completed Milestones on Switch
          </div>
          <h2 className="text-xl font-bold text-slate-50">
            Target Pathway: {profile.primaryTargetCareer}
          </h2>
          <p className="text-xs text-slate-400">
            Current Position: {profile.academicStage} ({profile.branch}) · Study
            Pace:{' '}
            <span className="font-mono tabular-nums text-slate-200">
              {profile.dailyStudyHours}h/day
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/[0.03] border border-white/[0.08] rounded-lg">
            {SUPPORTED_CAREER_TARGETS.map((career) => (
              <button
                key={career}
                type="button"
                aria-pressed={profile.primaryTargetCareer === career}
                onClick={() => onSwitchCareerTarget(career)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  profile.primaryTargetCareer === career
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {career}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={isRecalculating}
            onClick={onRecalculateWithAI}
            aria-label="Recalculate roadmap timeline"
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/[0.1] flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <RefreshCw
              aria-hidden="true"
              className={`w-3.5 h-3.5 text-sky-400 ${isRecalculating ? 'animate-spin' : ''}`}
            />
            <span>Recalculate Timeline</span>
          </button>
        </div>
      </section>

      {/* Phase Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter roadmap by timeline phase"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#10141E] border border-white/[0.08] rounded-lg"
        >
          {ROADMAP_PHASE_FILTERS.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={phaseFilter === p}
              onClick={() => setPhaseFilter(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                phaseFilter === p
                  ? 'bg-white/[0.1] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-400">
          Showing {filtered.length} of {roadmap.length} milestones
        </span>
      </div>

      {/* Single-Elevation Hairline Milestone List */}
      <div
        className="rounded-xl bg-[#10141E] border border-white/[0.08] divide-y divide-white/[0.07]"
        role="list"
        aria-label="Roadmap milestones"
      >
        {filtered.map((ms, index) => (
          <div
            key={ms.id}
            role="listitem"
            className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:bg-white/[0.015] transition-colors"
          >
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-mono text-sky-400 font-medium">
                  0{index + 1}.
                </span>
                <span>{ms.phase}</span>
                <span aria-hidden="true">·</span>
                <span>{ms.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">Priority: {ms.priority}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Est. {ms.estimatedDurationWeeks} weeks
                </span>
              </div>

              <h3 className="text-base font-semibold text-slate-50">
                {ms.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {ms.description}
              </p>

              <div className="pt-1 text-xs text-slate-400">
                <strong className="text-slate-200 font-medium">
                  Measurable Outcome:
                </strong>{' '}
                {ms.measurableOutcome}
              </div>
              {ms.prerequisites.length > 0 && (
                <div className="text-xs text-slate-400">
                  <strong className="text-slate-300 font-medium">
                    Prerequisites:
                  </strong>{' '}
                  {ms.prerequisites.join(' · ')}
                </div>
              )}
            </div>

            <div
              role="group"
              aria-label={`Set completion status for ${ms.title}`}
              className="inline-flex items-center gap-1 p-1 bg-[#090C12] border border-white/[0.08] rounded-lg shrink-0 self-start lg:self-center"
            >
              {(['Not Started', 'In Progress', 'Completed'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={ms.status === st}
                    onClick={() => onUpdateMilestoneStatus(ms.id, st)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      ms.status === st
                        ? st === 'Completed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : st === 'In Progress'
                            ? 'bg-sky-500/20 text-sky-300'
                            : 'bg-white/[0.12] text-white'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Milestone Form */}
      <form
        onSubmit={handleAddCustom}
        aria-label="Add Custom Career Milestone"
        className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-4"
      >
        <h3 className="text-sm font-semibold text-slate-100">
          Add Custom Career Milestone
        </h3>
        {formError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-rose-500/12 border border-rose-500/30 text-xs text-rose-300"
          >
            {formError}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="ms-title"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Milestone Title
            </label>
            <input
              id="ms-title"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Complete NPTEL Microprocessors Course"
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="ms-outcome"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Measurable Outcome
            </label>
            <input
              id="ms-outcome"
              type="text"
              value={newOutcome}
              onChange={(e) => setNewOutcome(e.target.value)}
              placeholder="e.g., Pass proctored exam & push lab repo"
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="ms-phase"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Timeline Phase
            </label>
            <select
              id="ms-phase"
              value={newPhase}
              onChange={(e) =>
                setNewPhase(e.target.value as RoadmapMilestone['phase'])
              }
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
            >
              <option value="Short-Term (0-3 Months)">
                Short-Term (0-3 Months)
              </option>
              <option value="Medium-Term (3-9 Months)">
                Medium-Term (3-9 Months)
              </option>
              <option value="Long-Term (9-18 Months)">
                Long-Term (9-18 Months)
              </option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          aria-label="Append custom milestone to roadmap"
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Append Milestone to Roadmap</span>
        </button>
      </form>

      <ProblemSolverBanner section="roadmap" />
    </div>
  );
}
