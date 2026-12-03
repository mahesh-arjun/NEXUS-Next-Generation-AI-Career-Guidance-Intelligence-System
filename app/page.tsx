'use client';

import React, { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  AssessmentResponses,
  NavigationSection,
  NexusAppState,
  RoadmapMilestone,
  StudentProfile,
} from '@/lib/nexus-types';
import { INITIAL_DEMO_STATE } from '@/lib/nexus-demo-data';
import {
  calculateCareerReadiness,
  recalculateRoadmapForCareer,
} from '@/lib/nexus-engine';
import { NexusSidebar } from '@/components/nexus-sidebar';
import { OverviewDashboard } from '@/components/nexus-overview';
import {
  CareerDiscoveryModule,
  RoadmapIntelligenceModule,
} from '@/components/nexus-discovery-roadmap';
import {
  LearningIntelligenceModule,
  ProjectStudioModule,
} from '@/components/nexus-learning-projects';
import {
  CareerSimulatorModule,
  OpportunityRadarModule,
} from '@/components/nexus-opportunities-simulator';
import {
  AICareerAgentModule,
  ProgressAnalyticsModule,
  SettingsAndMemoryModule,
} from '@/components/nexus-analytics-agent-settings';

const STORAGE_KEY = 'nexus_career_os_state_v1';

export default function NexusAppPage() {
  const [state, setState] = useState<NexusAppState>(INITIAL_DEMO_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeSection, setActiveSection] = useState<NavigationSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [groundingResult, setGroundingResult] = useState<{
    source: string;
    summary: string;
    groundedLinks: { uri: string; title: string }[];
    verifiedAt: string;
  } | null>(null);

  // Load persisted state from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as NexusAppState;
        if (parsed && parsed.profile && Array.isArray(parsed.roadmap)) {
          setState(parsed);
        }
      }
    } catch (e) {
      console.warn('Could not load saved state from localStorage:', e);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist state changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist state to localStorage:', e);
    }
  }, [state, hydrated]);

  const readiness = calculateCareerReadiness(state.profile, state.roadmap);

  // Handlers
  const handleToggleMilestone = (milestoneId: string) => {
    setState((prev) => {
      const nextRoadmap = prev.roadmap.map((m) => {
        if (m.id !== milestoneId) return m;
        const nextStatus: RoadmapMilestone['status'] =
          m.status === 'Completed'
            ? 'Not Started'
            : m.status === 'In Progress'
              ? 'Completed'
              : 'In Progress';
        return { ...m, status: nextStatus };
      });
      return {
        ...prev,
        roadmap: nextRoadmap,
        decisionHistory: [
          {
            timestamp: new Date().toISOString().split('T')[0],
            action: `Updated Milestone Status (${milestoneId})`,
            rationale: 'Milestone progress toggled by student.',
          },
          ...prev.decisionHistory,
        ],
      };
    });
  };

  const handleUpdateMilestoneStatus = (
    id: string,
    status: RoadmapMilestone['status']
  ) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((m) => (m.id === id ? { ...m, status } : m)),
      decisionHistory: [
        {
          timestamp: new Date().toISOString().split('T')[0],
          action: `Milestone Set to ${status}`,
          rationale: `Updated milestone ${id} status in Roadmap timeline.`,
        },
        ...prev.decisionHistory,
      ],
    }));
  };

  const handleAddMilestone = (ms: RoadmapMilestone) => {
    setState((prev) => ({
      ...prev,
      roadmap: [...prev.roadmap, ms],
      decisionHistory: [
        {
          timestamp: new Date().toISOString().split('T')[0],
          action: `Added Custom Milestone: ${ms.title}`,
          rationale: ms.measurableOutcome,
        },
        ...prev.decisionHistory,
      ],
    }));
  };

  const handleSelectTargetCareer = (careerName: string) => {
    setState((prev) => {
      const updatedRoadmap = recalculateRoadmapForCareer(
        prev.roadmap,
        careerName,
        prev.profile.dailyStudyHours
      );
      return {
        ...prev,
        profile: {
          ...prev.profile,
          primaryTargetCareer: careerName,
          lastUpdated: new Date().toISOString(),
        },
        roadmap: updatedRoadmap,
        decisionHistory: [
          {
            timestamp: new Date().toISOString().split('T')[0],
            action: `Target Career Switched to ${careerName}`,
            rationale:
              'Recalculated roadmap milestones while preserving previously completed milestones.',
          },
          ...prev.decisionHistory,
        ],
      };
    });
  };

  const handleSaveAssessment = (updated: AssessmentResponses) => {
    setState((prev) => ({
      ...prev,
      assessment: updated,
    }));
  };

  const handleRunDiscovery = async (updated: AssessmentResponses) => {
    setIsBusy(true);
    try {
      const res = await fetch('/api/nexus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'discover_careers',
          profile: state.profile,
          assessment: updated,
        }),
      });
      const data = await res.json();
      if (data.recommendations && Array.isArray(data.recommendations)) {
        setState((prev) => ({
          ...prev,
          assessment: updated,
          careerRecommendations: data.recommendations,
          decisionHistory: [
            {
              timestamp: new Date().toISOString().split('T')[0],
              action: 'Completed Multi-Step Career Discovery Assessment',
              rationale: `Generated ${data.recommendations.length} tailored pathways (${data.source}).`,
            },
            ...prev.decisionHistory,
          ],
        }));
      }
    } catch (err) {
      console.warn('Discovery request error, preserving state:', err);
    } finally {
      setIsBusy(false);
    }
  };

  const handleRecalculateRoadmapAI = async () => {
    setIsBusy(true);
    try {
      const res = await fetch('/api/nexus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_roadmap',
          profile: state.profile,
          roadmap: state.roadmap,
        }),
      });
      const data = await res.json();
      if (data.roadmap && Array.isArray(data.roadmap)) {
        setState((prev) => ({
          ...prev,
          roadmap: data.roadmap,
        }));
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleUpdateSkillProficiency = (skillId: string, newLevel: number) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: prev.profile.skills.map((s) =>
          s.id === skillId ? { ...s, currentLevel: newLevel } : s
        ),
      },
    }));
  };

  const handleGenerateProject = async (
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
    focusSkill: string
  ) => {
    setIsBusy(true);
    try {
      const res = await fetch('/api/nexus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_project',
          profile: state.profile,
          projectParams: { difficulty, focusSkill },
        }),
      });
      const data = await res.json();
      if (data.project) {
        setState((prev) => ({
          ...prev,
          projects: [data.project, ...prev.projects],
          decisionHistory: [
            {
              timestamp: new Date().toISOString().split('T')[0],
              action: `Generated Project Spec: ${data.project.title}`,
              rationale: `${difficulty} project targeting ${focusSkill}`,
            },
            ...prev.decisionHistory,
          ],
        }));
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleProjectStep = (projectId: string, stepIndex: number) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const updatedMilestones = p.developmentMilestones.map((m, i) =>
          i === stepIndex ? { ...m, completed: !m.completed } : m
        );
        const allDone = updatedMilestones.every((m) => m.completed);
        const anyDone = updatedMilestones.some((m) => m.completed);
        return {
          ...p,
          developmentMilestones: updatedMilestones,
          status: allDone
            ? 'Completed'
            : anyDone
              ? 'In Progress'
              : 'Recommended',
        };
      }),
    }));
  };

  const handleToggleBookmarkOpportunity = (id: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id ? { ...o, bookmarked: !o.bookmarked } : o
      ),
    }));
  };

  const handleRunLiveGrounding = async (query: string) => {
    setIsBusy(true);
    try {
      const res = await fetch('/api/nexus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ground_opportunities',
          profile: state.profile,
          opportunityQuery: query,
        }),
      });
      const data = await res.json();
      if (data.summary) {
        setGroundingResult(data);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleLogDailyStudy = (day: string, completedHours: number) => {
    setState((prev) => ({
      ...prev,
      weeklyActivityHours: prev.weeklyActivityHours.map((d) =>
        d.day === day ? { ...d, completedHours } : d
      ),
    }));
  };

  const handleSendAgentMessage = async (msgText: string) => {
    const studentMsg = {
      id: `msg-user-${Date.now()}`,
      role: 'student' as const,
      timestamp: new Date().toISOString(),
      content: msgText,
    };

    setState((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, studentMsg],
    }));

    setIsBusy(true);
    try {
      const res = await fetch('/api/nexus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'chat',
          message: msgText,
          profile: state.profile,
          roadmap: state.roadmap,
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setState((prev) => ({
          ...prev,
          chatHistory: [...prev.chatHistory, data.reply],
        }));
      }
    } catch (err) {
      console.warn('Agent chat error:', err);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAcceptAgentProposal = (msgId: string) => {
    const targetMsg = state.chatHistory.find((m) => m.id === msgId);
    const proposal = targetMsg?.pendingProfileProposal;
    if (!proposal || proposal.applied) return;

    setState((prev) => {
      let updatedProfile = { ...prev.profile };
      let updatedRoadmap = [...prev.roadmap];

      if (proposal.field === 'primaryTargetCareer') {
        updatedProfile.primaryTargetCareer = proposal.newValue;
        updatedRoadmap = recalculateRoadmapForCareer(
          prev.roadmap,
          proposal.newValue,
          prev.profile.dailyStudyHours
        );
      } else if (proposal.field === 'dailyStudyHours') {
        const hrs = Math.max(0.5, Number(proposal.newValue) || 2);
        updatedProfile.dailyStudyHours = hrs;
        updatedRoadmap = recalculateRoadmapForCareer(
          prev.roadmap,
          prev.profile.primaryTargetCareer,
          hrs
        );
      }

      return {
        ...prev,
        profile: updatedProfile,
        roadmap: updatedRoadmap,
        chatHistory: prev.chatHistory.map((m) =>
          m.id === msgId && m.pendingProfileProposal
            ? {
                ...m,
                pendingProfileProposal: {
                  ...m.pendingProfileProposal,
                  applied: true,
                },
              }
            : m
        ),
        decisionHistory: [
          {
            timestamp: new Date().toISOString().split('T')[0],
            action: `Approved AI Proposal: ${proposal.description}`,
            rationale: `Updated ${proposal.field} to ${proposal.newValue}`,
          },
          ...prev.decisionHistory,
        ],
      };
    });
  };

  const handleUpdateProfile = (updated: StudentProfile) => {
    setState((prev) => {
      const recalc = recalculateRoadmapForCareer(
        prev.roadmap,
        updated.primaryTargetCareer,
        updated.dailyStudyHours
      );
      return {
        ...prev,
        profile: updated,
        roadmap: recalc,
        decisionHistory: [
          {
            timestamp: new Date().toISOString().split('T')[0],
            action: `Updated Student Profile (${updated.name})`,
            rationale: `Target: ${updated.primaryTargetCareer}, Study Pace: ${updated.dailyStudyHours}h/day`,
          },
          ...prev.decisionHistory,
        ],
      };
    });
  };

  const handleResetToDemo = () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(INITIAL_DEMO_STATE)
    );
    setState(INITIAL_DEMO_STATE);
  };

  const handleClearCustomData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_DEMO_STATE);
  };

  return (
    <div className="min-h-screen flex bg-[#080C16] text-slate-100">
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
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="h-16 px-4 sm:px-6 border-b border-slate-800/80 bg-[#0B101E] flex items-center justify-between gap-8 shrink-0">
          {/* Zone 1: Brand / Breadcrumb */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 text-slate-300 hover:text-white lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span
              className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              NEXUS OS
            </span>
          </div>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Quick Stage Navigation"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400"
          >
            <button
              type="button"
              onClick={() => setActiveSection('overview')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'overview' ? 'text-cyan-400 underline underline-offset-4' : ''
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('discovery')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'discovery' ? 'text-cyan-400 underline underline-offset-4' : ''
              }`}
            >
              Discovery
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('roadmap')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'roadmap' ? 'text-cyan-400 underline underline-offset-4' : ''
              }`}
            >
              Roadmap
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('simulator')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'simulator' ? 'text-cyan-400 underline underline-offset-4' : ''
              }`}
            >
              Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('agent')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'agent' ? 'text-cyan-400 underline underline-offset-4' : ''
              }`}
            >
              AI Agent
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('agent')}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Ask NEXUS Agent
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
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
              onResetToDemo={handleResetToDemo}
              onClearCustomData={handleClearCustomData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
