'use client';

import React, { useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import {
  AssessmentResponses,
  CareerRecommendation,
  StudentProfile,
} from '@/lib/nexus-types';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface CareerDiscoveryModuleProps {
  profile: StudentProfile;
  assessment: AssessmentResponses;
  recommendations: CareerRecommendation[];
  onSaveAssessment: (updated: AssessmentResponses) => void;
  onRunDiscovery: (updated: AssessmentResponses) => Promise<void>;
  onSelectTargetCareer: (careerName: string) => void;
  isDiscovering: boolean;
}

const AVAILABLE_TOPICS = [
  'Embedded C & Firmware',
  'Algorithms & Systems Software',
  'Edge AI & Signal Processing',
  'Microcontrollers & IoT Sensors',
  'Backend APIs & Distributed Systems',
  'Data Science & Quantitative Math',
  'VLSI & Digital Logic Design',
  'Cybersecurity & Network Protocols',
];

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
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleCompleteAssessment = async () => {
    onSaveAssessment(form);
    await onRunDiscovery(form);
  };

  return (
    <div className="space-y-6">
      <ProblemSolverBanner section="discovery" />

      {/* Ethical Guidance Disclaimer Banner */}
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

      {/* Multi-Step Interactive Assessment Card */}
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
                {AVAILABLE_TOPICS.map((topic) => {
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

      {/* Career Compatibility Report Cards */}
      <section
        aria-label="Recommended Career Pathways"
        className="space-y-4"
      >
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
            const isSelected =
              profile.primaryTargetCareer === rec.careerName;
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
                      Compatibility Indicator: {rec.fitScoreEstimate}%
                      (Estimate)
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
                    <p className="text-cyan-300">
                      {rec.suggestedFirstProject}
                    </p>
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
    </div>
  );
}
