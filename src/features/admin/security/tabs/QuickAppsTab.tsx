import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Save,
  RotateCcw,
  History,
  Shield,
  User,
  Users,
  Sparkles,
  X,
  AppWindow
} from 'lucide-react';
import {
  ACCESS_SETTINGS_ROLES,
  INITIAL_QUICK_APPS_ACTIVITIES,
  INITIAL_QUICK_APPS_CONFIG,
  INITIAL_SECURITY_USERS,
  QuickAppsAccessConfig,
  SecurityActivityEntry
} from '../securityMockData';
import { AccessMultiSelect, AccessSelectOption } from '../components/AccessMultiSelect';
import { SecurityActivitiesView } from '../components/SecurityActivitiesView';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  resetVersion?: number;
}

type QuickAppFieldScope = 'roles' | 'users' | 'rolesAndUsers' | 'taskAssigners';

interface QuickAppFieldConfig {
  key: keyof QuickAppsAccessConfig;
  label: string;
  description: string;
  scope: QuickAppFieldScope;
  placeholder?: string;
}

const MAIN_QUICK_APP_FIELDS: QuickAppFieldConfig[] = [
  {
    key: 'filesModuleRoles',
    label: 'Files Module',
    description: 'Choose roles that can upload files and create folders',
    scope: 'roles',
    placeholder: 'Select a Role'
  },
  {
    key: 'targetModuleRoles',
    label: 'Target Module',
    description: 'Choose roles that can configure targets',
    scope: 'roles',
    placeholder: 'Select a Role'
  },
  {
    key: 'usersManagementUsers',
    label: 'Users Management',
    description: 'Choose the users who can access User Management',
    scope: 'users',
    placeholder: 'Select a User'
  },
  {
    key: 'searchStringsListRoles',
    label: 'Search Strings List',
    description: 'Choose roles that can access the Search Strings List',
    scope: 'roles',
    placeholder: 'Select a Role'
  },
  {
    key: 'referenceModuleRoles',
    label: 'Reference Module',
    description: 'Choose roles that can access the Reference module',
    scope: 'roles',
    placeholder: 'Select a Role'
  },
  {
    key: 'referenceExportRoles',
    label: 'Reference Export',
    description: 'Choose roles that can Export References',
    scope: 'roles',
    placeholder: 'Select a Role'
  },
  {
    key: 'taskAssignersMode',
    label: 'Task Assigners',
    description: 'Choose roles that can assign tasks',
    scope: 'taskAssigners'
  },
  {
    key: 'customViewsRoles',
    label: 'Custom Views',
    description: 'Choose roles that can view the customized views under the quick links',
    scope: 'roles',
    placeholder: 'Select a Role'
  },
  {
    key: 'eFormsModuleRoles',
    label: 'eForms Module',
    description: 'Choose roles that can access the eForms module',
    scope: 'roles',
    placeholder: 'Select a Role'
  }
];

const RELEVANCY_AGENT_FIELDS: QuickAppFieldConfig[] = [
  {
    key: 'candidateRelevancyConfigureRolesAndUsers',
    label: 'Assign Users/Role to Configure Candidate Relevancy Agent in Quick Apps',
    description:
      'Select users who can manage and configure Candidate Relevancy settings within Quick Apps',
    scope: 'rolesAndUsers',
    placeholder: 'Select a Role'
  },
  {
    key: 'candidateRelevancySubmissionRolesAndUsers',
    label: 'Assign Users/Role to Generate Candidate Relevancy at Submission Level',
    description: 'Allow users to generate the Candidate Relevancy at Submission Level',
    scope: 'rolesAndUsers',
    placeholder: 'Select a Role'
  }
];

export const QuickAppsTab: React.FC<Props> = ({ onShowToast, resetVersion = 0 }) => {
  const prevResetRef = useRef(resetVersion);
  const [config, setConfig] = useState<QuickAppsAccessConfig>(INITIAL_QUICK_APPS_CONFIG);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showActivities, setShowActivities] = useState<boolean>(false);

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setShowActivities(false);
    }
  }, [resetVersion]);
  const [activities, setActivities] = useState<SecurityActivityEntry[]>(
    INITIAL_QUICK_APPS_ACTIVITIES
  );

  const roleOptions: AccessSelectOption[] = useMemo(
    () => ACCESS_SETTINGS_ROLES.map((r) => ({ value: r, label: r })),
    []
  );

  const userOptions: AccessSelectOption[] = useMemo(
    () =>
      INITIAL_SECURITY_USERS.map((u) => ({
        value: u.name,
        label: u.name,
        sublabel: `${u.role} • ${u.email}`
      })),
    []
  );

  const rolesAndUsersOptions: AccessSelectOption[] = useMemo(
    () => [
      ...ACCESS_SETTINGS_ROLES.map((r) => ({ value: r, label: r, group: 'Roles' })),
      ...INITIAL_SECURITY_USERS.map((u) => ({
        value: u.name,
        label: u.name,
        sublabel: u.role,
        group: 'Users'
      }))
    ],
    []
  );

  const updateField = <K extends keyof QuickAppsAccessConfig>(
    key: K,
    value: QuickAppsAccessConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const filterByQuery = (items: QuickAppFieldConfig[]) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (f) => f.label.toLowerCase().includes(q) || f.description.toLowerCase().includes(q)
    );
  };

  const visibleMainFields = filterByQuery(MAIN_QUICK_APP_FIELDS);
  const visibleRelevancyFields = filterByQuery(RELEVANCY_AGENT_FIELDS);

  const handleSave = () => {
    const now = new Date();
    const ts = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')} ${
      now.getHours() >= 12 ? 'PM' : 'AM'
    }`;
    setActivities((prev) => [
      {
        id: `qa-act-${Date.now()}`,
        dateTime: ts,
        description: 'Quick Apps Access Config permission has been modified by SuperAdmin.',
        subDetails: `Task Assigners: ${config.taskAssignersMode}; Custom Views: [${
          config.customViewsRoles.join(', ') || 'None'
        }]`
      },
      ...prev
    ]);
    onShowToast('Quick Apps Access Config saved successfully!', 'success');
  };

  const handleReset = () => {
    setConfig(INITIAL_QUICK_APPS_CONFIG);
    onShowToast('Quick Apps Access Config restored to defaults.', 'info');
  };

  const renderFieldRow = (field: QuickAppFieldConfig) => {
    const scopeMeta =
      field.scope === 'users'
        ? { icon: User, options: userOptions, hint: 'User access' }
        : field.scope === 'rolesAndUsers'
        ? { icon: Users, options: rolesAndUsersOptions, hint: 'Role / User access' }
        : { icon: Shield, options: roleOptions, hint: 'Role access' };

    if (showActivities) {
    return (
      <SecurityActivitiesView
        title="Quick Apps Access Config"
        activities={activities}
        onBack={() => setShowActivities(false)}
      />
    );
  }

  return (
      <div
        key={String(field.key)}
        className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-3.5 hover:bg-blue-50/20 dark:hover:bg-slate-800/30 transition-colors"
      >
        <div className="flex-1 pr-2">
          <div className="text-xs font-semibold text-[#1E293B] dark:text-white">
            {field.label}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {field.description}
          </p>
        </div>

        <div className="w-full md:w-[360px] shrink-0">
          {field.scope === 'taskAssigners' ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-6 py-1">
                {(['All Roles', 'Specific Roles'] as const).map((mode) => (
                  <label
                    key={mode}
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#1E293B] dark:text-slate-200 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="taskAssignersMode"
                      checked={config.taskAssignersMode === mode}
                      onChange={() => updateField('taskAssignersMode', mode)}
                      className="h-4 w-4 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                    />
                    <span>{mode}</span>
                  </label>
                ))}
              </div>
              {config.taskAssignersMode === 'Specific Roles' && (
                <AccessMultiSelect
                  selected={config.taskAssignersRoles}
                  options={roleOptions}
                  placeholder="Select a Role"
                  hint="Role access"
                  icon={Shield}
                  onChange={(next) => updateField('taskAssignersRoles', next)}
                />
              )}
            </div>
          ) : (
            <AccessMultiSelect
              selected={(config[field.key] as string[]) || []}
              options={scopeMeta.options}
              placeholder={field.placeholder || 'Select a Role'}
              hint={scopeMeta.hint}
              icon={scopeMeta.icon}
              onChange={(next) => updateField(field.key, next as any)}
            />
          )}
        </div>
      </div>
    );
  };

  if (showActivities) {
    return (
      <SecurityActivitiesView
        title="Quick Apps Access Config"
        activities={activities}
        onBack={() => setShowActivities(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#D8E3F1] bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-blue-50 text-[#1877F2] dark:bg-blue-950/60 dark:text-blue-400">
            <AppWindow className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Quick Apps Access Config
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Assign Quick Apps module permissions across roles, users, and relevancy agents.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[210px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search Quick Apps settings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-7 text-xs text-[#1E293B] outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowActivities(true)}
            className="flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#252525] dark:text-slate-200 cursor-pointer"
          >
            <History className="h-3.5 w-3.5 text-slate-500" />
            <span>Activities</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#252525] dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Main Quick Apps Permissions List */}
      {visibleMainFields.length === 0 && visibleRelevancyFields.length === 0 ? (
        <div className="rounded-xl border border-[#D8E3F1] bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-[#1E293B]">
          No Quick Apps settings match your current search.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMainFields.length > 0 && (
            <div className="rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B] divide-y divide-[#E2E8F0] dark:divide-slate-800/80">
              {visibleMainFields.map(renderFieldRow)}
            </div>
          )}

          {/* Candidate Relevancy Agent Access Permissions Card (Matches Ceipal) */}
          {visibleRelevancyFields.length > 0 && (
            <div className="rounded-xl border border-[#D8E3F1] bg-[#F8FAFC] shadow-xs dark:border-slate-800 dark:bg-[#162032]">
              <div className="flex items-center gap-2 border-b border-[#E2E8F0] px-5 py-3 dark:border-slate-800">
                <Sparkles className="h-4 w-4 text-[#1877F2]" />
                <h3 className="text-xs font-bold text-[#1E293B] dark:text-white">
                  Candidate Relevancy Agent Access Permissions
                </h3>
              </div>
              <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800/80">
                {visibleRelevancyFields.map(renderFieldRow)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Save Action Footer */}
      <div className="flex justify-start">
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>Save</span>
        </button>
      </div>
    </div>
  );
};
