import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { INITIAL_DEMO_STATE } from './nexus-demo-data';
import {
  evaluateCareerDiscoveryLocally,
  recalculateRoadmapForCareer,
  calculateCareerReadiness,
} from './nexus-engine';
import { validateAndSanitizeProfile } from './nexus-security';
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

// ============================================================================
// 1. COMPONENT RENDER & ACCESSIBILITY TESTS FOR ALL MAIN SCREENS
// ============================================================================

test('OverviewDashboard renders India entrance exam matrix, regional INR hubs, and accessible progress bars', () => {
  const html = renderToStaticMarkup(
    React.createElement(OverviewDashboard, {
      state: INITIAL_DEMO_STATE,
      onNavigate: () => {},
      onToggleMilestone: () => {},
      onQuickAskAgent: async () => {},
      isAgentBusy: false,
    })
  );

  assert.ok(html.includes('Welcome back, Aarav Sharma'));
  assert.ok(html.includes('JEE Main'));
  assert.ok(html.includes('Bengaluru, Karnataka'));
  assert.ok(html.includes('role="progressbar"'));
  assert.ok(html.includes('Challenge Resolved:'));
  assert.ok(html.includes('How NEXUS Solves It:'));
});

test('CareerDiscoveryModule renders multi-step questionnaire, ethical disclaimer, and compatibility cards', () => {
  const html = renderToStaticMarkup(
    React.createElement(CareerDiscoveryModule, {
      profile: INITIAL_DEMO_STATE.profile,
      assessment: INITIAL_DEMO_STATE.assessment,
      recommendations: INITIAL_DEMO_STATE.careerRecommendations,
      onSaveAssessment: () => {},
      onRunDiscovery: async () => {},
      onSelectTargetCareer: () => {},
      isDiscovering: false,
    })
  );

  assert.ok(html.includes('Multi-Dimensional Career Discovery Assessment'));
  assert.ok(html.includes('Embedded Systems Engineer'));
  assert.ok(html.includes('Software Engineer'));
  assert.ok(html.includes('AI/ML Engineer'));
  assert.ok(html.includes('role="tablist"'));
});

test('RoadmapIntelligenceModule renders interactive milestones, phase filters, and custom milestone form', () => {
  const html = renderToStaticMarkup(
    React.createElement(RoadmapIntelligenceModule, {
      profile: INITIAL_DEMO_STATE.profile,
      roadmap: INITIAL_DEMO_STATE.roadmap,
      onUpdateMilestoneStatus: () => {},
      onAddMilestone: () => {},
      onSwitchCareerTarget: () => {},
      onRecalculateWithAI: async () => {},
      isRecalculating: false,
    })
  );

  assert.ok(
    html.includes('Memory-Safe &amp; Bitwise C Programming Mastery')
  );
  assert.ok(html.includes('Add Custom Career Milestone'));
  assert.ok(html.includes('Short-Term (0-3 Months)'));
});

test('LearningIntelligenceModule renders skill-gap matrix, NPTEL search queries, study blocks, and skill graph', () => {
  const html = renderToStaticMarkup(
    React.createElement(LearningIntelligenceModule, {
      profile: INITIAL_DEMO_STATE.profile,
      onUpdateSkillProficiency: () => {},
    })
  );

  assert.ok(html.includes('Microcontroller Architecture &amp; Peripherals'));
  assert.ok(html.includes('Daily Study Plan'));
  assert.ok(html.includes('Skill Intelligence Dependency Graph'));
  assert.ok(html.includes('Suggested Search:'));
});

test('ProjectStudioModule renders hardware/software project specs, INR costs, and GitHub repo structures', () => {
  const html = renderToStaticMarkup(
    React.createElement(ProjectStudioModule, {
      profile: INITIAL_DEMO_STATE.profile,
      projects: INITIAL_DEMO_STATE.projects,
      onGenerateProject: async () => {},
      onToggleProjectStep: () => {},
      isGenerating: false,
    })
  );

  assert.ok(
    html.includes(
      'Interrupt-Driven Serial Telemetry &amp; Python Diagnostic Console'
    )
  );
  assert.ok(html.includes('firmware/src/ring_buffer.c'));
  assert.ok(html.includes('Generate Custom Project Spec'));
});

test('OpportunityRadarModule renders verified Demonstration Sample badges, filters, and empty state fallback', () => {
  const html = renderToStaticMarkup(
    React.createElement(OpportunityRadarModule, {
      profile: INITIAL_DEMO_STATE.profile,
      opportunities: INITIAL_DEMO_STATE.opportunities,
      onToggleBookmark: () => {},
      onRunLiveGrounding: async () => {},
      groundingResult: {
        source: 'gemini-google-search-grounding',
        summary: 'Live verification completed.',
        groundedLinks: [{ uri: 'https://eyantra.org', title: 'e-Yantra Portal' }],
        verifiedAt: '2026-12-03',
      },
      isGrounding: false,
    })
  );

  assert.ok(html.includes('e-Yantra Robotics Competition'));
  assert.ok(html.includes('Smart India Hackathon'));
  assert.ok(html.includes('Demonstration Sample'));
  assert.ok(html.includes('Live verification completed.'));

  // Empty opportunities list renders clean empty state
  const emptyHtml = renderToStaticMarkup(
    React.createElement(OpportunityRadarModule, {
      profile: INITIAL_DEMO_STATE.profile,
      opportunities: [],
      onToggleBookmark: () => {},
      onRunLiveGrounding: async () => {},
      groundingResult: null,
      isGrounding: false,
    })
  );
  assert.ok(
    emptyHtml.includes(
      'No opportunities match the active filter combination.'
    )
  );
});

test('CareerSimulatorModule, ProgressAnalyticsModule, AICareerAgentModule, and SettingsAndMemoryModule render cleanly', () => {
  const simHtml = renderToStaticMarkup(
    React.createElement(CareerSimulatorModule, {
      profile: INITIAL_DEMO_STATE.profile,
      onSelectSimulatedTarget: () => {},
    })
  );
  assert.ok(simHtml.includes('Multi-Pathway Trade-Off'));

  const analyticsHtml = renderToStaticMarkup(
    React.createElement(ProgressAnalyticsModule, {
      state: INITIAL_DEMO_STATE,
      onLogDailyStudy: () => {},
    })
  );
  assert.ok(analyticsHtml.includes('Competency &amp; Execution Analytics'));

  const agentHtml = renderToStaticMarkup(
    React.createElement(AICareerAgentModule, {
      profile: INITIAL_DEMO_STATE.profile,
      chatHistory: INITIAL_DEMO_STATE.chatHistory,
      onSendMessage: async () => {},
      onAcceptProposal: () => {},
      isBusy: false,
    })
  );
  assert.ok(agentHtml.includes('AI Career Intelligence Assistant'));
  assert.ok(agentHtml.includes('Verified Profile Facts:'));

  const settingsHtml = renderToStaticMarkup(
    React.createElement(SettingsAndMemoryModule, {
      state: INITIAL_DEMO_STATE,
      onUpdateProfile: () => {},
      onResetToDemo: () => {},
      onClearCustomData: () => {},
    })
  );
  assert.ok(settingsHtml.includes('Polytechnic / Engineering Diploma'));
  assert.ok(settingsHtml.includes('Export Memory JSON'));
});

// ============================================================================
// 2. END-TO-END FLOW TEST: ONBOARDING → CAREER SUGGESTION → ROADMAP ADAPTATION
// ============================================================================

test('End-to-End Flow: Indian Diploma/B.Tech student onboarding → career discovery suggestion → roadmap generation & milestone completion', () => {
  // Step 1: Student completes onboarding profile
  const onboardingValidation = validateAndSanitizeProfile({
    ...INITIAL_DEMO_STATE.profile,
    name: 'Priya Nair',
    academicStage: 'Polytechnic / Engineering Diploma',
    degree: 'Diploma in Electronics & Communication',
    branch: 'Electronics and Communication Engineering (ECE)',
    institutionCity: 'Chennai, Tamil Nadu',
    dailyStudyHours: 3,
    monthlyBudgetINR: 1200,
  });

  assert.equal(onboardingValidation.valid, true);
  if (!onboardingValidation.valid) return;
  const studentProfile = onboardingValidation.profile;

  // Step 2: Student completes Career Discovery Assessment favoring Software & AI
  const discoveryRecs = evaluateCareerDiscoveryLocally(
    studentProfile,
    {
      ...INITIAL_DEMO_STATE.assessment,
      technicalInterests: [
        'Algorithms & Systems Software',
        'Backend APIs & Distributed Systems',
      ],
      analyticalThinking: 5,
    },
    INITIAL_DEMO_STATE.careerRecommendations
  );

  assert.equal(discoveryRecs.length, 3);
  const chosenCareer = discoveryRecs.find(
    (r) => r.careerName === 'Software Engineer'
  );
  assert.ok(chosenCareer);

  // Step 3: Student selects Software Engineer and generates personalized roadmap
  studentProfile.primaryTargetCareer = chosenCareer.careerName;
  const generatedRoadmap = recalculateRoadmapForCareer(
    INITIAL_DEMO_STATE.roadmap,
    studentProfile.primaryTargetCareer,
    studentProfile.dailyStudyHours
  );

  // Previously completed milestone is preserved, new SDE milestones are active
  assert.equal(
    generatedRoadmap.filter((m) => m.status === 'Completed').length,
    1
  );
  assert.ok(
    generatedRoadmap.some((m) => m.relatedCareer === 'Software Engineer')
  );

  // Step 4: Student completes an active SDE milestone and readiness increases
  const beforeReadiness = calculateCareerReadiness(
    studentProfile,
    generatedRoadmap
  ).overallReadiness;

  const updatedRoadmap = generatedRoadmap.map((m, idx) =>
    idx === 1 ? { ...m, status: 'Completed' as const } : m
  );
  const afterReadiness = calculateCareerReadiness(
    studentProfile,
    updatedRoadmap
  ).overallReadiness;

  assert.ok(
    afterReadiness > beforeReadiness,
    `Completing a roadmap milestone must increase readiness (${beforeReadiness}% -> ${afterReadiness}%)`
  );
});
