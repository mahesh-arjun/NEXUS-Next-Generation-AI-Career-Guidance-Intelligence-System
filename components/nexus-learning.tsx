/**
 * @fileoverview Learning & Skill-Gap Intelligence module for NEXUS OS.
 * Renders transparent skill-gap percentages, daily/weekly study schedules,
 * NPTEL Swayam search queries, and delegates graph rendering to SkillDependencyGraph.
 */

'use client';

import React, { useMemo } from 'react';
import { ENGINE_CONSTANTS } from '@/lib/nexus-config';
import { StudentProfile } from '@/lib/nexus-types';
import {
  computeSkillGapAnalysis,
  generateStudySchedule,
} from '@/lib/nexus-engine';
import {
  AccessibleProgressBar,
  ProblemSolverBanner,
} from './nexus-problem-banner';
import { SkillDependencyGraph } from './nexus-skill-graph';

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
  const skillGaps = useMemo(
    () => computeSkillGapAnalysis(profile),
    [profile]
  );
  const schedule = useMemo(
    () => generateStudySchedule(profile, skillGaps),
    [profile, skillGaps]
  );

  return (
    <div className="space-y-7">
      <section
        aria-label="Skill-Gap Analysis Overview"
        className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
      >
        <div className="p-6 border-b border-white/[0.07]">
          <div className="text-xs text-sky-400 font-medium">
            Transparent Skill-Gap Analysis · NPTEL Swayam & Documentation Search
            Queries
          </div>
          <h2 className="text-xl font-bold text-slate-50 mt-1">
            Current Skills vs. {profile.primaryTargetCareer} Benchmark
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Adjust your proficiency sliders as you complete exercises. Where
            external course URLs are unverified, NEXUS provides transparent
            suggested search queries (AICTE/NPTEL Swayam & official docs) rather
            than fabricated links.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:gap-px bg-white/[0.07]">
          {profile.skills.map((skill) => {
            const gapItem = skillGaps.find((g) => g.skillName === skill.name);
            const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
            return (
              <div key={skill.id} className="p-6 bg-[#10141E] space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400">
                      {skill.category} · Priority:{' '}
                      <span className="text-slate-200">
                        {gapItem?.priorityLevel || 'Standard'}
                      </span>
                    </span>
                    <h3 className="text-base font-semibold text-slate-50 mt-0.5">
                      {skill.name}
                    </h3>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <span className="text-sm font-bold text-sky-400">
                      {skill.currentLevel}%
                    </span>
                    <span className="text-xs text-slate-400">
                      {' '}
                      / {skill.targetLevel}%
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
                    className="block text-[11px] text-slate-400 mb-1.5"
                  >
                    Adjust Self-Reported / Verified Proficiency for {skill.name}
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
                    className="w-full"
                  />
                </div>

                {gapItem && (
                  <div className="space-y-1.5 text-xs pt-3 border-t border-white/[0.06] leading-relaxed">
                    <p className="text-slate-300">
                      <strong className="text-slate-100 font-medium">
                        Why Recommended:
                      </strong>{' '}
                      {gapItem.reasonForRecommendation}
                    </p>
                    <p className="text-sky-300 font-mono text-[11px]">
                      {gapItem.suggestedSearchQuery}
                    </p>
                    <p className="text-slate-400">
                      <strong className="text-slate-200 font-medium">
                        Practical Exercise:
                      </strong>{' '}
                      {gapItem.practicalExercise}
                    </p>
                    <p className="text-slate-400">
                      <strong className="text-slate-200 font-medium">
                        Mini-Project:
                      </strong>{' '}
                      {gapItem.miniProjectIdea}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-label="Daily Study Plan"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <h3 className="text-base font-semibold text-slate-50">
              Daily Study Plan ({profile.dailyStudyHours} Hours/Day Budget)
            </h3>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {schedule.dailyBlocks.map((b) => (
              <div key={b.dayOrWeek} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-sky-400">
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
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Rationale: {b.rationale}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-label="4-Week Sprint Sequence"
          className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <h3 className="text-base font-semibold text-slate-50">
              4-Week Sprint Sequence (
              {profile.dailyStudyHours * ENGINE_CONSTANTS.DAYS_PER_WEEK}{' '}
              Hours/Week)
            </h3>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {schedule.weeklyBlocks.map((b) => (
              <div key={b.dayOrWeek} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-emerald-400">
                    {b.dayOrWeek}
                  </span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {b.durationHours}h total
                  </span>
                </div>
                <div className="text-sm font-medium text-slate-100 mt-1">
                  {b.focusTopic}
                </div>
                <div className="text-xs text-slate-300 mt-1">
                  Outcome: {b.deliverable}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Reason: {b.rationale}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <SkillDependencyGraph />
      <ProblemSolverBanner section="learning" />
    </div>
  );
}
