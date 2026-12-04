/**
 * @fileoverview Career What-If Decision Simulator for NEXUS OS.
 * Dynamically compares time-to-readiness, INR budget feasibility, and risk profiles
 * across multiple career pathways as study hours and budget constraints change.
 */

'use client';

import React, { useMemo, useState } from 'react';
import { ENGINE_CONSTANTS } from '@/lib/nexus-config';
import { StudentProfile } from '@/lib/nexus-types';
import { simulateCareerPathways } from '@/lib/nexus-engine';
import { DEMO_PATHWAYS } from '@/lib/nexus-demo-data';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface CareerSimulatorModuleProps {
  profile: StudentProfile;
  onSelectSimulatedTarget: (careerName: string) => void;
}

/**
 * Interactive multi-pathway trade-off and constraint simulator.
 *
 * @param props - CareerSimulatorModuleProps.
 * @returns CareerSimulatorModule JSX element.
 */
export function CareerSimulatorModule({
  profile,
  onSelectSimulatedTarget,
}: CareerSimulatorModuleProps) {
  const [simHours, setSimHours] = useState<number>(profile.dailyStudyHours);
  const [simBudget, setSimBudget] = useState<number>(profile.monthlyBudgetINR);
  const [simMonths, setSimMonths] = useState<number>(
    ENGINE_CONSTANTS.DEFAULT_SIMULATION_MONTHS
  );

  const simulatedPathways = useMemo(
    () =>
      simulateCareerPathways(
        DEMO_PATHWAYS,
        profile,
        simHours,
        simBudget,
        simMonths
      ),
    [profile, simHours, simBudget, simMonths]
  );

  return (
    <div className="space-y-6">
      <ProblemSolverBanner section="simulator" />

      {/* Interactive What-If Parameter Controls */}
      <section
        aria-label="What-If Simulation Constraints"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4"
      >
        <div>
          <div className="text-xs text-cyan-300 font-medium">
            Career What-If Decision Simulator · All Time & INR Cost Outputs Are
            Explicit Estimates
          </div>
          <h2
            className="text-xl font-bold text-slate-100 mt-1"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Multi-Pathway Trade-Off & Constraint Simulation
          </h2>
          <p className="text-xs text-slate-300 mt-0.5 max-w-3xl">
            Modify your daily study time, monthly hardware/course budget in INR,
            and target preparation timeline to compare how each pathway scales
            for a {profile.branch} student.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-[#080C16] border border-slate-800">
            <label
              htmlFor="sim-hours-slider"
              className="flex items-center justify-between text-xs font-medium text-slate-200"
            >
              <span>Available Daily Study Hours</span>
              <span className="font-mono tabular-nums text-cyan-300">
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
                ₹{simBudget.toLocaleString('en-IN')}/mo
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
              <span className="font-mono tabular-nums text-emerald-300">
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
      </section>

      {/* 3-Column Comparison Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {simulatedPathways.map((path) => {
          const isCurrent = profile.primaryTargetCareer === path.targetRole;
          return (
            <article
              key={path.id}
              aria-label={`Simulated Pathway: ${path.name}`}
              className={`p-5 rounded-xl bg-[#0F1626] border flex flex-col justify-between space-y-4 ${
                isCurrent ? 'border-cyan-400/70' : 'border-slate-800/90'
              }`}
            >
              <div className="space-y-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {path.name}
                  </span>
                  <h3
                    className="text-lg font-bold text-slate-100 mt-0.5"
                    style={{ fontFamily: 'var(--font-display), sans-serif' }}
                  >
                    {path.targetRole}
                  </h3>
                  <p className="text-xs text-slate-300 font-mono mt-1">
                    {path.routeSummary}
                  </p>
                </div>

                {/* Dynamic Telemetry Box */}
                <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      Est. Preparation Duration:
                    </span>
                    <span className="font-mono tabular-nums font-bold text-cyan-300">
                      ~{path.estimatedWeeksToReadiness} wks (
                      {path.estimatedMonthsToReadiness} mos)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      Est. Hardware/Kit Cost:
                    </span>
                    <span className="font-mono tabular-nums text-slate-100">
                      ~₹{path.baseCostINR.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      Timeline Feasibility:
                    </span>
                    <span
                      className={`font-mono ${
                        path.timelineFeasibility === 'On Track'
                          ? 'text-emerald-300'
                          : path.timelineFeasibility === 'Tight Schedule'
                            ? 'text-amber-300'
                            : 'text-rose-300'
                      }`}
                    >
                      {path.timelineFeasibility}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Budget Feasibility:</span>
                    <span className="font-mono text-slate-100">
                      {path.budgetFeasibility}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-slate-100 block">
                    Prerequisite Skills:
                  </strong>
                  <p className="text-slate-300">
                    {path.prerequisiteSkills.join(' · ')}
                  </p>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-slate-100 block">
                    Academic Requirements:
                  </strong>
                  <p className="text-slate-300">{path.academicRequirements}</p>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-slate-100 block">
                    Project & Entry Routes:
                  </strong>
                  <p className="text-slate-300">
                    {path.entryRoutes.join(' · ')}
                  </p>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-amber-300 block">
                    Key Risks & Uncertainty:
                  </strong>
                  <ul className="text-slate-300 space-y-1">
                    {path.risks.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="text-[11px] text-slate-300">
                  <strong className="text-slate-200">
                    Alternative Routes:
                  </strong>{' '}
                  {path.alternativeRoutes.join(' · ')}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectSimulatedTarget(path.targetRole)}
                aria-label={
                  isCurrent
                    ? `${path.targetRole} is your currently active pathway`
                    : `Adopt ${path.targetRole} strategy`
                }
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
            </article>
          );
        })}
      </div>
    </div>
  );
}
