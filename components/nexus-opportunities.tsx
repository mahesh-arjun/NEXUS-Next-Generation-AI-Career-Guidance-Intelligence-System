/**
 * @fileoverview Opportunity Radar module for NEXUS OS.
 * Curates verifiable Indian student competitions, fellowships, scholarships, and internships
 * with explicit Demonstration Sample badges and live Google Search grounding verification.
 */

'use client';

import React, { useState } from 'react';
import { ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import { OpportunityRecord, StudentProfile } from '@/lib/nexus-types';
import { filterOpportunities } from '@/lib/nexus-engine';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface OpportunityRadarModuleProps {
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
    <div className="space-y-6">
      <ProblemSolverBanner section="opportunities" />

      {/* Transparency & Live Grounding Banner */}
      <section
        aria-label="Opportunity Radar Verification Controls"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Strict Verification Transparency · Zero Fabricated Deadlines
              </span>
            </div>
            <h2
              className="text-xl font-bold text-slate-100 mt-1"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              Opportunity Radar (Hackathons, Internships, Fellowships &
              Scholarships)
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 max-w-3xl">
              Pre-loaded national student programs are explicitly labeled as{' '}
              <strong className="text-amber-300">Demonstration Sample</strong>{' '}
              reference records so sample data is never misrepresented as a live
              opening. Use Live Web Grounding below to query current portals via
              Google Search grounding.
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
            className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center gap-2 whitespace-nowrap shrink-0"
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
            className="p-4 rounded-lg bg-[#080C16] border border-cyan-500/40 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between text-cyan-300 font-mono">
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
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Filter Controls */}
      <div
        role="search"
        aria-label="Filter career opportunities"
        className="p-4 rounded-xl bg-[#0F1626] border border-slate-800/90 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div>
          <label
            htmlFor="opp-search"
            className="block text-[11px] text-slate-300 mb-1"
          >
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
          <label
            htmlFor="opp-type"
            className="block text-[11px] text-slate-300 mb-1"
          >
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
          <label
            htmlFor="opp-mode"
            className="block text-[11px] text-slate-300 mb-1"
          >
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
          <label
            htmlFor="opp-comp"
            className="block text-[11px] text-slate-300 mb-1"
          >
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
        <div
          role="status"
          className="p-8 rounded-xl bg-[#0F1626] border border-slate-800 text-center space-y-2"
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
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((opp) => (
            <article
              key={opp.id}
              aria-label={opp.name}
              className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="text-cyan-300 font-medium">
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

                <div className="text-xs text-slate-200 font-medium">
                  Organisation: {opp.organisation} · Location: {opp.location}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {opp.description}
                </p>

                <div className="pt-1 space-y-1 text-xs text-slate-300">
                  <div>
                    <strong className="text-slate-100">Eligibility:</strong>{' '}
                    {opp.eligibility}
                  </div>
                  <div>
                    <strong className="text-slate-100">Relevant Skills:</strong>{' '}
                    {opp.requiredSkills.join(' · ')}
                  </div>
                  <div>
                    <strong className="text-slate-100">Typical Window:</strong>{' '}
                    {opp.deadline}
                  </div>
                  <div className="text-[11px] font-mono text-slate-300">
                    Last Verified: {opp.lastVerifiedTimestamp}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <a
                  href={opp.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  <span>Official Portal ({opp.sourceUrl})</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  aria-pressed={Boolean(opp.bookmarked)}
                  onClick={() => onToggleBookmark(opp.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    opp.bookmarked
                      ? 'bg-amber-400/15 text-amber-300 border-amber-400/40'
                      : 'bg-[#080C16] text-slate-300 border-slate-800 hover:text-slate-100'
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
    </div>
  );
}
