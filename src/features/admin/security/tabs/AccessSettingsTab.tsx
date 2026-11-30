import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Search,
  X,
  Shield,
  ShieldCheck,
  User,
  Briefcase,
  Users,
  Save,
  RotateCcw,
  History,
  Info,
  BarChart3,
  Mail,
  FileText,
  FileCheck2,
  Layers,
  Calendar
} from 'lucide-react';
import {
  ACCESS_SETTINGS_ROLES,
  AccessSettingsState,
  INITIAL_ACCESS_SETTINGS,
  INITIAL_ACCESS_SETTINGS_ACTIVITIES,
  INITIAL_SECURITY_USERS,
  JOB_STAKEHOLDER_ROLES,
  SecurityActivityEntry
} from '../securityMockData';
import { AccessMultiSelect, AccessSelectOption } from '../components/AccessMultiSelect';
import { SecurityActivitiesView } from '../components/SecurityActivitiesView';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  resetVersion?: number;
}

type ScopeType = 'roles' | 'users' | 'jobRoles' | 'rolesAndUsers' | 'toggle' | 'toggleUsers';

interface SettingOption {
  value: string;
  label: string;
  sublabel?: string;
  group?: string;
}

interface SettingFieldConfig {
  key: keyof AccessSettingsState;
  label: string;
  description: string;
  scope: ScopeType;
  placeholder?: string;
  subUsersKey?: keyof AccessSettingsState;
}

interface SettingSectionConfig {
  id: string;
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  fields: SettingFieldConfig[];
}

const SCOPE_INPUT_META: Record<
  ScopeType,
  { icon: React.ElementType; placeholder: string; hint: string }
> = {
  roles: {
    icon: Shield,
    placeholder: 'Select',
    hint: 'Role access'
  },
  users: {
    icon: User,
    placeholder: 'Select Users',
    hint: 'User access'
  },
  jobRoles: {
    icon: Briefcase,
    placeholder: 'Select',
    hint: 'Job owner access'
  },
  rolesAndUsers: {
    icon: Users,
    placeholder: 'Select',
    hint: 'Role / User access'
  },
  toggle: {
    icon: ShieldCheck,
    placeholder: '',
    hint: ''
  },
  toggleUsers: {
    icon: User,
    placeholder: 'Select Users',
    hint: 'User access'
  }
};

// Exact field sequence, labels, subtitles, and placeholders matching Ceipal screenshot image (35).png
const ACCESS_SETTING_SECTIONS: SettingSectionConfig[] = [
  {
    id: 'generalSettings',
    title: 'General Access Settings',
    subtitle: 'Organization-wide contact group, dashboard, requisition, notification, and tool access settings',
    icon: Users,
    fields: [
      {
        key: 'enableContactGroupPermissions',
        label: 'Enable the View, Edit, and Export permissions for the Personal Contact Groups',
        description: '(Choose the roles that can View, Edit and Export the Contact Groups on the View Profile page)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'enableEmailStatistics',
        label: 'Enable the Email Statistics button on the mass email screen and on the message center',
        description:
          '(Choose the roles that can see the Email Statistics button in the send hotlist, send requirement, and message center screens)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'deletePersonalContactGroups',
        label: 'Delete Personal Contact Groups',
        description: '(Choose the roles that can delete the Contact Groups on the View Profile page)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'unsubscribeContactFromGroup',
        label: 'Unsubscribe Contact From Contact Group(s)',
        description: '(Choose the roles that can see the Unsubscribe button on the View Profile page)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'subscribeContactFromGroup',
        label: 'Subscribe Contact From Contact Group(s)',
        description: '(Choose the roles that can see the subscribe button on the View Profile page)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'deleteEmailsFromContactGroups',
        label: 'Delete Emails From Contact Groups',
        description: "(Choose the roles that can use the 'Delete Email' button on the View Profile page)",
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'mergeGroups',
        label: 'Merge Groups',
        description: "(Choose the roles that can use the 'Merge Group' button on the View Profile page)",
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'assignRolesToMergedGroups',
        label: 'Assign Roles to Merged Groups',
        description: "(Choose the roles that can give 'Merge Group' and bulk email access to other roles)",
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'tagListVisibility',
        label: 'Choose the Roles And Users Who can have Visibility of Tag List Option',
        description: '( Selected Roles will get Visibility Provision for Tag List )',
        scope: 'rolesAndUsers',
        placeholder: 'Select'
      },
      {
        key: 'accessDenyCompletedTaskStatus',
        label: 'Access Deny for Completed Task Status',
        description: '(Choose the roles that cannot change the status of the completed task)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'dashboardCompanyStats',
        label: 'Dashboard Company Stats',
        description: '(Choose the roles that will be able to see the Company Stats widget in the Dashboards)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'displayJobReqToCreator',
        label: 'Display Job Requisitions to Creator',
        description: "(When enabled, Job requisitions will be visible to the requisition's initiator in the Job module)",
        scope: 'toggle'
      },
      {
        key: 'displayJobReqToApprover',
        label: 'Display Job Requisitions to Approver',
        description: "(When enabled, Job requisitions will be visible to the requisition's approver(s) in the Job module)",
        scope: 'toggle'
      },
      {
        key: 'hideClientNameOnJobReq',
        label: 'Hide Client/Client Contact Name on the Job Requisition',
        description: '(Choose the list of roles to hide the Client Name or Client Contact Name.)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'defaultViewForInterviewSchedules',
        label: 'The default view for Interview Schedules',
        description:
          "(When enabled, the settings defined for 'Default Submission View in Apps' (Security > Access Settings) are taken into account for 'Interview Schedules in Apps')",
        scope: 'toggle'
      },
      {
        key: 'eBoardingSecureDocuments',
        label: 'eBoarding Secure Documents',
        description: '(If enabled, Administrators can access documents containing secure data in eBoarding)',
        scope: 'toggle'
      },
      {
        key: 'deleteUserNotification',
        label: 'Delete User Notification',
        description: '(Choose the users who must receive a notification when a user is deleted)',
        scope: 'users',
        placeholder: 'Select a User'
      },
      {
        key: 'changeProfileStatus',
        label: 'Change Profile Status',
        description:
          '(Choose the roles that can change the profile status for assigned Jobs, irrespective of the permissions set in Access Control)',
        scope: 'jobRoles',
        placeholder: 'Select'
      },
      {
        key: 'removeSubmission',
        label: 'Remove Submission',
        description:
          '(Choose the roles that can remove submission irrespective of the permissions set in Access Control)',
        scope: 'jobRoles',
        placeholder: 'Select'
      },
      {
        key: 'enableGoogle2StepVerification',
        label: 'Enable Google 2-step Verification',
        description:
          '(When enabled, an additional code generated by the Google Authenticator app must be entered while signing in)',
        scope: 'toggleUsers',
        subUsersKey: 'google2StepUsers',
        placeholder: 'Select Users'
      },
      {
        key: 'outlookDesktopSyncUsers',
        label: 'Outlook Desktop - Sync',
        description: '(Emails from the Outlook desktop app will be synced for the selected users)',
        scope: 'users',
        placeholder: 'Select Users'
      },
      {
        key: 'createCustomDashboardsUsers',
        label: 'Choose the roles who can create the Custom Dashboards',
        description: '(Selected roles can create Custom Dashboards)',
        scope: 'users',
        placeholder: 'Select Users'
      },
      {
        key: 'bgvDashboardAccessUsers',
        label: 'BGV Dashboard Access',
        description: '(Choose the roles that can access the Background Verification Dashboard)',
        scope: 'users',
        placeholder: 'Select Users'
      },
      {
        key: 'employeeReferralsRoles',
        label: 'Employee Referrals',
        description: '(Choose the roles that can create employees in the Referral Module)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'customEmailTemplateUsers',
        label: 'Custom Email Template Permissions',
        description: '(Choose the users who can Create/view/edit custom email templates from quick links)',
        scope: 'users',
        placeholder: 'Select Users'
      },
      {
        key: 'submissionStatusImportUsers',
        label: 'Submission Status Import Permissions',
        description: '(Choose the roles that can import submission status from the spreadsheet)',
        scope: 'users',
        placeholder: 'Select Users'
      }
    ]
  },
  {
    id: 'submissionView',
    title: 'Access Settings for Submission View',
    subtitle: 'Control which submissions each role can see across jobs and applicants',
    icon: FileCheck2,
    fields: [
      {
        key: 'subViewShowAll',
        label: 'Show All Submissions',
        description: '(Choose the roles that can view all submissions made by all users)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'subViewBasedOnApplicantsSecurity',
        label: 'Show Submissions Based on Applicants Module Security',
        description:
          '(Choose the roles that can view submissions based on Access Permissions for the Applicant module)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'subViewOnlyUser',
        label: 'Show Only User Submissions',
        description: "(Choose the roles that can view only their submissions, not others' submissions)",
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'subViewBasedOnJobSecurity',
        label: 'Show Submissions Based on Job Module Security',
        description:
          '(Choose the roles that can view submissions based on Access Permissions for the Job module)',
        scope: 'roles',
        placeholder: 'Select'
      }
    ]
  },
  {
    id: 'benchSubmissions',
    title: 'Access Settings for Talent Bench Submissions',
    subtitle: 'Visibility scope for bench sales and team-associated submissions',
    icon: Layers,
    fields: [
      {
        key: 'benchShowAll',
        label: 'Show All Submissions',
        description: '(Choose the roles that can view all submissions made by all users)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'benchShowOnlyUser',
        label: 'Show Only User Submissions',
        description: "(Choose the roles that can view only their submissions, not others' submissions)",
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'benchShowTeamAndAssociated',
        label: 'Show Team and Associated Submissions',
        description:
          "(Choose the roles that can view only theirs and teams related submissions, not others' submissions)",
        scope: 'roles',
        placeholder: 'Select'
      }
    ]
  },
  {
    id: 'interviewsView',
    title: 'Apps Default Interviews View',
    subtitle: 'Manage interview schedule visibility based on user ownership or module permissions',
    icon: Calendar,
    fields: [
      {
        key: 'intViewShowAll',
        label: 'Show All Interviews',
        description: '(Choose the roles that can view all Interviews made by all users)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'intViewBasedOnApplicantsSecurity',
        label: 'Show Interviews Based on Applicants Module Security',
        description:
          '(Choose the roles that can view Interviews based on Access Permissions for the Applicant module)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'intViewOnlyUser',
        label: 'Show Only User Interviews',
        description: "(Choose the roles that can view only their Interviews, not others' Interviews)",
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'intViewBasedOnJobSecurity',
        label: 'Show Interviews Based on Job Module Security',
        description:
          '(Choose the roles that can view Interviews based on Access Permissions for the Job module)',
        scope: 'roles',
        placeholder: 'Select'
      }
    ]
  },
  {
    id: 'dashboardAndReports',
    title: 'View Permissions for Dashboard and Reports',
    subtitle: 'Hierarchy and reporting level dashboard visibility controls',
    icon: BarChart3,
    fields: [
      {
        key: 'reportsHierarchyLevelAccess',
        label: 'Hierarchy Level Access to Dashboard and Reports',
        description: '(Show Dashboard and Reports based on access set at the organizational hierarchy level)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'reportsHierarchyAndReportingAccess',
        label: 'Hierarchy and Reporting Access to Dashboard and Reports',
        description: '(Show Dashboard and Reports based on access set at the hierarchy and reporting levels)',
        scope: 'roles',
        placeholder: 'Select'
      }
    ]
  },
  {
    id: 'syncedEmails',
    title: 'View Permissions for Synced Emails',
    subtitle: 'Configure synced inbox visibility and internal email exclusions',
    icon: Mail,
    fields: [
      {
        key: 'emailViewAllUsers',
        label: 'View Emails of all Users',
        description: '(Selected roles can view synced emails of all users in the system)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'emailViewOnlyOwn',
        label: 'View Only Own Emails',
        description: '(Selected roles can view only their synced emails)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'emailViewOnlyTeam',
        label: 'View Only Team Emails',
        description: "(Selected users can view only their team's emails)",
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'emailNoAccess',
        label: 'No Access to Synced Emails',
        description: '(Selected users can view any synced emails)',
        scope: 'roles',
        placeholder: 'Select'
      },
      {
        key: 'emailDoNotConsiderInternalMail',
        label: 'Do not consider Internal mail',
        description: 'Exclude internal company email exchanges from synced email threads.',
        scope: 'toggle'
      }
    ]
  },
  {
    id: 'eFormsLibrary',
    title: 'Access for eForms Library',
    subtitle: 'Define which roles or users can edit, delete, and activate/deactivate eForms',
    icon: FileText,
    fields: [
      {
        key: 'eFormEditAccess',
        label: 'Edit Access',
        description: '(choose the roles/users who can edit eForm from eForm Library)',
        scope: 'rolesAndUsers',
        placeholder: 'Select'
      },
      {
        key: 'eFormDeleteAccess',
        label: 'Delete Access',
        description: '(choose the roles/users who can delete eForm from eForm Library)',
        scope: 'rolesAndUsers',
        placeholder: 'Select'
      },
      {
        key: 'eFormActiveDeactivateAccess',
        label: 'Active/Deactivate Access',
        description: '(choose the roles/users who can active/deactivate eForm from eForm Library)',
        scope: 'rolesAndUsers',
        placeholder: 'Select'
      }
    ]
  }
];

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (val: boolean) => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer ${
      checked ? 'bg-[#1877F2]' : 'bg-slate-300 dark:bg-slate-700'
    }`}
  >
    <span
      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

const SECTION_NAV_LABELS: Record<string, string> = {
  generalSettings: 'General Access Settings',
  submissionView: 'Submission View',
  benchSubmissions: 'Talent Bench Submissions',
  interviewsView: 'Interviews View',
  dashboardAndReports: 'Dashboard & Reports',
  syncedEmails: 'Synced Emails',
  eFormsLibrary: 'eForms Library'
};

export const AccessSettingsTab: React.FC<Props> = ({ onShowToast, resetVersion = 0 }) => {
  const prevResetRef = useRef(resetVersion);
  const [settings, setSettings] = useState<AccessSettingsState>(INITIAL_ACCESS_SETTINGS);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSectionId, setActiveSectionId] = useState<string>(ACCESS_SETTING_SECTIONS[0].id);
  const [showActivities, setShowActivities] = useState(false);

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setShowActivities(false);
    }
  }, [resetVersion]);
  const [activities, setActivities] = useState<SecurityActivityEntry[]>(
    INITIAL_ACCESS_SETTINGS_ACTIVITIES
  );
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const roleOptions: SettingOption[] = useMemo(
    () => ACCESS_SETTINGS_ROLES.map((r) => ({ value: r, label: r })),
    []
  );

  const userOptions: SettingOption[] = useMemo(
    () =>
      INITIAL_SECURITY_USERS.map((u) => ({
        value: u.name,
        label: u.name,
        sublabel: `${u.role} • ${u.email}`
      })),
    []
  );

  const jobRoleOptions: SettingOption[] = useMemo(
    () => JOB_STAKEHOLDER_ROLES.map((r) => ({ value: r, label: r })),
    []
  );

  const rolesAndUsersOptions: SettingOption[] = useMemo(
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

  const getOptionsForScope = (scope: ScopeType): SettingOption[] => {
    switch (scope) {
      case 'roles':
        return roleOptions;
      case 'users':
      case 'toggleUsers':
        return userOptions;
      case 'jobRoles':
        return jobRoleOptions;
      case 'rolesAndUsers':
        return rolesAndUsersOptions;
      default:
        return [];
    }
  };

  const updateField = <K extends keyof AccessSettingsState>(
    key: K,
    value: AccessSettingsState[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const filteredSections = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return ACCESS_SETTING_SECTIONS.map((section) => {
      const matchedFields = section.fields.filter(
        (field) =>
          !q ||
          field.label.toLowerCase().includes(q) ||
          field.description.toLowerCase().includes(q) ||
          section.title.toLowerCase().includes(q) ||
          (section.subtitle || '').toLowerCase().includes(q)
      );
      return { ...section, fields: matchedFields };
    }).filter((sec) => sec.fields.length > 0);
  }, [searchTerm]);

  const handleJumpToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    if (searchTerm.trim()) {
      setSearchTerm('');
    }
    requestAnimationFrame(() => {
      const target = sectionRefs.current[sectionId];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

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
        id: `as-act-${Date.now()}`,
        dateTime: ts,
        description: 'Access Settings configuration saved by SuperAdmin.'
      },
      ...prev
    ]);
    onShowToast('All Access Settings updated successfully!', 'success');
  };

  const handleReset = () => {
    setSettings(INITIAL_ACCESS_SETTINGS);
    onShowToast('Access Settings restored to default configuration.', 'info');
  };

  if (showActivities) {
    return (
      <SecurityActivitiesView
        title="Access Settings"
        activities={activities}
        onBack={() => setShowActivities(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Section Index + Search & Actions */}
      <div className="sticky top-0 z-20 rounded-xl border border-[#D8E3F1] bg-white/95 backdrop-blur-xs p-3.5 shadow-sm dark:border-slate-800 dark:bg-[#1E293B]/95 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search access settings (e.g. email, submission, outlook, 2-step)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-8 text-xs text-[#1E293B] outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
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

        {/* Section Quick-Jump Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          {ACCESS_SETTING_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleJumpToSection(sec.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1877F2] text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 border border-slate-200/80 hover:bg-blue-50 hover:text-[#1877F2] hover:border-blue-200 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span>{SECTION_NAV_LABELS[sec.id] || sec.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* All Section Cards (Always Expanded, Exact Ceipal Field Sequence) */}
      {filteredSections.length === 0 ? (
        <div className="rounded-xl border border-[#D8E3F1] bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-[#1E293B]">
          No access settings match your current search.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSections.map((section) => {
            const SectionIcon = section.icon;
            const isGroupedBox = section.id !== 'generalSettings';

            return (
              <div
                key={section.id}
                ref={(el) => {
                  sectionRefs.current[section.id] = el;
                }}
                className={`scroll-mt-32 rounded-xl border border-[#D8E3F1] shadow-xs dark:border-slate-800 ${
                  isGroupedBox
                    ? 'bg-[#F8FAFC] dark:bg-[#182235]'
                    : 'bg-white dark:bg-[#1E293B]'
                }`}
              >
                {/* Section Header */}
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3.5 dark:border-slate-800">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-blue-50 text-[#1877F2] dark:bg-blue-950/60 dark:text-blue-400 shrink-0">
                      <SectionIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-[#1E293B] dark:text-white">
                        {section.title}
                      </h3>
                      {section.subtitle && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {section.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {section.fields.length} {section.fields.length === 1 ? 'setting' : 'settings'}
                  </span>
                </div>

                {/* Open Group Rows */}
                <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800/80">
                  {section.fields.map((field) => {
                    const inputMeta = SCOPE_INPUT_META[field.scope];
                    const resolvedPlaceholder = field.placeholder || inputMeta.placeholder;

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

                        <div className="w-full md:w-[350px] shrink-0">
                          {field.scope === 'toggle' && (
                            <div className="flex items-center gap-2.5">
                              <ToggleSwitch
                                checked={Boolean(settings[field.key])}
                                onChange={(val) => updateField(field.key, val as any)}
                              />
                              <span
                                className={`text-xs font-semibold ${
                                  settings[field.key]
                                    ? 'text-[#1877F2]'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {settings[field.key] ? 'Enabled' : 'Disabled'}
                              </span>
                            </div>
                          )}

                          {field.scope === 'toggleUsers' && field.subUsersKey && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2.5">
                                <ToggleSwitch
                                  checked={Boolean(settings[field.key])}
                                  onChange={(val) => updateField(field.key, val as any)}
                                />
                                <span
                                  className={`text-xs font-semibold ${
                                    settings[field.key]
                                      ? 'text-[#1877F2]'
                                      : 'text-slate-400 dark:text-slate-500'
                                  }`}
                                >
                                  {settings[field.key] ? 'Enabled for selected users' : 'Disabled'}
                                </span>
                              </div>
                              {Boolean(settings[field.key]) && (
                                <AccessMultiSelect
                                  selected={(settings[field.subUsersKey] as string[]) || []}
                                  options={getOptionsForScope('users')}
                                  placeholder={resolvedPlaceholder}
                                  hint={inputMeta.hint}
                                  icon={inputMeta.icon}
                                  onChange={(next) => updateField(field.subUsersKey!, next as any)}
                                />
                              )}
                            </div>
                          )}

                          {(field.scope === 'roles' ||
                            field.scope === 'users' ||
                            field.scope === 'jobRoles' ||
                            field.scope === 'rolesAndUsers') && (
                            <AccessMultiSelect
                              selected={(settings[field.key] as string[]) || []}
                              options={getOptionsForScope(field.scope)}
                              placeholder={resolvedPlaceholder}
                              hint={inputMeta.hint}
                              icon={inputMeta.icon}
                              onChange={(next) => updateField(field.key, next as any)}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky Bottom Save Footer */}
      <div className="sticky bottom-2 z-20 flex items-center justify-between rounded-xl border border-[#D8E3F1] bg-white/95 backdrop-blur-xs px-5 py-3 shadow-md dark:border-slate-700 dark:bg-[#1E293B]/95">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Info className="h-4 w-4 text-[#1877F2] shrink-0" />
          <span>Select any section name at the top to jump directly to its settings.</span>
        </div>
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
