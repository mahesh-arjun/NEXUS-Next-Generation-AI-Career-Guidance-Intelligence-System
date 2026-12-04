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
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  Compass,
  FolderGit2,
  GitBranch,
  LayoutDashboard,
  Settings,
  Sliders,
  X,
} from 'lucide-react';
import { CloudSyncStatus } from '@/hooks/use-nexus-state';
import { CloudAuthUser } from '@/lib/nexus-cloud-sync';
import { NavigationSection, StudentProfile } from '@/lib/nexus-types';
import { AccessibleProgressBar } from './nexus-problem-banner';

export const NAV_ITEMS: {
  id: NavigationSection;
  label: string;
  stageTag: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { id: 'overview', label: 'Overview', stageTag: 'Core', icon: LayoutDashboard },
  { id: 'discovery', label: 'Career Discovery', stageTag: 'Discover', icon: Compass },
  { id: 'roadmap', label: 'My Roadmap', stageTag: 'Plan', icon: GitBranch },
  { id: 'learning', label: 'Learning Intelligence', stageTag: 'Learn', icon: BookOpen },
  { id: 'projects', label: 'Project Studio', stageTag: 'Build', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunity Radar', stageTag: 'Apply', icon: Briefcase },
  { id: 'simulator', label: 'Career Simulator', stageTag: 'Analyse', icon: Sliders },
  { id: 'analytics', label: 'Progress Analytics', stageTag: 'Grow', icon: BarChart3 },
  { id: 'agent', label: 'AI Career Agent', stageTag: 'Advisor', icon: Bot },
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
  authUser?: CloudAuthUser | null;
  cloudSyncStatus?: CloudSyncStatus;
  onOpenAuthModal?: () => void;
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
  authUser = null,
  cloudSyncStatus = 'local-only',
  onOpenAuthModal,
}: NexusSidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Primary Workspace Navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0C1018] border-r border-white/[0.07] transition-all duration-150 motion-reduce:transition-none lg:static lg:translate-x-0 shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-[76px]' : 'w-[264px]'}`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/[0.07]">
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            aria-label="Go to NEXUS Overview Dashboard"
            className="flex items-center gap-3 text-left min-w-0"
          >
            <div
              aria-hidden="true"
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-sky-400 text-slate-950 font-mono font-bold text-xs tracking-tight shrink-0"
            >
              NX
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="font-display block text-sm font-bold tracking-tight text-slate-50 whitespace-nowrap">
                  NEXUS
                </span>
                <span className="block text-[11px] text-slate-400 whitespace-nowrap truncate">
                  CareerSaathi OS
                </span>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close mobile navigation menu"
            className="p-2 text-slate-400 hover:text-slate-100 rounded-md lg:hidden"
          >
            <X className="w-4 h-4" aria-hidden={true} />
          </button>
        </div>

        <nav
          aria-label="Career Operating System Modules"
          className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5"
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
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-white/[0.08] text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    aria-hidden={true}
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-sky-400' : 'text-slate-500'
                    }`}
                  />
                  {!collapsed && (
                    <span className="truncate whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </div>
                {!collapsed && (
                  <span
                    className={`text-[11px] font-mono whitespace-nowrap ml-2 ${
                      isActive ? 'text-sky-300' : 'text-slate-500'
                    }`}
                  >
                    {item.stageTag}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/[0.07] space-y-3">
          {!collapsed && (
            <div className="space-y-2 px-1">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-medium text-slate-200">
                  {profile.name}
                </span>
                <span className="font-mono tabular-nums text-sky-400 font-medium shrink-0 ml-2">
                  {readinessScore}%
                </span>
              </div>
              <AccessibleProgressBar
                label={`Overall career readiness for ${profile.name}`}
                value={readinessScore}
              />
              <p className="text-[11px] text-slate-400 truncate">
                {profile.primaryTargetCareer}
              </p>
              {onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuthModal();
                    onCloseMobile();
                  }}
                  aria-label={
                    authUser
                      ? `Manage cloud account ${authUser.email || ''}`
                      : 'Sign in with email to sync progress'
                  }
                  className="mt-1.5 w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] text-[11px] transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {authUser && cloudSyncStatus === 'synced' ? (
                      <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <CloudOff className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate text-slate-300">
                      {authUser
                        ? cloudSyncStatus === 'synced'
                          ? 'Cloud Synced'
                          : cloudSyncStatus === 'needs-verification'
                            ? 'Verify Email'
                            : 'Syncing...'
                        : 'Sign In to Save'}
                    </span>
                  </span>
                </button>
              )}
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
            className="hidden lg:flex w-full items-center justify-center gap-1.5 py-2 text-xs text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] rounded-lg transition-colors whitespace-nowrap"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
