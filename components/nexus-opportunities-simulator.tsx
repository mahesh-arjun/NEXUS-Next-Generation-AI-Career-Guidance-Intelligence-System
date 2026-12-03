'use client';

import React, { useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  Filter,
  RefreshCw,
  Search,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  OpportunityRecord,
  StudentProfile,
} from '@/lib/nexus-types';
import {
  filterOpportunities,
  simulateCareerPathways,
} from '@/lib/nexus-engine';
import { DEMO_PATHWAYS } from '@/lib/nexus-demo-data';

export function OpportunityRadarModule({
  profile,
  opportunities,
  onToggleBookmark,
  onRunLiveGrounding,
  groundingResult,
  isGrounding,
}: {
  profile: StudentProfile;
  opportunities: OpportunityRecord[];
  onToggleBookmark: (id: string) => void;
  onRunLiveGrounding: (query: string) => Promise<void>;
  groundingResult: {
    source: string;
    summary: string;
    groundedLinks: { uri: string; title: string }[];
    verifiedAt: string;
  } | null;
  isGrounding: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [compFilter, setCompFilter] = useState('All');

  const filtered = filterOpportunities(opportunities, {
    searchQuery,
    type: typeFilter,
    mode: modeFilter,
    compensation: compFilter,
  });

  return (
    <div className="space-y-6">
      {/* Transparency & Live Grounding Banner */}
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Strict Verification Transparency · Zero Fabricated Deadlines</span>
            </div>
            <h2
              className="text-xl font-bold text-slate-100 mt-1"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              Opportunity Radar (Hackathons, Internships, Fellowships & Scholarships)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 max-w-3xl">
              Pre-loaded national student programs are explicitly labeled as{' '}
              <strong className="text-amber-300">Demonstration Sample</strong> reference records so sample data is never misrepresented as a live opening. Use Live Web Grounding below to query current portals via Google Search grounding.
            </p>
          </div>

          <button
            type="button"
            disabled={isGrounding}
            onClick={() =>
              onRunLiveGrounding(
                `${profile.primaryTargetCareer} hackathons internships fellowships India ${profile.branch}`
              )
            }
            className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGrounding ? 'animate-spin' : ''}`} />
            <span>
              {isGrounding
                ? 'Running Google Search Grounding...'
                : 'Verify Live Opportunities via Google Search'}
            </span>
          </button>
        </div>

        {groundingResult && (
          <div className="p-4 rounded-lg bg-[#080C16] border border-cyan-500/40 space-y-2 text-xs">
            <div className="flex items-center justify-between text-cyan-400 font-mono">
              <span>Grounding Source: {groundingResult.source}</span>
              <span>Timestamp: {groundingResult.verifiedAt}</span>
            </div>
            <p className="text-slate-200 leading-relaxed whitespace-pre-line">
              {groundingResult.summary}
            </p>
            {groundingResult.groundedLinks.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-3">
                {groundingResult.groundedLinks.map((lnk) => (
                  <a
                    key={lnk.uri}
                    href={lnk.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-300 hover:underline font-medium"
                  >
                    <span>{lnk.title}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Controls */}
      <div className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/90 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="opp-search" className="block text-[11px] text-slate-400 mb-1">
            Search by Keyword, Skill, or Organisation
          </label>
          <input
            id="opp-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g., e-Yantra, C Programming, IIT..."
            className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
          />
        </div>

        <div>
          <label htmlFor="opp-type" className="block text-[11px] text-slate-400 mb-1">
            Opportunity Category
          </label>
          <select
            id="opp-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
          >
            <option value="All">All Categories</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Buildathon">Buildathon</option>
            <option value="Internship">Internship</option>
            <option value="Fellowship">Fellowship</option>
            <option value="Research Opportunity">Research Opportunity</option>
            <option value="Scholarship">Scholarship</option>
          </select>
        </div>

        <div>
          <label htmlFor="opp-mode" className="block text-[11px] text-slate-400 mb-1">
            Participation Mode
          </label>
          <select
            id="opp-mode"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
          >
            <option value="All">All Modes</option>
            <option value="Remote">Remote</option>
            <option value="In-Person">In-Person</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <label htmlFor="opp-comp" className="block text-[11px] text-slate-400 mb-1">
            Compensation / Grant Type
          </label>
          <select
            id="opp-comp"
            value={compFilter}
            onChange={(e) => setCompFilter(e.target.value)}
            className="w-full bg-[#080C16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
          >
            <option value="All">All Types</option>
            <option value="Paid">Paid</option>
            <option value="Grant / Prize">Grant / Prize</option>
            <option value="Unpaid / Academic">Unpaid / Academic</option>
          </select>
        </div>
      </div>

      {/* Opportunity List */}
      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#0F1626] border border-slate-800 text-center space-y-2">
          <p className="text-sm font-medium text-slate-200">
            No opportunities match the active filter combination.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('All');
              setModeFilter('All');
              setCompFilter('All');
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((opp) => (
            <div
              key={opp.id}
              className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="text-cyan-400 font-medium">
                    {opp.type} · {opp.mode} · {opp.compensation}
                  </span>
                  <span className="text-amber-300 font-mono text-[11px]">
                    {opp.verificationStatus}
                  </span>
                </div>

                <h3
                  className="text-base font-bold text-slate-100"
                  style={{ fontFamily: 'var(--font-display), sans-serif' }}
                >
                  {opp.name}
                </h3>

                <div className="text-xs text-slate-300 font-medium">
                  Organisation: {opp.organisation} · Location: {opp.location}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {opp.description}
                </p>

                <div className="pt-1 space-y-1 text-xs text-slate-400">
                  <div>
                    <strong className="text-slate-200">Eligibility:</strong>{' '}
                    {opp.eligibility}
                  </div>
                  <div>
                    <strong className="text-slate-200">Relevant Skills:</strong>{' '}
                    {opp.requiredSkills.join(' · ')}
                  </div>
                  <div>
                    <strong className="text-slate-200">Typical Window:</strong>{' '}
                    {opp.deadline}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    Last Verified: {opp.lastVerifiedTimestamp}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <a
                  href={opp.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  <span>Official Portal ({opp.sourceUrl})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(opp.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    opp.bookmarked
                      ? 'bg-amber-400/15 text-amber-300 border-amber-400/40'
                      : 'bg-[#080C16] text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {opp.bookmarked ? '★ Saved to Radar' : '☆ Track Opportunity'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CareerSimulatorModule({
  profile,
  onSelectSimulatedTarget,
}: {
  profile: StudentProfile;
  onSelectSimulatedTarget: (careerName: string) => void;
}) {
  const [simHours, setSimHours] = useState<number>(profile.dailyStudyHours);
  const [simBudget, setSimBudget] = useState<number>(profile.monthlyBudgetINR);
  const [simMonths, setSimMonths] = useState<number>(12);

  const simulatedPathways = simulateCareerPathways(
    DEMO_PATHWAYS,
    profile,
    simHours,
    simBudget,
    simMonths
  );

  return (
    <div className="space-y-6">
      {/* Interactive What-If Parameter Controls */}
      <div className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4">
        <div>
          <div className="text-xs text-cyan-400 font-medium">
            Career What-If Decision Simulator · All Time & Cost Outputs Are Explicit Estimates
          </div>
          <h2
            className="text-xl font-bold text-slate-100 mt-1"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Multi-Pathway Trade-Off & Constraint Simulation
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 max-w-3xl">
            Modify your daily study time, monthly hardware/course budget, and target preparation timeline to compare how each pathway scales for a {profile.branch} student.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-[#080C16] border border-slate-800">
            <label
              htmlFor="sim-hours-slider"
              className="flex items-center justify-between text-xs font-medium text-slate-200"
            >
              <span>Available Daily Study Hours</span>
              <span className="font-mono tabular-nums text-cyan-400">
                {simHours}h/day ({simHours * 7}h/wk)
              </span>
            </label>
            <input
              id="sim-hours-slider"
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={simHours}
              onChange={(e) => setSimHours(Number(e.target.value))}
              className="mt-2.5 w-full accent-cyan-400"
            />
          </div>

          <div className="p-4 rounded-lg bg-[#080C16] border border-slate-800">
            <label
              htmlFor="sim-budget-slider"
              className="flex items-center justify-between text-xs font-medium text-slate-200"
            >
              <span>Monthly Learning Budget (INR)</span>
              <span className="font-mono tabular-nums text-amber-300">
                INR {simBudget.toLocaleString('en-IN')}/mo
              </span>
            </label>
            <input
              id="sim-budget-slider"
              type="range"
              min={0}
              max={5000}
              step={250}
              value={simBudget}
              onChange={(e) => setSimBudget(Number(e.target.value))}
              className="mt-2.5 w-full accent-cyan-400"
            />
          </div>

          <div className="p-4 rounded-lg bg-[#080C16] border border-slate-800">
            <label
              htmlFor="sim-months-slider"
              className="flex items-center justify-between text-xs font-medium text-slate-200"
            >
              <span>Target Preparation Horizon</span>
              <span className="font-mono tabular-nums text-emerald-400">
                {simMonths} Months
              </span>
            </label>
            <input
              id="sim-months-slider"
              type="range"
              min={3}
              max={24}
              step={1}
              value={simMonths}
              onChange={(e) => setSimMonths(Number(e.target.value))}
              className="mt-2.5 w-full accent-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* 3-Column Comparison Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {simulatedPathways.map((path) => {
          const isCurrent = profile.primaryTargetCareer === path.targetRole;
          return (
            <div
              key={path.id}
              className={`p-5 rounded-xl bg-[#0F1626] border flex flex-col justify-between space-y-4 ${
                isCurrent ? 'border-cyan-400/70' : 'border-slate-800/90'
              }`}
            >
              <div className="space-y-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-400">
                    {path.name}
                  </span>
                  <h3
                    className="text-lg font-bold text-slate-100 mt-0.5"
                    style={{ fontFamily: 'var(--font-display), sans-serif' }}
                  >
                    {path.targetRole}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    {path.routeSummary}
                  </p>
                </div>

                {/* Dynamic Telemetry Box */}
                <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Est. Preparation Duration:</span>
                    <span className="font-mono tabular-nums font-bold text-cyan-300">
                      ~{path.estimatedWeeksToReadiness} wks ({path.estimatedMonthsToReadiness} mos)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Est. Hardware/Kit Cost:</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      ~INR {path.baseCostINR.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Timeline Feasibility:</span>
                    <span
                      className={`font-mono ${
                        path.timelineFeasibility === 'On Track'
                          ? 'text-emerald-400'
                          : path.timelineFeasibility === 'Tight Schedule'
                            ? 'text-amber-300'
                            : 'text-rose-400'
                      }`}
                    >
                      {path.timelineFeasibility}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Budget Feasibility:</span>
                    <span className="font-mono text-slate-200">
                      {path.budgetFeasibility}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-slate-200 block">
                    Prerequisite Skills:
                  </strong>
                  <p className="text-slate-400">
                    {path.prerequisiteSkills.join(' · ')}
                  </p>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-slate-200 block">
                    Academic Requirements:
                  </strong>
                  <p className="text-slate-400">{path.academicRequirements}</p>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-slate-200 block">
                    Project & Entry Routes:
                  </strong>
                  <p className="text-slate-400">
                    {path.entryRoutes.join(' · ')}
                  </p>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-amber-300 block">
                    Key Risks & Uncertainty:
                  </strong>
                  <ul className="text-slate-400 space-y-1">
                    {path.risks.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="text-[11px] text-slate-400">
                  <strong className="text-slate-300">Alternative Routes:</strong>{' '}
                  {path.alternativeRoutes.join(' · ')}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectSimulatedTarget(path.targetRole)}
                className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                  isCurrent
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                }`}
              >
                {isCurrent
                  ? '✓ Currently Active Pathway'
                  : `Adopt ${path.targetRole} Strategy`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
