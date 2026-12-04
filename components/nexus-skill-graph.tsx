/**
 * @fileoverview Interactive SVG Skill Intelligence Dependency Graph sub-component.
 * Renders directed prerequisite edges, selectable SVG nodes, accessible directory buttons,
 * and a live node inspector panel.
 */

'use client';

import React, { useState } from 'react';
import { SkillGraphNode } from '@/lib/nexus-types';
import { SKILL_GRAPH_EDGES, SKILL_GRAPH_NODES } from '@/lib/nexus-demo-data';

const GRAPH_NODE_COORDS: Record<string, { x: number; y: number }> = {
  'node-c': { x: 90, y: 65 },
  'node-digital': { x: 90, y: 175 },
  'node-mcu': { x: 270, y: 115 },
  'node-protocols': { x: 455, y: 65 },
  'node-rtos': { x: 455, y: 175 },
  'node-proj1': { x: 640, y: 65 },
  'node-eyantra': { x: 640, y: 175 },
  'node-career': { x: 805, y: 120 },
};

/**
 * Displays an interactive directed skill prerequisite graph paired with a live node inspector.
 *
 * @returns Accessible SkillDependencyGraph section JSX element.
 */
export function SkillDependencyGraph() {
  const [selectedGraphNode, setSelectedGraphNode] = useState<SkillGraphNode>(
    SKILL_GRAPH_NODES[0]
  );

  const connectedEdges = SKILL_GRAPH_EDGES.filter(
    (e) =>
      e.from === selectedGraphNode.id || e.to === selectedGraphNode.id
  );

  return (
    <section
      aria-label="Skill Intelligence Dependency Graph"
      className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden"
    >
      <div className="p-6 border-b border-white/[0.07]">
        <h3 className="text-lg font-semibold text-slate-50">
          Skill Intelligence Dependency Graph
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Click any node in the interactive graph or directory below to inspect
          prerequisites, dependency chains, and NPTEL search queries.
        </p>
      </div>

      <div className="p-4 bg-[#0B0F17] border-b border-white/[0.07] overflow-x-auto">
        <svg
          viewBox="0 0 900 235"
          className="w-full min-w-[720px] h-[220px]"
          role="img"
          aria-label="Visual diagram of skill prerequisites leading to capstone projects and target career"
        >
          <defs>
            <marker
              id="nexus-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(148,163,184,0.45)" />
            </marker>
            <marker
              id="nexus-arrow-active"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>

          {SKILL_GRAPH_EDGES.map((edge, idx) => {
            const from = GRAPH_NODE_COORDS[edge.from];
            const to = GRAPH_NODE_COORDS[edge.to];
            if (!from || !to) return null;
            const isHighlighted =
              edge.from === selectedGraphNode.id ||
              edge.to === selectedGraphNode.id;
            return (
              <line
                key={`${edge.from}-${edge.to}-${idx}`}
                x1={from.x + 68}
                y1={from.y}
                x2={to.x - 74}
                y2={to.y}
                stroke={
                  isHighlighted ? '#38bdf8' : 'rgba(148, 163, 184, 0.22)'
                }
                strokeWidth={isHighlighted ? 2 : 1.25}
                markerEnd={
                  isHighlighted
                    ? 'url(#nexus-arrow-active)'
                    : 'url(#nexus-arrow)'
                }
              />
            );
          })}

          {SKILL_GRAPH_NODES.map((node) => {
            const pos = GRAPH_NODE_COORDS[node.id];
            if (!pos) return null;
            const isActive = selectedGraphNode.id === node.id;
            return (
              <g
                key={node.id}
                onClick={() => setSelectedGraphNode(node)}
                className="cursor-pointer"
              >
                <rect
                  x={pos.x - 70}
                  y={pos.y - 24}
                  width={140}
                  height={48}
                  rx={8}
                  fill={isActive ? 'rgba(56,189,248,0.14)' : '#10141E'}
                  stroke={isActive ? '#38bdf8' : 'rgba(255,255,255,0.12)'}
                  strokeWidth={isActive ? 1.5 : 1}
                />
                <text
                  x={pos.x}
                  y={pos.y - 6}
                  textAnchor="middle"
                  fill={isActive ? '#38bdf8' : '#94a3b8'}
                  fontSize="9"
                  fontFamily="var(--font-mono), monospace"
                >
                  {node.type}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 11}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight={600}
                >
                  {node.label.length > 18
                    ? `${node.label.slice(0, 17)}…`
                    : node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
        <div className="lg:col-span-7 p-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SKILL_GRAPH_NODES.map((node) => {
            const active = selectedGraphNode.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedGraphNode(node)}
                className={`p-3.5 rounded-lg border text-left transition-colors ${
                  active
                    ? 'bg-sky-400/10 border-sky-400/60 text-white'
                    : 'bg-[#090C12] border-white/[0.07] text-slate-300 hover:border-white/[0.16] hover:text-white'
                }`}
              >
                <div className="text-[11px] font-mono text-sky-400">
                  {node.type} · {node.levelOrStatus}
                </div>
                <div className="text-sm font-semibold mt-0.5">{node.label}</div>
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="lg:col-span-5 p-6 space-y-3.5">
          <div className="text-xs font-mono text-sky-400">
            Node Inspector · {selectedGraphNode.type}
          </div>
          <h4 className="text-base font-bold text-slate-50">
            {selectedGraphNode.label}
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            {selectedGraphNode.description}
          </p>
          <div className="text-xs space-y-1 pt-2 border-t border-white/[0.06]">
            <strong className="text-slate-200 font-medium block">
              Prerequisites
            </strong>
            <p className="text-slate-400">
              {selectedGraphNode.prerequisites.length > 0
                ? selectedGraphNode.prerequisites.join(' → ')
                : 'Foundational Entry Node (No prior prerequisites)'}
            </p>
          </div>
          <div className="text-xs space-y-1">
            <strong className="text-slate-200 font-medium block">
              Connected Graph Edges
            </strong>
            <ul className="text-slate-400 space-y-1 font-mono text-[11px]">
              {connectedEdges.map((edge, i) => {
                const fromLabel = SKILL_GRAPH_NODES.find(
                  (n) => n.id === edge.from
                )?.label;
                const toLabel = SKILL_GRAPH_NODES.find(
                  (n) => n.id === edge.to
                )?.label;
                return (
                  <li key={i}>
                    {fromLabel} —[{edge.relationship}]→ {toLabel}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="text-xs space-y-1">
            <strong className="text-slate-200 font-medium block">
              Verification Resource Query
            </strong>
            <p className="text-sky-300 font-mono text-[11px]">
              {selectedGraphNode.recommendedSearch}
            </p>
          </div>
          <div className="text-xs space-y-1">
            <strong className="text-slate-200 font-medium block">
              Related Projects
            </strong>
            <p className="text-slate-400">
              {selectedGraphNode.relatedProjects.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
