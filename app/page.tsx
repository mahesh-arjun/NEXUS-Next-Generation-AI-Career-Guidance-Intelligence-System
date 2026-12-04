/**
 * @fileoverview Main workspace layout and module router for NEXUS OS.
 * Delegates state lifecycle, persistence, offline detection, and race-safe API calls
 * to the useNexusState custom hook.
 */

'use client';

import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { NavigationSection } from '@/lib/nexus-types';
import { useNexusState } from '@/hooks/use-nexus-state';
import { NexusSidebar } from '@/components/nexus-sidebar';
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

/**
 * Root NEXUS Career Intelligence OS application page.
 *
 * @returns Full-viewport responsive workspace shell and active feature module.
 */
export default function NexusAppPage() {
  const [activeSection, setActiveSection] =
    useState<NavigationSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    state,
    readiness,
    isBusy,
    isOffline,
    errorBanner,
    setErrorBanner,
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
    handleUpdateProfile,
    handleImportStateJSON,
    handleResetToDemo,
    handleClearCustomData,
  } = useNexusState();

  return (
    <div className="min-h-screen flex bg-[#080C16] text-slate-100">
      <a
        href="#nexus-main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-cyan-400 focus:text-slate-950 focus:font-semibold focus:rounded-md"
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
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-800/80 bg-[#0B101E] flex items-center justify-between gap-8 shrink-0">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 text-slate-300 hover:text-white lg:hidden"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span
              className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              NEXUS OS
            </span>
          </div>

          <nav
            aria-label="Quick Stage Navigation"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300"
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
                className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === sec
                    ? 'text-cyan-300 underline underline-offset-4'
                    : ''
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('agent')}
              aria-label="Open NEXUS AI Career Agent"
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Ask NEXUS Agent
            </button>
          </div>
        </header>

        <main
          id="nexus-main-workspace"
          className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-4"
        >
          {isOffline && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200"
            >
              Offline Mode Active: Your profile, roadmap, and local career intelligence remain available and saved in browser memory.
            </div>
          )}

          {errorBanner && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between"
            >
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                aria-label="Dismiss error alert"
                className="underline ml-4"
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
              />
            )}
          </NexusErrorBoundary>
        </main>
      </div>
    </div>
  );
}
