/**
 * @fileoverview Multi-Agent Career Advisory interface for NEXUS OS.
 * Renders conversation history with epistemic separation (verified facts,
 * estimates, recommendations) and student confirmation gates for profile proposals.
 */

'use client';

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { AGENT_QUICK_PROMPTS } from '@/lib/nexus-config';
import { AgentMessage, StudentProfile } from '@/lib/nexus-types';
import { ProblemSolverBanner } from './nexus-problem-banner';

export interface AICareerAgentModuleProps {
  profile: StudentProfile;
  chatHistory: AgentMessage[];
  onSendMessage: (msg: string) => Promise<void>;
  onAcceptProposal: (msgId: string) => void;
  isBusy: boolean;
}

/**
 * Interactive multi-agent career mentoring workspace.
 *
 * @param props - AICareerAgentModuleProps.
 * @returns AICareerAgentModule JSX element.
 */
export function AICareerAgentModule({
  profile,
  chatHistory,
  onSendMessage,
  onAcceptProposal,
  isBusy,
}: AICareerAgentModuleProps) {
  const [input, setInput] = useState('');
  const [validationMsg, setValidationMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      setValidationMsg('Please type a question before sending.');
      return;
    }
    if (isBusy) return;
    setValidationMsg('');
    const text = input.trim();
    setInput('');
    await onSendMessage(text);
  };

  return (
    <div className="space-y-6">
      <ProblemSolverBanner section="agent" />

      {/* Orchestrator Workflow Header */}
      <section
        aria-label="NEXUS Core Multi-Agent Orchestrator Status"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs text-cyan-300 font-medium">
              NEXUS Core Multi-Agent Orchestrator · Context-Aware &
              Epistemically Transparent
            </div>
            <h2
              className="text-xl font-bold text-slate-100 mt-0.5"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              AI Career Intelligence Assistant
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-300">
            Active Context: {profile.name} ({profile.academicStage})
          </span>
        </div>

        {/* Orchestration Pipeline Steps */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-300 pt-1">
          <span>STUDENT REQUEST</span>
          <span aria-hidden="true">→</span>
          <span>PROFILE RETRIEVAL</span>
          <span aria-hidden="true">→</span>
          <span>INTENT CLASSIFICATION</span>
          <span aria-hidden="true">→</span>
          <span>SPECIALIST SELECTION</span>
          <span aria-hidden="true">→</span>
          <span>RECONCILIATION</span>
          <span aria-hidden="true">→</span>
          <span className="text-cyan-300">APPROVAL & PERSISTENCE</span>
        </div>
      </section>

      {/* Suggested Contextual Prompts */}
      <div
        role="group"
        aria-label="Suggested career questions"
        className="flex flex-wrap gap-2"
      >
        {AGENT_QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isBusy}
            onClick={() => onSendMessage(q)}
            className="px-3 py-1.5 rounded-lg bg-[#0F1626] hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Transcript */}
      <div
        role="log"
        aria-label="Conversation with NEXUS Career Agent"
        aria-live="polite"
        className="p-5 rounded-xl bg-[#0F1626] border border-slate-800/90 space-y-4 max-h-[540px] overflow-y-auto"
      >
        {chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`p-4 rounded-xl border ${
              msg.role === 'student'
                ? 'bg-[#080C16] border-slate-800 ml-auto max-w-2xl'
                : 'bg-[#0B1222] border-cyan-500/30 max-w-4xl'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 mb-2">
              <span className="font-semibold text-slate-100">
                {msg.role === 'student'
                  ? `${profile.name} (Student)`
                  : msg.specialistInvoked || 'NEXUS Core Orchestrator'}
              </span>
              {msg.intentClassification && (
                <span className="font-mono text-[11px] text-cyan-300">
                  Intent: {msg.intentClassification}
                </span>
              )}
            </div>

            <div className="text-sm text-slate-100 leading-relaxed whitespace-pre-line">
              {msg.content}
            </div>

            {/* Epistemic Breakdown: Facts vs Estimates vs Recommendations */}
            {msg.epistemicBreakdown && (
              <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-[#080C16] border border-slate-800/80">
                  <strong className="text-slate-100 block mb-1">
                    Verified Profile Facts:
                  </strong>
                  <ul className="text-slate-300 space-y-1">
                    {msg.epistemicBreakdown.factsFromProfile.map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-lg bg-[#080C16] border border-slate-800/80">
                  <strong className="text-amber-300 block mb-1">
                    Estimates & Projections:
                  </strong>
                  <ul className="text-slate-300 space-y-1">
                    {msg.epistemicBreakdown.estimatesAndProjections.map(
                      (e, i) => (
                        <li key={i}>• {e}</li>
                      )
                    )}
                  </ul>
                </div>

                <div className="p-2.5 rounded-lg bg-[#080C16] border border-slate-800/80">
                  <strong className="text-cyan-300 block mb-1">
                    Strategic Recommendations:
                  </strong>
                  <ul className="text-slate-300 space-y-1">
                    {msg.epistemicBreakdown.strategicRecommendations.map(
                      (r, i) => (
                        <li key={i}>• {r}</li>
                      )
                    )}
                  </ul>
                </div>
              </div>
            )}

            {/* Student Approval Gate for Profile / Roadmap Changes */}
            {msg.pendingProfileProposal && (
              <div className="mt-3 p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-200">
                  <strong className="text-cyan-300 block">
                    Confirmation Required Before Updating Profile:
                  </strong>
                  {msg.pendingProfileProposal.description}
                </div>
                <button
                  type="button"
                  disabled={msg.pendingProfileProposal.applied}
                  onClick={() => onAcceptProposal(msg.id)}
                  className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-cyan-400 text-slate-950 hover:bg-cyan-300 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {msg.pendingProfileProposal.applied
                    ? '✓ Approved & Applied'
                    : 'Approve & Update Roadmap'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Chat Input Form */}
      <form
        onSubmit={handleSubmit}
        aria-label="Send message to NEXUS Career Agent"
        className="p-4 rounded-xl bg-[#0F1626] border border-slate-800 space-y-2"
      >
        {validationMsg && (
          <div role="alert" className="text-xs text-rose-300">
            {validationMsg}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="agent-chat-input" className="sr-only">
            Ask NEXUS Career Agent
          </label>
          <input
            id="agent-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your career question, constraint update, or skill query..."
            className="flex-1 bg-[#080C16] border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={isBusy}
            aria-label="Send message to NEXUS Core"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 rounded-lg flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{isBusy ? 'Orchestrating...' : 'Send to NEXUS Core'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
