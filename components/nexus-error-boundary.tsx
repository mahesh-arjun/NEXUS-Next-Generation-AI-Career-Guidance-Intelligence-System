/**
 * @fileoverview Self-healing React Error Boundary for NEXUS OS workspace modules.
 * Isolates unexpected rendering errors and provides one-click workspace recovery.
 */

'use client';

import React from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';

export interface NexusErrorBoundaryProps {
  children: React.ReactNode;
  onResetWorkspace?: () => void;
}

interface NexusErrorBoundaryState {
  hasError: boolean;
}

/**
 * Class-based React Error Boundary protecting NEXUS workspace modules.
 */
export class NexusErrorBoundary extends React.Component<
  NexusErrorBoundaryProps,
  NexusErrorBoundaryState
> {
  constructor(props: NexusErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): NexusErrorBoundaryState {
    return { hasError: true };
  }

  handleRecover = () => {
    this.setState({ hasError: false });
    if (this.props.onResetWorkspace) {
      this.props.onResetWorkspace();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <section
          role="alert"
          aria-label="Workspace Recovery Notice"
          className="p-6 rounded-xl bg-[#10141E] border border-rose-500/35 space-y-3 text-xs"
        >
          <div className="flex items-center gap-2 text-rose-400 font-semibold">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>NEXUS Workspace Self-Healing Recovery</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            An unexpected rendering issue occurred while displaying this module.
            Your stored student profile and roadmap remain protected.
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            aria-label="Recover and reload workspace module"
            className="px-4 py-2 rounded-lg font-semibold bg-sky-400 text-slate-950 hover:bg-sky-300 inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Recover Workspace View</span>
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
