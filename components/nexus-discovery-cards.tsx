/**
 * @fileoverview Renders career compatibility recommendation cards with suitability
 * explanations, trade-off cautions, required skill levels, and roadmap target switching.
 */

'use client';

import React from 'react';
import { CareerRecommendation, StudentProfile } from '@/lib/nexus-types';
import { AccessibleProgressBar } from './nexus-problem-banner';

export interface CareerRecommendationCardsProps {
  profile: StudentProfile;
  recommendations: CareerRecommendation[];
  onSelectTargetCareer: (careerName: string) => void;
}

/**
 * Displays ranked career compatibility cards and allows the student to switch
 * their primary target career.
 *
 * @param props - CareerRecommendationCardsProps.
 * @returns Career compatibility grid section.
 */
export function CareerRecommendationCards({
  profile,
  recommendations,
  onSelectTargetCareer,
}: CareerRecommendationCardsProps) {
  return (
    <section aria-label="Recommended Career Pathways" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-50">
          Recommended Career Pathways & Compatibility Breakdown
        </h2>
        <span className="text-xs text-slate-400">
          Active Primary Target:{' '}
          <strong className="text-sky-400 font-medium">
            {profile.primaryTargetCareer}
          </strong>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {recommendations.map((rec) => {
          const isSelected = profile.primaryTargetCareer === rec.careerName;
          return (
            <article
              key={rec.id}
              aria-label={`${rec.careerName} recommendation`}
              className={`p-6 rounded-xl bg-[#10141E] border flex flex-col justify-between space-y-5 transition-colors ${
                isSelected ? 'border-sky-400/60' : 'border-white/[0.08]'
              }`}
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Compatibility Indicator (Estimate)
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-sky-400">
                      {rec.fitScoreEstimate}%
                    </span>
                  </div>
                  <AccessibleProgressBar
                    label={`${rec.careerName} compatibility estimate ${rec.fitScoreEstimate}%`}
                    value={rec.fitScoreEstimate}
                    colorClass={isSelected ? 'bg-sky-400' : 'bg-slate-400'}
                  />
                  <h3 className="text-lg font-bold text-slate-50 pt-1">
                    {rec.careerName}
                  </h3>
                </div>

                <div className="divide-y divide-white/[0.06] text-xs">
                  <div className="pb-3 space-y-1">
                    <span className="font-semibold text-emerald-400 block">
                      Why Suitable for Your Profile
                    </span>
                    <p className="text-slate-300 leading-relaxed">
                      {rec.suitabilityExplanation}
                    </p>
                  </div>

                  <div className="py-3 space-y-1">
                    <span className="font-semibold text-amber-300 block">
                      Caution & Trade-offs
                    </span>
                    <p className="text-slate-300 leading-relaxed">
                      {rec.unsuitabilityOrCautionNotes}
                    </p>
                  </div>

                  <div className="py-3 space-y-1">
                    <span className="font-medium text-slate-200 block">
                      Core Required Skills
                    </span>
                    <p className="text-slate-400 leading-relaxed">
                      {rec.requiredSkills
                        .map((s) => `${s.name} (${s.requiredLevel}%)`)
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="py-3 space-y-1">
                    <span className="font-medium text-slate-200 block">
                      Suggested First Project
                    </span>
                    <p className="text-sky-300 leading-relaxed">
                      {rec.suggestedFirstProject}
                    </p>
                  </div>

                  <div className="pt-3 space-y-1.5">
                    <span className="font-medium text-slate-200 block">
                      Next 3 Immediate Actions
                    </span>
                    <ol className="list-decimal list-inside space-y-1 text-slate-400">
                      {rec.nextThreeActions.map((act) => (
                        <li key={act}>{act}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 pt-2 border-t border-white/[0.06]">
                  Entry Routes: {rec.entryLevelOpportunities.join(' · ')}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTargetCareer(rec.careerName)}
                aria-label={
                  isSelected
                    ? `${rec.careerName} is your active target career`
                    : `Set ${rec.careerName} as target career and recalculate roadmap`
                }
                className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                  isSelected
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                    : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                }`}
              >
                {isSelected
                  ? '✓ Active Target Career (Roadmap Synced)'
                  : `Set ${rec.careerName} as Target`}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
