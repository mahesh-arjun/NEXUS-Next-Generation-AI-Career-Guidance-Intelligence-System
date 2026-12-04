export type NavigationSection =
  | 'overview'
  | 'discovery'
  | 'roadmap'
  | 'learning'
  | 'projects'
  | 'opportunities'
  | 'simulator'
  | 'analytics'
  | 'agent'
  | 'settings';

export type AcademicStage =
  | 'Class 10 Completed'
  | 'Class 12 / Intermediate'
  | 'Polytechnic / Engineering Diploma'
  | 'First-Year Undergraduate'
  | 'Second-Year Undergraduate'
  | 'Third-Year Undergraduate'
  | 'Final-Year Undergraduate'
  | 'Postgraduate'
  | 'Early-Career / Job Seeker';

export interface StudentSkill {
  id: string;
  name: string;
  category: 'Core Programming' | 'Hardware & Embedded' | 'AI & Data' | 'Systems & Tools' | 'Mathematics' | 'Soft Skills';
  currentLevel: number; // 0 to 100
  targetLevel: number; // 0 to 100
  prerequisites: string[];
  verifiedByProject?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  isDemoProfile: boolean;
  academicStage: AcademicStage;
  degree: string;
  branch: string;
  institutionCity: string;
  cgpaOrPercentage: string;
  dailyStudyHours: number;
  monthlyBudgetINR: number;
  availableEquipment: string[];
  interests: string[];
  strengths: string[];
  workingStyle: string;
  primaryTargetCareer: string;
  alternativeCareers: string[];
  skills: StudentSkill[];
  achievements: string[];
  lastUpdated: string;
}

export interface AssessmentResponses {
  problemSolvingPreference: string;
  analyticalThinking: number; // 1 to 5
  creativity: number; // 1 to 5
  communication: number; // 1 to 5
  technicalInterests: string[];
  practicalVsTheoretical: 'Mostly Practical' | 'Balanced' | 'Research & Theory';
  preferredWorkEnvironment: string;
  personalGoal: string;
}

export interface CareerRecommendation {
  id: string;
  careerName: string;
  fitScoreEstimate: number; // 0 to 100 (explicitly labeled as heuristic compatibility indicator)
  suitabilityExplanation: string;
  unsuitabilityOrCautionNotes: string;
  relevantQualifications: string[];
  requiredSkills: { name: string; requiredLevel: number }[];
  entryLevelOpportunities: string[];
  potentialChallenges: string[];
  alternativePathways: string[];
  suggestedFirstProject: string;
  nextThreeActions: string[];
}

export interface RoadmapMilestone {
  id: string;
  phase: 'Short-Term (0-3 Months)' | 'Medium-Term (3-9 Months)' | 'Long-Term (9-18 Months)';
  category: 'Qualification' | 'Technical Skill' | 'Soft Skill' | 'Certification' | 'Practical Project' | 'Internship Prep';
  title: string;
  description: string;
  priority: 'Critical' | 'High' | 'Standard';
  estimatedDurationWeeks: number;
  prerequisites: string[];
  status: 'Not Started' | 'In Progress' | 'Completed';
  measurableOutcome: string;
  relatedCareer: string;
}

export interface SkillGapItem {
  skillName: string;
  category: string;
  currentProficiency: number;
  targetRequirement: number;
  gapPercentage: number;
  priorityLevel: 'Immediate' | 'Secondary' | 'Maintenance';
  reasonForRecommendation: string;
  suggestedSearchQuery: string;
  practicalExercise: string;
  miniProjectIdea: string;
  revisionRecommendation: string;
}

export interface StudyPlanBlock {
  dayOrWeek: string;
  focusTopic: string;
  durationHours: number;
  deliverable: string;
  rationale: string;
}

export interface ProjectSpecification {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  targetCareer: string;
  estimatedHours: number;
  estimatedCostINR: number;
  problemStatement: string;
  realWorldRelevance: string;
  technicalStack: string[];
  prerequisiteSkills: string[];
  architectureSummary: string;
  developmentMilestones: { step: string; deliverable: string; completed: boolean }[];
  expectedOutput: string;
  githubRepoStructure: string[];
  portfolioAdvice: string;
  status: 'Recommended' | 'In Progress' | 'Completed';
}

export interface OpportunityRecord {
  id: string;
  name: string;
  organisation: string;
  type:
    | 'Hackathon'
    | 'Buildathon'
    | 'Internship'
    | 'Coding Competition'
    | 'Scholarship'
    | 'Fellowship'
    | 'Workshop'
    | 'Research Opportunity'
    | 'Entry-Level Job';
  description: string;
  eligibility: string;
  academicYears: string[];
  branches: string[];
  requiredSkills: string[];
  deadline: string;
  location: string;
  mode: 'Remote' | 'In-Person' | 'Hybrid';
  compensation: 'Paid' | 'Unpaid / Academic' | 'Grant / Prize';
  sourceUrl: string;
  verificationStatus: 'Demonstration Sample' | 'Live Search Grounded';
  lastVerifiedTimestamp: string;
  bookmarked?: boolean;
}

export interface PathwaySimulationInput {
  id: string;
  name: string;
  routeSummary: string;
  targetRole: string;
  baseHoursRequired: number;
  baseCostINR: number;
  prerequisiteSkills: string[];
  academicRequirements: string;
  projectOpportunities: string[];
  entryRoutes: string[];
  risks: string[];
  alternativeRoutes: string[];
}

export interface PathwaySimulationOutput extends PathwaySimulationInput {
  estimatedWeeksToReadiness: number;
  estimatedMonthsToReadiness: number;
  skillReadinessScore: number;
  missingPrerequisites: string[];
  budgetFeasibility: 'Within Budget' | 'Stretches Budget' | 'Requires Scholarship / Free Tier';
  timelineFeasibility: 'On Track' | 'Tight Schedule' | 'Exceeds Target Timeline';
}

export interface SkillGraphNode {
  id: string;
  label: string;
  type: 'Existing Skill' | 'Prerequisite Skill' | 'Target Skill' | 'Project' | 'Certification' | 'Opportunity';
  levelOrStatus: string;
  description: string;
  prerequisites: string[];
  recommendedSearch: string;
  relatedProjects: string[];
}

export interface SkillGraphEdge {
  from: string;
  to: string;
  relationship: 'Prerequisite For' | 'Applied In' | 'Unlocks';
}

export interface WeeklyBriefingReport {
  generatedAt: string;
  overallProgressPercentage: number;
  completedMilestonesCount: number;
  remainingMilestonesCount: number;
  activeMilestones: string[];
  newlyIdentifiedSkillGaps: { skill: string; gap: number; impact: string }[];
  recommendedLearningPriorities: string[];
  relevantOpportunities: string[];
  topThreePriorityActions: { title: string; reason: string; estimatedHours: number }[];
  potentialObstacles: string[];
  suggestedAdjustments: string[];
}

export interface AgentMessage {
  id: string;
  role: 'student' | 'nexus';
  timestamp: string;
  content: string;
  specialistInvoked?:
    | 'NEXUS Core Orchestrator'
    | 'Career Discovery Specialist'
    | 'Roadmap Intelligence Specialist'
    | 'Learning & Skill-Gap Specialist'
    | 'Project Studio Specialist'
    | 'Opportunity Radar Specialist'
    | 'Career What-If Simulator';
  intentClassification?: string;
  epistemicBreakdown?: {
    factsFromProfile: string[];
    estimatesAndProjections: string[];
    strategicRecommendations: string[];
  };
  pendingProfileProposal?: {
    description: string;
    field: 'primaryTargetCareer' | 'dailyStudyHours' | 'addMilestone';
    newValue: string;
    applied?: boolean;
  };
}

export interface CareerReadinessSummary {
  overallReadiness: number;
  skillReadiness: number;
  milestoneCompletionRate: number;
  completedMilestones: number;
  totalMilestones: number;
}

export interface OpportunityGroundingResult {
  source: string;
  summary: string;
  groundedLinks: { uri: string; title: string }[];
  verifiedAt: string;
}

export interface NexusAppState {
  profile: StudentProfile;
  assessment: AssessmentResponses;
  careerRecommendations: CareerRecommendation[];
  roadmap: RoadmapMilestone[];
  projects: ProjectSpecification[];
  opportunities: OpportunityRecord[];
  chatHistory: AgentMessage[];
  weeklyActivityHours: { day: string; plannedHours: number; completedHours: number }[];
  decisionHistory: { timestamp: string; action: string; rationale: string }[];
}

