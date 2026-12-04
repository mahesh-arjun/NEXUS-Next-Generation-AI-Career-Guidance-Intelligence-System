/**
 * @fileoverview Deterministic career intelligence engine for NEXUS OS.
 * Computes career readiness scores, skill-gap rankings, calibrated study schedules,
 * adaptive roadmaps, pathway simulations, opportunity filtering, and weekly briefings.
 */

import { ENGINE_CONSTANTS } from './nexus-config';
import {
  AssessmentResponses,
  CareerReadinessSummary,
  CareerRecommendation,
  NexusAppState,
  OpportunityRecord,
  PathwaySimulationInput,
  PathwaySimulationOutput,
  ProjectSpecification,
  RoadmapMilestone,
  SkillGapItem,
  StudentProfile,
  StudyPlanBlock,
  WeeklyBriefingReport,
} from './nexus-types';

/**
 * Calculates overall career readiness percentage based on current vs target skill levels
 * and roadmap milestone completion. Pure, deterministic calculation.
 *
 * @param profile - Current student profile containing skill proficiencies.
 * @param roadmap - Current list of roadmap milestones and statuses.
 * @returns Readiness breakdown including overall, skill, and milestone percentages.
 */
export function calculateCareerReadiness(
  profile: StudentProfile,
  roadmap: RoadmapMilestone[]
): CareerReadinessSummary {
  const skills = profile.skills || [];
  let totalTarget = 0;
  let totalCurrentCapped = 0;

  for (const s of skills) {
    const target = Math.max(1, s.targetLevel);
    totalTarget += target;
    totalCurrentCapped += Math.min(s.currentLevel, target);
  }

  const skillReadiness =
    totalTarget > 0 ? Math.round((totalCurrentCapped / totalTarget) * 100) : 0;

  const totalMilestones = roadmap.length;
  const completedMilestones = roadmap.filter((m) => m.status === 'Completed').length;
  const inProgressMilestones = roadmap.filter((m) => m.status === 'In Progress').length;

  const milestoneCompletionRate =
    totalMilestones > 0
      ? Math.round(
          ((completedMilestones +
            inProgressMilestones * ENGINE_CONSTANTS.IN_PROGRESS_MILESTONE_CREDIT) /
            totalMilestones) *
            100
        )
      : 0;

  const overallReadiness = Math.round(
    skillReadiness * ENGINE_CONSTANTS.SKILL_READINESS_WEIGHT +
      milestoneCompletionRate * ENGINE_CONSTANTS.MILESTONE_COMPLETION_WEIGHT
  );

  return {
    overallReadiness: Math.min(100, Math.max(0, overallReadiness)),
    skillReadiness: Math.min(100, Math.max(0, skillReadiness)),
    milestoneCompletionRate: Math.min(100, Math.max(0, milestoneCompletionRate)),
    completedMilestones,
    totalMilestones,
  };
}

/**
 * Computes transparent skill gaps comparing student's current proficiency against target requirements.
 * Never fabricates external course URLs or prices; generates verifiable search queries and practical exercises.
 *
 * @param profile - Student profile containing current and target skill ratings.
 * @returns Sorted array of SkillGapItem objects from largest to smallest gap.
 */
export function computeSkillGapAnalysis(profile: StudentProfile): SkillGapItem[] {
  const targetCareer = profile.primaryTargetCareer;

  return (profile.skills || [])
    .map((skill) => {
      const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
      const priorityLevel: SkillGapItem['priorityLevel'] =
        gap >= ENGINE_CONSTANTS.IMMEDIATE_GAP_THRESHOLD
          ? 'Immediate'
          : gap >= ENGINE_CONSTANTS.SECONDARY_GAP_THRESHOLD
            ? 'Secondary'
            : 'Maintenance';

      return {
        skillName: skill.name,
        category: skill.category,
        currentProficiency: skill.currentLevel,
        targetRequirement: skill.targetLevel,
        gapPercentage: gap,
        priorityLevel,
        reasonForRecommendation:
          gap > 0
            ? `${skill.name} has a ${gap}% proficiency delta relative to the benchmark for ${targetCareer}. Closing this gap unlocks intermediate systems projects and technical interview readiness.`
            : `Current proficiency meets target benchmark for ${targetCareer}; maintain via periodic project integration.`,
        suggestedSearchQuery: `Suggested Search: "${skill.name} for ${targetCareer} NPTEL or official documentation tutorial"`,
        practicalExercise: `Write a standalone, unit-tested implementation demonstrating ${skill.name} edge cases without external boilerplate libraries.`,
        miniProjectIdea: `Build a compact command-line or hardware module integrating ${skill.name} with your ${profile.branch} coursework.`,
        revisionRecommendation: `Review core invariants weekly for 25 minutes and document 3 debugging lessons in your engineering logbook.`,
      };
    })
    .sort((a, b) => b.gapPercentage - a.gapPercentage);
}

/**
 * Generates a daily and weekly study schedule calibrated strictly to the student's dailyStudyHours.
 */
export function generateStudySchedule(
  profile: StudentProfile,
  skillGaps: SkillGapItem[]
): {
  dailyBlocks: StudyPlanBlock[];
  weeklyBlocks: StudyPlanBlock[];
} {
  const rawHours = Number(profile.dailyStudyHours);
  const dailyHours = Math.max(0.5, Number.isFinite(rawHours) && rawHours > 0 ? rawHours : 0.5);
  const topGap = skillGaps[0]?.skillName || 'Core Programming Fundamentals';
  const secondGap = skillGaps[1]?.skillName || 'Data Structures & Problem Solving';
  const thirdGap = skillGaps[2]?.skillName || 'Applied Systems Project';

  const coreConceptHours = Number(
    (dailyHours * ENGINE_CONSTANTS.DAILY_CONCEPT_ALLOCATION).toFixed(1)
  );
  const practiceHours = Number(
    (dailyHours * ENGINE_CONSTANTS.DAILY_PRACTICE_ALLOCATION).toFixed(1)
  );
  const revisionHours = Number(
    Math.max(0.2, dailyHours - coreConceptHours - practiceHours).toFixed(1)
  );

  const dailyBlocks: StudyPlanBlock[] = [
    {
      dayOrWeek: 'Daily Block 1 (Deep Focus)',
      focusTopic: `${topGap} — Concept & Datasheet/Spec Analysis`,
      durationHours: coreConceptHours,
      deliverable: 'Annotated notes + 1 working code/circuit snippet',
      rationale: `Allocated 45% of your ${dailyHours}h/day budget to close your largest skill gap (${topGap}).`,
    },
    {
      dayOrWeek: 'Daily Block 2 (Hands-On Build)',
      focusTopic: `${secondGap} — Applied Implementation & Debugging`,
      durationHours: practiceHours,
      deliverable: 'Commit tested code or problem solution to local Git repo',
      rationale: 'Translates theoretical learning into verifiable engineering artifact.',
    },
    {
      dayOrWeek: 'Daily Block 3 (Synthesis)',
      focusTopic: 'Active Recall & Edge-Case Verification',
      durationHours: revisionHours,
      deliverable: 'Update milestone checklist & log blockers',
      rationale: 'Prevents knowledge decay across academic semesters.',
    },
  ];

  const weeklyHours = Number(
    (dailyHours * ENGINE_CONSTANTS.DAYS_PER_WEEK).toFixed(1)
  );
  const weeklyBlocks: StudyPlanBlock[] = [
    {
      dayOrWeek: 'Week 1-2 Sprint',
      focusTopic: `Foundation Intensive: ${topGap}`,
      durationHours: weeklyHours,
      deliverable: `Complete core exercises for ${topGap} and reduce gap by 15%`,
      rationale: `Highest priority prerequisite for ${profile.primaryTargetCareer}.`,
    },
    {
      dayOrWeek: 'Week 3 Sprint',
      focusTopic: `Integration Sprint: ${secondGap} + ${thirdGap}`,
      durationHours: weeklyHours,
      deliverable: 'Combine both skills into a working mini-project module',
      rationale: 'Bridges isolated concepts into systems-level competence.',
    },
    {
      dayOrWeek: 'Week 4 Sprint',
      focusTopic: 'Portfolio Verification & Mock Assessment',
      durationHours: weeklyHours,
      deliverable: 'Push documented code + architecture README to GitHub',
      rationale: 'Converts study hours into tangible proof for internship applications.',
    },
  ];

  return { dailyBlocks, weeklyBlocks };
}

/**
 * Recalculates the student's roadmap when target career or study hours change,
 * preserving completed milestones and recalculating remaining durations & priorities.
 */
export function recalculateRoadmapForCareer(
  existingRoadmap: RoadmapMilestone[],
  newTargetCareer: string,
  dailyStudyHours: number
): RoadmapMilestone[] {
  const hoursFactor = 2 / Math.max(0.5, dailyStudyHours);

  // Preserve completed milestones so progress is never destroyed
  const preservedCompleted = existingRoadmap.filter((m) => m.status === 'Completed');

  const careerTemplates: Record<string, Omit<RoadmapMilestone, 'id' | 'status'>[]> = {
    'Embedded Systems Engineer': [
      {
        phase: 'Short-Term (0-3 Months)',
        category: 'Technical Skill',
        title: 'Core Data Structures & Linux/Git Workflow',
        description: 'Implement ring buffers, state tables, and queues in C/Python with Git version control.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(2, Math.round(4 * hoursFactor)),
        prerequisites: ['C Programming'],
        measurableOutcome: 'Publish 30 documented data structure solutions and ring-buffer unit tests.',
        relatedCareer: 'Embedded Systems Engineer',
      },
      {
        phase: 'Short-Term (0-3 Months)',
        category: 'Practical Project',
        title: 'Bare-Metal UART Command & Telemetry Node',
        description: 'Build an interrupt-driven UART telemetry logger on ESP32/STM32 without blocking delays.',
        priority: 'High',
        estimatedDurationWeeks: Math.max(2, Math.round(3 * hoursFactor)),
        prerequisites: ['C Programming'],
        measurableOutcome: '100Hz serial telemetry pipeline with Python host visualizer.',
        relatedCareer: 'Embedded Systems Engineer',
      },
      {
        phase: 'Medium-Term (3-9 Months)',
        category: 'Technical Skill',
        title: 'Microcontroller Peripherals (I2C, SPI, ADC, PWM) & Datasheet Debugging',
        description: 'Write a custom register-level I2C sensor driver directly from manufacturer datasheet specifications.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(3, Math.round(6 * hoursFactor)),
        prerequisites: ['Bare-Metal UART Command & Telemetry Node'],
        measurableOutcome: 'Published C driver library with bus-hang fault recovery.',
        relatedCareer: 'Embedded Systems Engineer',
      },
      {
        phase: 'Medium-Term (3-9 Months)',
        category: 'Practical Project',
        title: 'FreeRTOS Multi-Tasking Environmental Fault Detector',
        description: 'Design deterministic RTOS tasks for sensor sampling, filtering, and hardware watchdog recovery.',
        priority: 'High',
        estimatedDurationWeeks: Math.max(3, Math.round(5 * hoursFactor)),
        prerequisites: ['Microcontroller Peripherals (I2C, SPI, ADC, PWM) & Datasheet Debugging'],
        measurableOutcome: 'Zero-deadlock multi-tasking firmware verified under fault injection.',
        relatedCareer: 'Embedded Systems Engineer',
      },
      {
        phase: 'Long-Term (9-18 Months)',
        category: 'Internship Prep',
        title: 'National Hardware Buildathon & Core Firmware Internship Applications',
        description: 'Compete in e-Yantra / Smart India Hackathon and apply for core embedded systems internships.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(4, Math.round(8 * hoursFactor)),
        prerequisites: ['FreeRTOS Multi-Tasking Environmental Fault Detector'],
        measurableOutcome: '3 documented hardware-software projects + 5 mock firmware technical interviews.',
        relatedCareer: 'Embedded Systems Engineer',
      },
    ],
    'Software Engineer': [
      {
        phase: 'Short-Term (0-3 Months)',
        category: 'Technical Skill',
        title: 'Algorithmic Problem Solving & Data Structures Intensive',
        description: 'Master arrays, hash maps, trees, graphs, recursion, and dynamic programming in Python/C++.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(2, Math.round(5 * hoursFactor)),
        prerequisites: ['C Programming', 'Python Fundamentals'],
        measurableOutcome: 'Solve 100 structured problems across core patterns with documented complexity analysis.',
        relatedCareer: 'Software Engineer',
      },
      {
        phase: 'Short-Term (0-3 Months)',
        category: 'Practical Project',
        title: 'High-Throughput Telemetry Ingestion & REST API Service',
        description: 'Build a backend service with structured validation, SQLite/PostgreSQL persistence, and automated tests.',
        priority: 'High',
        estimatedDurationWeeks: Math.max(2, Math.round(4 * hoursFactor)),
        prerequisites: ['Python Fundamentals'],
        measurableOutcome: 'Deployed API handling 500 req/sec locally with 90%+ unit test coverage.',
        relatedCareer: 'Software Engineer',
      },
      {
        phase: 'Medium-Term (3-9 Months)',
        category: 'Technical Skill',
        title: 'Operating Systems, Computer Networks & Relational Databases',
        description: 'Deepen CS fundamentals: concurrency, TCP/IP sockets, indexing, and ACID transactions.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(3, Math.round(6 * hoursFactor)),
        prerequisites: ['High-Throughput Telemetry Ingestion & REST API Service'],
        measurableOutcome: 'Build a custom multi-threaded socket server and query-optimized database schema.',
        relatedCareer: 'Software Engineer',
      },
      {
        phase: 'Medium-Term (3-9 Months)',
        category: 'Practical Project',
        title: 'Distributed Job Queue & Real-Time Observability Dashboard',
        description: 'Architect a fault-tolerant worker queue with retry backoff, dead-letter handling, and live metrics.',
        priority: 'High',
        estimatedDurationWeeks: Math.max(3, Math.round(5 * hoursFactor)),
        prerequisites: ['Operating Systems, Computer Networks & Relational Databases'],
        measurableOutcome: 'Open-source GitHub repository with architecture diagrams and benchmark results.',
        relatedCareer: 'Software Engineer',
      },
      {
        phase: 'Long-Term (9-18 Months)',
        category: 'Internship Prep',
        title: 'Open-Source Fellowship (GSoC/LFX) & SDE Internship Campaign',
        description: 'Submit pull requests to open-source organizations and apply for summer SDE internships.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(4, Math.round(8 * hoursFactor)),
        prerequisites: ['Distributed Job Queue & Real-Time Observability Dashboard'],
        measurableOutcome: '3 merged open-source PRs and 5 completed system design / coding mock interviews.',
        relatedCareer: 'Software Engineer',
      },
    ],
    'AI/ML Engineer': [
      {
        phase: 'Short-Term (0-3 Months)',
        category: 'Technical Skill',
        title: 'Applied Linear Algebra, Probability & Scientific Python Stack',
        description: 'Master matrix decompositions, gradients, probability distributions, NumPy, and Pandas.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(2, Math.round(5 * hoursFactor)),
        prerequisites: ['Python Fundamentals', 'Engineering Mathematics & Linear Algebra'],
        measurableOutcome: 'Implement linear/logistic regression and PCA from scratch using only NumPy.',
        relatedCareer: 'AI/ML Engineer',
      },
      {
        phase: 'Short-Term (0-3 Months)',
        category: 'Practical Project',
        title: 'Sensor Signal Feature Extraction & Classical ML Classifier',
        description: 'Process noisy time-series sensor streams using FFT spectral features and ensemble classifiers.',
        priority: 'High',
        estimatedDurationWeeks: Math.max(2, Math.round(4 * hoursFactor)),
        prerequisites: ['Applied Linear Algebra, Probability & Scientific Python Stack'],
        measurableOutcome: 'Reproducible ML pipeline with cross-validation, ROC-AUC analysis, and error breakdown.',
        relatedCareer: 'AI/ML Engineer',
      },
      {
        phase: 'Medium-Term (3-9 Months)',
        category: 'Technical Skill',
        title: 'Deep Learning Architectures & Edge Model Optimization',
        description: 'Learn PyTorch neural networks, CNNs/Sequence models, quantization, and pruning for edge hardware.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(3, Math.round(6 * hoursFactor)),
        prerequisites: ['Sensor Signal Feature Extraction & Classical ML Classifier'],
        measurableOutcome: 'Train and quantize a neural model to INT8 with <2% accuracy degradation.',
        relatedCareer: 'AI/ML Engineer',
      },
      {
        phase: 'Medium-Term (3-9 Months)',
        category: 'Practical Project',
        title: 'TinyML On-Device Vibration Anomaly Detector',
        description: 'Deploy a quantized anomaly detection model onto your ESP32 microcontroller for real-time inference.',
        priority: 'High',
        estimatedDurationWeeks: Math.max(3, Math.round(5 * hoursFactor)),
        prerequisites: ['Deep Learning Architectures & Edge Model Optimization'],
        measurableOutcome: 'Sub-5ms on-device inference verified on live hardware sensor stream.',
        relatedCareer: 'AI/ML Engineer',
      },
      {
        phase: 'Long-Term (9-18 Months)',
        category: 'Internship Prep',
        title: 'Academic Research Fellowship (IASc/IIT) & Applied AI Internships',
        description: 'Apply for summer research fellowships and Edge AI / Data Science engineering internships.',
        priority: 'Critical',
        estimatedDurationWeeks: Math.max(4, Math.round(8 * hoursFactor)),
        prerequisites: ['TinyML On-Device Vibration Anomaly Detector'],
        measurableOutcome: 'Technical preprint/report + 3 deployed ML inference repositories.',
        relatedCareer: 'AI/ML Engineer',
      },
    ],
  };

  const selectedTemplate =
    careerTemplates[newTargetCareer] || careerTemplates['Embedded Systems Engineer'];

  const preservedTitles = new Set(preservedCompleted.map((m) => m.title));

  const newMilestones: RoadmapMilestone[] = selectedTemplate
    .filter((item) => !preservedTitles.has(item.title))
    .map((item, idx) => ({
      ...item,
      id: `ms-recalc-${Date.now()}-${idx}`,
      status: idx === 0 ? 'In Progress' : 'Not Started',
    }));

  return [...preservedCompleted, ...newMilestones];
}

/**
 * Simulates and dynamically compares multiple career pathways against the student's
 * available daily study hours, monthly budget, and target timeline in months.
 * All duration and cost outputs are explicitly marked as estimates.
 */
export function simulateCareerPathways(
  pathways: PathwaySimulationInput[],
  profile: StudentProfile,
  customStudyHoursPerDay: number,
  customMonthlyBudgetINR: number,
  targetTimelineMonths: number
): PathwaySimulationOutput[] {
  const effectiveDailyHours = Math.max(0.5, customStudyHoursPerDay);
  const weeklyHours = effectiveDailyHours * 7;
  const studentSkillMap = new Map(
    profile.skills.map((s) => [s.name.toLowerCase(), s.currentLevel])
  );

  return pathways.map((pathway) => {
    let matchedCredit = 0;
    const missingPrerequisites: string[] = [];

    for (const req of pathway.prerequisiteSkills) {
      const match = Array.from(studentSkillMap.entries()).find(
        ([k]) => k.includes(req.toLowerCase()) || req.toLowerCase().includes(k)
      );
      if (match && match[1] >= 40) {
        matchedCredit += match[1] / 100;
      } else {
        missingPrerequisites.push(req);
      }
    }

    const totalPrereqs = Math.max(1, pathway.prerequisiteSkills.length);
    const skillReadinessScore = Math.min(
      95,
      Math.round((matchedCredit / totalPrereqs) * 100)
    );

    // Discount remaining hours by up to 35% based on existing skill credit
    const discountMultiplier = 1 - Math.min(0.35, (skillReadinessScore / 100) * 0.35);
    const remainingHours = Math.round(pathway.baseHoursRequired * discountMultiplier);

    const estimatedWeeksToReadiness = Math.max(
      4,
      Math.ceil(remainingHours / weeklyHours)
    );
    const estimatedMonthsToReadiness = Number(
      (estimatedWeeksToReadiness / 4.33).toFixed(1)
    );

    const totalAvailableBudget = customMonthlyBudgetINR * Math.max(1, targetTimelineMonths);
    const budgetFeasibility: PathwaySimulationOutput['budgetFeasibility'] =
      pathway.baseCostINR <= totalAvailableBudget * 0.5
        ? 'Within Budget'
        : pathway.baseCostINR <= totalAvailableBudget
          ? 'Stretches Budget'
          : 'Requires Scholarship / Free Tier';

    const timelineFeasibility: PathwaySimulationOutput['timelineFeasibility'] =
      estimatedMonthsToReadiness <= targetTimelineMonths * 0.9
        ? 'On Track'
        : estimatedMonthsToReadiness <= targetTimelineMonths * 1.15
          ? 'Tight Schedule'
          : 'Exceeds Target Timeline';

    return {
      ...pathway,
      estimatedWeeksToReadiness,
      estimatedMonthsToReadiness,
      skillReadinessScore,
      missingPrerequisites,
      budgetFeasibility,
      timelineFeasibility,
    };
  });
}

/**
 * Filters opportunities by student criteria (academic year, branch, type, mode, compensation, search query).
 */
export function filterOpportunities(
  opportunities: OpportunityRecord[],
  filters: {
    searchQuery?: string;
    type?: string;
    mode?: string;
    compensation?: string;
    academicYear?: string;
    branch?: string;
  }
): OpportunityRecord[] {
  return opportunities.filter((opp) => {
    if (filters.type && filters.type !== 'All' && opp.type !== filters.type) {
      return false;
    }
    if (filters.mode && filters.mode !== 'All' && opp.mode !== filters.mode) {
      return false;
    }
    if (
      filters.compensation &&
      filters.compensation !== 'All' &&
      opp.compensation !== filters.compensation
    ) {
      return false;
    }
    if (
      filters.academicYear &&
      filters.academicYear !== 'All' &&
      !opp.academicYears.some((y) =>
        y.toLowerCase().includes(filters.academicYear!.toLowerCase())
      )
    ) {
      return false;
    }
    if (
      filters.branch &&
      filters.branch !== 'All' &&
      !opp.branches.some(
        (b) =>
          b.toLowerCase().includes(filters.branch!.toLowerCase()) ||
          b === 'All Engineering' ||
          b === 'All Branches'
      )
    ) {
      return false;
    }
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase();
      const hay = `${opp.name} ${opp.organisation} ${opp.description} ${opp.requiredSkills.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Generates a dynamic Weekly Career Intelligence Briefing based strictly on actual student progress data.
 */
export function generateWeeklyBriefing(
  profile: StudentProfile,
  roadmap: RoadmapMilestone[],
  opportunities: OpportunityRecord[]
): WeeklyBriefingReport {
  const readiness = calculateCareerReadiness(profile, roadmap);
  const gaps = computeSkillGapAnalysis(profile);

  const completed = roadmap.filter((m) => m.status === 'Completed');
  const inProgress = roadmap.filter((m) => m.status === 'In Progress');
  const notStarted = roadmap.filter((m) => m.status === 'Not Started');

  const topGaps = gaps.slice(0, 3).map((g) => ({
    skill: g.skillName,
    gap: g.gapPercentage,
    impact: g.reasonForRecommendation,
  }));

  const activeMilestoneTitle =
    inProgress[0]?.title || notStarted[0]?.title || 'Portfolio Consolidation';

  const weeklyHours = profile.dailyStudyHours * 7;

  return {
    generatedAt: new Date().toISOString().split('T')[0],
    overallProgressPercentage: readiness.overallReadiness,
    completedMilestonesCount: completed.length,
    remainingMilestonesCount: roadmap.length - completed.length,
    activeMilestones: inProgress.map((m) => m.title),
    newlyIdentifiedSkillGaps: topGaps,
    recommendedLearningPriorities: gaps.slice(0, 3).map((g) => `${g.skillName} (+${g.gapPercentage}% needed)`),
    relevantOpportunities: opportunities.slice(0, 3).map((o) => `${o.name} (${o.organisation})`),
    topThreePriorityActions: [
      {
        title: `Advance Active Milestone: ${activeMilestoneTitle}`,
        reason: `Directly unlocks the next phase of your ${profile.primaryTargetCareer} roadmap.`,
        estimatedHours: Math.round(weeklyHours * 0.45),
      },
      {
        title: `Close Highest Skill Deficit: ${gaps[0]?.skillName || 'Core Engineering Skill'}`,
        reason: `Currently at ${gaps[0]?.currentProficiency ?? 50}% vs ${gaps[0]?.targetRequirement ?? 85}% target requirement.`,
        estimatedHours: Math.round(weeklyHours * 0.35),
      },
      {
        title: 'Commit Weekly Engineering Proof to GitHub Repository',
        reason: 'Ensures every week of study produces verifiable evidence for internship screening.',
        estimatedHours: Math.max(2, Math.round(weeklyHours * 0.2)),
      },
    ],
    potentialObstacles: [
      `Limited daily study window (${profile.dailyStudyHours}h/day) alongside ${profile.branch} semester coursework and laboratory exams.`,
      gaps[0] && gaps[0].gapPercentage >= 40
        ? `Steep initial learning curve in ${gaps[0].skillName} (${gaps[0].gapPercentage}% gap) if tackled without practical mini-projects.`
        : 'Risk of context-switching between multiple career tracks without finishing current milestone deliverables.',
    ],
    suggestedAdjustments: [
      `Protect a fixed ${profile.dailyStudyHours}-hour daily deep-work block before checking general coursework notifications.`,
      `Focus 80% of hands-on coding time on ${activeMilestoneTitle} before starting new tutorials.`,
    ],
  };
}

/**
 * Generates deterministic career discovery recommendations tailored to the student's profile and assessment inputs.
 */
export function evaluateCareerDiscoveryLocally(
  profile: StudentProfile,
  assessment: AssessmentResponses,
  existingRecs: CareerRecommendation[]
): CareerRecommendation[] {
  const prefersHardware = assessment.technicalInterests.some((t) =>
    /embedded|hardware|electronics|iot|vlsi/i.test(t)
  );
  const prefersAI = assessment.technicalInterests.some((t) =>
    /ai|machine learning|data|math|signal/i.test(t)
  );
  const prefersSoftware = assessment.technicalInterests.some((t) =>
    /software|algorithms|backend|systems|web/i.test(t)
  );

  return existingRecs
    .map((rec) => {
      let score = rec.fitScoreEstimate;
      if (rec.careerName.includes('Embedded') && prefersHardware) score = Math.min(96, score + 5);
      if (rec.careerName.includes('Software') && prefersSoftware) score = Math.min(95, score + 6);
      if (rec.careerName.includes('AI/ML') && prefersAI) score = Math.min(94, score + 8);
      if (assessment.analyticalThinking >= 4) score = Math.min(97, score + 2);
      return {
        ...rec,
        fitScoreEstimate: score,
      };
    })
    .sort((a, b) => b.fitScoreEstimate - a.fitScoreEstimate);
}

/**
 * Generates a custom project specification matched to student parameters.
 */
export function generateCustomProjectLocally(
  profile: StudentProfile,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  focusSkill: string
): ProjectSpecification {
  const hoursMap = { Beginner: 20, Intermediate: 36, Advanced: 52 };
  const costMap = {
    Beginner: 0,
    Intermediate: Math.min(800, profile.monthlyBudgetINR),
    Advanced: Math.min(1400, profile.monthlyBudgetINR),
  };

  return {
    id: `proj-custom-${Date.now()}`,
    title: `${difficulty} ${profile.primaryTargetCareer} Capstone: ${focusSkill} Engine`,
    difficulty,
    targetCareer: profile.primaryTargetCareer,
    estimatedHours: hoursMap[difficulty],
    estimatedCostINR: costMap[difficulty],
    problemStatement: `Students preparing for ${profile.primaryTargetCareer} often study ${focusSkill} theoretically without proving they can handle real-world latency, fault recovery, and validation constraints.`,
    realWorldRelevance: `Demonstrates production-grade ${focusSkill} implementation tailored to ${profile.branch} engineering standards.`,
    technicalStack: [focusSkill, ...profile.skills.slice(0, 2).map((s) => s.name), 'Git', 'Linux'],
    prerequisiteSkills: [focusSkill],
    architectureSummary: `Modular 3-layer architecture separating core ${focusSkill} execution logic, deterministic automated test harness, and telemetry reporting CLI.`,
    developmentMilestones: [
      {
        step: `Specify system constraints and core ${focusSkill} interfaces`,
        deliverable: 'architecture_spec.md & header/interface definitions',
        completed: false,
      },
      {
        step: `Implement core ${focusSkill} module with boundary error handling`,
        deliverable: 'core_engine implementation + unit test suite',
        completed: false,
      },
      {
        step: 'Run benchmark profiling and publish reproducible README',
        deliverable: 'benchmarks.md & GitHub release tag',
        completed: false,
      },
    ],
    expectedOutput: `Verified, benchmarked ${focusSkill} repository ready for technical internship walkthroughs.`,
    githubRepoStructure: [
      'src/core_module',
      'tests/unit_suite',
      'benchmarks/profile_results.md',
      'docs/architecture.md',
      'README.md',
    ],
    portfolioAdvice: `Record a 60-second terminal/hardware capture showing your ${focusSkill} test suite and benchmark throughput.`,
    status: 'Recommended',
  };
}

/**
 * Generates a structured Markdown Career Dossier & Weekly Action Sheet from the student's
 * current NEXUS state for faculty mentorship reviews or placement preparation.
 *
 * @param state - Complete NexusAppState.
 * @returns Formatted Markdown string summarizing readiness, skill gaps, roadmap, and projects.
 */
export function formatCareerDossierMarkdown(state: NexusAppState): string {
  const { profile, roadmap, projects, opportunities } = state;
  const readiness = calculateCareerReadiness(profile, roadmap);
  const gaps = computeSkillGapAnalysis(profile);
  const briefing = generateWeeklyBriefing(profile, roadmap, opportunities);

  const lines: string[] = [
    `# NEXUS (CareerSaathi AI) — Student Career Intelligence Dossier`,
    `Generated Date: ${briefing.generatedAt}`,
    ``,
    `## 1. Student Academic & Career Context`,
    `- **Name:** ${profile.name}`,
    `- **Academic Stage:** ${profile.academicStage} (${profile.degree} — ${profile.branch})`,
    `- **Institution Hub:** ${profile.institutionCity}`,
    `- **Primary Target Pathway:** ${profile.primaryTargetCareer}`,
    `- **Alternative Pathways:** ${profile.alternativeCareers.join(', ')}`,
    `- **Daily Study Allocation:** ${profile.dailyStudyHours}h/day (${profile.dailyStudyHours * ENGINE_CONSTANTS.DAYS_PER_WEEK}h/week)`,
    `- **Monthly Learning Budget:** INR ₹${profile.monthlyBudgetINR.toLocaleString('en-IN')}/month`,
    `- **Overall Career Readiness Indicator (Estimate):** ${readiness.overallReadiness}% (Skill Index: ${readiness.skillReadiness}%, Milestones: ${readiness.completedMilestones}/${readiness.totalMilestones})`,
    ``,
    `## 2. Top 3 Weekly Priority Actions`,
    ...briefing.topThreePriorityActions.map(
      (a, idx) =>
        `${idx + 1}. **${a.title}** (~${a.estimatedHours}h/wk) — ${a.reason}`
    ),
    ``,
    `## 3. Priority Skill-Gap Audit & NPTEL / Documentation Queries`,
    ...gaps.map(
      (g) =>
        `- **${g.skillName}** (${g.currentProficiency}% → ${g.targetRequirement}%, Gap: +${g.gapPercentage}%, Priority: ${g.priorityLevel}) | ${g.suggestedSearchQuery}`
    ),
    ``,
    `## 4. Dynamic Career Roadmap Milestones`,
    ...roadmap.map(
      (m, idx) =>
        `${idx + 1}. [${m.status}] **${m.title}** (${m.phase}, ~${m.estimatedDurationWeeks} wks) — Outcome: ${m.measurableOutcome}`
    ),
    ``,
    `## 5. Portfolio Capstone Project Specifications`,
    ...projects.map(
      (p) =>
        `- **${p.title}** (${p.difficulty}, ~${p.estimatedHours}h, Est. ₹${p.estimatedCostINR}) — Status: ${p.status}`
    ),
  ];

  return lines.join('\n');
}

