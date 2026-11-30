import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Search,
  X,
  Edit2,
  ChevronDown,
  History,
  Info,
  Save
} from 'lucide-react';
import {
  AccessControlRule,
  INITIAL_ACCESS_CONTROL,
  INITIAL_ACCESS_CONTROL_ACTIVITIES,
  MODULE_FIELD_LEVEL_DEFINITIONS,
  SECURITY_MODULES,
  SECURITY_ROLES,
  ViewAccessScope,
  EditAccessScope,
  AddAccessScope,
  DeleteAccessScope,
  FieldLevelAccessScope,
  SecurityActivityEntry
} from '../securityMockData';
import { SecurityActivitiesView } from '../components/SecurityActivitiesView';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  focusRoleName?: string | null;
  onFocusHandled?: () => void;
  resetVersion?: number;
}

const MODULE_AVAILABLE_ACTIONS: Record<string, { name: string; info: string }[]> = {
  'Job Requisition': [
    { name: 'Clone', info: 'Allow duplicating existing job requisitions.' },
    { name: 'Export', info: 'Allow exporting requisition records to Excel/CSV.' },
    { name: 'Archive', info: 'Allow moving closed requisitions into the archive.' }
  ],
  'Job Posting': [
    { name: 'Clone', info: 'Allow cloning existing job postings.' },
    { name: 'Share', info: 'Allow sharing job postings across recruiters/channels.' },
    { name: 'Disqualify', info: 'Allow disqualifying candidates from job postings.' },
    { name: 'Remove', info: 'Allow removing tagged candidates from job postings.' },
    { name: 'Profile Share', info: 'Allow sharing candidate profiles against postings.' },
    { name: 'Export', info: 'Allow exporting job posting lists.' },
    { name: 'Archive', info: 'Allow archiving completed or closed postings.' },
    { name: 'Snip List', info: 'Allow managing snip lists for job postings.' },
    { name: 'Import Job Posting Postings', info: 'Allow importing external job postings.' },
    { name: 'Macro', info: 'Allow running configured job posting macros.' },
    { name: 'Indeed', info: 'Allow publishing postings to Indeed.' },
    { name: 'Career Jet', info: 'Allow publishing postings to Career Jet.' },
    { name: 'Post Job Posting Free', info: 'Allow publishing free job postings.' },
    { name: 'Ladder', info: 'Allow publishing postings to Ladder.' },
    { name: 'Job Posting Parsing', info: 'Allow AI/document parsing for job postings.' },
    { name: 'Decline The Requirement', info: 'Allow declining assigned requirements.' },
    { name: 'ZipRecruiter', info: 'Allow publishing postings to ZipRecruiter.' },
    { name: 'Job Postingrapido', info: 'Allow Rapido quick-posting action.' },
    { name: 'Workload', info: 'Allow viewing and balancing job posting workload.' },
    { name: 'Priority', info: 'Allow setting job posting priority levels.' },
    { name: 'Merge Job Postings', info: 'Allow merging duplicate job postings.' },
    { name: 'Jooble', info: 'Allow publishing postings to Jooble.' },
    { name: 'Lucid', info: 'Allow publishing postings to Lucid.' },
    { name: 'Job Postingomas', info: 'Allow Job Postingomas integration dispatch.' },
    { name: 'Untag', info: 'Allow untagging applicants from a job posting.' },
    { name: 'Submit to Job Posting', info: 'Allow submitting candidates to a job posting.' },
    { name: 'GigaJob Posting', info: 'Allow syndicating postings to GigaJob.' },
    { name: 'Glassdoor', info: 'Allow syndicating postings to Glassdoor.' },
    { name: 'TecheJob Postings', info: 'Allow syndicating postings to TechJobs.' },
    { name: 'Mail Merge', info: 'Allow bulk mail merge from a job posting.' },
    { name: 'Reassign', info: 'Allow reassigning job posting ownership.' },
    { name: 'Neuvoo', info: 'Allow syndicating postings to Neuvoo.' },
    { name: 'Tag to Job Posting', info: 'Allow tagging candidates directly to this job posting.' },
    { name: 'Job Postingcredo', info: 'Allow syndicating postings via Credo.' },
    { name: 'Google Job Posting Postings', info: 'Allow syndicating jobs to Google Jobs.' },
    { name: 'Edit Job Posting Description', info: 'Allow editing published job posting description.' },
    { name: 'Quick Submit', info: 'Allow single-step Quick Submit from posting view.' },
    { name: 'Snaprecruit', info: 'Allow Snaprecruit board syndication.' },
    { name: 'Job Posting Posting Mail Merge Limit', info: 'Bypass standard posting mail merge cap.' },
    { name: 'Linkedin', info: 'Allow posting and syncing with LinkedIn.' },
    { name: 'Corp2corp', info: 'Allow publishing postings to Corp2corp networks.' },
    { name: 'She Job Postings', info: 'Allow publishing diversity postings on SheJobs.' },
    { name: 'Monster', info: 'Allow syndicating postings to Monster.' },
    { name: 'Recruiter.net', info: 'Allow syndicating postings to Recruiter.net.' },
    { name: 'Adzuna', info: 'Allow syndicating postings to Adzuna.' },
    { name: 'Quikr', info: 'Allow syndicating postings to Quikr.' },
    { name: 'Restrict Assignment', info: 'Restrict posting assignment changes by role.' },
    { name: 'Tag to Other Job Posting', info: 'Allow tagging candidates across job postings.' },
    { name: 'Submit to Other Job Posting', info: 'Allow transferring submissions to other postings.' },
    { name: 'MyJob PostingHelper', info: 'Allow posting to MyJobHelper.' },
    { name: 'Submission/Pipeline Export', info: 'Allow exporting posting submission pipelines.' },
    { name: 'PandoLogic', info: 'Allow syndicating postings via PandoLogic.' },
    { name: 'Job Postinglink', info: 'Allow sharing public job posting links.' },
    { name: 'Dr.Job Postings', info: 'Allow syndicating postings to Dr.Job.' },
    { name: 'Job PostingsnProfiles', info: 'Allow publishing to JobsNProfiles.' },
    { name: 'WhatJob Postings', info: 'Allow syndicating postings to WhatJobs.' },
    { name: 'Mark as Hot Job Posting', info: 'Allow flagging priority roles as Hot Job Postings.' },
    { name: 'Remove Hot Job Posting Tag', info: 'Allow removing Hot Job Posting badge.' }
  ],
  Applicants: [
    { name: 'Schedule Interview', info: 'Allow scheduling candidate interviews.' },
    { name: 'Interview Feedback', info: 'Allow recording and managing interview feedback.' },
    { name: 'Reference Check', info: 'Allow initiating and reviewing reference checks.' },
    { name: 'Profile Status', info: 'Allow updating candidate profile status.' },
    { name: 'Resume Parsing', info: 'Allow parsing resumes into structured profiles.' },
    { name: 'Applicant Summary', info: 'Allow generating and viewing applicant summaries.' },
    { name: 'Employment Tests', info: 'Allow managing applicant employment tests.' },
    { name: 'EEO Details', info: 'Allow viewing/editing EEO compliance details.' },
    { name: 'Activate Account', info: 'Allow activating applicant portal accounts.' },
    { name: 'Export', info: 'Allow exporting candidate profiles.' },
    { name: 'Submit to Client', info: 'Allow submitting candidates directly to clients.' },
    { name: 'Import Applicants', info: 'Allow bulk importing applicant profiles.' },
    { name: 'Add System Group', info: 'Allow adding applicants to system groups.' },
    { name: 'Archive', info: 'Allow archiving applicant records.' },
    { name: 'Snip List', info: 'Allow managing applicant snip lists.' },
    { name: 'Add Interviewer', info: 'Allow assigning interviewers to applicant records.' },
    { name: 'Migrate Applicant', info: 'Allow migrating applicant records across units.' },
    { name: 'Download Resume', info: 'Allow downloading parsed/original resumes.' },
    { name: 'Custom Forms Configuration', info: 'Allow configuring custom applicant forms.' },
    { name: 'Bulk Resume Parsing', info: 'Allow bulk parsing of multiple resumes.' },
    { name: 'Macro', info: 'Allow running configured applicant macros.' },
    { name: 'Remove From Group', info: 'Allow removing applicants from system groups.' },
    { name: 'Change Ownership', info: 'Allow reassigning applicant record owner.' },
    { name: 'Merge Applicant', info: 'Allow merging duplicate applicant profiles.' },
    { name: 'Blacklist', info: 'Allow blacklisting applicant profiles.' },
    { name: 'Applicant Rating', info: 'Allow rating applicant profiles.' },
    { name: 'Submission Rating', info: 'Allow rating applicant submissions.' },
    { name: 'Bulk Profile Status', info: 'Allow bulk updates to profile statuses.' },
    { name: 'Applicant Status', info: 'Allow changing applicant workflow status.' },
    { name: 'Onboarding Documents', info: 'Allow managing candidate onboarding documents.' },
    { name: 'Send Email', info: 'Allow sending individual/bulk emails to applicants.' },
    { name: 'Pipeline Status', info: 'Allow updating applicant pipeline stages.' },
    { name: 'Request eForm Details', info: 'Allow requesting eForm details from applicants.' },
    { name: 'Remove Notes', info: 'Allow deleting applicant notes.' },
    { name: 'Send Bulk SMS', info: 'Allow sending TextToHire bulk SMS outreach.' },
    { name: 'Initiate eInterview', info: 'Allow initiating video/eInterviews.' },
    { name: 'Share Profile', info: 'Allow sharing candidate profiles externally.' },
    { name: 'Secure eForm Data', info: 'Allow accessing encrypted eForm details.' },
    { name: 'Profile Enrichment', info: 'Allow enriching applicant profiles automatically.' },
    { name: 'Initiate Feedback Review', info: 'Allow sending feedback requests to reviewers.' },
    { name: 'Add Document', info: 'Allow uploading new applicant documents.' },
    { name: 'Edit Document', info: 'Allow editing/replacing applicant documents.' },
    { name: 'Dotin Report', info: 'Allow viewing personality/Dotin analysis reports.' },
    { name: 'Clipboard', info: 'Allow copying applicant info via quick clipboard.' },
    { name: 'Resume Builder', info: 'Allow generating formatted resumes in Resume Builder.' },
    { name: 'Edit Source', info: 'Allow editing applicant sourcing channel.' },
    { name: 'Remove Tag', info: 'Allow removing tags from applicant records.' },
    { name: 'Pipeline Interview', info: 'Allow scheduling interviews from pipeline view.' },
    { name: 'Request More Details from Applicant', info: 'Allow requesting missing info from applicants.' },
    { name: 'Bulk Share Job Posting', info: 'Allow bulk sharing job postings with applicants.' },
    { name: 'Share Job Posting', info: 'Allow sharing individual job postings with applicants.' },
    { name: 'Email body edit restriction', info: 'Restrict editing email template body when messaging.' },
    { name: 'Send Survey', info: 'Allow sending feedback surveys to applicants.' },
    { name: 'Share Job Posting via Email', info: 'Allow sharing job postings to applicants via Email.' },
    { name: 'Share Job Posting via SMS', info: 'Allow sharing job postings to applicants via SMS.' },
    { name: 'Request More Details from Vendor', info: 'Allow requesting candidate details from vendors.' },
    { name: 'Delete Reference', info: 'Allow deleting applicant reference entries.' }
  ],
  Client: [
    { name: 'Export', info: 'Allow exporting client account records.' },
    { name: 'Hires', info: 'Allow viewing client hire history and metrics.' },
    { name: 'Snip List', info: 'Allow managing client snip lists.' },
    { name: 'Import Clients', info: 'Allow bulk importing client records.' },
    { name: 'Blacklist', info: 'Allow blacklisting client accounts.' },
    { name: 'Display on Job Posting Posting Control', info: 'Control client visibility in job posting forms.' },
    { name: 'Merge Client', info: 'Allow merging duplicate client accounts.' },
    { name: 'Macro', info: 'Allow running configured client macros.' },
    { name: 'Change Ownership', info: 'Allow reassigning client account owner.' },
    { name: 'Clone Client Contact', info: 'Allow cloning client contact profiles.' },
    { name: 'Notes', info: 'Allow managing client account notes.' },
    { name: 'Requirements', info: 'Allow viewing/managing client requirements.' },
    { name: 'Documents', info: 'Allow uploading/managing client contracts and docs.' },
    { name: 'Activities', info: 'Allow viewing and logging client activity entries.' },
    { name: 'Assignment', info: 'Allow assigning account managers and team members.' },
    { name: 'Task Manager', info: 'Allow creating and assigning client tasks.' },
    { name: 'Guidelines', info: 'Allow managing client submission guidelines.' },
    { name: 'Blacklisted Applicants', info: 'Allow managing applicants blacklisted for a client.' },
    { name: 'Restrict to remove Primary owner', info: 'Prevent removing the primary owner from client records.' },
    { name: 'Remove Tag', info: 'Allow removing client account tags.' },
    { name: 'Send Survey', info: 'Allow sending satisfaction surveys to client contacts.' },
    { name: 'Add & Edit Client Contacts', info: 'Allow creating and modifying client contacts.' },
    { name: 'Financial Approval', info: 'Allow approving client billing and financial terms.' }
  ],
  'Job Templates': [
    { name: 'Clone', info: 'Allow cloning existing job templates.' },
    { name: 'Export', info: 'Allow exporting job templates.' },
    { name: 'Archive', info: 'Allow archiving unused job templates.' }
  ],
  'Form Templates': [
    { name: 'Evaluation Template', info: 'Allow managing interview/candidate evaluation templates.' },
    { name: 'Employment Test', info: 'Allow managing employment assessment templates.' },
    { name: 'Reference Check', info: 'Allow managing reference check form templates.' },
    { name: 'Survey Template', info: 'Allow managing applicant/client survey templates.' },
    { name: 'Additional Details', info: 'Allow managing custom Additional Details form templates.' }
  ],
  Submissions: [
    { name: 'Export', info: 'Allow exporting submission pipelines.' },
    { name: 'Change Stage', info: 'Allow moving submissions across interview stages.' },
    { name: 'Approve Offer', info: 'Allow approving final offer compensation.' },
    { name: 'Lock Rate', info: 'Allow locking bill and pay rates.' }
  ],
  Placements: [
    { name: 'Export', info: 'Allow exporting placement records.' },
    { name: 'Create Confirmation', info: 'Allow generating placement confirmations.' },
    { name: 'Modify Pay Details', info: 'Allow modifying contractor pay/bill rates.' },
    { name: 'Terminate Placement', info: 'Allow ending active contractor placements.' }
  ],
  Leads: [
    { name: 'Export', info: 'Allow exporting CRM leads.' },
    { name: 'Convert Lead', info: 'Allow converting qualified leads to clients.' },
    { name: 'Reassign Lead', info: 'Allow reassigning lead ownership.' }
  ],
  'Talent Pool': [
    { name: 'Export', info: 'Allow exporting talent bench profiles.' },
    { name: 'Bulk Outreach', info: 'Allow bulk marketing of bench consultants.' },
    { name: 'Tag Pool', info: 'Allow adding bench capability tags.' }
  ],
  Vendors: [
    { name: 'Export', info: 'Allow exporting vendor directory.' },
    { name: 'Approve Vendor', info: 'Allow approving vendor onboarding.' },
    { name: 'Deactivate Vendor', info: 'Allow deactivating supplier portals.' }
  ]
};

const STANDARD_VIEW_SCOPES: { value: ViewAccessScope; label: string }[] = [
  { value: 'Cannot view records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'View all records', label: 'All Records' },
  { value: 'Own/Approved/Waiting for Approvals', label: 'Own/Approved/Waiting for Approvals' },
  { value: 'Can view Created & Team Records', label: 'Team & Created Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const JOB_POSTING_VIEW_SCOPES: { value: ViewAccessScope; label: string }[] = [
  { value: 'Cannot view records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'View all records', label: 'All Records' },
  { value: 'Associated Job Postings', label: 'Associated Job Postings' },
  { value: 'Team & Associated Job Postings', label: 'Team & Associated Job Postings' },
  { value: 'Team Only Records', label: 'Team Only Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const STANDARD_EDIT_SCOPES: { value: EditAccessScope; label: string }[] = [
  { value: 'Cannot edit records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'Edit all records', label: 'All Records' },
  { value: 'Own/Approved/Waiting for Approvals', label: 'Own/Approved/Waiting for Approvals' },
  { value: 'Can edit Created & Team Records', label: 'Team & Created Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const JOB_POSTING_EDIT_SCOPES: { value: EditAccessScope; label: string }[] = [
  { value: 'Cannot edit records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'Edit all records', label: 'All Records' },
  { value: 'Associated Job Postings', label: 'Associated Job Postings' },
  { value: 'Team & Associated Job Postings', label: 'Team & Associated Job Postings' },
  { value: 'Team Only Records', label: 'Team Only Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const ADD_SCOPE_OPTIONS: { value: AddAccessScope; label: string }[] = [
  { value: 'Cannot add records', label: 'Not allowed to add records' },
  { value: 'Allowed to add records', label: 'Allowed to add records' }
];

const STANDARD_DELETE_SCOPES: { value: DeleteAccessScope; label: string }[] = [
  { value: 'Cannot delete records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'Delete all records', label: 'All Records' },
  { value: 'Own/Approved/Waiting for Approvals', label: 'Own/Approved/Waiting for Approvals' },
  { value: 'Can delete Created & Team Records', label: 'Team & Created Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const JOB_POSTING_DELETE_SCOPES: { value: DeleteAccessScope; label: string }[] = [
  { value: 'Cannot delete records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'Delete all records', label: 'All Records' },
  { value: 'Associated Job Postings', label: 'Associated Job Postings' },
  { value: 'Team & Associated Job Postings', label: 'Team & Associated Job Postings' },
  { value: 'Team Only Records', label: 'Team Only Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const APPLICANTS_VIEW_SCOPES: { value: ViewAccessScope; label: string }[] = [
  { value: 'Cannot view records', label: 'None' },
  { value: 'Created & Ownership', label: 'Created & Ownership' },
  { value: 'View all records', label: 'All Records' },
  { value: 'Team & Associated Records', label: 'Team & Associated Records' },
  { value: 'Team Only Records', label: 'Team Only Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const APPLICANTS_EDIT_SCOPES: { value: EditAccessScope; label: string }[] = [
  { value: 'Cannot edit records', label: 'None' },
  { value: 'Created & Ownership', label: 'Created & Ownership' },
  { value: 'Edit all records', label: 'All Records' },
  { value: 'Team & Associated Records', label: 'Team & Associated Records' },
  { value: 'Team Only Records', label: 'Team Only Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const APPLICANTS_DELETE_SCOPES: { value: DeleteAccessScope; label: string }[] = [
  { value: 'Cannot delete records', label: 'None' },
  { value: 'Created & Ownership', label: 'Created & Ownership' },
  { value: 'Delete all records', label: 'All Records' },
  { value: 'Team & Associated Records', label: 'Team & Associated Records' },
  { value: 'Team Only Records', label: 'Team Only Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const CLIENT_VIEW_SCOPES: { value: ViewAccessScope; label: string }[] = [
  { value: 'Cannot view records', label: 'None' },
  { value: 'Created & Ownership', label: 'Created & Ownership' },
  { value: 'Ownership', label: 'Ownership' },
  { value: 'View all records', label: 'All Records' },
  { value: 'Team & Created & Ownership Records', label: 'Team & Created & Ownership Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const CLIENT_EDIT_SCOPES: { value: EditAccessScope; label: string }[] = [
  { value: 'Cannot edit records', label: 'None' },
  { value: 'Created & Ownership', label: 'Created & Ownership' },
  { value: 'Ownership', label: 'Ownership' },
  { value: 'Edit all records', label: 'All Records' },
  { value: 'Team & Created & Ownership Records', label: 'Team & Created & Ownership Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const CLIENT_DELETE_SCOPES: { value: DeleteAccessScope; label: string }[] = [
  { value: 'Cannot delete records', label: 'None' },
  { value: 'Created & Ownership', label: 'Created & Ownership' },
  { value: 'Ownership', label: 'Ownership' },
  { value: 'Delete all records', label: 'All Records' },
  { value: 'Team & Created & Ownership Records', label: 'Team & Created & Ownership Records' },
  { value: 'Hierarchy Level Access', label: 'Hierarchy Level Access' },
  { value: 'Hierarchy & Reporting Access', label: 'Hierarchy & Reporting Access' }
];

const TEMPLATE_VIEW_SCOPES: { value: ViewAccessScope; label: string }[] = [
  { value: 'Cannot view records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'View all records', label: 'All Records' },
  { value: 'Can view Created & Team Records', label: 'Team & Created Records' }
];

const TEMPLATE_EDIT_SCOPES: { value: EditAccessScope; label: string }[] = [
  { value: 'Cannot edit records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'Edit all records', label: 'All Records' },
  { value: 'Can edit Created & Team Records', label: 'Team & Created Records' }
];

const TEMPLATE_DELETE_SCOPES: { value: DeleteAccessScope; label: string }[] = [
  { value: 'Cannot delete records', label: 'None' },
  { value: 'Own records', label: 'Own Records' },
  { value: 'Delete all records', label: 'All Records' },
  { value: 'Can delete Created & Team Records', label: 'Team & Created Records' }
];

function buildFallbackRulesForModule(modName: string): AccessControlRule[] {
  const roleNames = ['SuperAdmin', ...SECURITY_ROLES.filter((r) => r.name !== 'Administrator').map((r) => r.name)];
  return roleNames.map((role) => {
    const isAdmin = role === 'SuperAdmin' || role === 'HR Manager';
    return {
      role,
      viewAccess: isAdmin ? 'View all records' : 'Own records',
      editAccess: isAdmin ? 'Edit all records' : 'Own records',
      addAccess: 'Allowed to add records',
      deleteAccess: role === 'SuperAdmin' ? 'Delete all records' : 'Cannot delete records',
      actionPermissions: role === 'SuperAdmin' ? (MODULE_AVAILABLE_ACTIONS[modName] || []).map((a) => a.name) : []
    };
  });
}

function formatCurrentTimestamp(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss} ${ampm}`;
}

export const AccessControlTab: React.FC<Props> = ({
  onShowToast,
  focusRoleName,
  onFocusHandled,
  resetVersion = 0
}) => {
  const prevResetRef = useRef(resetVersion);
  const [selectedModule, setSelectedModule] = useState<string>('Job Requisition');
  const [rules, setRules] = useState<Record<string, AccessControlRule[]>>(INITIAL_ACCESS_CONTROL);
  const [searchRole, setSearchRole] = useState<string>('');

  // Ceipal Role Permission Editor Sub-View State
  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [editRowDraft, setEditRowDraft] = useState<AccessControlRule | null>(null);

  // Action Permissions Quick Modal State
  const [actionModalRole, setActionModalRole] = useState<string | null>(null);
  const [tempActions, setTempActions] = useState<string[]>([]);

  // Activities Sub-View State
  const [showActivities, setShowActivities] = useState<boolean>(false);
  const [activities, setActivities] = useState<SecurityActivityEntry[]>(
    INITIAL_ACCESS_CONTROL_ACTIVITIES
  );

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setEditingRole(null);
      setEditRowDraft(null);
      setShowActivities(false);
      setActionModalRole(null);
    }
  }, [resetVersion]);

  useEffect(() => {
    if (!focusRoleName) return;
    const modRules = rules[selectedModule] || buildFallbackRulesForModule(selectedModule);
    const target = modRules.find(
      (r) => r.role.toLowerCase() === focusRoleName.toLowerCase()
    );
    if (target) {
      handleStartEdit(target);
    } else {
      setSearchRole(focusRoleName);
    }
    onFocusHandled?.();
  }, [focusRoleName]);

  const moduleRulesList = rules[selectedModule] || buildFallbackRulesForModule(selectedModule);
  const currentRules = moduleRulesList.filter((r) =>
    r.role.toLowerCase().includes(searchRole.toLowerCase().trim())
  );

  const availableActions = MODULE_AVAILABLE_ACTIONS[selectedModule] ?? [];
  const moduleFieldDefs = MODULE_FIELD_LEVEL_DEFINITIONS[selectedModule] ?? [];

  const getModuleScopeOptions = () => {
    if (selectedModule === 'Job Posting') {
      return {
        viewScopeOptions: JOB_POSTING_VIEW_SCOPES,
        editScopeOptions: JOB_POSTING_EDIT_SCOPES,
        deleteScopeOptions: JOB_POSTING_DELETE_SCOPES
      };
    }
    if (selectedModule === 'Applicants') {
      return {
        viewScopeOptions: APPLICANTS_VIEW_SCOPES,
        editScopeOptions: APPLICANTS_EDIT_SCOPES,
        deleteScopeOptions: APPLICANTS_DELETE_SCOPES
      };
    }
    if (selectedModule === 'Client') {
      return {
        viewScopeOptions: CLIENT_VIEW_SCOPES,
        editScopeOptions: CLIENT_EDIT_SCOPES,
        deleteScopeOptions: CLIENT_DELETE_SCOPES
      };
    }
    if (selectedModule === 'Job Templates' || selectedModule === 'Form Templates') {
      return {
        viewScopeOptions: TEMPLATE_VIEW_SCOPES,
        editScopeOptions: TEMPLATE_EDIT_SCOPES,
        deleteScopeOptions: TEMPLATE_DELETE_SCOPES
      };
    }
    return {
      viewScopeOptions: STANDARD_VIEW_SCOPES,
      editScopeOptions: STANDARD_EDIT_SCOPES,
      deleteScopeOptions: STANDARD_DELETE_SCOPES
    };
  };

  const { viewScopeOptions, editScopeOptions, deleteScopeOptions } = getModuleScopeOptions();

  const appendActivity = (description: string, subDetails?: string) => {
    setActivities((prev) => [
      {
        id: `ac-act-${Date.now()}`,
        dateTime: formatCurrentTimestamp(),
        description,
        subDetails
      },
      ...prev
    ]);
  };

  const handleStartEdit = (rule: AccessControlRule) => {
    const defaultFieldAccess: Record<string, FieldLevelAccessScope> = {};
    for (const def of moduleFieldDefs) {
      defaultFieldAccess[def.label] = rule.fieldLevelAccess?.[def.label] ?? 'None';
    }
    setEditingRole(rule.role);
    setEditRowDraft({
      ...rule,
      actionPermissions: [...rule.actionPermissions],
      fieldLevelAccess: defaultFieldAccess
    });
  };

  const handleCancelEdit = () => {
    setEditingRole(null);
    setEditRowDraft(null);
  };

  const handleSaveEdit = () => {
    if (!editingRole || !editRowDraft) return;
    setRules((prev) => {
      const existing = prev[selectedModule] || buildFallbackRulesForModule(selectedModule);
      const updated = existing.map((r) => (r.role === editingRole ? { ...editRowDraft } : r));
      return { ...prev, [selectedModule]: updated };
    });
    appendActivity(
      'Access Control has been modified by SuperAdmin.',
      `Updated record, action, and Field Level Access permissions for role "${editingRole}" on module ${selectedModule}.`
    );
    onShowToast(`Permissions updated for role "${editingRole}" on ${selectedModule}`, 'success');
    setEditingRole(null);
    setEditRowDraft(null);
  };

  const handleOpenActionModal = (rule: AccessControlRule) => {
    setActionModalRole(rule.role);
    setTempActions([...rule.actionPermissions]);
  };

  const handleToggleModalAction = (action: string) => {
    setTempActions((prev) =>
      prev.includes(action) ? prev.filter((a) => a !== action) : [...prev, action]
    );
  };

  const handleSaveActions = () => {
    if (!actionModalRole) return;
    setRules((prev) => {
      const existing = prev[selectedModule] || buildFallbackRulesForModule(selectedModule);
      const updated = existing.map((r) =>
        r.role === actionModalRole ? { ...r, actionPermissions: tempActions } : r
      );
      return { ...prev, [selectedModule]: updated };
    });
    appendActivity(
      'Access Control has been modified by SuperAdmin.',
      `Assigned ${tempActions.length} action permission(s) for ${selectedModule} to the role ${actionModalRole}.`
    );
    onShowToast(`Action permissions for "${actionModalRole}" saved!`, 'success');
    setActionModalRole(null);
  };

  const getActionPermissionLabel = (actionPermissions: string[]) => {
    if (actionPermissions.length >= availableActions.length && availableActions.length > 0) {
      return 'Access to all Actions';
    }
    return `Access to ${actionPermissions.length} Actions`;
  };

  // 1. Activities Sub-View
  if (showActivities) {
    return (
      <SecurityActivitiesView
        title={`Access Control > ${selectedModule}`}
        activities={activities}
        onBack={() => setShowActivities(false)}
      />
    );
  }

  // 2. Role Permission Editor View (Matches Job Requisition image (42) & Job Posting image (44)-(48))
  if (editingRole && editRowDraft) {
    const allActionsSelected =
      availableActions.length > 0 &&
      availableActions.every((a) => editRowDraft.actionPermissions.includes(a.name));

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="hover:text-[#1877F2] hover:underline cursor-pointer"
            >
              Access Control
            </button>
            <span>&gt;</span>
            <span>{selectedModule}</span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-slate-500" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setShowActivities(true)}
              className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-slate-500" />
              <span>Activities</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#D8E3F1] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B] space-y-6">
          {/* Top Section: Role Name + 5 Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Role Header & Save / Cancel Buttons */}
            <div className="lg:col-span-2 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-slate-100 pb-4 lg:pb-0 lg:pr-4 dark:border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                {editingRole}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  title="Save role permissions"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#1877F2] text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  title="Cancel editing"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-rose-100 text-rose-600 hover:bg-rose-200 dark:bg-rose-950/50 dark:text-rose-300 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 5 Permission Columns */}
            <div className="lg:col-span-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
              {/* VIEW RECORDS */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  VIEW RECORDS
                </div>
                <div className="space-y-2">
                  {viewScopeOptions.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="viewRecordsScope"
                        checked={editRowDraft.viewAccess === opt.value}
                        onChange={() =>
                          setEditRowDraft((prev) =>
                            prev ? { ...prev, viewAccess: opt.value } : null
                          )
                        }
                        className="mt-0.5 h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                      />
                      <span className="leading-snug">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* EDIT RECORDS */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  EDIT RECORDS
                </div>
                <div className="space-y-2">
                  {editScopeOptions.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="editRecordsScope"
                        checked={editRowDraft.editAccess === opt.value}
                        onChange={() =>
                          setEditRowDraft((prev) =>
                            prev ? { ...prev, editAccess: opt.value } : null
                          )
                        }
                        className="mt-0.5 h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                      />
                      <span className="leading-snug">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ADD RECORDS */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  ADD RECORDS
                </div>
                <div className="space-y-2">
                  {ADD_SCOPE_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="addRecordsScope"
                        checked={editRowDraft.addAccess === opt.value}
                        onChange={() =>
                          setEditRowDraft((prev) =>
                            prev ? { ...prev, addAccess: opt.value } : null
                          )
                        }
                        className="mt-0.5 h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                      />
                      <span className="leading-snug">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* DELETE RECORDS */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  DELETE RECORDS
                </div>
                <div className="space-y-2">
                  {deleteScopeOptions.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="deleteRecordsScope"
                        checked={editRowDraft.deleteAccess === opt.value}
                        onChange={() =>
                          setEditRowDraft((prev) =>
                            prev ? { ...prev, deleteAccess: opt.value } : null
                          )
                        }
                        className="mt-0.5 h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                      />
                      <span className="leading-snug">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ACCESS TO ACTIONS */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  ACCESS TO ACTIONS
                </div>
                <div className="max-h-[250px] overflow-y-auto pr-1 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allActionsSelected}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEditRowDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                actionPermissions: checked
                                  ? availableActions.map((a) => a.name)
                                  : []
                              }
                            : null
                        );
                      }}
                      className="h-3.5 w-3.5 shrink-0 rounded border-slate-300 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                    />
                    <span>Select All</span>
                  </label>

                  {availableActions.map((action) => {
                    const checked = editRowDraft.actionPermissions.includes(action.name);
                    return (
                      <label
                        key={action.name}
                        className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setEditRowDraft((prev) => {
                              if (!prev) return null;
                              const next = prev.actionPermissions.includes(action.name)
                                ? prev.actionPermissions.filter((x) => x !== action.name)
                                : [...prev.actionPermissions, action.name];
                              return { ...prev, actionPermissions: next };
                            });
                          }}
                          className="h-3.5 w-3.5 shrink-0 rounded border-slate-300 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                        />
                        <span className="leading-snug">{action.name}</span>
                        <span title={action.info} className="shrink-0 text-[#1877F2] dark:text-blue-400">
                          <Info className="h-3 w-3" />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section: Field Level Access (Rendered when defined for module) */}
          {moduleFieldDefs.length > 0 && (
            <div className="border-t border-slate-200 pt-5 dark:border-slate-800 space-y-4">
              <h3 className="text-[14px] font-bold text-slate-900 dark:text-white">
                Field Level Access
              </h3>
              <div className="space-y-3.5">
                {moduleFieldDefs.map((fieldDef) => {
                  const currentScope =
                    editRowDraft.fieldLevelAccess?.[fieldDef.label] ?? 'None';
                  return (
                    <div
                      key={fieldDef.label}
                      className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start py-1"
                    >
                      <div className="lg:col-span-3 text-xs font-medium text-slate-700 dark:text-slate-200 pt-0.5">
                        {fieldDef.label}
                      </div>
                      <div className="lg:col-span-9 flex flex-wrap gap-x-5 gap-y-2">
                        {fieldDef.options.map((scope) => (
                          <label
                            key={scope}
                            className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name={`field-level-${fieldDef.label}`}
                              checked={currentScope === scope}
                              onChange={() =>
                                setEditRowDraft((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        fieldLevelAccess: {
                                          ...(prev.fieldLevelAccess || {}),
                                          [fieldDef.label]: scope
                                        }
                                      }
                                    : null
                                )
                              }
                              className="h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                            />
                            <span>{scope}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. Default 6-Column Ceipal Matrix View
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-1">
        <h2 className="text-sm font-bold text-slate-800 dark:text-white">
          Access Control &gt; {selectedModule}
        </h2>
        <button
          type="button"
          onClick={() => setShowActivities(true)}
          className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <History className="h-3.5 w-3.5 text-slate-500" />
          <span>Activities</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-[#1E293B]">
        <div className="relative min-w-[260px] max-w-sm">
          <input
            type="text"
            placeholder="Search Roles"
            value={searchRole}
            onChange={(e) => setSearchRole(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <Search className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
            Assign permissions for the module
          </span>
          <div className="relative">
            <select
              value={selectedModule}
              onChange={(e) => {
                setSelectedModule(e.target.value);
                setEditingRole(null);
              }}
              className="appearance-none rounded-md border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs font-medium text-slate-800 shadow-2xs outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
            >
              {SECURITY_MODULES.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-[#1E293B]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#F9FAFB] text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <tr>
                <th className="py-3 px-4 min-w-[180px]">ROLES</th>
                <th className="py-3 px-4 min-w-[180px]">VIEW</th>
                <th className="py-3 px-4 min-w-[200px]">EDIT</th>
                <th className="py-3 px-4 min-w-[150px]">ADD</th>
                <th className="py-3 px-4 min-w-[180px]">DELETE</th>
                <th className="py-3 px-4 text-center min-w-[160px]">ACTION PERMISSION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {currentRules.map((rule) => (
                <tr
                  key={rule.role}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-white">
                    <div className="flex items-center gap-2">
                      {rule.role !== 'SuperAdmin' ? (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(rule)}
                          title={`Edit permissions for ${rule.role}`}
                          className="text-slate-400 hover:text-[#1877F2] p-0.5 rounded cursor-pointer transition-colors"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="inline-block w-4" />
                      )}
                      <span>{rule.role}</span>
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    {rule.viewAccess === 'Cannot view records' ? (
                      <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                        <span className="font-bold">✗</span> Cannot view records
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                        <span className="font-bold">✓</span> {rule.viewAccess}
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    {rule.editAccess === 'Cannot edit records' ? (
                      <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                        <span className="font-bold">✗</span> Cannot edit records
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                        <span className="font-bold">✓</span> {rule.editAccess}
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    {rule.addAccess === 'Cannot add records' ? (
                      <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                        <span className="font-bold">✗</span> Cannot add records
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                        <span className="font-bold">✓</span> Allowed to add records
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    {rule.deleteAccess === 'Cannot delete records' ? (
                      <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                        <span className="font-bold">✗</span> Cannot delete records
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                        <span className="font-bold">✓</span> {rule.deleteAccess}
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => handleOpenActionModal(rule)}
                      className="text-xs font-medium text-slate-700 hover:text-[#1877F2] hover:underline dark:text-slate-300 dark:hover:text-blue-400 cursor-pointer"
                    >
                      {getActionPermissionLabel(rule.actionPermissions)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Permissions Modal */}
      {actionModalRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#1E293B]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Action Permissions
                </h3>
                <p className="text-xs text-slate-500">
                  {actionModalRole} &bull; {selectedModule}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActionModalRole(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-1 border-b border-slate-100 dark:border-slate-800">
                <span>Select allowed actions for this role:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTempActions(availableActions.map((a) => a.name))}
                    className="text-[11px] font-semibold text-[#1877F2] hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <span>&bull;</span>
                  <button
                    type="button"
                    onClick={() => setTempActions([])}
                    className="text-[11px] font-semibold text-slate-500 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {availableActions.map((action) => {
                  const isChecked = tempActions.includes(action.name);
                  return (
                    <label
                      key={action.name}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
                    >
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {action.name}
                      </span>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleModalAction(action.name)}
                        className="h-4 w-4 rounded border-slate-300 text-[#1877F2] focus:ring-[#1877F2]/20 cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActionModalRole(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveActions}
                className="rounded-lg bg-[#1877F2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1464cc] shadow-2xs transition-colors cursor-pointer"
              >
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
