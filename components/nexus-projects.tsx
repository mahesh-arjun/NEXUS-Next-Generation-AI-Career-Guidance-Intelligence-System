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
    <div className="space-y-6">
      <ProblemSolverBanner section="projects" />

      {/* Generator Bar */}
      <form
        onSubmit={handleCreate}
        aria-label="Generate Custom Engineering Project Specification"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-cyan-300 font-medium">
              Project Intelligence Agent · Calibrated to Branch, INR Budget &
              Equipment
            </div>
            <h2
              className="text-xl font-bold text-slate-100 mt-1"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              NEXUS Project Studio
            </h2>
            <p className="text-xs text-slate-300">
              Equipment Context: {profile.availableEquipment.join(', ')} ·
              Monthly Budget: ₹
              {profile.monthlyBudgetINR.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label
                htmlFor="proj-diff"
                className="block text-[11px] text-slate-300 mb-1"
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
                className="bg-[#080C16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="proj-skill"
                className="block text-[11px] text-slate-300 mb-1"
              >
                Target Skill to Prove
              </label>
              <select
                id="proj-skill"
                value={focusSkill}
                onChange={(e) => setFocusSkill(e.target.value)}
                className="bg-[#080C16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
              >
                {profile.skills.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isGenerating}
                aria-label="Generate custom project specification"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isGenerating
                    ? 'Architecting Project Spec...'
                    : 'Generate Custom Project Spec'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter projects by difficulty level"
        className="flex items-center gap-1.5 p-1 bg-[#0F1626] border border-slate-800 rounded-lg w-fit"
      >
        {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
          <button
            key={lvl}
            type="button"
            role="tab"
            aria-selected={levelFilter === lvl}
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              levelFilter === lvl
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Project Specifications List */}
      <div className="space-y-5">
        {filteredProjects.map((proj) => (
          <article
            key={proj.id}
            aria-label={`Project Specification: ${proj.title}`}
            className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="text-xs text-cyan-300 font-mono">
                  {proj.difficulty} Level · Target: {proj.targetCareer} · Est.{' '}
                  {proj.estimatedHours} Hours · Est. Cost: ₹
                  {proj.estimatedCostINR.toLocaleString('en-IN')}
                </div>
                <h3
                  className="text-lg font-bold text-slate-100 mt-0.5"
                  style={{ fontFamily: 'var(--font-display), sans-serif' }}
                >
                  {proj.title}
                </h3>
              </div>
              <span className="text-xs font-mono text-amber-300 shrink-0">
                Status: {proj.status}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-1.5">
                <strong className="text-slate-100 block">
                  Problem Statement:
                </strong>
                <p className="text-slate-200 leading-relaxed">
                  {proj.problemStatement}
                </p>
                <strong className="text-slate-100 block pt-1">
                  Real-World Industry Relevance:
                </strong>
                <p className="text-slate-200 leading-relaxed">
                  {proj.realWorldRelevance}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-1.5">
                <strong className="text-slate-100 block">
                  System Architecture Summary:
                </strong>
                <p className="text-slate-200 leading-relaxed">
                  {proj.architectureSummary}
                </p>
                <strong className="text-slate-100 block pt-1">
                  Technical Stack:
                </strong>
                <p className="text-cyan-300">
                  {proj.technicalStack.join(' · ')}
                </p>
                <strong className="text-slate-100 block pt-1">
                  Expected Output:
                </strong>
                <p className="text-slate-200">{proj.expectedOutput}</p>
              </div>
            </div>

            {/* Interactive Development Milestones & GitHub Structure */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-7 p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-2">
                <strong className="text-slate-100 block">
                  Development Milestones (Click to Mark Deliverable Completed):
                </strong>
                {proj.developmentMilestones.map((m, idx) => (
                  <button
                    key={m.step}
                    type="button"
                    aria-pressed={m.completed}
                    onClick={() => onToggleProjectStep(proj.id, idx)}
                    className="w-full p-2.5 rounded-md bg-[#0F1626] hover:bg-slate-900 border border-slate-800 flex items-start justify-between gap-3 text-left"
                  >
                    <div>
                      <span
                        className={`font-medium ${
                          m.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-100'
                        }`}
                      >
                        Step {idx + 1}: {m.step}
                      </span>
                      <span className="block text-[11px] text-slate-300 font-mono mt-0.5">
                        Deliverable: {m.deliverable}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        m.completed ? 'text-emerald-300' : 'text-slate-300'
                      }`}
                    >
                      {m.completed ? 'Completed ✓' : 'Pending'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-5 p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-2">
                <strong className="text-slate-100 block">
                  Recommended GitHub Repository Structure:
                </strong>
                <pre className="p-2.5 rounded bg-[#050811] text-cyan-300 font-mono text-[11px] overflow-x-auto">
                  {proj.githubRepoStructure.join('\n')}
                </pre>
                <strong className="text-slate-100 block pt-1">
                  Portfolio Presentation Advice:
                </strong>
                <p className="text-slate-300">{proj.portfolioAdvice}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
