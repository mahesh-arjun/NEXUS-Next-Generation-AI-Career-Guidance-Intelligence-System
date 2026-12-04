/**
 * @fileoverview Renders career compatibility recommendation cards with suitability
 * explanations, trade-off cautions, required skill levels, and roadmap target switching.
 */

'use client';

import React from 'react';
import { CareerRecommendation, StudentProfile } from '@/lib/nexus-types';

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
      <div className="flex items-center justify-between">
        <h2
          className="text-lg font-semibold text-slate-100"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Recommended Career Pathways & Compatibility Breakdown
        </h2>
        <span className="text-xs text-slate-300">
          Active Primary Target:{' '}
          <strong className="text-cyan-300">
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
              className={`p-5 rounded-xl bg-[#0F1626] border flex flex-col justify-between space-y-4 ${
                isSelected ? 'border-cyan-400/70' : 'border-slate-800/90'
              }`}
            >
              <div className="space-y-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    Compatibility Indicator: {rec.fitScoreEstimate}% (Estimate)
                  </span>
                  <h3
                    className="text-lg font-bold text-slate-100 mt-0.5"
                    style={{ fontFamily: 'var(--font-display), sans-serif' }}
                  >
                    {rec.careerName}
                  </h3>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-lg bg-[#080C16] border border-slate-800/80">
                    <span className="font-semibold text-emerald-300 block mb-1">
                      Why Suitable for Your Profile:
                    </span>
                    <p className="text-slate-200 leading-relaxed">
                      {rec.suitabilityExplanation}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-[#080C16] border border-slate-800/80">
                    <span className="font-semibold text-amber-300 block mb-1">
                      Caution & Trade-offs:
                    </span>
                    <p className="text-slate-200 leading-relaxed">
                      {rec.unsuitabilityOrCautionNotes}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <span className="font-semibold text-slate-200 block">
                    Core Required Skills:
                  </span>
                  <div className="text-slate-300">
                    {rec.requiredSkills
                      .map((s) => `${s.name} (${s.requiredLevel}%)`)
                      .join(' · ')}
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-200 block">
                    Entry-Level Opportunities:
                  </span>
                  <p className="text-slate-300">
                    {rec.entryLevelOpportunities.join(' · ')}
                  </p>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-200 block">
                    Suggested First Project:
                  </span>
                  <p className="text-cyan-300">{rec.suggestedFirstProject}</p>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-200 block">
                    Next 3 Immediate Actions:
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-slate-300">
                    {rec.nextThreeActions.map((act) => (
                      <li key={act}>{act}</li>
                    ))}
                  </ol>
                </div>

                <div className="text-[11px] text-slate-300 pt-1">
                  Alternative Pathways: {rec.alternativePathways.join(' · ')}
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
                className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                }`}
              >
                {isSelected
                  ? '✓ Active Target Career (Roadmap Synced)'
                  : `Set ${rec.careerName} as Target & Recalculate Roadmap`}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
