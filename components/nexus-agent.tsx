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
      {/* Main Conversational Workspace Shell */}
      <section
        aria-label="NEXUS Core Multi-Agent Orchestrator Status"
        className="rounded-xl bg-[#10141E] border border-white/[0.08] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-white/[0.07] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs text-sky-400 font-medium">
                NEXUS Core Multi-Agent Orchestrator · Epistemically Transparent
              </div>
              <h2 className="text-xl font-bold text-slate-50 mt-0.5">
                AI Career Intelligence Assistant
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">
              Context: {profile.name} ({profile.academicStage})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <span>Request</span>
            <span aria-hidden="true">→</span>
            <span>Profile Context</span>
            <span aria-hidden="true">→</span>
            <span>Intent Routing</span>
            <span aria-hidden="true">→</span>
            <span>Specialist Synthesis</span>
            <span aria-hidden="true">→</span>
            <span className="text-sky-400">Student Approval Gate</span>
          </div>
        </div>

        {/* Suggested Contextual Prompts */}
        <div
          role="group"
          aria-label="Suggested career questions"
          className="px-6 py-3 border-b border-white/[0.07] bg-white/[0.015] flex flex-wrap gap-2"
        >
          {AGENT_QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isBusy}
              onClick={() => onSendMessage(q)}
              className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs text-slate-300 hover:text-white transition-colors"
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
          className="p-6 space-y-5 max-h-[540px] overflow-y-auto"
        >
          {chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`p-5 rounded-xl border ${
                msg.role === 'student'
                  ? 'bg-white/[0.04] border-white/[0.1] ml-auto max-w-2xl'
                  : 'bg-[#0B0F18] border-white/[0.08] max-w-4xl'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-2.5">
                <span className="font-semibold text-slate-100">
                  {msg.role === 'student'
                    ? `${profile.name} (Student)`
                    : msg.specialistInvoked || 'NEXUS Core Orchestrator'}
                </span>
                {msg.intentClassification && (
                  <span className="font-mono text-[11px] text-sky-400">
                    Intent: {msg.intentClassification}
                  </span>
                )}
              </div>

              <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {msg.content}
              </div>

              {/* Epistemic Breakdown: Facts vs Estimates vs Recommendations (Hairline Columns) */}
              {msg.epistemicBreakdown && (
                <div className="mt-4 pt-4 border-t border-white/[0.07] grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                  <div>
                    <strong className="text-slate-100 font-medium block mb-1.5">
                      Verified Profile Facts:
                    </strong>
                    <ul className="text-slate-400 space-y-1 leading-relaxed">
                      {msg.epistemicBreakdown.factsFromProfile.map((f, i) => (
                        <li key={i}>– {f}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <strong className="text-amber-300 font-medium block mb-1.5">
                      Estimates & Projections:
                    </strong>
                    <ul className="text-slate-400 space-y-1 leading-relaxed">
                      {msg.epistemicBreakdown.estimatesAndProjections.map(
                        (e, i) => (
                          <li key={i}>– {e}</li>
                        )
                      )}
                    </ul>
                  </div>

                  <div>
                    <strong className="text-sky-400 font-medium block mb-1.5">
                      Strategic Recommendations:
                    </strong>
                    <ul className="text-slate-400 space-y-1 leading-relaxed">
                      {msg.epistemicBreakdown.strategicRecommendations.map(
                        (r, i) => (
                          <li key={i}>– {r}</li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {/* Student Approval Gate for Profile / Roadmap Changes */}
              {msg.pendingProfileProposal && (
                <div className="mt-4 pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-slate-300">
                    <strong className="text-sky-400 font-medium block">
                      Confirmation Required Before Updating Profile
                    </strong>
                    {msg.pendingProfileProposal.description}
                  </div>
                  <button
                    type="button"
                    disabled={msg.pendingProfileProposal.applied}
                    onClick={() => onAcceptProposal(msg.id)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-400 text-slate-950 hover:bg-sky-300 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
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

        {/* Integrated Chat Input Form */}
        <form
          onSubmit={handleSubmit}
          aria-label="Send message to NEXUS Career Agent"
          className="p-4 border-t border-white/[0.07] bg-white/[0.015] space-y-2"
        >
          {validationMsg && (
            <div role="alert" className="text-xs text-rose-400">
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
              className="flex-1 bg-[#090C12] border border-white/[0.1] focus:border-sky-400 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isBusy}
              aria-label="Send message to NEXUS Core"
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBusy ? 'Orchestrating...' : 'Send to NEXUS Core'}</span>
            </button>
          </div>
        </form>
      </section>

      <ProblemSolverBanner section="agent" />
    </div>
  );
}
