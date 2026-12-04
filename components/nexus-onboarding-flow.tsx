/**
 * @fileoverview Post-login 4-step Career Onboarding & Guidance Wizard for NEXUS OS.
 * Step 1: Student name & academic/study details after email login.
 * Step 2: Career interest selection — Single Domain, Multiple Domains, or Custom Interest.
 * Step 3: Suitable Career Goals auto-generated from domain(s) OR Custom Career Goal.
 * Step 4: Analyzed Personalized Career Guidance report applied directly to workspace & cloud sync.
 */

'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Layers,
  Sparkles,
  Target,
  UserCheck,
  X,
} from 'lucide-react';
import { ACADEMIC_STAGES } from '@/lib/nexus-config';
import {
  analyzeOnboardingCareerGuidance,
  CAREER_DOMAINS,
  getSuggestedGoalsForDomains,
  OnboardingFormInput,
  OnboardingGuidanceAnalysis,
} from '@/lib/nexus-onboarding';
import { AcademicStage, StudentProfile } from '@/lib/nexus-types';

export interface NexusOnboardingFlowProps {
  open: boolean;
  onClose: () => void;
  userEmail: string | null;
  initialName: string;
  currentProfile: StudentProfile;
  onCompleteOnboarding: (
    input: OnboardingFormInput,
    guidance: OnboardingGuidanceAnalysis
  ) => void;
}

const STEP_LABELS = [
  '1. Your Details',
  '2. Choose Domain(s)',
  '3. Pick Career Goal',
  '4. Career Guidance',
] as const;

/**
 * Renders the interactive 4-step post-login onboarding and personalized career guidance wizard.
 *
 * @param props - NexusOnboardingFlowProps.
 * @returns Onboarding wizard modal or null when closed.
 */
export function NexusOnboardingFlow({
  open,
  onClose,
  userEmail,
  initialName,
  currentProfile,
  onCompleteOnboarding,
}: NexusOnboardingFlowProps) {
  const [step, setStep] = useState<number>(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [form, setForm] = useState<OnboardingFormInput>(() => ({
    name:
      initialName ||
      (currentProfile.isDemoProfile ? '' : currentProfile.name),
    email: userEmail || '',
    academicStage: currentProfile.academicStage,
    degree: currentProfile.degree || 'B.Tech',
    branch: currentProfile.branch || '',
    institutionCity: currentProfile.institutionCity || 'Bengaluru, Karnataka',
    dailyStudyHours: currentProfile.dailyStudyHours || 2,
    monthlyBudgetINR: currentProfile.monthlyBudgetINR || 500,
    domainSelectionMode: 'single',
    selectedDomainIds: ['software'],
    customInterest: '',
    selectedGoalTitle: '',
    customGoal: '',
  }));

  const suggestedGoals = useMemo(
    () =>
      getSuggestedGoalsForDomains(form.selectedDomainIds, form.customInterest),
    [form.selectedDomainIds, form.customInterest]
  );

  const analysis = useMemo(
    () => analyzeOnboardingCareerGuidance(form),
    [form]
  );

  if (!open) return null;

  const toggleDomain = (domainId: string) => {
    setValidationError(null);
    setForm((prev) => {
      if (prev.domainSelectionMode === 'single') {
        return {
          ...prev,
          selectedDomainIds: [domainId],
          selectedGoalTitle: '',
        };
      }
      const exists = prev.selectedDomainIds.includes(domainId);
      const next = exists
        ? prev.selectedDomainIds.filter((id) => id !== domainId)
        : [...prev.selectedDomainIds, domainId];
      return {
        ...prev,
        selectedDomainIds: next,
        selectedGoalTitle: '',
      };
    });
  };

  const handleModeChange = (mode: 'single' | 'multiple') => {
    setValidationError(null);
    setForm((prev) => ({
      ...prev,
      domainSelectionMode: mode,
      selectedDomainIds:
        mode === 'single' && prev.selectedDomainIds.length > 1
          ? [prev.selectedDomainIds[0]]
          : prev.selectedDomainIds,
    }));
  };

  const handleNext = () => {
    setValidationError(null);
    if (step === 1) {
      if (!form.name.trim() || !form.branch.trim()) {
        setValidationError(
          'Please enter your full name and academic branch / stream to continue.'
        );
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (
        form.selectedDomainIds.length === 0 &&
        !form.customInterest.trim()
      ) {
        setValidationError(
          'Please select at least one career domain or enter your own custom interest.'
        );
        return;
      }
      // Pre-select the top suggested goal if none picked yet
      const nextGoals = getSuggestedGoalsForDomains(
        form.selectedDomainIds,
        form.customInterest
      );
      if (!form.selectedGoalTitle && !form.customGoal.trim() && nextGoals[0]) {
        setForm((prev) => ({ ...prev, selectedGoalTitle: nextGoals[0].title }));
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (!form.selectedGoalTitle && !form.customGoal.trim()) {
        setValidationError(
          'Please pick one of the suggested career goals or type your own career goal.'
        );
        return;
      }
      setStep(4);
    }
  };

  const handleApplyAndFinish = () => {
    onCompleteOnboarding(
      { ...form, email: userEmail || form.email },
      analysis
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nexus-onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-3xl my-auto rounded-xl bg-[#10141E] border border-white/[0.1] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header & Step Progress */}
        <div className="px-6 py-5 border-b border-white/[0.08] space-y-4 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Personalized Career Setup
                  {userEmail ? ` · Signed in as ${userEmail}` : ''}
                </span>
              </div>
              <h2
                id="nexus-onboarding-title"
                className="text-xl font-bold text-slate-50"
              >
                {step === 1 && 'Tell Us About Yourself'}
                {step === 2 && 'Choose Your Career Interest Domain(s)'}
                {step === 3 && 'Select a Suitable Goal — Or Enter Your Own'}
                {step === 4 && 'Your Personalized Career Guidance Analysis'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close onboarding wizard"
              className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <ol
            aria-label="Onboarding progress steps"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-medium"
          >
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isCurrent = step === stepNum;
              const isDone = step > stepNum;
              return (
                <li
                  key={label}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`px-3 py-2 rounded-lg border flex items-center gap-1.5 transition-colors ${
                    isCurrent
                      ? 'bg-sky-400/12 border-sky-400/45 text-sky-300'
                      : isDone
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-[#090C12] border-white/[0.07] text-slate-400'
                  }`}
                >
                  {isDone && (
                    <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{label}</span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Scrollable Step Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {validationError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-rose-500/12 border border-rose-500/30 text-xs text-rose-200"
            >
              {validationError}
            </div>
          )}

          {/* STEP 1: Student Name & Academic Details */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Complete your profile so NEXUS calibrates Indian entrance exams,
                salary benchmarks (INR), study schedules, and projects to your exact stage.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="onb-name"
                    className="block text-xs text-slate-300 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="onb-name"
                    type="text"
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="e.g., Priya Nair"
                    className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="onb-stage"
                    className="block text-xs text-slate-300 mb-1.5"
                  >
                    Current Academic Stage *
                  </label>
                  <select
                    id="onb-stage"
                    value={form.academicStage}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        academicStage: e.target.value as AcademicStage,
                      })
                    }
                    className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none"
                  >
                    {ACADEMIC_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="onb-degree"
                    className="block text-xs text-slate-300 mb-1.5"
                  >
                    Degree / Board Stream
                  </label>
                  <input
                    id="onb-degree"
                    type="text"
                    maxLength={100}
                    value={form.degree}
                    onChange={(e) =>
                      setForm({ ...form, degree: e.target.value })
                    }
                    placeholder="e.g., B.Tech, Diploma, Class 12 MPC, B.Sc"
                    className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="onb-branch"
                    className="block text-xs text-slate-300 mb-1.5"
                  >
                    Branch / Specialization *
                  </label>
                  <input
                    id="onb-branch"
                    type="text"
                    required
                    maxLength={120}
                    value={form.branch}
                    onChange={(e) =>
                      setForm({ ...form, branch: e.target.value })
                    }
                    placeholder="e.g., Computer Science, ECE, Mechanical, Commerce"
                    className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="onb-city"
                    className="block text-xs text-slate-300 mb-1.5"
                  >
                    City & State (India)
                  </label>
                  <input
                    id="onb-city"
                    type="text"
                    maxLength={120}
                    value={form.institutionCity}
                    onChange={(e) =>
                      setForm({ ...form, institutionCity: e.target.value })
                    }
                    placeholder="e.g., Hyderabad, Telangana"
                    className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="onb-hours"
                      className="block text-xs text-slate-300 mb-1.5"
                    >
                      Daily Study (hrs)
                    </label>
                    <input
                      id="onb-hours"
                      type="number"
                      min={0.5}
                      max={12}
                      step={0.5}
                      value={form.dailyStudyHours}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          dailyStudyHours: Number(e.target.value),
                        })
                      }
                      className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2.5 text-sm font-mono tabular-nums text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="onb-budget"
                      className="block text-xs text-slate-300 mb-1.5"
                    >
                      Budget (₹/mo)
                    </label>
                    <input
                      id="onb-budget"
                      type="number"
                      min={0}
                      max={500000}
                      step={100}
                      value={form.monthlyBudgetINR}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          monthlyBudgetINR: Number(e.target.value),
                        })
                      }
                      className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2.5 text-sm font-mono tabular-nums text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Single vs. Multiple Career Domains + Custom Interest */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#090C12] border border-white/[0.08]">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                    <span>Domain Selection Mode</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Choose a focused single domain or combine multiple domains for
                    interdisciplinary career paths (e.g., Embedded + AI/ML).
                  </p>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Single or Multiple Domain Selection Mode"
                  className="flex items-center gap-2 shrink-0"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.domainSelectionMode === 'single'}
                    onClick={() => handleModeChange('single')}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      form.domainSelectionMode === 'single'
                        ? 'bg-sky-400 text-slate-950 border-sky-400 font-semibold'
                        : 'bg-white/[0.04] text-slate-300 border-white/[0.1] hover:text-white'
                    }`}
                  >
                    Single Domain
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.domainSelectionMode === 'multiple'}
                    onClick={() => handleModeChange('multiple')}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      form.domainSelectionMode === 'multiple'
                        ? 'bg-sky-400 text-slate-950 border-sky-400 font-semibold'
                        : 'bg-white/[0.04] text-slate-300 border-white/[0.1] hover:text-white'
                    }`}
                  >
                    Multiple Domains
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CAREER_DOMAINS.map((domain) => {
                  const selected = form.selectedDomainIds.includes(domain.id);
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDomain(domain.id)}
                      className={`p-3.5 rounded-xl border text-left transition-colors space-y-1.5 ${
                        selected
                          ? 'bg-sky-400/12 border-sky-400/60 text-slate-50'
                          : 'bg-[#090C12] border-white/[0.08] text-slate-300 hover:border-white/[0.2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-sky-400">
                          {domain.shortTag}
                        </span>
                        {selected && (
                          <CheckCircle2
                            className="w-4 h-4 text-sky-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="text-xs font-semibold text-slate-100">
                        {domain.label}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {domain.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-[#090C12] border border-white/[0.08] space-y-2">
                <label
                  htmlFor="onb-custom-interest"
                  className="block text-xs font-semibold text-slate-200"
                >
                  Have a different or niche interest? Add your own interest / domain (Optional)
                </label>
                <input
                  id="onb-custom-interest"
                  type="text"
                  maxLength={120}
                  value={form.customInterest}
                  onChange={(e) =>
                    setForm({ ...form, customInterest: e.target.value })
                  }
                  placeholder="e.g., Aerospace Propulsion, Quantum Computing, AgriTech, Chartered Accountancy..."
                  className="w-full bg-[#10141E] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Suitable Career Goals + Custom Goal Option */}
          {step === 3 && (
            <div className="space-y-5">
              <p className="text-xs text-slate-400 leading-relaxed">
                Based on your selected domain(s), here are the most suitable Indian
                career goals—including interdisciplinary tracks when multiple domains are combined.
                Choose one below, or write your own custom goal.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {suggestedGoals.map((goal) => {
                  const isPicked =
                    !form.customGoal.trim() &&
                    form.selectedGoalTitle === goal.title;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() => {
                        setValidationError(null);
                        setForm({
                          ...form,
                          selectedGoalTitle: goal.title,
                          customGoal: '',
                        });
                      }}
                      className={`p-4 rounded-xl border text-left transition-colors space-y-2 ${
                        isPicked
                          ? 'bg-sky-400/12 border-sky-400/60'
                          : 'bg-[#090C12] border-white/[0.08] hover:border-white/[0.2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-sky-400">
                          {goal.isInterdisciplinary
                            ? 'Interdisciplinary Fit'
                            : 'Focused Domain Fit'}
                        </span>
                        {isPicked && (
                          <CheckCircle2
                            className="w-4 h-4 text-sky-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-50">
                        {goal.title}
                      </div>
                      <div className="text-[11px] font-mono text-emerald-300">
                        {goal.salaryRangeINR}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {goal.fitSummary}
                      </p>
                      <div className="text-[11px] text-slate-400 pt-1 border-t border-white/[0.06]">
                        <strong className="text-slate-200 font-medium">
                          India Paths:
                        </strong>{' '}
                        {goal.indianPathways.join(' · ')}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-[#090C12] border border-white/[0.08] space-y-2">
                <label
                  htmlFor="onb-custom-goal"
                  className="block text-xs font-semibold text-slate-200"
                >
                  Or define your own custom career goal instead
                </label>
                <input
                  id="onb-custom-goal"
                  type="text"
                  maxLength={120}
                  value={form.customGoal}
                  onChange={(e) => {
                    setValidationError(null);
                    setForm({ ...form, customGoal: e.target.value });
                  }}
                  placeholder="e.g., ISRO Propulsion Scientist, FinTech Quant Developer, Indie Game Designer..."
                  className="w-full bg-[#10141E] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Analyzed Personalized Career Guidance */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-sky-400/[0.07] border border-sky-400/30 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-sky-300 font-semibold flex items-center gap-1.5">
                    <Target className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Recommended Target Goal: {analysis.resolvedGoal}</span>
                  </span>
                  <span className="font-mono text-emerald-300">
                    {analysis.salaryOutlookINR}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {analysis.executiveSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#090C12] border border-white/[0.08] space-y-2.5">
                  <h3 className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Core Skills to Master First</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                    {analysis.coreSkillsToFocus.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#090C12] border border-white/[0.08] space-y-2.5">
                  <h3 className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Key Indian Exams & Hiring Channels</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                    {analysis.recommendedExamsAndPaths.map((pathway) => (
                      <li key={pathway}>{pathway}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#090C12] border border-white/[0.08] space-y-2.5">
                <h3 className="text-xs font-semibold text-emerald-300">
                  Your Next 30-Day Career Execution Plan
                </h3>
                <ol className="space-y-2 text-xs text-slate-200 list-decimal pl-4 leading-relaxed">
                  {analysis.next30DaysActions.map((action, index) => (
                    <li key={index}>{action}</li>
                  ))}
                </ol>
              </div>

              <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 leading-relaxed">
                {analysis.cautionNote}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-white/[0.08] bg-[#0C1018] flex items-center justify-between gap-3 shrink-0">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setValidationError(null);
                setStep((s) => s - 1);
              }}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] rounded-lg inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
            >
              Skip for Now
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg inline-flex items-center gap-1.5 transition-colors"
            >
              <span>
                {step === 3 ? 'Analyze & Generate Career Guidance' : 'Continue'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleApplyAndFinish}
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg inline-flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Apply Guidance & Enter My Workspace</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
