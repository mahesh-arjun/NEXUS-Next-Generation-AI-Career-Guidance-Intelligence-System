import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCareerReadiness,
  computeSkillGapAnalysis,
  filterOpportunities,
  generateStudySchedule,
  generateWeeklyBriefing,
  recalculateRoadmapForCareer,
  simulateCareerPathways,
} from './nexus-engine';
import { DEMO_PATHWAYS, INITIAL_DEMO_STATE } from './nexus-demo-data';

test('calculateCareerReadiness computes bounded readiness metrics from profile and roadmap', () => {
  const result = calculateCareerReadiness(
    INITIAL_DEMO_STATE.profile,
    INITIAL_DEMO_STATE.roadmap
  );

  assert.equal(typeof result.overallReadiness, 'number');
  assert.ok(result.overallReadiness > 0 && result.overallReadiness <= 100);
  assert.equal(result.completedMilestones, 1);
  assert.equal(result.totalMilestones, INITIAL_DEMO_STATE.roadmap.length);
});

test('computeSkillGapAnalysis sorts skills by largest proficiency gap and avoids fake URLs', () => {
  const gaps = computeSkillGapAnalysis(INITIAL_DEMO_STATE.profile);
  assert.equal(gaps.length, INITIAL_DEMO_STATE.profile.skills.length);

  // Verify descending order of gapPercentage
  for (let i = 1; i < gaps.length; i++) {
    assert.ok(
      gaps[i - 1].gapPercentage >= gaps[i].gapPercentage,
      'Skill gaps should be sorted descending by gapPercentage'
    );
  }

  // Verify largest gap is Microcontroller Architecture & Peripherals (85 - 25 = 60)
  assert.equal(gaps[0].skillName, 'Microcontroller Architecture & Peripherals');
  assert.equal(gaps[0].gapPercentage, 60);
  assert.equal(gaps[0].priorityLevel, 'Immediate');
  assert.ok(gaps[0].suggestedSearchQuery.startsWith('Suggested Search:'));
});

test('generateStudySchedule calibrates daily and weekly blocks strictly to dailyStudyHours', () => {
  const gaps = computeSkillGapAnalysis(INITIAL_DEMO_STATE.profile);
  const schedule = generateStudySchedule(INITIAL_DEMO_STATE.profile, gaps);

  assert.equal(schedule.dailyBlocks.length, 3);
  const sumDaily = schedule.dailyBlocks.reduce((acc, b) => acc + b.durationHours, 0);
  assert.equal(Number(sumDaily.toFixed(1)), INITIAL_DEMO_STATE.profile.dailyStudyHours);
  assert.equal(schedule.weeklyBlocks[0].durationHours, 14);
});

test('recalculateRoadmapForCareer preserves completed milestones when target career changes', () => {
  const updated = recalculateRoadmapForCareer(
    INITIAL_DEMO_STATE.roadmap,
    'Software Engineer',
    3
  );

  const completed = updated.filter((m) => m.status === 'Completed');
  assert.equal(completed.length, 1);
  assert.equal(completed[0].title, 'Memory-Safe & Bitwise C Programming Mastery');
  assert.ok(
    updated.some((m) => m.relatedCareer === 'Software Engineer'),
    'New milestones should target Software Engineer'
  );
});

test('simulateCareerPathways dynamically updates estimated weeks as daily study hours increase', () => {
  const simAt2Hours = simulateCareerPathways(
    DEMO_PATHWAYS,
    INITIAL_DEMO_STATE.profile,
    2,
    1500,
    12
  );
  const simAt4Hours = simulateCareerPathways(
    DEMO_PATHWAYS,
    INITIAL_DEMO_STATE.profile,
    4,
    1500,
    12
  );

  assert.equal(simAt2Hours.length, 3);
  assert.ok(
    simAt4Hours[0].estimatedWeeksToReadiness < simAt2Hours[0].estimatedWeeksToReadiness,
    'Doubling daily study hours should reduce estimated weeks to readiness'
  );
});

test('filterOpportunities filters accurately by type, mode, and search query', () => {
  const all = INITIAL_DEMO_STATE.opportunities;
  const hackathons = filterOpportunities(all, { type: 'Hackathon' });
  assert.equal(hackathons.length, 1);
  assert.ok(hackathons[0].name.includes('Smart India Hackathon'));

  const remoteOnly = filterOpportunities(all, { mode: 'Remote' });
  assert.ok(remoteOnly.every((o) => o.mode === 'Remote'));

  const queryMatch = filterOpportunities(all, { searchQuery: 'e-Yantra' });
  assert.equal(queryMatch.length, 1);
});

test('generateWeeklyBriefing synthesizes actual student progress and top three priority actions', () => {
  const report = generateWeeklyBriefing(
    INITIAL_DEMO_STATE.profile,
    INITIAL_DEMO_STATE.roadmap,
    INITIAL_DEMO_STATE.opportunities
  );

  assert.equal(report.completedMilestonesCount, 1);
  assert.equal(report.topThreePriorityActions.length, 3);
  assert.ok(report.newlyIdentifiedSkillGaps.length > 0);
});
