import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  UserPlus,
  Kanban,
  Building2,
  Layers,
  Calendar,
  Send,
  Award,
  Search,
  CheckSquare,
  BarChart3,
  Shield,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  UserCheck,
  PlugZap
} from 'lucide-react';
import { useAppStore, AppRoute } from '../../store/appStore';
import { Logo } from '../common/Logo';
import { UserRole } from '../../types';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

interface NavGroup {
  groupTitle: string;
  items: NavItem[];
}

export const Sidebar: React.FC = () => {
  const { currentRoute, navigate, currentUser, logout, loginAs } = useAppStore();
  const [collapsed, setCollapsed] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const role = currentUser?.role || 'recruiter';

  const getNavGroups = (): NavGroup[] => {
    if (role === 'admin') {
      return [
        {
          groupTitle: 'ADMIN MODULES',
          items: [
            { id: 'organization', label: 'Organization', icon: Building2 },
            { id: 'settings', label: 'Global Settings', icon: Settings },
            { id: 'security', label: 'Security & Access', icon: ShieldCheck },
            { id: 'job-new', label: 'Job Posting', icon: Briefcase },
            { id: 'applicants', label: 'Applicants', icon: Users },
            { id: 'requisition-code', label: 'Requisitions', icon: Layers },
            { id: 'integrations', label: 'Integration', icon: PlugZap },
            { id: 'clients', label: 'Client', icon: Building2 }
          ]
        }
      ];
    }

    if (role === 'manager') {
      return [
        {
          groupTitle: 'PRACTICE DESK',
          items: [
            { id: 'dashboard', label: 'Practice Dashboard', icon: LayoutDashboard },
            { id: 'pipeline', label: 'Team Pipeline', icon: Kanban },
            { id: 'submissions', label: 'Submission Approvals', icon: Send, badge: '1' }
          ]
        },
        {
          groupTitle: 'PIPELINE MANAGEMENT',
          items: [
            { id: 'jobs', label: 'Job Posting', icon: Briefcase },
            { id: 'applicants', label: 'Candidate Roster', icon: Users },
            { id: 'interviews', label: 'Interview Oversight', icon: Calendar },
            { id: 'clients', label: 'Account Portfolio', icon: Building2 },
            { id: 'placements', label: 'Placements & Billing', icon: Award }
          ]
        },
        {
          groupTitle: 'TEAM PERFORMANCE',
          items: [
            { id: 'tasks', label: 'Team Task Queue', icon: CheckSquare },
            { id: 'reports', label: 'Recruiter Scorecards', icon: BarChart3 },
            { id: 'settings', label: 'Team Settings', icon: Settings }
          ]
        }
      ];
    }

    // Default: Recruiter
    return [
      {
        groupTitle: 'RECRUITER WORKSPACE',
        items: [
          { id: 'dashboard', label: 'Recruiter Desk', icon: LayoutDashboard },
          { id: 'pipeline', label: 'Candidate Pipeline', icon: Kanban },
          { id: 'search', label: 'Advanced Search', icon: Search }
        ]
      },
      {
        groupTitle: 'ACTIVE SOURCING',
        items: [
          { id: 'jobs', label: 'Job Posting', icon: Briefcase },
          { id: 'applicants', label: 'Candidates', icon: Users },
          { id: 'applicant-new', label: 'Fast Resume Parse', icon: UserPlus },
          { id: 'submissions', label: 'Client Submissions', icon: Send },
          { id: 'interviews', label: 'Interview Calendar', icon: Calendar }
        ]
      },
      {
        groupTitle: 'DELIVERY & ACCOUNTS',
        items: [
          { id: 'placements', label: 'My Placements', icon: Award },
          { id: 'clients', label: 'Client Directory', icon: Building2 },
          { id: 'tasks', label: 'My Action Items', icon: CheckSquare, badge: '3' }
        ]
      }
    ];
  };

  const navGroups = getNavGroups();

  return (
    <aside
      data-app-sidebar="true"
      className={`relative flex flex-col bg-theme-sidebar text-[var(--theme-sidebar-text)] border-r border-[var(--theme-sidebar-border)] transition-all duration-200 select-none z-30 shrink-0 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Subtle ambient electric-blue top-edge glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-50"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 20% 0%, color-mix(in srgb, var(--theme-primary) 34%, transparent), transparent 72%)'
        }}
      />

      {/* Brand Header */}
      <div className="relative z-10 h-16 flex items-center justify-between px-4 border-b border-[var(--theme-sidebar-border)]">
        <div
          onClick={() => navigate('dashboard')}
          className="cursor-pointer flex items-center overflow-hidden"
        >
          <Logo collapsed={collapsed} size="md" tone="light" />
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-[var(--theme-sidebar-text-muted)] hover:text-white hover:bg-[var(--theme-sidebar-hover)] transition-colors duration-150 cursor-pointer"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="relative z-10 flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {navGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-[var(--theme-sidebar-text-muted)]/75 uppercase">
                {group.groupTitle}
              </div>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                currentRoute === item.id ||
                (role === 'admin' && item.id === 'settings' && (currentRoute === 'dashboard' || currentRoute === 'settings')) ||
                (role === 'admin' && item.id === 'requisition-code' && ['requisition-code', 'requisition-lookups', 'requisition-settings', 'requisition-workflows'].includes(currentRoute)) ||
                (role === 'admin' && item.id === 'integrations' && [
                  'integrations', 'resume-search', 'job-posting', 'background-check', 'sms', 'voip',
                  'candidate-management', 'interview', 'video', 'sso', 'email-integrations',
                  'integration-settings', 'marketplace', 'vms-integrations', 'vms-jobs-auto-publish',
                  'job-board-questions', 'passive-applicants', 'payroll', 'license-verification'
                ].includes(currentRoute)) ||
                (role !== 'admin' && item.id === 'jobs' && (currentRoute === 'job-new' || currentRoute === 'job-edit' || currentRoute === 'job-detail')) ||
                (item.id === 'applicants' && (currentRoute === 'applicant-detail' || currentRoute === 'client-submission'));

              return (
                <motion.button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  title={collapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  whileHover={prefersReducedMotion ? undefined : { x: collapsed ? 0 : 2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                  transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.16, ease: 'easeOut' }}
                  className={`relative isolate w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'font-semibold text-white'
                      : 'font-medium text-[var(--theme-sidebar-text-muted)] hover:bg-[var(--theme-sidebar-hover)] hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="module-selection-glass"
                      className="sidebar-module-active"
                      aria-hidden="true"
                      transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-[var(--theme-sidebar-text-muted)]'
                    }`}
                  />
                  {!collapsed && (
                    <span className="relative z-10 flex-1 text-left truncate">{item.label}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span
                      className={`relative z-10 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-theme-primary/85 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Role Switcher & Profile Footer */}
      <div className="relative z-10 p-3 border-t border-[var(--theme-sidebar-border)] bg-black/15 backdrop-blur-md">
        {!collapsed && (
          <div className="mb-2.5">
            <button
              onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
              className="w-full flex items-center justify-between text-xs text-slate-200 hover:text-white px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 transition-colors duration-150 cursor-pointer"
            >
              <span className="flex items-center gap-2 font-medium">
                <UserCheck className="w-3.5 h-3.5 text-blue-300" />
                <span>Switch Persona</span>
              </span>
              <span className="text-[10px] text-slate-400">{roleSwitcherOpen ? '▲' : '▼'}</span>
            </button>

            {roleSwitcherOpen && (
              <div className="mt-1.5 p-1.5 bg-[var(--theme-sidebar-bg)]/95 backdrop-blur-xl border border-white/15 rounded-xl space-y-1 text-xs shadow-2xl">
                {(['admin', 'manager', 'recruiter'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      loginAs(r);
                      setRoleSwitcherOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg capitalize transition-colors duration-150 cursor-pointer ${
                      role === r
                        ? 'bg-theme-primary text-white font-semibold'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {r === 'admin' ? 'Admin' : r.replace('_', ' ')}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Current User Card */}
        <div className={`flex items-center gap-3 px-1 py-1 ${collapsed ? 'justify-center' : ''}`}>
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250'}
            alt={currentUser?.name}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-theme-primary/70 shrink-0"
          />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate">{currentUser?.name}</div>
              <div className="text-[11px] text-[var(--theme-sidebar-text-muted)] capitalize truncate">
                {role.replace('_', ' ')}
              </div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={logout}
              className="p-1.5 text-[var(--theme-sidebar-text-muted)] hover:text-white hover:bg-white/10 rounded-lg transition-colors duration-150 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
