/**
 * @fileoverview Multi-step Career Discovery Assessment module for NEXUS OS.
 * Includes proper timer cleanup on unmount and delegates pathway cards to CareerRecommendationCards.
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import {
  DISCOVERY_TECHNICAL_TOPICS,
  ENGINE_CONSTANTS,
} from '@/lib/nexus-config';
import {
  AssessmentResponses,
  CareerRecommendation,
  StudentProfile,
} from '@/lib/nexus-types';
import { ProblemSolverBanner } from './nexus-problem-banner';
import { CareerRecommendationCards } from './nexus-discovery-cards';

export interface CareerDiscoveryModuleProps {
  profile: StudentProfile;
  assessment: AssessmentResponses;
  recommendations: CareerRecommendation[];
  onSaveAssessment: (updated: AssessmentResponses) => void;
  onRunDiscovery: (updated: AssessmentResponses) => Promise<void>;
  onSelectTargetCareer: (careerName: string) => void;
  isDiscovering: boolean;
}

/**
 * Interactive 3-step career exploration questionnaire and compatibility report view.
 *
 * @param props - CareerDiscoveryModuleProps.
 * @returns CareerDiscoveryModule JSX element.
 */
export function CareerDiscoveryModule({
  profile,
  assessment,
  recommendations,
  onSaveAssessment,
  onRunDiscovery,
  onSelectTargetCareer,
  isDiscovering,
}: CareerDiscoveryModuleProps) {
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<AssessmentResponses>(assessment);
  const [savedBanner, setSavedBanner] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const toggleInterest = (topic: string) => {
    const exists = form.technicalInterests.includes(topic);
    const updated = exists
      ? form.technicalInterests.filter((t) => t !== topic)
      : [...form.technicalInterests, topic];
    setForm({ ...form, technicalInterests: updated });
  };

  const handleSaveProgress = () => {
    onSaveAssessment(form);
    setSavedBanner(true);
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      setSavedBanner(false);
    }, ENGINE_CONSTANTS.SAVE_BANNER_TIMEOUT_MS);
  };

  const handleCompleteAssessment = async () => {
    onSaveAssessment(form);
    await onRunDiscovery(form);
  };

  return (
    <div className="space-y-7">
      <section
        aria-label="Multi-Dimensional Career Discovery Questionnaire"
        className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
      >
        <div className="p-6 border-b border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Career Exploration & Compatibility Assessment (Non-Clinical)</span>
            </div>
            <h2 className="text-xl font-bold text-slate-50">
              Multi-Dimensional Career Discovery Assessment
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Step {step} of 3 · Profile Context: {profile.academicStage} (
              {profile.branch}). Structured exploratory decision support — not a clinical psychometric exam.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="Assessment steps"
              className="flex items-center gap-1 p-1 bg-white/[0.03] border border-white/[0.08] rounded-lg"
            >
              {[1, 2, 3].map((s) => (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={step === s}
                  aria-label={`Assessment Step ${s}`}
                  onClick={() => setStep(s)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    step === s
                      ? 'bg-sky-400 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  Step {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSaveProgress}
              aria-label="Save assessment progress locally"
              className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {savedBanner ? 'Progress Saved Locally ✓' : 'Save Assessment Progress'}
            </button>
          </div>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="problem-solving-pref"
                  className="block text-xs font-medium text-slate-200 mb-2"
                >
                  1. How do you prefer approaching unfamiliar technical problems?
                </label>
                <textarea
                  id="problem-solving-pref"
                  rows={2}
                  value={form.problemSolvingPreference}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      problemSolvingPreference: e.target.value,
                    })
                  }
                  className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg p-3.5 text-sm text-slate-100 focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 border-t border-white/[0.06]">
                <div className="space-y-2.5 pt-2">
                  <label
                    htmlFor="analytical-slider"
                    className="flex justify-between text-xs font-medium text-slate-200"
                  >
                    <span>Analytical & Math Rigor</span>
                    <span className="font-mono tabular-nums text-sky-400">
                      {form.analyticalThinking}/5
                    </span>
                  </label>
                  <input
                    id="analytical-slider"
                    type="range"
                    min={1}
                    max={5}
                    value={form.analyticalThinking}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        analyticalThinking: Number(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                </div>

                <div className="space-y-2.5 pt-2">
                  <label
                    htmlFor="creativity-slider"
                    className="flex justify-between text-xs font-medium text-slate-200"
                  >
                    <span>System Design & Creativity</span>
                    <span className="font-mono tabular-nums text-sky-400">
                      {form.creativity}/5
                    </span>
                  </label>
                  <input
                    id="creativity-slider"
                    type="range"
                    min={1}
                    max={5}
                    value={form.creativity}
                    onChange={(e) =>
                      setForm({ ...form, creativity: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                <div className="space-y-2.5 pt-2">
                  <label
                    htmlFor="comm-slider"
                    className="flex justify-between text-xs font-medium text-slate-200"
                  >
                    <span>Technical Communication</span>
                    <span className="font-mono tabular-nums text-sky-400">
                      {form.communication}/5
                    </span>
                  </label>
                  <input
                    id="comm-slider"
                    type="range"
                    min={1}
                    max={5}
                    value={form.communication}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        communication: Number(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  aria-label="Continue to Assessment Step 2"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  Continue to Step 2 →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <span className="block text-xs font-medium text-slate-200 mb-3">
                  2. Select technical domains that genuinely interest you:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {DISCOVERY_TECHNICAL_TOPICS.map((topic) => {
                    const active = form.technicalInterests.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleInterest(topic)}
                        className={`px-3.5 py-2.5 rounded-lg text-xs font-medium text-left border transition-colors ${
                          active
                            ? 'bg-sky-400/12 text-sky-300 border-sky-400/40'
                            : 'bg-[#090C12] text-slate-300 border-white/[0.08] hover:border-white/[0.18] hover:text-white'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06]">
                <span className="block text-xs font-medium text-slate-200 mb-3">
                  3. Preferred Balance: Practical Building vs. Theoretical Research
                </span>
                <div className="inline-flex flex-wrap gap-1 p-1 bg-white/[0.03] border border-white/[0.08] rounded-lg">
                  {(
                    [
                      'Mostly Practical',
                      'Balanced',
                      'Research & Theory',
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={form.practicalVsTheoretical === mode}
                      onClick={() =>
                        setForm({ ...form, practicalVsTheoretical: mode })
                      }
                      className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        form.practicalVsTheoretical === mode
                          ? 'bg-sky-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Back to Assessment Step 1"
                  className="px-4 py-2 text-xs font-medium text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] rounded-lg transition-colors"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  aria-label="Continue to Assessment Step 3"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
                >
                  Continue to Step 3 →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="work-env-input"
                  className="block text-xs font-medium text-slate-200 mb-2"
                >
                  4. Preferred Work Environment
                </label>
                <input
                  id="work-env-input"
                  type="text"
                  value={form.preferredWorkEnvironment}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferredWorkEnvironment: e.target.value,
                    })
                  }
                  className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="personal-goal-input"
                  className="block text-xs font-medium text-slate-200 mb-2"
                >
                  5. Primary Personal & Academic Career Goal
                </label>
                <textarea
                  id="personal-goal-input"
                  rows={2}
                  value={form.personalGoal}
                  onChange={(e) =>
                    setForm({ ...form, personalGoal: e.target.value })
                  }
                  className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg p-3.5 text-sm text-slate-100 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  aria-label="Back to Assessment Step 2"
                  className="px-4 py-2 text-xs font-medium text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] rounded-lg transition-colors"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  disabled={isDiscovering}
                  onClick={handleCompleteAssessment}
                  aria-label="Generate AI Career Compatibility Report"
                  className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 ${isDiscovering ? 'animate-spin' : ''}`}
                  />
                  <span>
                    {isDiscovering
                      ? 'Synthesizing Compatibility Report...'
                      : 'Generate AI Career Compatibility Report'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <CareerRecommendationCards
        profile={profile}
        recommendations={recommendations}
        onSelectTargetCareer={onSelectTargetCareer}
      />

      <ProblemSolverBanner section="discovery" />
    </div>
  );
}
