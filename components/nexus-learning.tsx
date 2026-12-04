/**
 * @fileoverview Learning & Skill-Gap Intelligence module for NEXUS OS.
 * Renders transparent skill-gap percentages, daily/weekly study schedules,
 * NPTEL Swayam search queries, and an interactive Skill Dependency Graph.
 */

'use client';

import React, { useMemo, useState } from 'react';
import { SkillGraphNode, StudentProfile } from '@/lib/nexus-types';
import {
  computeSkillGapAnalysis,
  generateStudySchedule,
} from '@/lib/nexus-engine';
import { SKILL_GRAPH_EDGES, SKILL_GRAPH_NODES } from '@/lib/nexus-demo-data';
import {
  AccessibleProgressBar,
  ProblemSolverBanner,
} from './nexus-problem-banner';

export interface LearningIntelligenceModuleProps {
  profile: StudentProfile;
  onUpdateSkillProficiency: (skillId: string, newLevel: number) => void;
}

/**
 * Interactive skill-gap analysis matrix, study schedule generator, and dependency graph.
 *
 * @param props - LearningIntelligenceModuleProps.
 * @returns LearningIntelligenceModule JSX element.
 */
export function LearningIntelligenceModule({
  profile,
  onUpdateSkillProficiency,
}: LearningIntelligenceModuleProps) {
  const [selectedGraphNode, setSelectedGraphNode] = useState<SkillGraphNode>(
    SKILL_GRAPH_NODES[0]
  );

  const skillGaps = useMemo(
    () => computeSkillGapAnalysis(profile),
    [profile]
  );
  const schedule = useMemo(
    () => generateStudySchedule(profile, skillGaps),
    [profile, skillGaps]
  );

  return (
    <div className="space-y-6">
      <ProblemSolverBanner section="learning" />

      {/* Skill-Gap Analysis Header */}
      <section
        aria-label="Skill-Gap Analysis Overview"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90"
      >
        <div className="text-xs text-cyan-300 font-medium">
          Transparent Skill-Gap Analysis · NPTEL Swayam & Documentation Search
          Queries
        </div>
        <h2
          className="text-xl font-bold text-slate-100 mt-1"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Current Skills vs. {profile.primaryTargetCareer} Benchmark
        </h2>
        <p className="text-xs text-slate-300 mt-1 max-w-3xl">
          Adjust your proficiency sliders as you complete exercises. Where
          external course URLs are unverified, NEXUS provides transparent
          suggested search queries (including AICTE/NPTEL Swayam & official
          documentation) rather than fabricated course links or pricing.
        </p>
      </section>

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
                  <span className="text-[11px] text-slate-300">
                    {skill.category} · Priority:{' '}
                    {gapItem?.priorityLevel || 'Standard'}
                  </span>
                  <h3 className="text-base font-semibold text-slate-100">
                    {skill.name}
                  </h3>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-sm font-bold text-cyan-300">
                    {skill.currentLevel}%
                  </span>
                  <span className="text-xs text-slate-300">
                    {' '}
                    / {skill.targetLevel}% Target
                  </span>
                  <div className="text-[11px] text-amber-300">
                    Gap: +{gap}%
                  </div>
                </div>
              </div>

              <AccessibleProgressBar
                label={`${skill.name} proficiency ${skill.currentLevel}% out of ${skill.targetLevel}%`}
                value={skill.currentLevel}
                secondaryValue={gap}
              />

              <div>
                <label
                  htmlFor={`skill-slider-${skill.id}`}
                  className="block text-[11px] text-slate-300 mb-1"
                >
                  Adjust Self-Reported / Verified Proficiency for {skill.name}:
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
                  <p className="text-slate-200">
                    <strong className="text-slate-100">Why Recommended:</strong>{' '}
                    {gapItem.reasonForRecommendation}
                  </p>
                  <p className="text-cyan-300 font-mono text-[11px]">
                    {gapItem.suggestedSearchQuery}
                  </p>
                  <p className="text-slate-300">
                    <strong className="text-slate-100">
                      Practical Exercise:
                    </strong>{' '}
                    {gapItem.practicalExercise}
                  </p>
                  <p className="text-slate-300">
                    <strong className="text-slate-100">Mini-Project:</strong>{' '}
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
        <section
          aria-label="Daily Study Plan"
          className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3"
        >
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
                  <span className="font-semibold text-cyan-300">
                    {b.dayOrWeek}
                  </span>
                  <span className="font-mono tabular-nums text-amber-300">
                    {b.durationHours}h
                  </span>
                </div>
                <div className="text-sm font-medium text-slate-100 mt-1">
                  {b.focusTopic}
                </div>
                <div className="text-xs text-slate-300 mt-1">
                  Deliverable: {b.deliverable}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Rationale: {b.rationale}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-label="4-Week Sprint Sequence"
          className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3"
        >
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
                  <span className="font-semibold text-emerald-300">
                    {b.dayOrWeek}
                  </span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {b.durationHours}h total
                  </span>
                </div>
                <div className="text-sm font-medium text-slate-100 mt-1">
                  {b.focusTopic}
                </div>
                <div className="text-xs text-slate-300 mt-1">
                  Outcome: {b.deliverable}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Reason: {b.rationale}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Interactive Skill Intelligence Graph */}
      <section
        aria-label="Skill Intelligence Dependency Graph"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
      >
        <div>
          <h3
            className="text-lg font-semibold text-slate-100"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Skill Intelligence Dependency Graph
          </h3>
          <p className="text-xs text-slate-300">
            Click any skill, project, or opportunity node below to inspect
            prerequisites, dependency chains, and recommended resources.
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
                  aria-pressed={active}
                  onClick={() => setSelectedGraphNode(node)}
                  className={`p-3.5 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400 text-slate-100'
                      : 'bg-[#080C16] border-slate-800/90 text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-mono text-cyan-300">
                    {node.type} · {node.levelOrStatus}
                  </div>
                  <div className="text-sm font-semibold mt-0.5">
                    {node.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="lg:col-span-5 p-4 rounded-xl bg-[#080C16] border border-slate-800 space-y-3"
          >
            <div className="text-xs font-mono text-cyan-300">
              Selected Node Inspection · {selectedGraphNode.type}
            </div>
            <h4 className="text-base font-bold text-slate-100">
              {selectedGraphNode.label}
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed">
              {selectedGraphNode.description}
            </p>
            <div className="text-xs space-y-1">
              <strong className="text-slate-100 block">Prerequisites:</strong>
              <p className="text-slate-300">
                {selectedGraphNode.prerequisites.length > 0
                  ? selectedGraphNode.prerequisites.join(' → ')
                  : 'Foundational Entry Node (No prior prerequisites)'}
              </p>
            </div>
            <div className="text-xs space-y-1">
              <strong className="text-slate-100 block">
                Connected Graph Edges:
              </strong>
              <ul className="text-slate-300 space-y-0.5 font-mono text-[11px]">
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
              <strong className="text-slate-100 block">
                Verification Resource Query:
              </strong>
              <p className="text-cyan-300 font-mono text-[11px]">
                {selectedGraphNode.recommendedSearch}
              </p>
            </div>
            <div className="text-xs space-y-1">
              <strong className="text-slate-100 block">Related Projects:</strong>
              <p className="text-slate-300">
                {selectedGraphNode.relatedProjects.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
