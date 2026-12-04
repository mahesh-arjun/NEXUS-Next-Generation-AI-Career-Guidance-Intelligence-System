/**
 * @fileoverview Primary workspace navigation sidebar for NEXUS OS.
 * Provides accessible keyboard navigation across all 10 intelligence modules
 * and displays live student readiness telemetry.
 */

'use client';

import React from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  GitBranch,
  LayoutDashboard,
  Settings,
  Sliders,
  X,
} from 'lucide-react';
import { NavigationSection, StudentProfile } from '@/lib/nexus-types';
import { AccessibleProgressBar } from './nexus-problem-banner';

export const NAV_ITEMS: {
  id: NavigationSection;
  label: string;
  stageTag: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { id: 'overview', label: 'Overview', stageTag: 'OS Core', icon: LayoutDashboard },
  { id: 'discovery', label: 'Career Discovery', stageTag: 'Discover', icon: Compass },
  { id: 'roadmap', label: 'My Roadmap', stageTag: 'Plan', icon: GitBranch },
  { id: 'learning', label: 'Learning Intelligence', stageTag: 'Learn', icon: BookOpen },
  { id: 'projects', label: 'Project Studio', stageTag: 'Build', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunity Radar', stageTag: 'Participate', icon: Briefcase },
  { id: 'simulator', label: 'Career Simulator', stageTag: 'Analyse', icon: Sliders },
  { id: 'analytics', label: 'Progress Analytics', stageTag: 'Grow', icon: BarChart3 },
  { id: 'agent', label: 'AI Career Agent', stageTag: 'NEXUS Core', icon: Bot },
  { id: 'settings', label: 'Settings & Memory', stageTag: 'Profile', icon: Settings },
];

export interface NexusSidebarProps {
  activeSection: NavigationSection;
  onSelectSection: (s: NavigationSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  profile: StudentProfile;
  readinessScore: number;
}

/**
 * Renders the collapsible desktop and slide-over mobile workspace navigation sidebar.
 *
 * @param props - NexusSidebarProps.
 * @returns Sidebar navigation JSX element.
 */
export function NexusSidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  profile,
  readinessScore,
}: NexusSidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Primary Workspace Navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0B101E] border-r border-slate-800/80 transition-transform duration-150 motion-reduce:transition-none lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-20' : 'w-72'}`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            aria-label="Go to NEXUS Overview Dashboard"
            className="flex items-center gap-2.5 text-left focus-visible:outline-cyan-400"
          >
            <div
              aria-hidden="true"
              className="flex items-center justify-center w-8 h-8 rounded-md bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 font-mono font-bold text-sm shrink-0"
            >
              NX
            </div>
            {!collapsed && (
              <div>
                <span
                  className="block text-base font-bold tracking-tight text-slate-100 whitespace-nowrap"
                  style={{ fontFamily: 'var(--font-display), sans-serif' }}
                >
                  NEXUS
                </span>
                <span className="block text-[11px] text-slate-300 whitespace-nowrap">
                  CareerSaathi Intelligence OS
                </span>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close mobile navigation menu"
            className="p-2 text-slate-300 hover:text-slate-100 lg:hidden"
          >
            <X className="w-5 h-5" aria-hidden={true} />
          </button>
        </div>

        <nav
          aria-label="Career Operating System Modules"
          className="flex-1 overflow-y-auto py-4 px-2.5 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`${item.label} (${item.stageTag})`}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    aria-hidden={true}
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cyan-300' : 'text-slate-300'
                    }`}
                  />
                  {!collapsed && (
                    <span className="truncate whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </div>
                {!collapsed && (
                  <span className="text-[11px] text-slate-300 font-mono whitespace-nowrap ml-2">
                    {item.stageTag}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/80 space-y-2">
          {!collapsed && (
            <div className="p-3 rounded-lg bg-[#080C16] border border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="truncate font-medium">{profile.name}</span>
                <span className="font-mono tabular-nums text-cyan-300">
                  {readinessScore}% Ready
                </span>
              </div>
              <AccessibleProgressBar
                label={`Overall career readiness for ${profile.name}`}
                value={readinessScore}
              />
              <p className="text-[11px] text-slate-300 truncate">
                Target: {profile.primaryTargetCareer}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={
              collapsed
                ? 'Expand workspace sidebar'
                : 'Collapse workspace sidebar'
            }
            aria-expanded={!collapsed}
            className="hidden lg:flex w-full items-center justify-center py-2 text-xs text-slate-300 hover:text-slate-100 border border-slate-800 rounded-md"
          >
            {collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          </button>
        </div>
      </aside>
    </>
  );
}
