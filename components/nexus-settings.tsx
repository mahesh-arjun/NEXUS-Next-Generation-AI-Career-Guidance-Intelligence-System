/**
 * @fileoverview Student Profile, Adaptive Memory & Privacy controls for NEXUS OS.
 * Enables full inspection, editing, JSON export, schema-validated JSON import,
 * demo reset, and local memory clearing.
 */

'use client';

import React, { useState } from 'react';
import { FileDown, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { CloudSyncStatus } from '@/hooks/use-nexus-state';
import { CloudAuthUser } from '@/lib/nexus-cloud-sync';
import { AcademicStage, NexusAppState, StudentProfile } from '@/lib/nexus-types';
import { ACADEMIC_STAGES } from '@/lib/nexus-config';
import { INITIAL_DEMO_STATE } from '@/lib/nexus-demo-data';
import { sanitizeTextInput } from '@/lib/nexus-security';
import { downloadTextFile } from '@/lib/utils';
import { AccountSyncCard } from './nexus-account-card';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface SettingsAndMemoryModuleProps {
  state: NexusAppState;
  onUpdateProfile: (updated: StudentProfile) => void;
  onResetToDemo: () => void;
  onClearCustomData: () => void;
  onImportStateJSON?: (rawJson: string) => { ok: boolean; message: string };
  authUser?: CloudAuthUser | null;
  cloudSyncStatus?: CloudSyncStatus;
  lastSyncedAt?: string | null;
  authLoading?: boolean;
  onOpenAuthModal?: () => void;
  onOpenOnboarding?: () => void;
  onForceCloudSync?: () => Promise<void>;
  onRefreshVerification?: () => Promise<boolean>;
  onSendVerificationLink?: () => Promise<boolean>;
  onSignOut?: () => Promise<void>;
}

/**
 * Renders profile editing form and local browser persistence controls.
 *
 * @param props - SettingsAndMemoryModuleProps.
 * @returns SettingsAndMemoryModule JSX element.
 */
export function SettingsAndMemoryModule({
  state,
  onUpdateProfile,
  onResetToDemo,
  onClearCustomData,
  onImportStateJSON,
  authUser = null,
  cloudSyncStatus = 'local-only',
  lastSyncedAt = null,
  authLoading = false,
  onOpenAuthModal,
  onOpenOnboarding,
  onForceCloudSync,
  onRefreshVerification,
  onSendVerificationLink,
  onSignOut,
}: SettingsAndMemoryModuleProps) {
  const [form, setForm] = useState<StudentProfile>(state.profile);
  const [statusNotice, setStatusNotice] = useState('');
  const [importJsonText, setImportJsonText] = useState('');
  const [showImportPanel, setShowImportPanel] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTextInput(form.name, 100);
    const cleanBranch = sanitizeTextInput(form.branch, 120);
    if (!cleanName || !cleanBranch) {
      setStatusNotice('Name and Academic Branch cannot be empty.');
      return;
    }
    onUpdateProfile({
      ...form,
      name: cleanName,
      branch: cleanBranch,
      isDemoProfile: false,
      lastUpdated: new Date().toISOString(),
    });
    setStatusNotice(
      'Student profile and adaptive memory updated and persisted.'
    );
  };

  const handleExportJSON = () => {
    downloadTextFile(
      JSON.stringify(state, null, 2),
      `nexus_profile_${form.name.replace(/\s+/g, '_')}.json`,
      'application/json'
    );
    setStatusNotice('Exported complete student career memory as JSON.');
  };

  const handleRunImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onImportStateJSON) return;
    const res = onImportStateJSON(importJsonText);
    setStatusNotice(res.message);
    if (res.ok) {
      setImportJsonText('');
      setShowImportPanel(false);
    }
  };

  return (
    <div className="space-y-7">
      {onOpenAuthModal && onForceCloudSync && onRefreshVerification && onSendVerificationLink && onSignOut && (
        <AccountSyncCard
          user={authUser}
          cloudSyncStatus={cloudSyncStatus}
          lastSyncedAt={lastSyncedAt}
          authLoading={authLoading}
          onOpenAuthModal={onOpenAuthModal}
          onForceCloudSync={onForceCloudSync}
          onRefreshVerification={onRefreshVerification}
          onSendVerificationLink={onSendVerificationLink}
          onSignOut={onSignOut}
        />
      )}

      <div className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="text-xs text-sky-400 font-medium">
            Adaptive Career Memory · Full Student Data Ownership
          </div>
          <h2 className="text-xl font-bold text-slate-50">
            Student Profile & Persistence Controls
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            NEXUS never collects sensitive government IDs (Aadhaar/PAN). Sign in with your
            email to back up progress to the cloud, or export/import JSON locally anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenOnboarding && (
            <button
              type="button"
              onClick={onOpenOnboarding}
              aria-label="Run guided career domain and goal onboarding wizard"
              className="px-3.5 py-2 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Career Setup Wizard</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportJSON}
            aria-label="Export student career memory as JSON file"
            className="px-3.5 py-2 text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/[0.1] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>Export Memory JSON</span>
          </button>
          <button
            type="button"
            aria-expanded={showImportPanel}
            onClick={() => setShowImportPanel((v) => !v)}
            aria-label="Toggle import career memory JSON panel"
            className="px-3.5 py-2 text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] text-amber-300 border border-white/[0.1] rounded-lg transition-colors whitespace-nowrap"
          >
            Import Memory JSON
          </button>
          <button
            type="button"
            onClick={() => {
              onResetToDemo();
              setForm(INITIAL_DEMO_STATE.profile);
              setStatusNotice(
                'Reloaded Aarav Sharma (First-Year ECE) demonstration journey.'
              );
            }}
            aria-label="Reset profile to demonstration student Aarav Sharma"
            className="px-3.5 py-2 text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/[0.1] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Reset to Demo Student</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClearCustomData();
              setStatusNotice(
                'Cleared stored browser state and reinitialized clean profile.'
              );
            }}
            aria-label="Delete stored browser memory"
            className="px-3.5 py-2 text-xs font-medium bg-rose-500/12 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete Stored Memory</span>
          </button>
        </div>
      </div>

      {showImportPanel && (
        <form
          onSubmit={handleRunImport}
          aria-label="Import Student Career Memory JSON"
          className="p-6 rounded-xl bg-[#10141E] border border-amber-400/35 space-y-3"
        >
          <label
            htmlFor="import-json-textarea"
            className="block text-xs font-semibold text-amber-300"
          >
            Paste Exported NEXUS Memory JSON (Validated & Sanitized Before Restore)
          </label>
          <textarea
            id="import-json-textarea"
            rows={4}
            value={importJsonText}
            onChange={(e) => setImportJsonText(e.target.value)}
            placeholder='{"profile": {"name": "Aarav Sharma", "branch": "ECE", ...}}'
            className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg p-3.5 text-xs font-mono text-slate-100 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Validate and restore imported JSON memory"
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
          >
            Validate & Restore Memory
          </button>
        </form>
      )}

      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 rounded-lg bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-300"
        >
          {statusNotice}
        </div>
      )}

      <form
        onSubmit={handleSave}
        aria-label="Edit Student Profile and Constraints"
        className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="prof-name"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Student Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-stage"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Academic Level / Stage (India)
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
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
            >
              {ACADEMIC_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prof-degree"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Degree / Stream (e.g., B.Tech, Diploma, Class 12 MPC)
            </label>
            <input
              id="prof-degree"
              type="text"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-branch"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Academic Branch / Specialization
            </label>
            <input
              id="prof-branch"
              type="text"
              required
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-city"
              className="block text-xs text-slate-400 mb-1.5"
            >
              City & State (Regional Job Market Context)
            </label>
            <input
              id="prof-city"
              type="text"
              value={form.institutionCity}
              onChange={(e) =>
                setForm({ ...form, institutionCity: e.target.value })
              }
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-cgpa"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Current CGPA / Board Percentage
            </label>
            <input
              id="prof-cgpa"
              type="text"
              value={form.cgpaOrPercentage}
              onChange={(e) =>
                setForm({ ...form, cgpaOrPercentage: e.target.value })
              }
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-hours"
              className="block text-xs text-slate-400 mb-1.5"
            >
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
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 font-mono tabular-nums focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-budget"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Monthly Learning Budget (INR ₹)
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
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 font-mono tabular-nums focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-target"
              className="block text-xs text-slate-400 mb-1.5"
            >
              Primary Target Career
            </label>
            <input
              id="prof-target"
              type="text"
              value={form.primaryTargetCareer}
              onChange={(e) =>
                setForm({ ...form, primaryTargetCareer: e.target.value })
              }
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prof-style"
            className="block text-xs text-slate-400 mb-1.5"
          >
            Preferred Working & Learning Style
          </label>
          <input
            id="prof-style"
            type="text"
            value={form.workingStyle}
            onChange={(e) => setForm({ ...form, workingStyle: e.target.value })}
            className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          aria-label="Save student profile and recalculate intelligence context"
          className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
        >
          Save Profile & Recalculate Intelligence Context
        </button>
      </form>

      <ProblemSolverBanner section="settings" />
    </div>
  );
}
