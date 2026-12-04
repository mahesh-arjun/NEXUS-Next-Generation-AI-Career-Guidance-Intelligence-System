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
    <div className="space-y-6">
      <ProblemSolverBanner section="discovery" />

      <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Career Exploration & Compatibility Assessment (Non-Clinical)</span>
          </div>
          <p className="text-xs text-slate-200 max-w-3xl">
            This structured self-reflection evaluates your Indian academic stage ({profile.academicStage}), working style, and technical interests to surface compatible career pathways. It is an exploratory decision-support framework, not a clinical psychometric exam or guaranteed employment predictor.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveProgress}
          aria-label="Save assessment progress locally"
          className="px-3.5 py-2 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg whitespace-nowrap shrink-0"
        >
          {savedBanner ? 'Progress Saved Locally ✓' : 'Save Assessment Progress'}
        </button>
      </div>

      <section
        aria-label="Multi-Dimensional Career Discovery Questionnaire"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2
              className="text-lg font-semibold text-slate-100"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              Multi-Dimensional Career Discovery Assessment
            </h2>
            <p className="text-xs text-slate-300">
              Step {step} of 3 · Profile Context: {profile.academicStage} (
              {profile.branch})
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Assessment steps"
            className="flex items-center gap-1.5"
          >
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={step === s}
                aria-label={`Assessment Step ${s}`}
                onClick={() => setStep(s)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  step === s
                    ? 'bg-cyan-400 text-slate-950 font-semibold'
                    : 'bg-[#080C16] text-slate-300 hover:text-slate-100 border border-slate-800'
                }`}
              >
                Step {s}
              </button>
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="problem-solving-pref"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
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
                className="w-full bg-[#080C16] border border-slate-800 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800">
                <label
                  htmlFor="analytical-slider"
                  className="flex justify-between text-xs font-medium text-slate-200"
                >
                  <span>Analytical & Math Rigor</span>
                  <span className="font-mono text-cyan-300">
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
                  className="mt-2 w-full accent-cyan-400"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800">
                <label
                  htmlFor="creativity-slider"
                  className="flex justify-between text-xs font-medium text-slate-200"
                >
                  <span>System Design & Creativity</span>
                  <span className="font-mono text-cyan-300">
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
                  className="mt-2 w-full accent-cyan-400"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800">
                <label
                  htmlFor="comm-slider"
                  className="flex justify-between text-xs font-medium text-slate-200"
                >
                  <span>Technical Communication</span>
                  <span className="font-mono text-cyan-300">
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
                  className="mt-2 w-full accent-cyan-400"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                aria-label="Continue to Assessment Step 2"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg"
              >
                Continue to Step 2 →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <span className="block text-xs font-semibold text-slate-200 mb-2">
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
                      className={`p-3 rounded-lg text-xs font-medium text-left border transition-colors ${
                        active
                          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                          : 'bg-[#080C16] text-slate-300 border-slate-800 hover:text-slate-100'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-200 mb-2">
                3. Preferred Balance: Practical Building vs. Theoretical
                Research
              </span>
              <div className="flex flex-wrap gap-2">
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
                    className={`px-4 py-2 rounded-lg text-xs font-medium border ${
                      form.practicalVsTheoretical === mode
                        ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-semibold'
                        : 'bg-[#080C16] text-slate-200 border-slate-800'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Back to Assessment Step 1"
                className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 rounded-lg"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                aria-label="Continue to Assessment Step 3"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg"
              >
                Continue to Step 3 →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="work-env-input"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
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
                className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="personal-goal-input"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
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
                className="w-full bg-[#080C16] border border-slate-800 rounded-lg p-3 text-sm text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                aria-label="Back to Assessment Step 2"
                className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 rounded-lg"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={isDiscovering}
                onClick={handleCompleteAssessment}
                aria-label="Generate AI Career Compatibility Report"
                className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center gap-2"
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
      </section>

      <CareerRecommendationCards
        profile={profile}
        recommendations={recommendations}
        onSelectTargetCareer={onSelectTargetCareer}
      />
    </div>
  );
}
