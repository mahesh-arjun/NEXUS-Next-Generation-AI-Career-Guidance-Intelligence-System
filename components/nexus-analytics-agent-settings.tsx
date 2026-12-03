'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Bot,
  CheckCircle2,
  FileDown,
  RotateCcw,
  Send,
  Settings,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  AcademicStage,
  AgentMessage,
  NexusAppState,
  StudentProfile,
} from '@/lib/nexus-types';
import {
  calculateCareerReadiness,
  computeSkillGapAnalysis,
} from '@/lib/nexus-engine';

export function ProgressAnalyticsModule({
  state,
  onLogDailyStudy,
}: {
  state: NexusAppState;
  onLogDailyStudy: (day: string, completedHours: number) => void;
}) {
  const { profile, roadmap, projects, weeklyActivityHours } = state;
  const readiness = calculateCareerReadiness(profile, roadmap);
  const gaps = computeSkillGapAnalysis(profile);

  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const inProgressProjects = projects.filter((p) => p.status === 'In Progress').length;

  const totalWeeklyPlanned = weeklyActivityHours.reduce(
    (acc, d) => acc + d.plannedHours,
    0
  );
  const totalWeeklyCompleted = weeklyActivityHours.reduce(
    (acc, d) => acc + d.completedHours,
    0
  );

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90">
        <div className="text-xs text-cyan-400 font-medium">
          Authentic Progress Telemetry · Derived Strictly from Stored Application State
        </div>
        <h2
          className="text-xl font-bold text-slate-100 mt-1"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Competency & Execution Analytics
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          All visualizations reflect your real stored skill proficiencies, roadmap milestone states, and logged weekly study hours.
        </p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-400">Overall Readiness Score</span>
          <div className="text-3xl font-bold font-mono tabular-nums text-cyan-400 mt-1">
            {readiness.overallReadiness}%
          </div>
          <p className="text-xs text-slate-400 mt-1">
            65% Skill Proficiency Weight + 35% Milestone Velocity
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-400">Weekly Study Execution</span>
          <div className="text-3xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            {totalWeeklyCompleted.toFixed(1)}h / {totalWeeklyPlanned.toFixed(1)}h
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {Math.round((totalWeeklyCompleted / Math.max(1, totalWeeklyPlanned)) * 100)}% weekly schedule adherence
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/80">
          <span className="text-xs text-slate-400">Portfolio Project Status</span>
          <div className="text-3xl font-bold font-mono tabular-nums text-amber-300 mt-1">
            {completedProjects} Done · {inProgressProjects} Active
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Out of {projects.length} total architected project specs
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill Proficiency vs Benchmark Chart */}
        <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4">
          <h3
            className="text-base font-semibold text-slate-100"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Skill Proficiency vs. Target Career Requirement
          </h3>
          {profile.skills.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No skills recorded yet. Add skills in Settings & Memory to view proficiency analytics.
            </div>
          ) : (
            <div className="space-y-3">
              {gaps.map((g) => (
                <div key={g.skillName} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">{g.skillName}</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      Current: {g.currentProficiency}% · Target: {g.targetRequirement}%
                    </span>
                  </div>
                  <div className="relative w-full h-3 bg-[#080C16] rounded-md overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-cyan-400 transition-all duration-200"
                      style={{ width: `${g.currentProficiency}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-300"
                      style={{ left: `${g.targetRequirement}%` }}
                      title={`Target Requirement: ${g.targetRequirement}%`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Weekly Study Activity Bar Chart */}
        <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4">
          <div className="flex items-center justify-between">
            <h3
              className="text-base font-semibold text-slate-100"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              Weekly Study Hours (Planned vs. Completed)
            </h3>
            <span className="text-xs text-slate-400">Click +0.5h to log today&apos;s study</span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 pt-2 items-end h-48">
            {weeklyActivityHours.map((item) => {
              const maxH = 4;
              const plannedPct = Math.min(100, (item.plannedHours / maxH) * 100);
              const completedPct = Math.min(100, (item.completedHours / maxH) * 100);
              return (
                <div
                  key={item.day}
                  className="flex flex-col items-center justify-end h-full space-y-2"
                >
                  <div className="w-full flex items-end justify-center gap-1 h-32 bg-[#080C16] p-1.5 rounded-lg border border-slate-800/80">
                    <div
                      className="w-3 bg-slate-700 rounded-sm transition-all"
                      style={{ height: `${plannedPct}%` }}
                      title={`Planned: ${item.plannedHours}h`}
                    />
                    <div
                      className="w-3 bg-cyan-400 rounded-sm transition-all"
                      style={{ height: `${completedPct}%` }}
                      title={`Completed: ${item.completedHours}h`}
                    />
                  </div>
                  <div className="text-center">
                    <span className="block text-xs font-medium text-slate-200">
                      {item.day}
                    </span>
                    <span className="block text-[11px] font-mono tabular-nums text-cyan-400">
                      {item.completedHours}h
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onLogDailyStudy(
                        item.day,
                        Number((item.completedHours + 0.5).toFixed(1))
                      )
                    }
                    className="px-2 py-0.5 text-[10px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700"
                  >
                    +0.5h
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Decision & Milestone Audit Log */}
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3">
        <h3
          className="text-base font-semibold text-slate-100"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Adaptive Career Memory & Decision Audit Log
        </h3>
        <div className="divide-y divide-slate-800/80 text-xs">
          {state.decisionHistory.map((d, idx) => (
            <div key={idx} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-200">{d.action}</span>
                <p className="text-slate-400 mt-0.5">{d.rationale}</p>
              </div>
              <span className="font-mono text-slate-500 shrink-0">{d.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AICareerAgentModule({
  profile,
  chatHistory,
  onSendMessage,
  onAcceptProposal,
  isBusy,
}: {
  profile: StudentProfile;
  chatHistory: AgentMessage[];
  onSendMessage: (msg: string) => Promise<void>;
  onAcceptProposal: (msgId: string) => void;
  isBusy: boolean;
}) {
  const [input, setInput] = useState('');

  const quickPrompts = [
    'I am confused about my career options in ECE.',
    'What should I learn next based on my skill gaps?',
    'I have only 1.5 hours per day during exam month.',
    'Suggest a practical hardware/software project for my budget.',
    'Find internships and hackathons for my academic year.',
    'Compare Embedded Systems Engineer vs Software Engineer.',
    'What should I accomplish this week?',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isBusy) return;
    const text = input.trim();
    setInput('');
    await onSendMessage(text);
  };

  return (
    <div className="space-y-6">
      {/* Orchestrator Workflow Header */}
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs text-cyan-400 font-medium">
              NEXUS Core Multi-Agent Orchestrator · Context-Aware & Epistemically Transparent
            </div>
            <h2
              className="text-xl font-bold text-slate-100 mt-0.5"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              AI Career Intelligence Assistant
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Active Context: {profile.name} ({profile.academicStage})
          </span>
        </div>

        {/* Orchestration Pipeline Steps */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-400 pt-1">
          <span>STUDENT REQUEST</span>
          <span>→</span>
          <span>PROFILE RETRIEVAL</span>
          <span>→</span>
          <span>INTENT CLASSIFICATION</span>
          <span>→</span>
          <span>SPECIALIST SELECTION</span>
          <span>→</span>
          <span>RECONCILIATION</span>
          <span>→</span>
          <span className="text-cyan-400">APPROVAL & PERSISTENCE</span>
        </div>
      </div>

      {/* Suggested Contextual Prompts */}
      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isBusy}
            onClick={() => onSendMessage(q)}
            className="px-3 py-1.5 rounded-lg bg-[#0F1626] hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Transcript */}
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4 max-h-[540px] overflow-y-auto">
        {chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`p-4 rounded-xl border ${
              msg.role === 'student'
                ? 'bg-[#080C16] border-slate-800 ml-auto max-w-2xl'
                : 'bg-[#0B1222] border-cyan-500/30 max-w-4xl'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-2">
              <span className="font-semibold text-slate-200">
                {msg.role === 'student'
                  ? `${profile.name} (Student)`
                  : msg.specialistInvoked || 'NEXUS Core Orchestrator'}
              </span>
              {msg.intentClassification && (
                <span className="font-mono text-[11px] text-cyan-400">
                  Intent: {msg.intentClassification}
                </span>
              )}
            </div>

            <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {msg.content}
            </div>

            {/* Epistemic Breakdown: Facts vs Estimates vs Recommendations */}
            {msg.epistemicBreakdown && (
              <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-[#080C16] border border-slate-800/80">
                  <strong className="text-slate-200 block mb-1">
                    Verified Profile Facts:
                  </strong>
                  <ul className="text-slate-400 space-y-1">
                    {msg.epistemicBreakdown.factsFromProfile.map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-lg bg-[#080C16] border border-slate-800/80">
                  <strong className="text-amber-300 block mb-1">
                    Estimates & Projections:
                  </strong>
                  <ul className="text-slate-400 space-y-1">
                    {msg.epistemicBreakdown.estimatesAndProjections.map((e, i) => (
                      <li key={i}>• {e}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-lg bg-[#080C16] border border-slate-800/80">
                  <strong className="text-cyan-400 block mb-1">
                    Strategic Recommendations:
                  </strong>
                  <ul className="text-slate-400 space-y-1">
                    {msg.epistemicBreakdown.strategicRecommendations.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Student Approval Gate for Profile / Roadmap Changes */}
            {msg.pendingProfileProposal && (
              <div className="mt-3 p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-200">
                  <strong className="text-cyan-300 block">
                    Confirmation Required Before Updating Profile:
                  </strong>
                  {msg.pendingProfileProposal.description}
                </div>
                <button
                  type="button"
                  disabled={msg.pendingProfileProposal.applied}
                  onClick={() => onAcceptProposal(msg.id)}
                  className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-cyan-400 text-slate-950 hover:bg-cyan-300 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {msg.pendingProfileProposal.applied
                    ? '✓ Approved & Applied'
                    : 'Approve & Update Roadmap'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Chat Input Form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-xl bg-[#0F1626] border border-slate-800 flex flex-col sm:flex-row gap-3"
      >
        <label htmlFor="agent-chat-input" className="sr-only">
          Ask NEXUS Career Agent
        </label>
        <input
          id="agent-chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your career question, constraint update, or skill query..."
          className="flex-1 bg-[#080C16] border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={isBusy}
          className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Send className="w-4 h-4" />
          <span>{isBusy ? 'Orchestrating...' : 'Send to NEXUS Core'}</span>
        </button>
      </form>
    </div>
  );
}

export function SettingsAndMemoryModule({
  state,
  onUpdateProfile,
  onResetToDemo,
  onClearCustomData,
}: {
  state: NexusAppState;
  onUpdateProfile: (updated: StudentProfile) => void;
  onResetToDemo: () => void;
  onClearCustomData: () => void;
}) {
  const [form, setForm] = useState<StudentProfile>(state.profile);
  const [statusNotice, setStatusNotice] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.branch.trim()) {
      setStatusNotice('Name and Academic Branch cannot be empty.');
      return;
    }
    onUpdateProfile({
      ...form,
      isDemoProfile: false,
      lastUpdated: new Date().toISOString(),
    });
    setStatusNotice('Student profile and adaptive memory updated and persisted.');
  };

  const handleExportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `nexus_profile_${form.name.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setStatusNotice('Exported complete student career memory as JSON.');
  };

  const stages: AcademicStage[] = [
    'Class 10 Completed',
    'Class 12 / Intermediate',
    'First-Year Undergraduate',
    'Second-Year Undergraduate',
    'Third-Year Undergraduate',
    'Final-Year Undergraduate',
    'Postgraduate',
    'Early-Career / Job Seeker',
  ];

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-400 font-medium">
            Adaptive Career Memory · Full Student Data Ownership (Inspect, Edit, Export, Reset)
          </div>
          <h2
            className="text-xl font-bold text-slate-100 mt-1"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Student Profile & Persistence Controls
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            NEXUS never collects sensitive government IDs or passwords. All data persists locally in your browser with full JSON export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJSON}
            className="px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-lg flex items-center gap-1.5"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export Memory JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResetToDemo();
              setForm(state.profile);
              setStatusNotice('Reloaded Aarav Sharma (First-Year ECE) demonstration journey.');
            }}
            className="px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Demo Student</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClearCustomData();
              setStatusNotice('Cleared stored browser state and reinitialized clean profile.');
            }}
            className="px-3.5 py-2 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 rounded-lg flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Stored Memory</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="p-3.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300">
          {statusNotice}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs text-slate-400 mb-1">
              Student Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="prof-stage" className="block text-xs text-slate-400 mb-1">
              Academic Level / Stage
            </label>
            <select
              id="prof-stage"
              value={form.academicStage}
              onChange={(e) =>
                setForm({
                  ...form,
                  academicStage: e.target.value as AcademicStage,
                })
              }
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            >
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-degree" className="block text-xs text-slate-400 mb-1">
              Degree / Stream
            </label>
            <input
              id="prof-degree"
              type="text"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="prof-branch" className="block text-xs text-slate-400 mb-1">
              Academic Branch / Specialization
            </label>
            <input
              id="prof-branch"
              type="text"
              required
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="prof-city" className="block text-xs text-slate-400 mb-1">
              City & State
            </label>
            <input
              id="prof-city"
              type="text"
              value={form.institutionCity}
              onChange={(e) =>
                setForm({ ...form, institutionCity: e.target.value })
              }
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="prof-cgpa" className="block text-xs text-slate-400 mb-1">
              Current CGPA / Percentage
            </label>
            <input
              id="prof-cgpa"
              type="text"
              value={form.cgpaOrPercentage}
              onChange={(e) =>
                setForm({ ...form, cgpaOrPercentage: e.target.value })
              }
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="prof-hours" className="block text-xs text-slate-400 mb-1">
              Available Daily Study Hours
            </label>
            <input
              id="prof-hours"
              type="number"
              min={0.5}
              max={10}
              step={0.5}
              value={form.dailyStudyHours}
              onChange={(e) =>
                setForm({ ...form, dailyStudyHours: Number(e.target.value) })
              }
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="prof-budget" className="block text-xs text-slate-400 mb-1">
              Monthly Learning Budget (INR)
            </label>
            <input
              id="prof-budget"
              type="number"
              min={0}
              max={50000}
              step={100}
              value={form.monthlyBudgetINR}
              onChange={(e) =>
                setForm({ ...form, monthlyBudgetINR: Number(e.target.value) })
              }
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="prof-target" className="block text-xs text-slate-400 mb-1">
              Primary Target Career
            </label>
            <input
              id="prof-target"
              type="text"
              value={form.primaryTargetCareer}
              onChange={(e) =>
                setForm({ ...form, primaryTargetCareer: e.target.value })
              }
              className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-style" className="block text-xs text-slate-400 mb-1">
            Preferred Working & Learning Style
          </label>
          <input
            id="prof-style"
            type="text"
            value={form.workingStyle}
            onChange={(e) => setForm({ ...form, workingStyle: e.target.value })}
            className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-100"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg"
        >
          Save Profile & Recalculate Intelligence Context
        </button>
      </form>
    </div>
  );
}
