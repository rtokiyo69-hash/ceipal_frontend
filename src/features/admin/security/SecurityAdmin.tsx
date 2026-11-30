import React, { useState, useRef } from 'react';
import {
  Shield,
  ShieldCheck,
  Settings,
  Sliders,
  Users,
  Users2,
  BarChart3,
  AppWindow,
  UserCheck2,
  CheckCircle,
  XCircle,
  Info,
  ChevronRight,
  ChevronLeft,
  ArrowLeftRight
} from 'lucide-react';

import { AccessControlTab } from './tabs/AccessControlTab';
import { AccessSettingsTab } from './tabs/AccessSettingsTab';
import { FieldRestrictionsTab } from './tabs/FieldRestrictionsTab';
import { RolesTab } from './tabs/RolesTab';
import { TeamsTab } from './tabs/TeamsTab';
import { UsersTab } from './tabs/UsersTab';
import { CustomReportsTab } from './tabs/CustomReportsTab';
import { QuickAppsTab } from './tabs/QuickAppsTab';
import { JobSeekersTab } from './tabs/JobSeekersTab';
import { ImportExportHistoryTab } from './tabs/ImportExportHistoryTab';

export type SecuritySubTab =
  | 'access-control'
  | 'access-settings'
  | 'user-field-restrictions'
  | 'roles'
  | 'teams'
  | 'users'
  | 'custom-reports-access'
  | 'import-export-history'
  | 'quick-apps-access-config'
  | 'job-seekers';

interface SubTabItem {
  id: SecuritySubTab;
  label: string;
  icon: React.ElementType;
}

const SECURITY_TABS: SubTabItem[] = [
  { id: 'access-control', label: 'Access Control', icon: ShieldCheck },
  { id: 'access-settings', label: 'Access Settings', icon: Settings },
  { id: 'custom-reports-access', label: 'BI Reports Access', icon: BarChart3 },
  { id: 'import-export-history', label: 'Import/Export History', icon: ArrowLeftRight },
  { id: 'job-seekers', label: 'Job Seekers', icon: UserCheck2 },
  { id: 'quick-apps-access-config', label: 'Quick Apps Config', icon: AppWindow },
  { id: 'roles', label: 'Roles', icon: Shield },
  { id: 'teams', label: 'Teams', icon: Users2 },
  { id: 'user-field-restrictions', label: 'User Field Restrictions', icon: Sliders },
  { id: 'users', label: 'Users', icon: Users }
];

interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const SecurityAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SecuritySubTab>('access-control');
  const [tabResetVersion, setTabResetVersion] = useState<number>(0);
  const [focusAccessControlRole, setFocusAccessControlRole] = useState<string | null>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  const handleSelectTab = (tabId: SecuritySubTab) => {
    if (tabId === activeTab) {
      setTabResetVersion((v) => v + 1);
    } else {
      setActiveTab(tabId);
    }
  };

  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: '',
    type: 'success'
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsContainerRef.current) {
      const scrollAmount = direction === 'left' ? -240 : 240;
      tabsContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'access-control':
        return (
          <AccessControlTab
            onShowToast={showToast}
            focusRoleName={focusAccessControlRole}
            onFocusHandled={() => setFocusAccessControlRole(null)}
            resetVersion={tabResetVersion}
          />
        );
      case 'access-settings':
        return <AccessSettingsTab onShowToast={showToast} resetVersion={tabResetVersion} />;
      case 'user-field-restrictions':
        return <FieldRestrictionsTab onShowToast={showToast} resetVersion={tabResetVersion} />;
      case 'roles':
        return (
          <RolesTab
            onShowToast={showToast}
            resetVersion={tabResetVersion}
            onEditPermission={(roleName) => {
              setFocusAccessControlRole(roleName);
              setActiveTab('access-control');
            }}
          />
        );
      case 'teams':
        return <TeamsTab onShowToast={showToast} resetVersion={tabResetVersion} />;
      case 'users':
        return <UsersTab onShowToast={showToast} resetVersion={tabResetVersion} />;
      case 'custom-reports-access':
        return <CustomReportsTab onShowToast={showToast} resetVersion={tabResetVersion} />;
      case 'import-export-history':
        return <ImportExportHistoryTab onShowToast={showToast} />;
      case 'quick-apps-access-config':
        return <QuickAppsTab onShowToast={showToast} resetVersion={tabResetVersion} />;
      case 'job-seekers':
        return <JobSeekersTab onShowToast={showToast} resetVersion={tabResetVersion} />;
      default:
        return (
          <AccessControlTab
            onShowToast={showToast}
            resetVersion={tabResetVersion}
          />
        );
    }
  };

  const currentTabObj = SECURITY_TABS.find((t) => t.id === activeTab) || SECURITY_TABS[0];

  return (
    <div className="min-h-screen bg-[#F4F6F9] dark:bg-[#0F172A] p-4 lg:p-6 space-y-4">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-3 shadow-2xl border border-slate-700 animate-in slide-in-from-top duration-200">
          {toast.type === 'success' && <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />}
          {toast.type === 'error' && <XCircle className="h-4 w-4 text-rose-400 shrink-0" />}
          {toast.type === 'info' && <Info className="h-4 w-4 text-blue-400 shrink-0" />}
          <span className="text-xs font-medium">{toast.message}</span>
        </div>
      )}

      {/* Redesigned User-Friendly Security Header Card */}
      <div className="rounded-2xl border border-[#D8E3F1] bg-white p-4 lg:p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        {/* Top Row: Title, Breadcrumbs & Streamlined Stats */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <span>Admin Panel</span>
              <ChevronRight className="h-3 w-3" />
              <span>Security</span>
              <ChevronRight className="h-3 w-3" />
              <button
                type="button"
                onClick={() => handleSelectTab(activeTab)}
                className="text-[#1877F2] font-semibold dark:text-blue-400 hover:underline cursor-pointer"
              >
                {currentTabObj.label}
              </button>
            </div>

            {/* Header Title with Soft Accent */}
            <div className="flex items-center gap-2.5 pt-0.5">
              <div className="p-2 rounded-xl bg-blue-50 text-[#1877F2] border border-blue-100 dark:bg-blue-950/40 dark:border-blue-900/40 dark:text-blue-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg lg:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Security & Access Control
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage organization roles, field permissions, team hierarchies, and user access.
                </p>
              </div>
            </div>
          </div>

          {/* Clean Modern Stats Bar (2FA Enforced Removed) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Stat 1: Active Users */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-700/60 dark:bg-slate-800/40">
              <div className="p-1.5 rounded-lg bg-blue-100 text-[#1877F2] dark:bg-blue-950/60 dark:text-blue-400">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                  10 Users
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Active Accounts</div>
              </div>
            </div>

            {/* Stat 2: Security Roles */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-700/60 dark:bg-slate-800/40">
              <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                  10 Roles
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Configured</div>
              </div>
            </div>

            {/* Stat 3: Teams */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-700/60 dark:bg-slate-800/40">
              <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Users2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                  8 Teams
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Delivery Units</div>
              </div>
            </div>
          </div>
        </div>

        {/* Flat Tab Navigation (Simple Ceipal list, no grouping) */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {/* Quick Select for Mobile / Split View */}
          <div className="sm:hidden">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as SecuritySubTab)}
              className="w-full appearance-none rounded-lg border border-[#CBD5E1] bg-white py-1.5 pl-3 pr-8 text-xs font-semibold text-[#1877F2] shadow-xs outline-none focus:border-[#2F80ED] dark:border-slate-700 dark:bg-[#252525] dark:text-blue-400 cursor-pointer"
            >
              {SECURITY_TABS.map((tab) => (
                <option key={tab.id} value={tab.id}>
                  {tab.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex items-center">
            {/* Scroll Left Button */}
            <button
              type="button"
              onClick={() => scrollTabs('left')}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-xs hover:bg-slate-50 hover:text-[#1877F2] transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 shrink-0 mr-1.5 cursor-pointer z-10"
              title="Scroll tabs left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              ref={tabsContainerRef}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-1 w-full"
            >
              {SECURITY_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1877F2] text-white shadow-xs ring-2 ring-[#1877F2]/20 font-bold'
                        : 'text-slate-600 bg-slate-50 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80 dark:bg-slate-800/40 dark:border-slate-700/60 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scroll Right Button */}
            <button
              type="button"
              onClick={() => scrollTabs('right')}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-xs hover:bg-slate-50 hover:text-[#1877F2] transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 shrink-0 ml-1.5 cursor-pointer z-10"
              title="Scroll tabs right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tab Content Body */}
      <div>{renderActiveTabContent()}</div>
    </div>
  );
};
