/**
 * @fileoverview Main workspace layout and module router for NEXUS OS.
 * Wraps the application in FirebaseAuthProvider, wires verified cloud progress sync,
 * email login modal, and the 4-step post-login career domain & goal guidance wizard.
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Cloud, LogIn, Menu, RefreshCw, ShieldAlert } from 'lucide-react';
import { NavigationSection } from '@/lib/nexus-types';
import {
  FirebaseAuthProvider,
  useFirebaseAuth,
} from '@/hooks/use-firebase-auth';
import { useNexusState } from '@/hooks/use-nexus-state';
import { NAV_ITEMS, NexusSidebar } from '@/components/nexus-sidebar';
import { OverviewDashboard } from '@/components/nexus-overview';
import { CareerDiscoveryModule } from '@/components/nexus-discovery';
import { RoadmapIntelligenceModule } from '@/components/nexus-roadmap';
import { LearningIntelligenceModule } from '@/components/nexus-learning';
import { ProjectStudioModule } from '@/components/nexus-projects';
import { OpportunityRadarModule } from '@/components/nexus-opportunities';
import { CareerSimulatorModule } from '@/components/nexus-simulator';
import { ProgressAnalyticsModule } from '@/components/nexus-analytics';
import { AICareerAgentModule } from '@/components/nexus-agent';
import { SettingsAndMemoryModule } from '@/components/nexus-settings';
import { NexusErrorBoundary } from '@/components/nexus-error-boundary';
import { NexusAuthModal } from '@/components/nexus-auth-modal';
import { NexusOnboardingFlow } from '@/components/nexus-onboarding-flow';

/**
 * Inner workspace shell consuming FirebaseAuthProvider and useNexusState.
 */
function NexusWorkspaceShell() {
  const [activeSection, setActiveSection] =
    useState<NavigationSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const promptedOnboardingUidRef = useRef<string | null>(null);

  const {
    user,
    authReady,
    authLoading,
    authError,
    authNotice,
    clearAuthFeedback,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendVerificationLink,
    refreshVerificationStatus,
    sendPasswordReset,
    signOutUser,
  } = useFirebaseAuth();

  const {
    state,
    readiness,
    isBusy,
    isOffline,
    errorBanner,
    setErrorBanner,
    cloudSyncStatus,
    lastSyncedAt,
    handleForceCloudSync,
    groundingResult,
    handleToggleMilestone,
    handleUpdateMilestoneStatus,
    handleAddMilestone,
    handleSelectTargetCareer,
    handleSaveAssessment,
    handleRunDiscovery,
    handleRecalculateRoadmapAI,
    handleUpdateSkillProficiency,
    handleGenerateProject,
    handleToggleProjectStep,
    handleToggleBookmarkOpportunity,
    handleRunLiveGrounding,
    handleLogDailyStudy,
    handleSendAgentMessage,
    handleAcceptAgentProposal,
    handleCompleteOnboarding,
    handleUpdateProfile,
    handleImportStateJSON,
    handleResetToDemo,
    handleClearCustomData,
  } = useNexusState(user, authReady);

  // Automatically guide newly signed-in users through Details -> Domain(s) -> Goals -> Guidance
  // once their cloud profile check finishes and they are still on the unpersonalized demo profile.
  useEffect(() => {
    if (!authReady || !user) return;
    if (cloudSyncStatus === 'syncing') return;
    if (promptedOnboardingUidRef.current === user.uid) return;

    if (state.profile.isDemoProfile) {
      promptedOnboardingUidRef.current = user.uid;
      queueMicrotask(() => {
        setAuthModalOpen(false);
        setOnboardingOpen(true);
      });
    } else {
      promptedOnboardingUidRef.current = user.uid;
    }
  }, [authReady, user, cloudSyncStatus, state.profile.isDemoProfile]);

  const activeNavMeta =
    NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-[#090C12] text-slate-100">
      <a
        href="#nexus-main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-sky-400 focus:text-slate-950 focus:font-semibold focus:rounded-md"
      >
        Skip to main content
      </a>

      <NexusSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        profile={state.profile}
        readinessScore={readiness.overallReadiness}
        authUser={user}
        cloudSyncStatus={cloudSyncStatus}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-white/[0.07] bg-[#090C12]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-6 shrink-0">
          {/* Zone 1: Contextual Brand & Active Module Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-slate-400 hover:text-white rounded-md lg:hidden"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm whitespace-nowrap shrink-0">
              <span className="font-display font-semibold tracking-tight text-slate-100">
                NEXUS OS
              </span>
              <span className="text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="text-slate-400 font-normal truncate max-w-[140px] sm:max-w-none">
                {activeNavMeta.label}
              </span>
            </div>
          </div>

          {/* Zone 2: Clean Single-Line Text Navigation Links */}
          <nav
            aria-label="Quick Stage Navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-slate-400"
          >
            {(
              [
                ['overview', 'Overview'],
                ['discovery', 'Discovery'],
                ['roadmap', 'Roadmap'],
                ['simulator', 'Simulator'],
                ['agent', 'AI Agent'],
              ] as const
            ).map(([sec, label]) => (
              <button
                key={sec}
                type="button"
                aria-current={activeSection === sec ? 'page' : undefined}
                onClick={() => setActiveSection(sec)}
                className={`relative py-5 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  activeSection === sec
                    ? 'text-slate-50'
                    : 'hover:text-slate-200'
                }`}
              >
                {label}
                {activeSection === sec && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-400 rounded-full"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: Account Sync Trigger + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={
                user
                  ? `Account settings for ${user.email || 'signed in user'}`
                  : 'Sign in with email to save progress'
              }
              className="px-3 py-2 text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {user ? (
                <>
                  <Cloud
                    className={`w-3.5 h-3.5 ${
                      cloudSyncStatus === 'synced'
                        ? 'text-emerald-400'
                        : cloudSyncStatus === 'needs-verification'
                          ? 'text-amber-300'
                          : 'text-sky-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline max-w-[130px] truncate">
                    {user.displayName || user.email}
                  </span>
                  <span className="sm:hidden">Account</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('agent')}
              aria-label="Open NEXUS AI Career Agent"
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Ask NEXUS Agent
            </button>
          </div>
        </header>

        <main
          id="nexus-main-workspace"
          className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8 max-w-[1320px] w-full mx-auto space-y-6"
        >
          {user && !user.emailVerified && (
            <div
              role="status"
              aria-live="polite"
              className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>
                  Signed in as <strong>{user.email}</strong>. Click the verification link
                  in your inbox to activate automatic cloud progress sync.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void refreshVerificationStatus()}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-300 hover:bg-amber-200 rounded-md inline-flex items-center gap-1 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>I&apos;ve Verified</span>
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void sendVerificationLink()}
                  className="px-3 py-1.5 text-xs font-medium text-amber-200 border border-amber-400/35 hover:bg-amber-400/10 rounded-md transition-colors"
                >
                  Resend Link
                </button>
              </div>
            </div>
          )}

          {isOffline && (
            <div
              role="status"
              aria-live="polite"
              className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200"
            >
              Offline Mode Active: Your profile, roadmap, and local career intelligence remain available and saved in browser memory.
            </div>
          )}

          {errorBanner && (
            <div
              role="alert"
              className="px-4 py-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center justify-between"
            >
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                aria-label="Dismiss error alert"
                className="underline ml-4 whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>
          )}

          <NexusErrorBoundary onResetWorkspace={() => setActiveSection('overview')}>
            {activeSection === 'overview' && (
              <OverviewDashboard
                state={state}
                onNavigate={setActiveSection}
                onToggleMilestone={handleToggleMilestone}
                onQuickAskAgent={handleSendAgentMessage}
                isAgentBusy={isBusy}
              />
            )}

            {activeSection === 'discovery' && (
              <CareerDiscoveryModule
                profile={state.profile}
                assessment={state.assessment}
                recommendations={state.careerRecommendations}
                onSaveAssessment={handleSaveAssessment}
                onRunDiscovery={handleRunDiscovery}
                onSelectTargetCareer={handleSelectTargetCareer}
                isDiscovering={isBusy}
              />
            )}

            {activeSection === 'roadmap' && (
              <RoadmapIntelligenceModule
                profile={state.profile}
                roadmap={state.roadmap}
                onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
                onAddMilestone={handleAddMilestone}
                onSwitchCareerTarget={handleSelectTargetCareer}
                onRecalculateWithAI={handleRecalculateRoadmapAI}
                isRecalculating={isBusy}
              />
            )}

            {activeSection === 'learning' && (
              <LearningIntelligenceModule
                profile={state.profile}
                onUpdateSkillProficiency={handleUpdateSkillProficiency}
              />
            )}

            {activeSection === 'projects' && (
              <ProjectStudioModule
                profile={state.profile}
                projects={state.projects}
                onGenerateProject={handleGenerateProject}
                onToggleProjectStep={handleToggleProjectStep}
                isGenerating={isBusy}
              />
            )}

            {activeSection === 'opportunities' && (
              <OpportunityRadarModule
                profile={state.profile}
                opportunities={state.opportunities}
                onToggleBookmark={handleToggleBookmarkOpportunity}
                onRunLiveGrounding={handleRunLiveGrounding}
                groundingResult={groundingResult}
                isGrounding={isBusy}
              />
            )}

            {activeSection === 'simulator' && (
              <CareerSimulatorModule
                profile={state.profile}
                onSelectSimulatedTarget={handleSelectTargetCareer}
              />
            )}

            {activeSection === 'analytics' && (
              <ProgressAnalyticsModule
                state={state}
                onLogDailyStudy={handleLogDailyStudy}
              />
            )}

            {activeSection === 'agent' && (
              <AICareerAgentModule
                profile={state.profile}
                chatHistory={state.chatHistory}
                onSendMessage={handleSendAgentMessage}
                onAcceptProposal={handleAcceptAgentProposal}
                isBusy={isBusy}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsAndMemoryModule
                state={state}
                onUpdateProfile={handleUpdateProfile}
                onImportStateJSON={handleImportStateJSON}
                onResetToDemo={handleResetToDemo}
                onClearCustomData={handleClearCustomData}
                authUser={user}
                cloudSyncStatus={cloudSyncStatus}
                lastSyncedAt={lastSyncedAt}
                authLoading={authLoading}
                onOpenAuthModal={() => setAuthModalOpen(true)}
                onOpenOnboarding={() => setOnboardingOpen(true)}
                onForceCloudSync={handleForceCloudSync}
                onRefreshVerification={refreshVerificationStatus}
                onSendVerificationLink={sendVerificationLink}
                onSignOut={signOutUser}
              />
            )}
          </NexusErrorBoundary>
        </main>
      </div>

      <NexusAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        authLoading={authLoading}
        authError={authError}
        authNotice={authNotice}
        onClearFeedback={clearAuthFeedback}
        onSignInWithEmail={signInWithEmail}
        onSignUpWithEmail={signUpWithEmail}
        onSignInWithGoogle={signInWithGoogle}
        onSendVerificationLink={sendVerificationLink}
        onRefreshVerification={refreshVerificationStatus}
        onSendPasswordReset={sendPasswordReset}
        onSignOut={signOutUser}
      />

      <NexusOnboardingFlow
        key={user?.uid || 'guest-onboarding'}
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        userEmail={user?.email || null}
        initialName={user?.displayName || ''}
        currentProfile={state.profile}
        onCompleteOnboarding={handleCompleteOnboarding}
      />
    </div>
  );
}

/**
 * Root NEXUS Career Intelligence OS application page wrapped with FirebaseAuthProvider.
 *
 * @returns Full-viewport responsive workspace shell with Email Auth & Cloud Sync.
 */
export default function NexusAppPage() {
  return (
    <FirebaseAuthProvider>
      <NexusWorkspaceShell />
    </FirebaseAuthProvider>
  );
}
