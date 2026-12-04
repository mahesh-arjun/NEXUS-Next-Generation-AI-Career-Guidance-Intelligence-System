/**
 * @fileoverview Pure domain catalog, single/multi-domain career goal recommender,
 * and personalized career guidance analyzer for the post-login NEXUS onboarding flow.
 */

import { INITIAL_DEMO_STATE } from './nexus-demo-data';
import { recalculateRoadmapForCareer } from './nexus-engine';
import { sanitizeNumberInput, sanitizeTextInput } from './nexus-security';
import {
  AcademicStage,
  CareerRecommendation,
  NexusAppState,
  StudentProfile,
  StudentSkill,
} from './nexus-types';

export interface CareerDomainOption {
  id: string;
  label: string;
  shortTag: string;
  description: string;
  defaultSkills: {
    name: string;
    category: StudentSkill['category'];
    targetLevel: number;
  }[];
}

export interface SuggestedCareerGoal {
  id: string;
  title: string;
  domains: string[];
  isInterdisciplinary: boolean;
  salaryRangeINR: string;
  indianPathways: string[];
  fitSummary: string;
  starterProject: string;
}

export interface OnboardingFormInput {
  name: string;
  email: string;
  academicStage: AcademicStage;
  degree: string;
  branch: string;
  institutionCity: string;
  dailyStudyHours: number;
  monthlyBudgetINR: number;
  domainSelectionMode: 'single' | 'multiple';
  selectedDomainIds: string[];
  customInterest: string;
  selectedGoalTitle: string;
  customGoal: string;
}

export interface OnboardingGuidanceAnalysis {
  resolvedGoal: string;
  resolvedDomains: string[];
  isInterdisciplinary: boolean;
  executiveSummary: string;
  salaryOutlookINR: string;
  recommendedExamsAndPaths: string[];
  coreSkillsToFocus: string[];
  next30DaysActions: string[];
  starterProjectRecommendation: string;
  cautionNote: string;
}

export const CAREER_DOMAINS: CareerDomainOption[] = [
  {
    id: 'software',
    label: 'Software Engineering & Web Systems',
    shortTag: 'SWE / Full-Stack',
    description: 'Backend APIs, full-stack web apps, distributed systems, and DSA.',
    defaultSkills: [
      { name: 'Data Structures & Algorithms', category: 'Core Programming', targetLevel: 85 },
      { name: 'TypeScript & Full-Stack Web', category: 'Core Programming', targetLevel: 80 },
      { name: 'System Design & Databases', category: 'Systems & Tools', targetLevel: 75 },
    ],
  },
  {
    id: 'aiml',
    label: 'AI, Machine Learning & Data Science',
    shortTag: 'AI / ML / Data',
    description: 'Deep learning, LLM engineering, data analytics, and applied statistics.',
    defaultSkills: [
      { name: 'Python & Scientific Computing', category: 'AI & Data', targetLevel: 85 },
      { name: 'Machine Learning & Neural Networks', category: 'AI & Data', targetLevel: 80 },
      { name: 'Linear Algebra & Probability', category: 'Mathematics', targetLevel: 75 },
    ],
  },
  {
    id: 'embedded',
    label: 'Embedded Systems, IoT & Robotics',
    shortTag: 'Embedded / IoT',
    description: 'Microcontrollers (STM32/ESP32), RTOS firmware, sensors, and robotics.',
    defaultSkills: [
      { name: 'C / C++ Embedded Programming', category: 'Core Programming', targetLevel: 85 },
      { name: 'Microcontroller Architecture & Peripherals', category: 'Hardware & Embedded', targetLevel: 80 },
      { name: 'RTOS & Hardware Debugging', category: 'Hardware & Embedded', targetLevel: 75 },
    ],
  },
  {
    id: 'vlsi',
    label: 'VLSI, Semiconductors & Core Electronics',
    shortTag: 'VLSI / ASIC',
    description: 'Verilog/SystemVerilog RTL design, FPGA prototyping, and chip verification.',
    defaultSkills: [
      { name: 'Digital Logic & CMOS Fundamentals', category: 'Hardware & Embedded', targetLevel: 85 },
      { name: 'Verilog / SystemVerilog RTL Design', category: 'Hardware & Embedded', targetLevel: 80 },
      { name: 'Timing Analysis & Computer Architecture', category: 'Systems & Tools', targetLevel: 75 },
    ],
  },
  {
    id: 'cybercloud',
    label: 'Cybersecurity & Cloud DevOps',
    shortTag: 'Cloud / SecOps',
    description: 'Linux systems, cloud infrastructure, network security, and ethical hacking.',
    defaultSkills: [
      { name: 'Linux Administration & Networking', category: 'Systems & Tools', targetLevel: 85 },
      { name: 'Cloud Infrastructure & Containers', category: 'Systems & Tools', targetLevel: 80 },
      { name: 'Application & Network Security', category: 'Systems & Tools', targetLevel: 80 },
    ],
  },
  {
    id: 'product',
    label: 'Product Management, FinTech & Analytics',
    shortTag: 'Product / BizTech',
    description: 'Product strategy, SQL analytics, UX metrics, and technology business.',
    defaultSkills: [
      { name: 'SQL & Product Analytics', category: 'AI & Data', targetLevel: 80 },
      { name: 'Product Discovery & Roadmapping', category: 'Soft Skills', targetLevel: 85 },
      { name: 'Structured Communication & Metrics', category: 'Soft Skills', targetLevel: 80 },
    ],
  },
  {
    id: 'evmech',
    label: 'Electric Vehicles, Mechatronics & Core Mech',
    shortTag: 'EV / Mobility',
    description: 'Battery management systems (BMS), CAD/FEA simulation, and powertrains.',
    defaultSkills: [
      { name: 'CAD Modeling & Thermal/FEA Basics', category: 'Hardware & Embedded', targetLevel: 80 },
      { name: 'EV Powertrain & Battery Systems', category: 'Hardware & Embedded', targetLevel: 80 },
      { name: 'MATLAB / Simulink Control Modeling', category: 'Systems & Tools', targetLevel: 75 },
    ],
  },
  {
    id: 'design',
    label: 'UI/UX Design & Human-Computer Interaction',
    shortTag: 'UI / UX / HCI',
    description: 'User research, Figma design systems, accessibility, and interactive prototyping.',
    defaultSkills: [
      { name: 'Interaction Design & Prototyping', category: 'Soft Skills', targetLevel: 85 },
      { name: 'User Research & Accessibility (WCAG)', category: 'Soft Skills', targetLevel: 80 },
      { name: 'Frontend HTML/CSS Fundamentals', category: 'Core Programming', targetLevel: 70 },
    ],
  },
  {
    id: 'govexams',
    label: 'GATE PSU, Civil Services & Research',
    shortTag: 'GATE / UPSC / R&D',
    description: 'IIT/IISc M.Tech research, ISRO/DRDO/BARC scientist exams, and PSU careers.',
    defaultSkills: [
      { name: 'Core Subject Depth & Problem Solving', category: 'Mathematics', targetLevel: 85 },
      { name: 'Engineering Mathematics & Aptitude', category: 'Mathematics', targetLevel: 85 },
      { name: 'Technical Writing & Mock Analysis', category: 'Soft Skills', targetLevel: 75 },
    ],
  },
];

const SINGLE_DOMAIN_GOALS: Record<string, SuggestedCareerGoal[]> = {
  software: [
    {
      id: 'goal-swe',
      title: 'Software Development Engineer (SDE)',
      domains: ['software'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹6 LPA – ₹24 LPA (Fresher / Product Companies)',
      indianPathways: ['Campus & Off-Campus SDE Drives', 'ICPC / Smart India Hackathon', 'Open-Source GSoC'],
      fitSummary: 'Strong hiring volume across Bengaluru, Hyderabad, Pune, and NCR with clear DSA + project evaluation.',
      starterProject: 'Full-stack TypeScript web application with REST APIs, auth, and automated tests.',
    },
    {
      id: 'goal-backend',
      title: 'Backend & Distributed Systems Engineer',
      domains: ['software'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹7 LPA – ₹22 LPA',
      indianPathways: ['Product Startup Internships', 'System Design Case Portfolios'],
      fitSummary: 'Ideal for students who enjoy databases, APIs, performance optimization, and clean architecture.',
      starterProject: 'Rate-limited job queue and real-time analytics API with caching and load benchmarks.',
    },
  ],
  aiml: [
    {
      id: 'goal-aiml',
      title: 'AI / Machine Learning Engineer',
      domains: ['aiml'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹8 LPA – ₹26 LPA',
      indianPathways: ['GATE DA (Data Science & AI)', 'Kaggle & IIT Research Internships', 'AI Startup Fellowships'],
      fitSummary: 'Combines Python, math foundations, and applied model engineering for high-growth Indian AI teams.',
      starterProject: 'End-to-end ML pipeline with clean evaluation benchmarks and a live inference interface.',
    },
    {
      id: 'goal-data',
      title: 'Data Scientist & Decision Analyst',
      domains: ['aiml'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹6 LPA – ₹18 LPA',
      indianPathways: ['Analytics Campus Drives', 'NPTEL Data Science Certifications'],
      fitSummary: 'Great entry pathway for turning real Indian datasets into statistical insights and forecasts.',
      starterProject: 'Interactive Indian economic or transit demand forecasting notebook with clear error metrics.',
    },
  ],
  embedded: [
    {
      id: 'goal-embedded',
      title: 'Embedded Systems Engineer',
      domains: ['embedded'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹5.5 LPA – ₹16 LPA (Core Semiconductor & Automotive)',
      indianPathways: ['e-Yantra Robotics (IIT Bombay)', 'GATE ECE / EE', 'Bosch, Qualcomm, TI Internships'],
      fitSummary: 'High demand in Bengaluru, Chennai, and Pune across automotive, consumer IoT, and defense labs.',
      starterProject: 'Bare-metal / FreeRTOS STM32 or ESP32 sensor telemetry node with UART/SPI diagnostics.',
    },
    {
      id: 'goal-robotics',
      title: 'Robotics & Autonomous Systems Engineer',
      domains: ['embedded'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹6 LPA – ₹18 LPA',
      indianPathways: ['e-Yantra & Robocon India', 'IIT Robotics Labs (SRFP)'],
      fitSummary: 'Blends firmware, control loops, and ROS2 simulation for autonomous drones and warehouse bots.',
      starterProject: 'ROS2 simulated autonomous mobile robot with PID path tracking and obstacle avoidance.',
    },
  ],
  vlsi: [
    {
      id: 'goal-vlsi',
      title: 'VLSI RTL Design & Verification Engineer',
      domains: ['vlsi'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹8 LPA – ₹24 LPA (Semiconductor Hubs)',
      indianPathways: ['GATE ECE + IIT/NIT M.Tech VLSI', 'India Semiconductor Mission Programs', 'Intel/AMD/Qualcomm'],
      fitSummary: 'Rapidly expanding semiconductor ecosystem in Bengaluru, Hyderabad, and Noida with deep technical moats.',
      starterProject: 'Synthesizable Verilog UART + FIFO controller verified with a self-checking SystemVerilog testbench.',
    },
  ],
  cybercloud: [
    {
      id: 'goal-cloud',
      title: 'Cloud & DevOps Infrastructure Engineer',
      domains: ['cybercloud'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹6 LPA – ₹18 LPA',
      indianPathways: ['Cloud Architecture Certifications', 'Linux Foundation / CNCF Mentorships'],
      fitSummary: 'High demand across SaaS and enterprise engineering teams for reliable CI/CD and cloud automation.',
      starterProject: 'Containerized microservice stack with automated CI/CD, IaC templates, and health dashboards.',
    },
    {
      id: 'goal-sec',
      title: 'Application Security & Cyber Analyst',
      domains: ['cybercloud'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹6 LPA – ₹19 LPA',
      indianPathways: ['Indian CTF Competitions', 'CERT-In / FinTech Security Internships'],
      fitSummary: 'Ideal for detail-oriented problem solvers focused on threat modeling, OWASP defense, and auditing.',
      starterProject: 'Automated web security scanner and OWASP Top 10 remediation lab report.',
    },
  ],
  product: [
    {
      id: 'goal-apm',
      title: 'Associate Product Manager (APM) / Product Analyst',
      domains: ['product'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹7 LPA – ₹20 LPA',
      indianPathways: ['APM Campus Cohorts (Flipkart, Razorpay, Swiggy)', 'National Product Case Competitions'],
      fitSummary: 'Suits students who bridge technology, customer empathy, and quantitative product metrics.',
      starterProject: 'Product teardown + SQL funnel analysis and interactive PRD prototype for an Indian consumer app.',
    },
  ],
  evmech: [
    {
      id: 'goal-ev',
      title: 'EV Battery Management & Powertrain Engineer',
      domains: ['evmech'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹5.5 LPA – ₹15 LPA',
      indianPathways: ['SAE BAJA / Formula Bharat', 'Ather, Ola Electric, Tata Motors Internships'],
      fitSummary: 'Strong hiring wave across Pune, Chennai, and Bengaluru in India’s electric mobility transition.',
      starterProject: 'MATLAB/Simulink lithium-ion cell state-of-charge estimator and thermal safety simulation.',
    },
  ],
  design: [
    {
      id: 'goal-ux',
      title: 'Product Designer (UI/UX & Design Systems)',
      domains: ['design'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹5.5 LPA – ₹16 LPA',
      indianPathways: ['UCEED / CEED (IIT Design)', 'Design Portfolio Case Studies'],
      fitSummary: 'Ideal for creative thinkers who solve user friction with accessible, research-backed interfaces.',
      starterProject: 'End-to-end WCAG AA accessible mobile + web case study with clickable Figma component system.',
    },
  ],
  govexams: [
    {
      id: 'goal-gate-psu',
      title: 'GATE Scholar (IIT/IISc M.Tech) or PSU / ISRO Scientist',
      domains: ['govexams'],
      isInterdisciplinary: false,
      salaryRangeINR: '₹12 LPA – ₹20 LPA (PSU / Scientist-SC) + Stipend for M.Tech',
      indianPathways: ['GATE (CS / DA / EC / EE / ME)', 'ISRO ICRB / BARC OCES / DRDO'],
      fitSummary: 'High prestige, structured national exam syllabus, and strong long-term research or public-sector stability.',
      starterProject: 'Structured topic-wise GATE PYQ mastery tracker and open technical revision notes repository.',
    },
  ],
};

const INTERDISCIPLINARY_GOALS: {
  requires: [string, string];
  goal: SuggestedCareerGoal;
}[] = [
  {
    requires: ['embedded', 'aiml'],
    goal: {
      id: 'goal-edge-ai',
      title: 'Edge AI & TinyML Systems Engineer',
      domains: ['embedded', 'aiml'],
      isInterdisciplinary: true,
      salaryRangeINR: '₹8 LPA – ₹22 LPA',
      indianPathways: ['Qualcomm / NVIDIA Edge AI Roles', 'e-Yantra + IISc / IIT Embedded AI Labs'],
      fitSummary: 'Rare hybrid skill combining microcontroller firmware with quantized neural networks on edge hardware.',
      starterProject: 'Quantized TinyML anomaly detector running live on an ESP32/STM32 microcontroller.',
    },
  },
  {
    requires: ['software', 'aiml'],
    goal: {
      id: 'goal-ai-swe',
      title: 'Full-Stack AI & Applied LLM Engineer',
      domains: ['software', 'aiml'],
      isInterdisciplinary: true,
      salaryRangeINR: '₹9 LPA – ₹28 LPA',
      indianPathways: ['High-Growth AI Startups (Bengaluru/NCR)', 'AI Hackathons & Open-Source Tooling'],
      fitSummary: 'High-demand hybrid blending production web engineering with practical AI orchestration and evaluation.',
      starterProject: 'Production AI workflow web app with structured evaluation harness and latency monitoring.',
    },
  },
  {
    requires: ['software', 'product'],
    goal: {
      id: 'goal-tech-pm',
      title: 'Technical Product Manager / Growth Engineer',
      domains: ['software', 'product'],
      isInterdisciplinary: true,
      salaryRangeINR: '₹9 LPA – ₹24 LPA',
      indianPathways: ['FinTech & SaaS APM Programs', 'Student Founder / Product Hackathons'],
      fitSummary: 'Combines shipping real code with customer discovery, pricing, and funnel analytics.',
      starterProject: 'Live micro-SaaS web tool with telemetry analytics, user interviews, and iteration roadmap.',
    },
  },
  {
    requires: ['software', 'design'],
    goal: {
      id: 'goal-design-eng',
      title: 'Design Engineer (UI Systems & Frontend Architecture)',
      domains: ['software', 'design'],
      isInterdisciplinary: true,
      salaryRangeINR: '₹7 LPA – ₹22 LPA',
      indianPathways: ['Design-Led Product Companies', 'Open-Source UI Library Contributions'],
      fitSummary: 'Bridges visual craft, accessibility, and production React/TypeScript engineering.',
      starterProject: 'Accessible, keyboard-navigable React component design system with documentation site.',
    },
  },
  {
    requires: ['embedded', 'vlsi'],
    goal: {
      id: 'goal-soc',
      title: 'SoC Firmware & Silicon Bring-Up Engineer',
      domains: ['embedded', 'vlsi'],
      isInterdisciplinary: true,
      salaryRangeINR: '₹9 LPA – ₹25 LPA',
      indianPathways: ['GATE ECE + Semiconductor Campus Drives', 'TI / Qualcomm / AMD Silicon Teams'],
      fitSummary: 'Combines RTL hardware understanding with low-level C bring-up drivers for next-gen chips.',
      starterProject: 'FPGA soft-core processor system running custom bare-metal C peripheral drivers.',
    },
  },
  {
    requires: ['embedded', 'evmech'],
    goal: {
      id: 'goal-ev-firmware',
      title: 'Automotive & EV Embedded Controls Engineer',
      domains: ['embedded', 'evmech'],
      isInterdisciplinary: true,
      salaryRangeINR: '₹7 LPA – ₹18 LPA',
      indianPathways: ['Formula Bharat / SAE e-BAJA', 'Ather, Bosch, KPIT, Tata Elxsi'],
      fitSummary: 'High-demand niche bridging CAN-bus embedded firmware with EV battery and motor control.',
      starterProject: 'CAN-bus EV telemetry logger and battery health safety monitor simulation.',
    },
  },
  {
    requires: ['software', 'cybercloud'],
    goal: {
      id: 'goal-devsecops',
      title: 'DevSecOps & Secure Cloud Platform Engineer',
      domains: ['software', 'cybercloud'],
      isInterdisciplinary: true,
      salaryRangeINR: '₹8 LPA – ₹22 LPA',
      indianPathways: ['Cloud-Native Internships', 'FinTech & SaaS Platform Teams'],
      fitSummary: 'Combines application coding with zero-trust cloud automation and security hardening.',
      starterProject: 'Hardened multi-service web platform with automated SAST/DAST CI pipeline.',
    },
  },
];

/**
 * Computes tailored career goals from one or more selected domains plus any custom student interest.
 *
 * @param selectedDomainIds - Selected domain IDs from CAREER_DOMAINS.
 * @param customInterest - Optional free-text student interest or custom domain.
 * @returns Ranked list of suitable goals (interdisciplinary hybrids prioritized when multiple domains match).
 */
export function getSuggestedGoalsForDomains(
  selectedDomainIds: string[],
  customInterest = ''
): SuggestedCareerGoal[] {
  const uniqueIds = Array.from(new Set(selectedDomainIds));
  const goals: SuggestedCareerGoal[] = [];

  if (uniqueIds.length > 1) {
    for (const hybrid of INTERDISCIPLINARY_GOALS) {
      if (
        uniqueIds.includes(hybrid.requires[0]) &&
        uniqueIds.includes(hybrid.requires[1])
      ) {
        goals.push(hybrid.goal);
      }
    }
  }

  for (const domainId of uniqueIds) {
    const domainGoals = SINGLE_DOMAIN_GOALS[domainId] || [];
    for (const g of domainGoals) {
      if (!goals.some((existing) => existing.id === g.id)) {
        goals.push(g);
      }
    }
  }

  const cleanCustom = sanitizeTextInput(customInterest, 120).trim();
  if (cleanCustom) {
    goals.unshift({
      id: 'goal-custom-interest',
      title: `${cleanCustom} Specialist`,
      domains: uniqueIds.length > 0 ? [...uniqueIds, cleanCustom] : [cleanCustom],
      isInterdisciplinary: uniqueIds.length > 0,
      salaryRangeINR: '₹5 LPA – ₹18 LPA (Varies by Indian Role & Portfolio Depth)',
      indianPathways: [
        'Verified Portfolio Projects & Case Studies',
        'National Hackathons, Research Internships & NPTEL Foundations',
      ],
      fitSummary: `Directly centered around your self-defined interest in ${cleanCustom}${
        uniqueIds.length > 0 ? ' combined with your chosen domain track(s).' : '.'
      }`,
      starterProject: `Build a measurable, documented capstone project demonstrating practical skill in ${cleanCustom}.`,
    });
  }

  return goals.slice(0, 6);
}

/**
 * Generates a structured, transparent Indian career guidance analysis from the
 * student's onboarding details, chosen domain(s), and selected/custom career goal.
 *
 * @param input - OnboardingFormInput collected across steps 1-3.
 * @returns OnboardingGuidanceAnalysis ready to display and apply to the workspace.
 */
export function analyzeOnboardingCareerGuidance(
  input: OnboardingFormInput
): OnboardingGuidanceAnalysis {
  const cleanName = sanitizeTextInput(input.name, 100) || 'Student';
  const cleanBranch = sanitizeTextInput(input.branch, 120) || 'General Stream';
  const cleanCity = sanitizeTextInput(input.institutionCity, 120) || 'India';
  const cleanCustomInterest = sanitizeTextInput(input.customInterest, 120).trim();
  const cleanCustomGoal = sanitizeTextInput(input.customGoal, 120).trim();
  const studyHours = sanitizeNumberInput(input.dailyStudyHours, 0.5, 12, 2);
  const budgetINR = sanitizeNumberInput(input.monthlyBudgetINR, 0, 500_000, 500);

  const matchedDomains = CAREER_DOMAINS.filter((d) =>
    input.selectedDomainIds.includes(d.id)
  );
  const resolvedDomains = [
    ...matchedDomains.map((d) => d.label),
    ...(cleanCustomInterest ? [cleanCustomInterest] : []),
  ];
  const isInterdisciplinary = resolvedDomains.length > 1;

  const suggestions = getSuggestedGoalsForDomains(
    input.selectedDomainIds,
    cleanCustomInterest
  );
  const matchedGoal = suggestions.find(
    (g) => g.title === input.selectedGoalTitle
  );

  const resolvedGoal =
    cleanCustomGoal ||
    matchedGoal?.title ||
    suggestions[0]?.title ||
    'Software Development Engineer (SDE)';

  const salaryOutlookINR =
    matchedGoal?.salaryRangeINR ||
    '₹5 LPA – ₹18 LPA (Entry-Level India Benchmark; depends on skills & projects)';

  const recommendedExamsAndPaths = matchedGoal?.indianPathways || [
    'NPTEL / SWAYAM Verified Foundations',
    'Smart India Hackathon & Portfolio Internships',
    'GATE / National Technical Assessments (where applicable)',
  ];

  const coreSkillsSet = new Set<string>();
  for (const domain of matchedDomains) {
    for (const sk of domain.defaultSkills) {
      coreSkillsSet.add(sk.name);
    }
  }
  if (cleanCustomInterest) {
    coreSkillsSet.add(`${cleanCustomInterest} Applied Fundamentals`);
  }
  if (coreSkillsSet.size === 0) {
    coreSkillsSet.add('Core Problem Solving & Structured Execution');
    coreSkillsSet.add('Git, Documentation & Portfolio Communication');
  }
  const coreSkillsToFocus = Array.from(coreSkillsSet).slice(0, 5);

  const weeklyHours = Number((studyHours * 7).toFixed(1));
  const budgetGuidance =
    budgetINR <= 500
      ? `Prioritize 100% free high-rigor resources (NPTEL, MIT OCW, official docs, open-source tools) to stay cleanly inside your ₹${budgetINR}/month budget.`
      : `Allocate your ₹${budgetINR.toLocaleString('en-IN')}/month budget toward hands-on labs, exam test series, or hardware/cloud kits rather than passive video subscriptions.`;

  const starterProjectRecommendation =
    matchedGoal?.starterProject ||
    `Design and publish a well-documented GitHub/portfolio capstone solving a real problem for ${resolvedGoal}.`;

  const executiveSummary = `${cleanName} (${input.academicStage}, ${cleanBranch}, ${cleanCity}): Based on your ${
    isInterdisciplinary
      ? `multi-domain combination (${resolvedDomains.join(' + ')})`
      : `focused interest in ${resolvedDomains[0] || resolvedGoal}`
  }, targeting ${resolvedGoal} is an actionable path at ${studyHours}h/day (${weeklyHours}h/week). ${
    isInterdisciplinary
      ? 'Combining multiple domains creates a strong differentiation edge in internships and product teams when anchored by one primary capstone project.'
      : 'Focusing deeply on a single domain accelerates internship readiness and avoids tutorial sprawl.'
  }`;

  const next30DaysActions = [
    `Dedicate ${studyHours}h/day (${weeklyHours}h/week): 45% core concept mastery in ${coreSkillsToFocus[0]}, 35% hands-on practice, and 20% portfolio notes.`,
    `Kick off your anchor project: ${starterProjectRecommendation}`,
    budgetGuidance,
  ];

  const cautionNote = isInterdisciplinary
    ? 'Multi-domain caution: Avoid studying all domains simultaneously every day. Master one primary anchor skill first, then layer your second domain through a combined project.'
    : 'Execution caution: Track measurable outputs (working code, schematics, or solved mock problems) rather than passive hours watched.';

  return {
    resolvedGoal,
    resolvedDomains:
      resolvedDomains.length > 0 ? resolvedDomains : [resolvedGoal],
    isInterdisciplinary,
    executiveSummary,
    salaryOutlookINR,
    recommendedExamsAndPaths,
    coreSkillsToFocus,
    next30DaysActions,
    starterProjectRecommendation,
    cautionNote,
  };
}

/**
 * Applies the completed onboarding profile, domain selections, goal, and guidance
 * analysis cleanly onto the NEXUS OS state so every dashboard module immediately adapts.
 *
 * @param prev - Previous NexusAppState.
 * @param input - OnboardingFormInput completed by the student.
 * @param guidance - Analyzed OnboardingGuidanceAnalysis.
 * @returns Updated immutable NexusAppState personalized for the student.
 */
export function applyOnboardingToNexusState(
  prev: NexusAppState,
  input: OnboardingFormInput,
  guidance: OnboardingGuidanceAnalysis
): NexusAppState {
  const cleanName = sanitizeTextInput(input.name, 100) || prev.profile.name;
  const cleanDegree = sanitizeTextInput(input.degree, 100) || prev.profile.degree;
  const cleanBranch = sanitizeTextInput(input.branch, 120) || prev.profile.branch;
  const cleanCity =
    sanitizeTextInput(input.institutionCity, 120) || prev.profile.institutionCity;
  const studyHours = sanitizeNumberInput(input.dailyStudyHours, 0.5, 12, 2);
  const budgetINR = sanitizeNumberInput(input.monthlyBudgetINR, 0, 500_000, 500);

  const matchedDomains = CAREER_DOMAINS.filter((d) =>
    input.selectedDomainIds.includes(d.id)
  );
  const builtSkills: StudentSkill[] = [];
  const seenSkillNames = new Set<string>();

  for (const domain of matchedDomains) {
    for (const sk of domain.defaultSkills) {
      if (seenSkillNames.has(sk.name)) continue;
      seenSkillNames.add(sk.name);
      builtSkills.push({
        id: `skill-${builtSkills.length + 1}`,
        name: sk.name,
        category: sk.category,
        currentLevel: 30,
        targetLevel: sk.targetLevel,
        prerequisites: [],
      });
    }
  }

  const customInterestClean = sanitizeTextInput(input.customInterest, 120).trim();
  if (customInterestClean) {
    builtSkills.push({
      id: `skill-${builtSkills.length + 1}`,
      name: `${customInterestClean} Core Foundations`,
      category: 'Systems & Tools',
      currentLevel: 25,
      targetLevel: 80,
      prerequisites: [],
    });
  }

  const finalSkills =
    builtSkills.length > 0 ? builtSkills.slice(0, 8) : prev.profile.skills;

  const suggestions = getSuggestedGoalsForDomains(
    input.selectedDomainIds,
    customInterestClean
  );

  const alternativeCareers = suggestions
    .map((s) => s.title)
    .filter((t) => t !== guidance.resolvedGoal)
    .slice(0, 3);

  const updatedProfile: StudentProfile = {
    ...prev.profile,
    id: `student-${Date.now()}`,
    name: cleanName,
    isDemoProfile: false,
    academicStage: input.academicStage,
    degree: cleanDegree,
    branch: cleanBranch,
    institutionCity: cleanCity,
    dailyStudyHours: studyHours,
    monthlyBudgetINR: budgetINR,
    interests: guidance.resolvedDomains.slice(0, 8),
    primaryTargetCareer: guidance.resolvedGoal,
    alternativeCareers,
    skills: finalSkills,
    lastUpdated: new Date().toISOString(),
  };

  const updatedRecommendations: CareerRecommendation[] = [
    {
      id: 'rec-onboarding-primary',
      careerName: guidance.resolvedGoal,
      fitScoreEstimate: 92,
      suitabilityExplanation: guidance.executiveSummary,
      unsuitabilityOrCautionNotes: guidance.cautionNote,
      relevantQualifications: guidance.recommendedExamsAndPaths,
      requiredSkills: guidance.coreSkillsToFocus.map((name) => ({
        name,
        requiredLevel: 80,
      })),
      entryLevelOpportunities: [
        `India Benchmark: ${guidance.salaryOutlookINR}`,
        ...guidance.recommendedExamsAndPaths.slice(0, 2),
      ],
      potentialChallenges: [guidance.cautionNote],
      alternativePathways: alternativeCareers,
      suggestedFirstProject: guidance.starterProjectRecommendation,
      nextThreeActions: guidance.next30DaysActions,
    },
    ...suggestions
      .filter((g) => g.title !== guidance.resolvedGoal)
      .slice(0, 2)
      .map((g, idx) => ({
        id: `rec-onboarding-alt-${idx + 1}`,
        careerName: g.title,
        fitScoreEstimate: Math.max(76, 86 - idx * 5),
        suitabilityExplanation: g.fitSummary,
        unsuitabilityOrCautionNotes:
          'Secondary option aligned with your selected domain(s); compare trade-offs in the Career Simulator.',
        relevantQualifications: g.indianPathways,
        requiredSkills: guidance.coreSkillsToFocus.slice(0, 3).map((name) => ({
          name,
          requiredLevel: 75,
        })),
        entryLevelOpportunities: [g.salaryRangeINR, ...g.indianPathways.slice(0, 1)],
        potentialChallenges: [
          'Requires consistent portfolio execution alongside semester academics.',
        ],
        alternativePathways: [guidance.resolvedGoal],
        suggestedFirstProject: g.starterProject,
        nextThreeActions: [
          `Master core foundations for ${g.title}`,
          g.starterProject,
          `Track ${g.indianPathways[0] || 'national student internships'} in Opportunity Radar`,
        ],
      })),
  ];

  const recalculatedRoadmap = recalculateRoadmapForCareer(
    prev.roadmap.length > 0 ? prev.roadmap : INITIAL_DEMO_STATE.roadmap,
    guidance.resolvedGoal,
    studyHours
  );

  const guidanceMessage = {
    id: `msg-onboarding-${Date.now()}`,
    role: 'nexus' as const,
    timestamp: new Date().toISOString(),
    content: [
      `Personalized Career Guidance for ${cleanName}:`,
      guidance.executiveSummary,
      `Target Goal: ${guidance.resolvedGoal} (${guidance.salaryOutlookINR})`,
      `Top 30-Day Priorities:\n${guidance.next30DaysActions
        .map((a, i) => `${i + 1}. ${a}`)
        .join('\n')}`,
      `Caution: ${guidance.cautionNote}`,
    ].join('\n\n'),
  };

  return {
    ...prev,
    profile: updatedProfile,
    assessment: {
      ...prev.assessment,
      technicalInterests: guidance.resolvedDomains.slice(0, 6),
      personalGoal: guidance.resolvedGoal,
    },
    careerRecommendations: updatedRecommendations,
    roadmap: recalculatedRoadmap,
    chatHistory: [...prev.chatHistory, guidanceMessage],
    decisionHistory: [
      {
        timestamp: new Date().toISOString().slice(0, 10),
        action: `Completed Personalized Onboarding (${guidance.resolvedGoal})`,
        rationale: `Domains: ${guidance.resolvedDomains.join(', ')} · Study pace: ${studyHours}h/day`,
      },
      ...prev.decisionHistory,
    ],
  };
}
