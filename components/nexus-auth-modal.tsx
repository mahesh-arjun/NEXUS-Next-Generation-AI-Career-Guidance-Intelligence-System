/**
 * @fileoverview Accessible Email/Password & Google Sign-In modal for NEXUS OS.
 * Enables students to sign in, register, verify email, and reset passwords so
 * their career roadmap and progress never get lost across sessions or devices.
 */

'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CloudAuthUser } from '@/lib/nexus-cloud-sync';

type AuthModalTab = 'signin' | 'signup' | 'reset';

export interface NexusAuthModalProps {
  open: boolean;
  onClose: () => void;
  user: CloudAuthUser | null;
  authLoading: boolean;
  authError: string | null;
  authNotice: string | null;
  onClearFeedback: () => void;
  onSignInWithEmail: (email: string, password: string) => Promise<boolean>;
  onSignUpWithEmail: (
    displayName: string,
    email: string,
    password: string
  ) => Promise<boolean>;
  onSignInWithGoogle: () => Promise<boolean>;
  onSendVerificationLink: () => Promise<boolean>;
  onRefreshVerification: () => Promise<boolean>;
  onSendPasswordReset: (email: string) => Promise<boolean>;
  onSignOut: () => Promise<void>;
}

/**
 * Renders the modal dialog for Email Login, Registration, Email Verification,
 * Password Reset, and Google Sign-In.
 *
 * @param props - NexusAuthModalProps.
 * @returns Modal dialog element or null when closed.
 */
export function NexusAuthModal({
  open,
  onClose,
  user,
  authLoading,
  authError,
  authNotice,
  onClearFeedback,
  onSignInWithEmail,
  onSignUpWithEmail,
  onSignInWithGoogle,
  onSendVerificationLink,
  onRefreshVerification,
  onSendPasswordReset,
  onSignOut,
}: NexusAuthModalProps) {
  const [tab, setTab] = useState<AuthModalTab>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const switchTab = (next: AuthModalTab) => {
    setTab(next);
    onClearFeedback();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'signin') {
      const ok = await onSignInWithEmail(email, password);
      if (ok) {
        setPassword('');
      }
    } else if (tab === 'signup') {
      const ok = await onSignUpWithEmail(displayName, email, password);
      if (ok) {
        setPassword('');
      }
    } else {
      await onSendPasswordReset(email);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nexus-auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-xl bg-[#10141E] border border-white/[0.1] shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
              <Cloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Cloud Progress Sync · Never Lose Your Roadmap</span>
            </div>
            <h2
              id="nexus-auth-modal-title"
              className="text-lg font-bold text-slate-50"
            >
              {user ? 'Your NEXUS Student Account' : 'Sign In to Save Your Progress'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account login dialog"
            className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-rose-500/12 border border-rose-500/30 text-xs text-rose-200 leading-relaxed"
            >
              {authError}
            </div>
          )}

          {authNotice && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-lg bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-200 leading-relaxed"
            >
              {authNotice}
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-[#090C12] border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-100 truncate">
                    {user.displayName || 'NEXUS Student'}
                  </span>
                  <span className="text-[11px] font-mono text-sky-400">
                    {user.authProvider === 'google.com' ? 'Google' : 'Email'}
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-mono truncate">
                  {user.email}
                </div>
                <div className="pt-1 flex items-center gap-2 text-xs">
                  {user.emailVerified ? (
                    <>
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-emerald-300">
                        Email verified · Automatic cloud sync active
                      </span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck
                        className="w-3.5 h-3.5 text-amber-300 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-amber-300">
                        Verify your email link to activate cloud sync
                      </span>
                    </>
                  )}
                </div>
              </div>

              {!user.emailVerified && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void onRefreshVerification()}
                    className="flex-1 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>I&apos;ve Verified — Sync Now</span>
                  </button>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void onSendVerificationLink()}
                    className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] disabled:opacity-50 rounded-lg transition-colors"
                  >
                    Resend Link
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg transition-colors"
                >
                  Back to Workspace
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void onSignOut()}
                  className="px-4 py-2 text-xs font-medium text-rose-300 bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Clean Underline Mode Tabs */}
              <div
                role="tablist"
                aria-label="Email authentication mode"
                className="flex items-center gap-6 border-b border-white/[0.08] text-xs font-medium"
              >
                {(
                  [
                    ['signin', 'Email Sign In'],
                    ['signup', 'Create Account'],
                    ['reset', 'Reset Password'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    onClick={() => switchTab(id)}
                    className={`relative pb-2.5 transition-colors ${
                      tab === id
                        ? 'text-slate-50'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {label}
                    {tab === id && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-400 rounded-full"
                      />
                    )}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {tab === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-display-name"
                      className="block text-xs text-slate-300 mb-1.5"
                    >
                      Student Name
                    </label>
                    <input
                      id="auth-display-name"
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g., Aarav Sharma"
                      className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs text-slate-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@college.edu.in"
                      className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg pl-9 pr-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                {tab !== 'reset' && (
                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs text-slate-300 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <KeyRound
                        className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-password"
                        type="password"
                        required
                        minLength={6}
                        autoComplete={
                          tab === 'signup' ? 'new-password' : 'current-password'
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg pl-9 pr-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  aria-busy={authLoading}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg transition-colors"
                >
                  {authLoading
                    ? 'Processing...'
                    : tab === 'signin'
                      ? 'Sign In & Sync Progress'
                      : tab === 'signup'
                        ? 'Create Account with Email'
                        : 'Send Password Reset Link'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-white/[0.08]" />
                <span className="shrink-0 mx-3 text-[11px] text-slate-500">
                  or instant verified sync
                </span>
                <div className="flex-grow border-t border-white/[0.08]" />
              </div>

              <button
                type="button"
                disabled={authLoading}
                onClick={async () => {
                  const ok = await onSignInWithGoogle();
                  if (ok) onClose();
                }}
                aria-label="Continue with Google to sync career progress"
                className="w-full py-2.5 px-4 text-xs font-medium text-slate-100 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] disabled:opacity-50 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>Continue with Google</span>
              </button>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Your roadmap, skill proficiency, projects, and saved opportunities
                are privately isolated to your account and synced across devices.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
