/**
 * @fileoverview Opportunity Radar module for NEXUS OS.
 * Curates verifiable Indian student competitions, fellowships, scholarships, and internships
 * with explicit Demonstration Sample badges and live Google Search grounding verification.
 */

'use client';

import React, { useState } from 'react';
import { ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import {
  OpportunityGroundingResult,
  OpportunityRecord,
  StudentProfile,
} from '@/lib/nexus-types';
import { filterOpportunities } from '@/lib/nexus-engine';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface OpportunityRadarModuleProps {
  profile: StudentProfile;
  opportunities: OpportunityRecord[];
  onToggleBookmark: (id: string) => void;
  onRunLiveGrounding: (query: string) => Promise<void>;
  groundingResult: OpportunityGroundingResult | null;
  isGrounding: boolean;
}

/**
 * Renders filterable Indian student opportunities and live search grounding verification.
 *
 * @param props - OpportunityRadarModuleProps.
 * @returns OpportunityRadarModule JSX element.
 */
export function OpportunityRadarModule({
  profile,
  opportunities,
  onToggleBookmark,
  onRunLiveGrounding,
  groundingResult,
  isGrounding,
}: OpportunityRadarModuleProps) {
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
    <div className="space-y-7">
      {/* Transparency & Live Grounding Header */}
      <section
        aria-label="Opportunity Radar Verification Controls"
        className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
      >
        <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                Strict Verification Transparency · Zero Fabricated Deadlines
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-50">
              Opportunity Radar (Hackathons, Internships, Fellowships &
              Scholarships)
            </h2>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Pre-loaded national student programs are explicitly labeled as{' '}
              <strong className="text-amber-300 font-medium">
                Demonstration Sample
              </strong>{' '}
              reference records. Use Live Web Grounding to query current portals
              via Google Search.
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
            aria-label="Verify live opportunities via Google Search grounding"
            className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw
              aria-hidden="true"
              className={`w-3.5 h-3.5 ${isGrounding ? 'animate-spin' : ''}`}
            />
            <span>
              {isGrounding
                ? 'Running Google Search Grounding...'
                : 'Verify Live Opportunities via Google Search'}
            </span>
          </button>
        </div>

        {groundingResult && (
          <div
            role="status"
            aria-live="polite"
            className="px-6 py-4 border-t border-white/[0.07] bg-sky-400/[0.04] space-y-2 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sky-400 font-mono">
              <span>Grounding Source: {groundingResult.source}</span>
              <span>Timestamp: {groundingResult.verifiedAt}</span>
            </div>
            <p className="text-slate-200 leading-relaxed whitespace-pre-line">
              {groundingResult.summary}
            </p>
            {groundingResult.groundedLinks.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-4">
                {groundingResult.groundedLinks.map((lnk) => (
                  <a
                    key={lnk.uri}
                    href={lnk.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 hover:underline font-medium"
                  >
                    <span>{lnk.title}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Integrated Filter Toolbar */}
        <div
          role="search"
          aria-label="Filter career opportunities"
          className="px-6 py-4 border-t border-white/[0.07] bg-white/[0.015] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          <div>
            <label
              htmlFor="opp-search"
              className="block text-[11px] text-slate-400 mb-1"
            >
              Search Keyword, Skill, or Organisation
            </label>
            <input
              id="opp-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g., e-Yantra, C Programming, IIT..."
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="opp-type"
              className="block text-[11px] text-slate-400 mb-1"
            >
              Opportunity Category
            </label>
            <select
              id="opp-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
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
            <label
              htmlFor="opp-mode"
              className="block text-[11px] text-slate-400 mb-1"
            >
              Participation Mode
            </label>
            <select
              id="opp-mode"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
            >
              <option value="All">All Modes</option>
              <option value="Remote">Remote</option>
              <option value="In-Person">In-Person</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="opp-comp"
              className="block text-[11px] text-slate-400 mb-1"
            >
              Compensation / Grant Type
            </label>
            <select
              id="opp-comp"
              value={compFilter}
              onChange={(e) => setCompFilter(e.target.value)}
              className="w-full bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
            >
              <option value="All">All Types</option>
              <option value="Paid">Paid</option>
              <option value="Grant / Prize">Grant / Prize</option>
              <option value="Unpaid / Academic">Unpaid / Academic</option>
            </select>
          </div>
        </div>
      </section>

      {/* Opportunity Cards Grid */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="p-10 rounded-xl bg-[#10141E] border border-white/[0.08] text-center space-y-3"
        >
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
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((opp) => (
            <article
              key={opp.id}
              aria-label={opp.name}
              className="p-6 rounded-xl bg-[#10141E] border border-white/[0.08] flex flex-col justify-between space-y-4 hover:border-white/[0.14] transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-sky-400 font-medium">
                    {opp.type} · {opp.mode} · {opp.compensation}
                  </span>
                  <span className="text-amber-300 font-mono text-[11px]">
                    {opp.verificationStatus}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-50">
                  {opp.name}
                </h3>

                <div className="text-xs text-slate-300 font-medium">
                  {opp.organisation} · {opp.location}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {opp.description}
                </p>

                <div className="pt-2 border-t border-white/[0.06] space-y-1 text-xs text-slate-400">
                  <div>
                    <strong className="text-slate-200 font-medium">
                      Eligibility:
                    </strong>{' '}
                    {opp.eligibility}
                  </div>
                  <div>
                    <strong className="text-slate-200 font-medium">
                      Relevant Skills:
                    </strong>{' '}
                    {opp.requiredSkills.join(' · ')}
                  </div>
                  <div>
                    <strong className="text-slate-200 font-medium">
                      Typical Window:
                    </strong>{' '}
                    {opp.deadline}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    Last Verified: {opp.lastVerifiedTimestamp}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.07]">
                <a
                  href={opp.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 truncate"
                >
                  <span className="truncate">
                    Official Portal ({opp.sourceUrl})
                  </span>
                  <ExternalLink
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </a>

                <button
                  type="button"
                  aria-pressed={Boolean(opp.bookmarked)}
                  onClick={() => onToggleBookmark(opp.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    opp.bookmarked
                      ? 'bg-amber-400/12 text-amber-300 border-amber-400/35'
                      : 'bg-white/[0.04] text-slate-300 border-white/[0.1] hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {opp.bookmarked
                    ? '★ Saved to Radar'
                    : '☆ Track Opportunity'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ProblemSolverBanner section="opportunities" />
    </div>
  );
}
