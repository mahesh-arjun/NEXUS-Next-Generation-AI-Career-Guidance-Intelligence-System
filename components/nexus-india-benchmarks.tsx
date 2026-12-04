/**
 * @fileoverview Displays the India Academic Entrance Exam Pathway Matrix
 * (Class 10, Class 12, Polytechnic Diploma, B.Tech, GATE/PSU) and Regional
 * Tech Hub Fresher Salary Benchmarks in INR (₹) as a clean editorial matrix and data table.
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
 * @returns Accessible section containing entrance exam guides and regional hub table.
 */
export function IndiaAcademicAndRegionalBenchmarks() {
  return (
    <section
      aria-label="India Academic Pathways and Regional Career Benchmarks"
      className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
    >
      <div className="p-6 border-b border-white/[0.07]">
        <div className="text-xs text-sky-400 font-medium">
          India Academic & Industry Alignment · Class 10 / 12 / Diploma / B.Tech / Fresher
        </div>
        <h2 className="text-lg font-bold text-slate-50 mt-1">
          Indian Entrance Exams, Institutional Pathways & Regional Job Market Benchmarks (INR)
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Maps how Indian students transition across academic milestones into regional R&D and technology hubs. All INR compensation ranges are indicative market estimates, not guaranteed outcomes.
        </p>
      </div>

      {/* Hairline-Divided 3-Column Academic Transition Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
        {INDIA_ACADEMIC_PATHWAY_MATRIX.map((item) => (
          <div key={item.stage} className="p-6 space-y-2.5 text-xs">
            <div className="font-semibold text-slate-100 text-sm">
              {item.stage}
            </div>
            <div className="leading-relaxed">
              <strong className="text-slate-300 font-medium">
                Key Entrance / Qualifying Exams:
              </strong>{' '}
              <span className="text-slate-400">{item.exams.join(' · ')}</span>
            </div>
            <div className="leading-relaxed">
              <strong className="text-slate-300 font-medium">
                Target Institutions:
              </strong>{' '}
              <span className="text-slate-400">
                {item.collegesAndInstitutions.join(' · ')}
              </span>
            </div>
            <p className="text-slate-300 pt-2 border-t border-white/[0.06] leading-relaxed">
              {item.strategicOutcome}
            </p>
          </div>
        ))}
      </div>

      {/* High-Density Regional Tech Hub Compensation Table */}
      <div className="border-t border-white/[0.07] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/[0.07] bg-white/[0.015] text-slate-400">
              <th scope="col" className="py-3 px-6 font-medium">
                Regional Tech Hub
              </th>
              <th scope="col" className="py-3 px-4 font-medium">
                Key Engineering Domains
              </th>
              <th scope="col" className="py-3 px-4 font-medium">
                Major Institutions & R&D Parks
              </th>
              <th scope="col" className="py-3 px-6 font-medium text-right">
                Indicative Fresher Range (INR)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {INDIA_REGIONAL_HUBS.map((hub) => (
              <tr
                key={hub.city}
                className="hover:bg-white/[0.025] transition-colors"
              >
                <td className="py-3 px-6 font-medium text-slate-100 whitespace-nowrap">
                  {hub.city}
                </td>
                <td className="py-3 px-4 text-slate-300">
                  {hub.keyDomains.join(' · ')}
                </td>
                <td className="py-3 px-4 text-slate-400">
                  {hub.majorInstitutionsAndParks}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-amber-300 whitespace-nowrap">
                  {hub.typicalFresherRangeINR}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
