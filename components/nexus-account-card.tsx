/**
 * @fileoverview Cloud Account & Progress Persistence card rendered in Settings & Memory.
 * Shows live email login status, verification actions, manual cloud sync trigger, and sign-out.
 */

'use client';

import React from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { CloudSyncStatus } from '@/hooks/use-nexus-state';
import { CloudAuthUser } from '@/lib/nexus-cloud-sync';

export interface AccountSyncCardProps {
  user: CloudAuthUser | null;
  cloudSyncStatus: CloudSyncStatus;
  lastSyncedAt: string | null;
  authLoading: boolean;
  onOpenAuthModal: () => void;
  onForceCloudSync: () => Promise<void>;
  onRefreshVerification: () => Promise<boolean>;
  onSendVerificationLink: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
}

/**
 * Renders cloud account status and progress backup controls inside Settings & Memory.
 *
 * @param props - AccountSyncCardProps.
 * @returns AccountSyncCard JSX element.
 */
export function AccountSyncCard({
  user,
  cloudSyncStatus,
  lastSyncedAt,
  authLoading,
  onOpenAuthModal,
  onForceCloudSync,
  onRefreshVerification,
  onSendVerificationLink,
  onSignOut,
}: AccountSyncCardProps) {
  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <section
      aria-label="Email Login and Cloud Progress Backup"
      className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-5"
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-2 text-xs font-medium">
          {!user ? (
            <>
              <CloudOff className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-amber-300">
                Local Browser Only · Sign In to Back Up Progress
              </span>
            </>
          ) : !user.emailVerified ? (
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-amber-300">
                Email Verification Required for Cloud Sync
              </span>
            </>
          ) : cloudSyncStatus === 'syncing' ? (
            <>
              <RefreshCw
                className="w-3.5 h-3.5 text-sky-400 animate-spin shrink-0"
                aria-hidden="true"
              />
              <span className="text-sky-400">Syncing Career Progress to Cloud...</span>
            </>
          ) : cloudSyncStatus === 'error' ? (
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
              <span className="text-rose-300">
                Cloud Sync Paused · Local Copy Preserved
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="text-emerald-300">
                Cloud Progress Backup Active
                {formattedSyncTime ? ` · Last synced ${formattedSyncTime}` : ''}
              </span>
            </>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-50">
          {user
            ? `${user.displayName || 'NEXUS Student'} (${user.email})`
            : 'Email Account & Cross-Device Progress Sync'}
        </h3>

        <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
          {!user
            ? 'Sign in with your email address or Google account to automatically save your roadmap milestones, skill proficiency, capstone projects, and saved opportunities to your private cloud workspace.'
            : !user.emailVerified
              ? 'We sent a verification link to your email address. Verify your email to unlock automatic cloud backup and cross-device progress restore.'
              : 'Every update to your profile, roadmap, skills, projects, and opportunity radar is automatically saved to your private Firebase cloud workspace so you never lose progress.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {!user ? (
          <button
            type="button"
            onClick={onOpenAuthModal}
            aria-label="Sign in with email to save career progress"
            className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign In with Email</span>
          </button>
        ) : !user.emailVerified ? (
          <>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onRefreshVerification()}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>I&apos;ve Verified — Sync</span>
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onSendVerificationLink()}
              className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] rounded-lg transition-colors whitespace-nowrap"
            >
              Resend Link
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onSignOut()}
              className="px-3.5 py-2 text-xs font-medium text-rose-300 bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={cloudSyncStatus === 'syncing'}
              onClick={() => void onForceCloudSync()}
              aria-label="Sync career progress to cloud now"
              className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Cloud className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>Sync Now</span>
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onSignOut()}
              aria-label="Sign out of NEXUS account"
              className="px-3.5 py-2 text-xs font-medium text-rose-300 bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </>
        )}
      </div>
    </section>
  );
}
