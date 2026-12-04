/**
 * @fileoverview Displays the India Academic Entrance Exam Pathway Matrix
 * (Class 10, Class 12, Polytechnic Diploma, B.Tech, GATE/PSU) and Regional
 * Tech Hub Fresher Salary Benchmarks in INR (₹).
 */

'use client';

import React from 'react';
import {
  INDIA_ACADEMIC_PATHWAY_MATRIX,
  INDIA_REGIONAL_HUBS,
} from '@/lib/nexus-config';

/**
 * Renders Indian academic transition milestones and regional job market benchmarks.
 *
 * @returns Accessible section containing entrance exam guides and regional hub cards.
 */
export function IndiaAcademicAndRegionalBenchmarks() {
  return (
    <section
      aria-label="India Academic Pathways and Regional Career Benchmarks"
      className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-5"
    >
      <div>
        <div className="text-xs text-cyan-300 font-medium">
          India Academic & Industry Alignment · Class 10 / 12 / Diploma / B.Tech / Fresher
        </div>
        <h2
          className="text-lg font-bold text-slate-100 mt-0.5"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          Indian Entrance Exams, Institutional Pathways & Regional Job Market Benchmarks (INR)
        </h2>
        <p className="text-xs text-slate-300 mt-0.5">
          Maps how Indian students transition across academic milestones into regional R&D and technology hubs. All INR compensation ranges are indicative market estimates, not guaranteed outcomes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {INDIA_ACADEMIC_PATHWAY_MATRIX.map((item) => (
          <div
            key={item.stage}
            className="p-4 rounded-lg bg-[#080C16] border border-slate-800 space-y-2 text-xs"
          >
            <div className="font-semibold text-cyan-300">{item.stage}</div>
            <div>
              <strong className="text-slate-200">Key Entrance / Qualifying Exams:</strong>{' '}
              <span className="text-slate-300">{item.exams.join(' · ')}</span>
            </div>
            <div>
              <strong className="text-slate-200">Target Institutions:</strong>{' '}
              <span className="text-slate-300">
                {item.collegesAndInstitutions.join(' · ')}
              </span>
            </div>
            <p className="text-slate-300 pt-1 border-t border-slate-800/80">
              {item.strategicOutcome}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
        {INDIA_REGIONAL_HUBS.map((hub) => (
          <div
            key={hub.city}
            className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800 space-y-1.5 text-xs"
          >
            <div className="font-semibold text-slate-100">{hub.city}</div>
            <div className="font-mono text-amber-300 text-[11px]">
              Fresher Range: {hub.typicalFresherRangeINR}
            </div>
            <div className="text-slate-300 text-[11px]">
              {hub.keyDomains.join(' · ')}
            </div>
            <div className="text-slate-400 text-[11px]">
              Hubs: {hub.majorInstitutionsAndParks}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
