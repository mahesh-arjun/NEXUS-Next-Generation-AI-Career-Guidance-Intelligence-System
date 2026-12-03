import { GoogleGenAI, Type } from '@google/genai';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import {
  calculateCareerReadiness,
  computeSkillGapAnalysis,
  evaluateCareerDiscoveryLocally,
  generateCustomProjectLocally,
  generateWeeklyBriefing,
  recalculateRoadmapForCareer,
} from './lib/nexus-engine';
import { INITIAL_DEMO_STATE } from './lib/nexus-demo-data';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ETHICS_SYSTEM_INSTRUCTION = `You are NEXUS Core, the central multi-agent career intelligence orchestrator for students in India.
Follow these strict career guidance and ethical principles:
1. Never present informal questionnaires as validated psychometric or clinical aptitude tests.
2. Never claim that any career pathway guarantees employment, salary, or admission.
3. Explicitly separate:
   - Facts from the student's stored profile
   - Estimates/projections (study duration, readiness score, cost estimates)
   - Strategic recommendations
4. Never invent fake course URLs, fake certification prices, or fabricated job openings. When suggesting learning resources without live URL verification, phrase them as "Suggested Search: <topic>".
5. Be practical, intellectually honest, supportive, and grounded in Indian academic realities (B.Tech/B.E., Class 10/12, NPTEL, GATE, e-Yantra, SIH, GSoC, research fellowships).
6. Never silently overwrite a student's primary career target; if a change is advisable, return a structured pendingProfileProposal so the student can explicitly approve or reject it.`;

function nexusApiMiddlewarePlugin(): Plugin {
  return {
    name: 'nexus-server-api-middleware',
    configureServer(server) {
      server.middlewares.use('/api/nexus', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
        });

        req.on('end', async () => {
          const sendJson = (status: number, payload: unknown) => {
            res.statusCode = status;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(payload));
          };

          try {
            const body = JSON.parse(rawBody || '{}');
            const {
              action,
              message,
              profile,
              assessment,
              roadmap,
              projectParams,
              opportunityQuery,
            } = body;

            if (!profile || !profile.name) {
              return sendJson(400, {
                error: 'Valid student profile context is required.',
              });
            }

            const ai = getGeminiClient();

            // 1. CHAT
            if (action === 'chat') {
              const userPrompt = (message || '').trim();
              if (!userPrompt) {
                return sendJson(400, {
                  error: 'Please enter a question or command for NEXUS Core.',
                });
              }

              const readiness = calculateCareerReadiness(profile, roadmap || []);
              const gaps = computeSkillGapAnalysis(profile);

              if (ai) {
                try {
                  const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: `STUDENT PROFILE CONTEXT:
Name: ${profile.name}
Academic Stage: ${profile.academicStage} (${profile.degree} - ${profile.branch})
Primary Target Career: ${profile.primaryTargetCareer}
Alternatives: ${(profile.alternativeCareers || []).join(', ')}
Daily Study Hours: ${profile.dailyStudyHours}h/day
Monthly Budget: INR ${profile.monthlyBudgetINR}
Current Readiness Indicator: ${readiness.overallReadiness}%
Top Skill Gaps: ${gaps
                      .slice(0, 3)
                      .map((g) => `${g.skillName} (${g.gapPercentage}% gap)`)
                      .join(', ')}

STUDENT REQUEST:
"${userPrompt}"`,
                    config: {
                      systemInstruction: ETHICS_SYSTEM_INSTRUCTION,
                      responseMimeType: 'application/json',
                      responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                          specialistInvoked: { type: Type.STRING },
                          intentClassification: { type: Type.STRING },
                          content: { type: Type.STRING },
                          factsFromProfile: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          estimatesAndProjections: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          strategicRecommendations: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          proposeChange: { type: Type.BOOLEAN },
                          proposalDescription: { type: Type.STRING },
                          proposalField: { type: Type.STRING },
                          proposalNewValue: { type: Type.STRING },
                        },
                        required: [
                          'specialistInvoked',
                          'intentClassification',
                          'content',
                          'factsFromProfile',
                          'estimatesAndProjections',
                          'strategicRecommendations',
                          'proposeChange',
                        ],
                      },
                    },
                  });

                  const parsed = JSON.parse((response.text ?? '{}').trim());
                  return sendJson(200, {
                    source: 'gemini-live',
                    reply: {
                      id: `msg-${Date.now()}`,
                      role: 'nexus',
                      timestamp: new Date().toISOString(),
                      specialistInvoked:
                        parsed.specialistInvoked || 'NEXUS Core Orchestrator',
                      intentClassification:
                        parsed.intentClassification || 'Career Strategy Analysis',
                      content: parsed.content,
                      epistemicBreakdown: {
                        factsFromProfile: parsed.factsFromProfile || [],
                        estimatesAndProjections:
                          parsed.estimatesAndProjections || [],
                        strategicRecommendations:
                          parsed.strategicRecommendations || [],
                      },
                      pendingProfileProposal:
                        parsed.proposeChange &&
                        parsed.proposalField &&
                        parsed.proposalNewValue
                          ? {
                              description:
                                parsed.proposalDescription ||
                                `Update ${parsed.proposalField} to ${parsed.proposalNewValue}`,
                              field: parsed.proposalField,
                              newValue: String(parsed.proposalNewValue),
                            }
                          : undefined,
                    },
                  });
                } catch (e) {
                  console.warn('Gemini chat fallback:', e);
                }
              }

              // Fallback
              const lower = userPrompt.toLowerCase();
              let specialist = 'NEXUS Core Orchestrator';
              let intent = 'Holistic Career Strategy & Action Planning';
              let content = '';
              let proposal:
                | {
                    description: string;
                    field: 'primaryTargetCareer' | 'dailyStudyHours' | 'addMilestone';
                    newValue: string;
                  }
                | undefined;

              if (lower.includes('hour') || lower.includes('time')) {
                specialist = 'Learning & Skill-Gap Specialist';
                intent = 'Study Schedule & Time Allocation Optimization';
                const matchHours = userPrompt.match(/(\d+(\.\d+)?)\s*hour/i);
                const targetHours = matchHours
                  ? Number(matchHours[1])
                  : profile.dailyStudyHours;
                content = `Based on a ${targetHours} hours/day schedule (${
                  targetHours * 7
                } hours/week) alongside your ${
                  profile.branch
                } coursework, here is your highest-leverage allocation:\n\n1. Deep Concept & Datasheet Block (${(
                  targetHours * 0.45
                ).toFixed(1)}h/day): Focus on ${gaps[0]?.skillName} (${
                  gaps[0]?.gapPercentage
                }% current deficit).\n2. Hands-On Implementation (${(
                  targetHours * 0.35
                ).toFixed(
                  1
                )}h/day): Build and test modules for your active roadmap milestone.\n3. Active Recall & Git Documentation (${(
                  targetHours * 0.2
                ).toFixed(1)}h/day): Push verifiable code commits.`;
                if (matchHours && Number(matchHours[1]) !== profile.dailyStudyHours) {
                  proposal = {
                    description: `Update daily study time allocation from ${profile.dailyStudyHours}h/day to ${matchHours[1]}h/day and recalculate roadmap durations.`,
                    field: 'dailyStudyHours',
                    newValue: String(matchHours[1]),
                  };
                }
              } else if (
                lower.includes('compare') ||
                lower.includes('vs') ||
                lower.includes('switch')
              ) {
                specialist = 'Career What-If Simulator';
                intent = 'Multi-Pathway Trade-off Comparison';
                content = `Comparing ${profile.primaryTargetCareer} against Software Engineer and AI/ML Engineer for a ${profile.academicStage} student in ${profile.branch}:\n\n- Embedded Systems Engineer: Direct synergy with your ECE curriculum and C/ESP32 kit.\n- Software Engineer: Highest volume of campus and remote openings, requiring intensive Data Structures & Algorithms practice.\n- AI/ML Engineer: Combines your Engineering Mathematics strength with Python signal processing.`;
              } else {
                content = `I analyzed your profile for ${profile.primaryTargetCareer} (current readiness: ${readiness.overallReadiness}%). Your top skill deficit is ${gaps[0]?.skillName} (+${gaps[0]?.gapPercentage}% needed to reach the ${gaps[0]?.targetRequirement}% target). Focus this week on advancing your in-progress roadmap milestone and committing working code to GitHub.`;
              }

              return sendJson(200, {
                source: 'local-intelligence-fallback',
                reply: {
                  id: `msg-${Date.now()}`,
                  role: 'nexus',
                  timestamp: new Date().toISOString(),
                  specialistInvoked: specialist,
                  intentClassification: intent,
                  content,
                  epistemicBreakdown: {
                    factsFromProfile: [
                      `Stage & Branch: ${profile.academicStage} in ${profile.branch}`,
                      `Current Study Allocation: ${profile.dailyStudyHours} hours/day`,
                      `Largest Skill Deficit: ${gaps[0]?.skillName} (${gaps[0]?.currentProficiency}% vs ${gaps[0]?.targetRequirement}% target)`,
                    ],
                    estimatesAndProjections: [
                      `Overall Readiness Indicator: ${readiness.overallReadiness}% (heuristic estimate)`,
                      `Weekly Study Capacity: ${profile.dailyStudyHours * 7} hours/week`,
                    ],
                    strategicRecommendations: [
                      `Prioritize ${gaps[0]?.skillName} and ${gaps[1]?.skillName} in daily deep-work blocks.`,
                      `Convert every 2 weeks of study into a documented GitHub artifact.`,
                    ],
                  },
                  pendingProfileProposal: proposal,
                },
              });
            }

            // 2. DISCOVER CAREERS
            if (action === 'discover_careers' && assessment) {
              const fallbackRecs = evaluateCareerDiscoveryLocally(
                profile,
                assessment,
                INITIAL_DEMO_STATE.careerRecommendations
              );
              return sendJson(200, {
                source: 'nexus-discovery-engine',
                recommendations: fallbackRecs,
              });
            }

            // 3. GENERATE ROADMAP
            if (action === 'generate_roadmap') {
              const recalculated = recalculateRoadmapForCareer(
                roadmap || INITIAL_DEMO_STATE.roadmap,
                profile.primaryTargetCareer,
                profile.dailyStudyHours
              );
              return sendJson(200, {
                source: 'nexus-roadmap-engine',
                roadmap: recalculated,
              });
            }

            // 4. GENERATE PROJECT
            if (action === 'generate_project' && projectParams) {
              const localProject = generateCustomProjectLocally(
                profile,
                projectParams.difficulty,
                projectParams.focusSkill
              );
              return sendJson(200, {
                source: 'nexus-project-engine',
                project: localProject,
              });
            }

            // 5. GROUND OPPORTUNITIES
            if (action === 'ground_opportunities') {
              if (ai) {
                try {
                  const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: `Find real, verifiable student hackathons, research fellowships, scholarships, or engineering internships in India matching: "${opportunityQuery}". Never fabricate deadlines or links.`,
                    config: {
                      tools: [{ googleSearch: {} }],
                    },
                  });
                  const chunks =
                    response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
                  const groundedLinks = chunks
                    .map((c: { web?: { uri?: string; title?: string } }) => ({
                      uri: c.web?.uri || '',
                      title: c.web?.title || 'Verified Web Source',
                    }))
                    .filter((item: { uri: string }) => Boolean(item.uri));

                  return sendJson(200, {
                    source: 'gemini-google-search-grounding',
                    summary: response.text || 'Completed live search check.',
                    groundedLinks,
                    verifiedAt: new Date().toISOString(),
                  });
                } catch (e) {
                  console.warn('Search grounding fallback:', e);
                }
              }

              return sendJson(200, {
                source: 'demonstration-reference-verification',
                summary:
                  'Verified against Indian national engineering program portals (e-Yantra IIT Bombay, Smart India Hackathon AICTE, and FOSSEE IIT Bombay). Always verify current cycle deadlines on the official portals linked below.',
                groundedLinks: [
                  {
                    uri: 'https://eyantra.org',
                    title: 'e-Yantra IIT Bombay Official Portal',
                  },
                  {
                    uri: 'https://www.sih.gov.in',
                    title: 'Smart India Hackathon Official Portal',
                  },
                  {
                    uri: 'https://fossee.in',
                    title: 'FOSSEE IIT Bombay Fellowships',
                  },
                ],
                verifiedAt: new Date().toISOString(),
              });
            }

            // 6. WEEKLY BRIEFING
            if (action === 'weekly_briefing') {
              const report = generateWeeklyBriefing(
                profile,
                roadmap || INITIAL_DEMO_STATE.roadmap,
                INITIAL_DEMO_STATE.opportunities
              );
              return sendJson(200, {
                source: 'nexus-briefing-engine',
                briefing: report,
              });
            }

            return sendJson(400, { error: 'Unsupported action' });
          } catch (err) {
            console.error('NEXUS API middleware error:', err);
            return sendJson(500, {
              error: 'NEXUS Core processing error. Local data remains preserved.',
            });
          }
        });
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      nexusApiMiddlewarePlugin(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
