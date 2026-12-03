'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  FolderGit2,
  Layers,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  ProjectSpecification,
  SkillGraphNode,
  StudentProfile,
} from '@/lib/nexus-types';
import {
  computeSkillGapAnalysis,
  generateStudySchedule,
} from '@/lib/nexus-engine';
import { SKILL_GRAPH_EDGES, SKILL_GRAPH_NODES } from '@/lib/nexus-demo-data';

export function LearningIntelligenceModule({
  profile,
  onUpdateSkillProficiency,
}: {
  profile: StudentProfile;
  onUpdateSkillProficiency: (skillId: string, newLevel: number) => void;
}) {
  const [selectedGraphNode, setSelectedGraphNode] = useState<SkillGraphNode>(
    SKILL_GRAPH_NODES[0]
  );

  const skillGaps = computeSkillGapAnalysis(profile);
  const schedule = generateStudySchedule(profile, skillGaps);

  return (
    <div className="space-y-6">
      {/* Skill-Gap Analysis Header */}
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90">
        <div className="text-xs text-cyan-400 font-medium">
          Transparent Skill-Gap Analysis · Zero Fabricated Course URLs
        </div>
        <h2
          className="text-xl font-bold text-slate-100 mt-1"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Current Skills vs. {profile.primaryTargetCareer} Benchmark
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Adjust your proficiency sliders as you complete exercises. Where external course URLs are unverified, NEXUS provides transparent suggested search queries rather than fabricated course links or pricing.
        </p>
      </div>

      {/* Interactive Skill-Gap Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {profile.skills.map((skill) => {
          const gapItem = skillGaps.find((g) => g.skillName === skill.name);
          const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
          return (
            <div
              key={skill.id}
              className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] text-slate-400">
                    {skill.category} · Priority: {gapItem?.priorityLevel || 'Standard'}
                  </span>
                  <h3 className="text-base font-semibold text-slate-100">
                    {skill.name}
                  </h3>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-sm font-bold text-cyan-400">
                    {skill.currentLevel}%
                  </span>
                  <span className="text-xs text-slate-500">
                    {' '}
                    / {skill.targetLevel}% Target
                  </span>
                  <div className="text-[11px] text-amber-300">
                    Gap: +{gap}%
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`skill-slider-${skill.id}`}
                  className="sr-only"
                >
                  Update proficiency for {skill.name}
                </label>
                <input
                  id={`skill-slider-${skill.id}`}
                  type="range"
                  min={0}
                  max={100}
                  value={skill.currentLevel}
                  onChange={(e) =>
                    onUpdateSkillProficiency(skill.id, Number(e.target.value))
                  }
                  className="w-full accent-cyan-400"
                />
              </div>

              {gapItem && (
                <div className="space-y-1.5 text-xs pt-1 border-t border-slate-800/80">
                  <p className="text-slate-300">
                    <strong className="text-slate-100">Why Recommended:</strong>{' '}
                    {gapItem.reasonForRecommendation}
                  </p>
                  <p className="text-cyan-300 font-mono text-[11px]">
                    {gapItem.suggestedSearchQuery}
                  </p>
                  <p className="text-slate-400">
                    <strong className="text-slate-200">Practical Exercise:</strong>{' '}
                    {gapItem.practicalExercise}
                  </p>
                  <p className="text-slate-400">
                    <strong className="text-slate-200">Mini-Project:</strong>{' '}
                    {gapItem.miniProjectIdea}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Daily & Weekly Study Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3">
          <h3
            className="text-base font-semibold text-slate-100"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Daily Study Plan ({profile.dailyStudyHours} Hours/Day Budget)
          </h3>
          <div className="space-y-2.5">
            {schedule.dailyBlocks.map((b) => (
              <div
                key={b.dayOrWeek}
                className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-cyan-400">{b.dayOrWeek}</span>
                  <span className="font-mono tabular-nums text-amber-300">
                    {b.durationHours}h
                  </span>
                </div>
                <div className="text-sm font-medium text-slate-100 mt-1">
                  {b.focusTopic}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Deliverable: {b.deliverable}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Rationale: {b.rationale}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3">
          <h3
            className="text-base font-semibold text-slate-100"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            4-Week Sprint Sequence ({profile.dailyStudyHours * 7} Hours/Week)
          </h3>
          <div className="space-y-2.5">
            {schedule.weeklyBlocks.map((b) => (
              <div
                key={b.dayOrWeek}
                className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-400">{b.dayOrWeek}</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {b.durationHours}h total
                  </span>
                </div>
                <div className="text-sm font-medium text-slate-100 mt-1">
                  {b.focusTopic}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Outcome: {b.deliverable}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Reason: {b.rationale}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Skill Intelligence Graph */}
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4">
        <div>
          <h3
            className="text-lg font-semibold text-slate-100"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Skill Intelligence Dependency Graph
          </h3>
          <p className="text-xs text-slate-400">
            Click any skill, project, or opportunity node below to inspect prerequisites, dependency chains, and recommended resources.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SKILL_GRAPH_NODES.map((node) => {
              const active = selectedGraphNode.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedGraphNode(node)}
                  className={`p-3.5 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400 text-slate-100'
                      : 'bg-[#080C16] border-slate-800/90 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-mono text-cyan-400">
                    {node.type} · {node.levelOrStatus}
                  </div>
                  <div className="text-sm font-semibold mt-0.5">{node.label}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 p-4 rounded-xl bg-[#080C16] border border-slate-800 space-y-3">
            <div className="text-xs font-mono text-cyan-400">
              Selected Node Inspection · {selectedGraphNode.type}
            </div>
            <h4 className="text-base font-bold text-slate-100">
              {selectedGraphNode.label}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedGraphNode.description}
            </p>
            <div className="text-xs space-y-1">
              <strong className="text-slate-200 block">Prerequisites:</strong>
              <p className="text-slate-400">
                {selectedGraphNode.prerequisites.length > 0
                  ? selectedGraphNode.prerequisites.join(' → ')
                  : 'Foundational Entry Node (No prior prerequisites)'}
              </p>
            </div>
            <div className="text-xs space-y-1">
              <strong className="text-slate-200 block">
                Connected Graph Edges:
              </strong>
              <ul className="text-slate-400 space-y-0.5 font-mono text-[11px]">
                {SKILL_GRAPH_EDGES.filter(
                  (e) =>
                    e.from === selectedGraphNode.id ||
                    e.to === selectedGraphNode.id
                ).map((edge, i) => {
                  const fromNode = SKILL_GRAPH_NODES.find(
                    (n) => n.id === edge.from
                  )?.label;
                  const toNode = SKILL_GRAPH_NODES.find(
                    (n) => n.id === edge.to
                  )?.label;
                  return (
                    <li key={i}>
                      {fromNode} —[{edge.relationship}]→ {toNode}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="text-xs space-y-1">
              <strong className="text-slate-200 block">
                Verification Resource Query:
              </strong>
              <p className="text-cyan-300 font-mono text-[11px]">
                {selectedGraphNode.recommendedSearch}
              </p>
            </div>
            <div className="text-xs space-y-1">
              <strong className="text-slate-200 block">Related Projects:</strong>
              <p className="text-slate-400">
                {selectedGraphNode.relatedProjects.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectStudioModule({
  profile,
  projects,
  onGenerateProject,
  onToggleProjectStep,
  isGenerating,
}: {
  profile: StudentProfile;
  projects: ProjectSpecification[];
  onGenerateProject: (
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
    focusSkill: string
  ) => Promise<void>;
  onToggleProjectStep: (projectId: string, stepIndex: number) => void;
  isGenerating: boolean;
}) {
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
      {/* Generator Bar */}
      <form
        onSubmit={handleCreate}
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-cyan-400 font-medium">
              Project Intelligence Agent · Calibrated to Branch, Budget & Equipment
            </div>
            <h2
              className="text-xl font-bold text-slate-100 mt-1"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              NEXUS Project Studio
            </h2>
            <p className="text-xs text-slate-400">
              Equipment Context: {profile.availableEquipment.join(', ')} · Monthly Budget: INR{' '}
              {profile.monthlyBudgetINR}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="proj-diff" className="block text-[11px] text-slate-400 mb-1">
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
              <label htmlFor="proj-skill" className="block text-[11px] text-slate-400 mb-1">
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
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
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
      <div className="flex items-center gap-1.5 p-1 bg-[#0F1626] border border-slate-800 rounded-lg w-fit">
        {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              levelFilter === lvl
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Project Specifications List */}
      <div className="space-y-5">
        {filteredProjects.map((proj) => (
          <div
            key={proj.id}
            className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="text-xs text-cyan-400 font-mono">
                  {proj.difficulty} Level · Target: {proj.targetCareer} · Est.{' '}
                  {proj.estimatedHours} Hours · Est. Cost: INR {proj.estimatedCostINR}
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
                <strong className="text-slate-200 block">Problem Statement:</strong>
                <p className="text-slate-300 leading-relaxed">{proj.problemStatement}</p>
                <strong className="text-slate-200 block pt-1">
                  Real-World Industry Relevance:
                </strong>
                <p className="text-slate-300 leading-relaxed">
                  {proj.realWorldRelevance}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-1.5">
                <strong className="text-slate-200 block">
                  System Architecture Summary:
                </strong>
                <p className="text-slate-300 leading-relaxed">
                  {proj.architectureSummary}
                </p>
                <strong className="text-slate-200 block pt-1">Technical Stack:</strong>
                <p className="text-cyan-300">{proj.technicalStack.join(' · ')}</p>
                <strong className="text-slate-200 block pt-1">Expected Output:</strong>
                <p className="text-slate-300">{proj.expectedOutput}</p>
              </div>
            </div>

            {/* Interactive Development Milestones & GitHub Structure */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-7 p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-2">
                <strong className="text-slate-200 block">
                  Development Milestones (Click to Mark Deliverable Completed):
                </strong>
                {proj.developmentMilestones.map((m, idx) => (
                  <button
                    key={m.step}
                    type="button"
                    onClick={() => onToggleProjectStep(proj.id, idx)}
                    className="w-full p-2.5 rounded-md bg-[#0F1626] hover:bg-slate-900 border border-slate-800 flex items-start justify-between gap-3 text-left"
                  >
                    <div>
                      <span
                        className={`font-medium ${
                          m.completed ? 'line-through text-slate-500' : 'text-slate-200'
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
                        m.completed ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {m.completed ? 'Completed ✓' : 'Pending'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-5 p-3.5 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-2">
                <strong className="text-slate-200 block">
                  Recommended GitHub Repository Structure:
                </strong>
                <pre className="p-2.5 rounded bg-[#050811] text-cyan-300 font-mono text-[11px] overflow-x-auto">
                  {proj.githubRepoStructure.join('\n')}
                </pre>
                <strong className="text-slate-200 block pt-1">
                  Portfolio Presentation Advice:
                </strong>
                <p className="text-slate-400">{proj.portfolioAdvice}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
