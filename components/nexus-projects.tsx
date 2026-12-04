/**
 * @fileoverview Project Studio module for NEXUS OS.
 * Generates hardware- and budget-aware engineering project specifications
 * complete with deliverables, milestone checklists, and GitHub repository layouts.
 */

'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { ProjectSpecification, StudentProfile } from '@/lib/nexus-types';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface ProjectStudioModuleProps {
  profile: StudentProfile;
  projects: ProjectSpecification[];
  onGenerateProject: (
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
    focusSkill: string
  ) => Promise<void>;
  onToggleProjectStep: (projectId: string, stepIndex: number) => void;
  isGenerating: boolean;
}

/**
 * Renders the NEXUS Project Studio generator and project specification cards.
 *
 * @param props - ProjectStudioModuleProps.
 * @returns ProjectStudioModule JSX element.
 */
export function ProjectStudioModule({
  profile,
  projects,
  onGenerateProject,
  onToggleProjectStep,
  isGenerating,
}: ProjectStudioModuleProps) {
  const [difficulty, setDifficulty] = useState<
    'Beginner' | 'Intermediate' | 'Advanced'
  >('Intermediate');
  const [focusSkill, setFocusSkill] = useState<string>(
    profile.skills[0]?.name || 'C Programming'
  );
  const [levelFilter, setLevelFilter] = useState<string>('All');

  const filteredProjects =
    levelFilter === 'All'
      ? projects
      : projects.filter((p) => p.difficulty === levelFilter);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGenerateProject(difficulty, focusSkill);
  };

  return (
    <div className="space-y-7">
      {/* Generator Bar */}
      <form
        onSubmit={handleCreate}
        aria-label="Generate Custom Engineering Project Specification"
        className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] flex flex-col lg:flex-row lg:items-end justify-between gap-5"
      >
        <div className="space-y-1">
          <div className="text-xs text-sky-400 font-medium">
            Project Intelligence Agent · Calibrated to Branch, INR Budget &
            Equipment
          </div>
          <h2 className="text-xl font-bold text-slate-50">
            NEXUS Project Studio
          </h2>
          <p className="text-xs text-slate-400">
            Equipment: {profile.availableEquipment.join(', ')} · Monthly Budget:{' '}
            <span className="font-mono tabular-nums text-slate-200">
              ₹{profile.monthlyBudgetINR.toLocaleString('en-IN')}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="proj-diff"
              className="block text-[11px] text-slate-400 mb-1.5"
            >
              Difficulty Level
            </label>
            <select
              id="proj-diff"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(
                  e.target.value as 'Beginner' | 'Intermediate' | 'Advanced'
                )
              }
              className="bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="proj-skill"
              className="block text-[11px] text-slate-400 mb-1.5"
            >
              Target Skill to Prove
            </label>
            <select
              id="proj-skill"
              value={focusSkill}
              onChange={(e) => setFocusSkill(e.target.value)}
              className="bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
            >
              {profile.skills.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            aria-label="Generate custom project specification"
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isGenerating
                ? 'Architecting Project Spec...'
                : 'Generate Custom Project Spec'}
            </span>
          </button>
        </div>
      </form>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter projects by difficulty level"
        className="inline-flex items-center gap-1 p-1 bg-[#10141E] border border-white/[0.08] rounded-lg"
      >
        {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
          <button
            key={lvl}
            type="button"
            role="tab"
            aria-selected={levelFilter === lvl}
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              levelFilter === lvl
                ? 'bg-white/[0.1] text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Single-Elevation Project Specifications */}
      <div className="space-y-6">
        {filteredProjects.map((proj) => (
          <article
            key={proj.id}
            aria-label={`Project Specification: ${proj.title}`}
            className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
          >
            <div className="p-6 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-sky-400 font-mono tabular-nums">
                  {proj.difficulty} Level · Target: {proj.targetCareer} · Est.{' '}
                  {proj.estimatedHours}h · Est. ₹
                  {proj.estimatedCostINR.toLocaleString('en-IN')}
                </div>
                <h3 className="text-lg font-bold text-slate-50 mt-1">
                  {proj.title}
                </h3>
              </div>
              <span className="text-xs font-mono text-amber-300 shrink-0">
                Status: {proj.status}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07] text-xs">
              <div className="p-6 space-y-3">
                <div>
                  <strong className="text-slate-100 font-medium block mb-1">
                    Problem Statement
                  </strong>
                  <p className="text-slate-300 leading-relaxed">
                    {proj.problemStatement}
                  </p>
                </div>
                <div>
                  <strong className="text-slate-100 font-medium block mb-1">
                    Real-World Industry Relevance
                  </strong>
                  <p className="text-slate-400 leading-relaxed">
                    {proj.realWorldRelevance}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-3">
                <div>
                  <strong className="text-slate-100 font-medium block mb-1">
                    System Architecture Summary
                  </strong>
                  <p className="text-slate-300 leading-relaxed">
                    {proj.architectureSummary}
                  </p>
                </div>
                <div>
                  <strong className="text-slate-100 font-medium block mb-1">
                    Technical Stack
                  </strong>
                  <p className="text-sky-300">
                    {proj.technicalStack.join(' · ')}
                  </p>
                </div>
                <div>
                  <strong className="text-slate-100 font-medium block mb-1">
                    Expected Output
                  </strong>
                  <p className="text-slate-400">{proj.expectedOutput}</p>
                </div>
              </div>
            </div>

            {/* Milestones & GitHub Layout */}
            <div className="border-t border-white/[0.07] grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07] text-xs">
              <div className="lg:col-span-7 p-6 space-y-3">
                <strong className="text-slate-100 font-medium block">
                  Development Milestones (Click to Mark Deliverable Completed)
                </strong>
                <div className="divide-y divide-white/[0.06]">
                  {proj.developmentMilestones.map((m, idx) => (
                    <button
                      key={m.step}
                      type="button"
                      aria-pressed={m.completed}
                      onClick={() => onToggleProjectStep(proj.id, idx)}
                      className="w-full py-3 first:pt-1 last:pb-0 hover:bg-white/[0.025] flex items-start justify-between gap-3 text-left transition-colors rounded px-2 -mx-2"
                    >
                      <div>
                        <span
                          className={`font-medium ${
                            m.completed
                              ? 'line-through text-slate-500'
                              : 'text-slate-100'
                          }`}
                        >
                          Step {idx + 1}: {m.step}
                        </span>
                        <span className="block text-[11px] text-slate-400 font-mono mt-0.5">
                          Deliverable: {m.deliverable}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-mono shrink-0 ${
                          m.completed ? 'text-emerald-400' : 'text-slate-400'
                        }`}
                      >
                        {m.completed ? 'Completed ✓' : 'Pending'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 p-6 space-y-3">
                <strong className="text-slate-100 font-medium block">
                  Recommended GitHub Repository Structure
                </strong>
                <pre className="p-3.5 rounded-lg bg-[#090C12] border border-white/[0.07] text-sky-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {proj.githubRepoStructure.join('\n')}
                </pre>
                <div className="pt-1">
                  <strong className="text-slate-100 font-medium block mb-1">
                    Portfolio Presentation Advice
                  </strong>
                  <p className="text-slate-400 leading-relaxed">
                    {proj.portfolioAdvice}
                  </p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ProblemSolverBanner section="projects" />
    </div>
  );
}
