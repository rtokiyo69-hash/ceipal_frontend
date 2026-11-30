export type ViewAccessScope =
  | 'View all records'
  | 'Can view Created & Team Records'
  | 'Own records'
  | 'Own/Approved/Waiting for Approvals'
  | 'Associated Job Postings'
  | 'Team & Associated Job Postings'
  | 'Team Only Records'
  | 'Created & Ownership'
  | 'Ownership'
  | 'Team & Associated Records'
  | 'Team & Created & Ownership Records'
  | 'Hierarchy Level Access'
  | 'Hierarchy & Reporting Access'
  | 'Cannot view records';

export type EditAccessScope =
  | 'Edit all records'
  | 'Can edit Created & Team Records'
  | 'Own records'
  | 'Own/Approved/Waiting for Approvals'
  | 'Associated Job Postings'
  | 'Team & Associated Job Postings'
  | 'Team Only Records'
  | 'Created & Ownership'
  | 'Ownership'
  | 'Team & Associated Records'
  | 'Team & Created & Ownership Records'
  | 'Hierarchy Level Access'
  | 'Hierarchy & Reporting Access'
  | 'Cannot edit records';

export type AddAccessScope = 'Allowed to add records' | 'Cannot add records';

export type DeleteAccessScope =
  | 'Delete all records'
  | 'Can delete Created & Team Records'
  | 'Own records'
  | 'Own/Approved/Waiting for Approvals'
  | 'Associated Job Postings'
  | 'Team & Associated Job Postings'
  | 'Team Only Records'
  | 'Created & Ownership'
  | 'Ownership'
  | 'Team & Associated Records'
  | 'Team & Created & Ownership Records'
  | 'Hierarchy Level Access'
  | 'Hierarchy & Reporting Access'
  | 'Cannot delete records';

export type FieldLevelAccessScope =
  | 'None'
  | 'Own Records'
  | 'All Records'
  | 'Associated Job Requisitions'
  | 'Associated Job Postings'
  | 'Team & Created & Assigned To'
  | 'Team Level Access'
  | "Everyone's record"
  | 'Own Notes'
  | 'All Notes';

export interface FieldLevelAccessFieldDef {
  label: string;
  options: FieldLevelAccessScope[];
}

export interface BIReportCrudFlags {
  view: boolean;
  add: boolean;
  edit: boolean;
  export: boolean;
}

export interface AccessControlRule {
  role: string;
  viewAccess: ViewAccessScope;
  editAccess: EditAccessScope;
  addAccess: AddAccessScope;
  deleteAccess: DeleteAccessScope;
  actionPermissions: string[];
  fieldLevelAccess?: Record<string, FieldLevelAccessScope>;
}

export interface SecurityActivityEntry {
  id: string;
  dateTime: string;
  description: string;
  subDetails?: string;
}

export interface SecurityRoleItem {
  id: string;
  name: string;
  description: string;
  userCount: number;
  hasAdminPrivileges: boolean;
  isSystem: boolean;
  status: 'Active' | 'Inactive';
  createdAt: string;
  cloneFrom?: string;
  categories?: string[];
}

export type TeamDataAccessPermission = 'shared' | 'lead_only';

export interface SecurityTeamItem {
  id: string;
  name: string;
  leadName: string;
  leadRole?: string;
  leadEmail: string;
  department: string;
  memberCount: number;
  members?: string[];
  businessUnit: string;
  description?: string;
  dataAccessPermission?: TeamDataAccessPermission;
  allowSubordinateDrilldown?: boolean;
  status: 'Active' | 'Inactive';
}

export type UserDirectoryStatus =
  | 'Active'
  | 'Inactive'
  | 'Deleted'
  | 'Pending Activation'
  | 'Removed From Billing';

export interface SecurityUserItem {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  nickName?: string;
  email: string;
  mobile: string;
  workingLocation?: string;
  dob?: string;
  dateOfJoin?: string;
  timezone?: string;
  ipRestrictions?: string;
  employeeId?: string;
  officeNumber?: string;
  officeExtn?: string;
  directNumber?: string;
  businessUnits?: string[];
  defaultBusinessUnit?: string;
  buAdmin?: string[];
  adminPrivilege?: boolean;
  createReferralEmployee?: boolean;
  ticketingToolAccess?: boolean;
  role: string;
  azureEmailId?: string;
  groups?: string[];
  team: string;
  teams?: string[];
  reportingManager: string;
  autoCreateCommission?: boolean;
  jobBoardEnabled?: boolean;
  status: UserDirectoryStatus;
  lastLogin: string;
  avatarBg: string;
  activities?: SecurityActivityEntry[];
}

export type BIReportPermissionLevel = 'Full Access' | 'View Access' | 'No Access';

export const BI_REPORT_MODULES = [
  'GENERAL REPORTS',
  'JOB POSTINGS',
  'APPLICANTS',
  'CLIENTS',
  'VENDOR',
  'APPLICANT SUBMISSIONS',
  'USER ACTIVITIES',
  'ACTIVITY REPORTS',
  'PLACEMENTS',
  'PIPELINES',
  'ACCESS LOG',
  'INTERVIEWS',
  'EMAIL SYNC',
  'EMAIL MERGES',
  'TALENT BENCH SUBMISSIONS',
  'TEXTTOHIRE REPORTS',
  'TEXTTOHIRE MESSAGES',
  'TASK MANAGER',
  'AUTOMATION LOGS',
  'LEADS',
  'TALENT BENCH INTERVIEWS',
  'AUTO SOURCING',
  'REFERRAL EMPLOYEES',
  'JOB REQUISITIONS',
  'HIERARCHY REPORT',
  'CEIPAL ENGAGE',
  'DOCUMENT MANAGER',
  'DEALS',
  'SMS REPORT',
  'AI AGENTS',
  'AGENTIC AI'
] as const;

export type BIReportModule = (typeof BI_REPORT_MODULES)[number];

export interface ReportAccessItem {
  role: string;
  permissions: Record<BIReportModule, BIReportPermissionLevel>;
  crudPermissions?: Record<BIReportModule, BIReportCrudFlags>;
}

export interface QuickAppsAccessConfig {
  filesModuleRoles: string[];
  targetModuleRoles: string[];
  usersManagementUsers: string[];
  searchStringsListRoles: string[];
  referenceModuleRoles: string[];
  referenceExportRoles: string[];
  taskAssignersMode: 'All Roles' | 'Specific Roles';
  taskAssignersRoles: string[];
  customViewsRoles: string[];
  eFormsModuleRoles: string[];
  candidateRelevancyConfigureRolesAndUsers: string[];
  candidateRelevancySubmissionRolesAndUsers: string[];
}

export const SECURITY_MODULES = [
  'Job Requisition',
  'Job Posting',
  'Applicants',
  'Client',
  'Job Templates',
  'Form Templates',
  'Submissions',
  'Placements',
  'Leads',
  'Talent Pool',
  'Vendors'
] as const;

const REQ_FIELD_OPTIONS: FieldLevelAccessScope[] = [
  'None',
  'Own Records',
  'Associated Job Requisitions',
  'Team & Created & Assigned To',
  'Team Level Access',
  "Everyone's record"
];

const JOB_POSTING_FIELD_OPTIONS: FieldLevelAccessScope[] = [
  'None',
  'Own Records',
  'Associated Job Postings',
  'Team & Created & Assigned To',
  'Team Level Access',
  "Everyone's record"
];

const NOTES_FIELD_OPTIONS: FieldLevelAccessScope[] = ['None', 'Own Notes', 'All Notes'];
const CALL_LOGS_FIELD_OPTIONS: FieldLevelAccessScope[] = ['None', 'Own Records', 'All Records'];
const RATE_FIELD_OPTIONS: FieldLevelAccessScope[] = ['None', 'Own Records', "Everyone's record"];

export const MODULE_FIELD_LEVEL_DEFINITIONS: Record<string, FieldLevelAccessFieldDef[]> = {
  'Job Requisition': [
    { label: 'Client Bill Rate/Salary', options: REQ_FIELD_OPTIONS },
    { label: 'Client', options: REQ_FIELD_OPTIONS },
    { label: 'Client Manager', options: REQ_FIELD_OPTIONS }
  ],
  'Job Posting': [
    { label: 'Client Bill Rate/Salary', options: JOB_POSTING_FIELD_OPTIONS },
    { label: 'Client', options: JOB_POSTING_FIELD_OPTIONS },
    { label: 'Client Manager', options: JOB_POSTING_FIELD_OPTIONS },
    { label: 'Edit Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'Delete Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'Submission Bill Rate', options: RATE_FIELD_OPTIONS },
    { label: 'Submission Pay Rate', options: RATE_FIELD_OPTIONS },
    { label: 'View Notes', options: NOTES_FIELD_OPTIONS }
  ],
  Applicants: [
    { label: 'Edit Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'Delete Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'View Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'View Call Logs', options: CALL_LOGS_FIELD_OPTIONS },
    { label: 'Edit Call Logs', options: CALL_LOGS_FIELD_OPTIONS },
    { label: 'Delete Call Logs', options: CALL_LOGS_FIELD_OPTIONS }
  ],
  Client: [
    { label: 'Edit Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'Delete Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'View Notes', options: NOTES_FIELD_OPTIONS },
    { label: 'View Call Logs', options: CALL_LOGS_FIELD_OPTIONS },
    { label: 'Edit Call Logs', options: CALL_LOGS_FIELD_OPTIONS },
    { label: 'Delete Call Logs', options: CALL_LOGS_FIELD_OPTIONS }
  ],
  'Job Templates': [],
  'Form Templates': [],
  Submissions: [
    { label: 'Bill Rate', options: RATE_FIELD_OPTIONS },
    { label: 'Pay Rate', options: RATE_FIELD_OPTIONS },
    { label: 'Margin %', options: RATE_FIELD_OPTIONS }
  ],
  Placements: [
    { label: 'Start Date Salary', options: RATE_FIELD_OPTIONS },
    { label: 'Billing Rate', options: RATE_FIELD_OPTIONS },
    { label: 'Vendor Commission', options: RATE_FIELD_OPTIONS }
  ],
  Leads: [
    { label: 'Estimated Deal Value', options: REQ_FIELD_OPTIONS },
    { label: 'Decision Maker Phone', options: RATE_FIELD_OPTIONS }
  ],
  'Talent Pool': [
    { label: 'Target Rate', options: RATE_FIELD_OPTIONS },
    { label: 'Work Authorization Doc', options: RATE_FIELD_OPTIONS }
  ],
  Vendors: [
    { label: 'MSA Terms', options: REQ_FIELD_OPTIONS },
    { label: 'Vendor Payment Account', options: RATE_FIELD_OPTIONS }
  ]
};

export const MODULE_FIELD_LEVEL_KEYS: Record<string, string[]> = Object.fromEntries(
  Object.entries(MODULE_FIELD_LEVEL_DEFINITIONS).map(([mod, defs]) => [
    mod,
    defs.map((d) => d.label)
  ])
);

export const ROLE_CATEGORIES = [
  'Recruitment Manager',
  'Sales Manager',
  'Technical Recruiter',
  'Bench Recruiter',
  'Bench Account Manager'
] as const;

export const SECURITY_ROLES: SecurityRoleItem[] = [
  {
    id: 'role-account-mgr',
    name: 'Account Manager',
    description: 'Client relationship management, job intake, and submission margin tracking.',
    userCount: 4,
    hasAdminPrivileges: false,
    isSystem: false,
    status: 'Active',
    createdAt: '2024-02-28',
    cloneFrom: '',
    categories: ['Bench Account Manager', 'Sales Manager']
  },
  {
    id: 'role-admin',
    name: 'Administrator',
    description: 'Admin users have all privileges across organization configurations and modules.',
    userCount: 3,
    hasAdminPrivileges: true,
    isSystem: true,
    status: 'Active',
    createdAt: '2024-01-10',
    cloneFrom: '',
    categories: ['Recruitment Manager', 'Sales Manager']
  },
  {
    id: 'role-cro',
    name: 'CRO',
    description: 'Chief Revenue Officer overseeing global client pipelines, billing margins, and hiring metrics.',
    userCount: 2,
    hasAdminPrivileges: false,
    isSystem: false,
    status: 'Active',
    createdAt: '2024-02-01',
    cloneFrom: 'Account Manager',
    categories: ['Sales Manager']
  },
  {
    id: 'role-cro-hiring',
    name: 'CRO - Hiring Manager',
    description: 'Revenue and strategic hiring governance across delivery teams and accounts.',
    userCount: 0,
    hasAdminPrivileges: false,
    isSystem: false,
    status: 'Active',
    createdAt: '2024-02-10',
    cloneFrom: 'CRO',
    categories: ['Sales Manager', 'Recruitment Manager']
  },
  {
    id: 'role-hiring-mgr',
    name: 'Hiring Manager',
    description: 'Client requisition approvals, candidate shortlisting, and final interview oversight.',
    userCount: 9,
    hasAdminPrivileges: false,
    isSystem: true,
    status: 'Active',
    createdAt: '2024-03-05',
    cloneFrom: '',
    categories: ['Recruitment Manager']
  },
  {
    id: 'role-hr-exec',
    name: 'HR Executive',
    description: 'Onboarding verification, background screening coordination, and employee records.',
    userCount: 0,
    hasAdminPrivileges: false,
    isSystem: false,
    status: 'Active',
    createdAt: '2024-03-08',
    cloneFrom: 'HR Manager',
    categories: ['Technical Recruiter']
  },
  {
    id: 'role-hr-mgr',
    name: 'HR Manager',
    description: 'HR policy oversight, eBoarding secure document access, and compliance approvals.',
    userCount: 4,
    hasAdminPrivileges: false,
    isSystem: true,
    status: 'Active',
    createdAt: '2024-01-15',
    cloneFrom: '',
    categories: ['Recruitment Manager']
  },
  {
    id: 'role-mis',
    name: 'MIS',
    description: 'Operational analytics, scheduled MIS reports, and data integrity verification.',
    userCount: 0,
    hasAdminPrivileges: false,
    isSystem: false,
    status: 'Active',
    createdAt: '2024-03-12',
    cloneFrom: '',
    categories: ['Bench Recruiter']
  },
  {
    id: 'role-payroll-mgr',
    name: 'Payroll Manager',
    description: 'Payroll approvals, commission rules, and contractor billing reconciliations.',
    userCount: 0,
    hasAdminPrivileges: false,
    isSystem: false,
    status: 'Active',
    createdAt: '2024-03-20',
    cloneFrom: '',
    categories: ['Bench Account Manager']
  },
  {
    id: 'role-recruiter',
    name: 'Recruiter',
    description: 'Full candidate lifecycle sourcing, resume screening, and client submissions.',
    userCount: 72,
    hasAdminPrivileges: false,
    isSystem: false,
    status: 'Active',
    createdAt: '2024-01-20',
    cloneFrom: 'Recruiter',
    categories: ['Technical Recruiter', 'Bench Recruiter']
  }
];

export const INITIAL_ACCESS_CONTROL: Record<string, AccessControlRule[]> = {
  'Job Requisition': [
    {
      role: 'SuperAdmin',
      viewAccess: 'View all records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Delete all records',
      actionPermissions: ['Clone', 'Export', 'Archive'],
      fieldLevelAccess: { 'Client Bill Rate/Salary': "Everyone's record", Client: "Everyone's record", 'Client Manager': "Everyone's record" }
    },
    {
      role: 'Account Manager',
      viewAccess: 'Cannot view records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Delete all records',
      actionPermissions: ['Clone'],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'None', Client: 'None', 'Client Manager': 'None' }
    },
    {
      role: 'CRO',
      viewAccess: 'View all records',
      editAccess: 'Own records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export', 'Clone'],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'Own Records', Client: "Everyone's record", 'Client Manager': 'Associated Job Requisitions' }
    },
    {
      role: 'CRO - Hiring Manager',
      viewAccess: 'Cannot view records',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'None', Client: 'None', 'Client Manager': 'None' }
    },
    {
      role: 'Hiring Manager',
      viewAccess: 'Cannot view records',
      editAccess: 'Can edit Created & Team Records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Archive'],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'Team Level Access', Client: 'Team & Created & Assigned To', 'Client Manager': 'Associated Job Requisitions' }
    },
    {
      role: 'HR Executive',
      viewAccess: 'Can view Created & Team Records',
      editAccess: 'Cannot edit records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'None', Client: 'Own Records', 'Client Manager': 'Own Records' }
    },
    {
      role: 'HR Manager',
      viewAccess: 'View all records',
      editAccess: 'Can edit Created & Team Records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'Team Level Access', Client: "Everyone's record", 'Client Manager': "Everyone's record" }
    },
    {
      role: 'MIS',
      viewAccess: 'Cannot view records',
      editAccess: 'Can edit Created & Team Records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export'],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'None', Client: 'Own Records', 'Client Manager': 'None' }
    },
    {
      role: 'Payroll Manager',
      viewAccess: 'View all records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [],
      fieldLevelAccess: { 'Client Bill Rate/Salary': "Everyone's record", Client: "Everyone's record", 'Client Manager': 'Team Level Access' }
    },
    {
      role: 'Recruiter',
      viewAccess: 'Cannot view records',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [],
      fieldLevelAccess: { 'Client Bill Rate/Salary': 'None', Client: 'Associated Job Requisitions', 'Client Manager': 'None' }
    }
  ],
  'Job Posting': [
    {
      role: 'SuperAdmin',
      viewAccess: 'View all records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Delete all records',
      actionPermissions: [
        'Clone', 'Share', 'Profile Share', 'Export', 'Workload', 'Priority', 'Untag',
        'Submit to Job Posting', 'Edit Job Posting Description', 'Quick Submit', 'Linkedin',
        'Adzuna', 'Quikr', 'Tag to Other Job Posting', 'Submit to Other Job Posting'
      ],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': "Everyone's record",
        Client: "Everyone's record",
        'Client Manager': "Everyone's record",
        'Edit Notes': 'All Notes',
        'Delete Notes': 'All Notes',
        'Submission Bill Rate': "Everyone's record",
        'Submission Pay Rate': "Everyone's record",
        'View Notes': 'All Notes'
      }
    },
    {
      role: 'Account Manager',
      viewAccess: 'Team & Associated Job Postings',
      editAccess: 'Team & Associated Job Postings',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Clone', 'Share', 'Export', 'Priority', 'Quick Submit'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'Team Level Access',
        Client: "Everyone's record",
        'Client Manager': "Everyone's record",
        'Edit Notes': 'Own Notes',
        'Delete Notes': 'None',
        'Submission Bill Rate': "Everyone's record",
        'Submission Pay Rate': 'Own Records',
        'View Notes': 'All Notes'
      }
    },
    {
      role: 'CRO',
      viewAccess: 'Team & Associated Job Postings',
      editAccess: 'Team & Associated Job Postings',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [
        'Import Job Posting Postings', 'Macro', 'Indeed', 'Career Jet', 'Post Job Posting Free',
        'Job Posting Parsing', 'Submit to Job Posting', 'GigaJob Posting', 'Glassdoor',
        'TecheJob Postings', 'Mail Merge', 'Reassign', 'Neuvoo', 'Tag to Job Posting',
        'Job Postingcredo', 'Edit Job Posting Description', 'Quick Submit', 'Linkedin',
        'Corp2corp', 'She Job Postings', 'Adzuna', 'Quikr', 'Tag to Other Job Posting',
        'Submit to Other Job Posting'
      ],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'Associated Job Postings',
        Client: "Everyone's record",
        'Client Manager': 'Team & Created & Assigned To',
        'Edit Notes': 'Own Notes',
        'Delete Notes': 'None',
        'Submission Bill Rate': 'Own Records',
        'Submission Pay Rate': 'Own Records',
        'View Notes': 'Own Notes'
      }
    },
    {
      role: 'CRO - Hiring Manager',
      viewAccess: 'Associated Job Postings',
      editAccess: 'Own records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Share', 'Profile Share', 'Quick Submit'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'Own Records',
        Client: 'Associated Job Postings',
        'Client Manager': 'Own Records',
        'Edit Notes': 'Own Notes',
        'Delete Notes': 'None',
        'Submission Bill Rate': 'Own Records',
        'Submission Pay Rate': 'Own Records',
        'View Notes': 'Own Notes'
      }
    },
    {
      role: 'Hiring Manager',
      viewAccess: 'Team & Associated Job Postings',
      editAccess: 'Team & Associated Job Postings',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Clone', 'Share', 'Export', 'Priority', 'Quick Submit'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'Team Level Access',
        Client: 'Team Level Access',
        'Client Manager': 'Team & Created & Assigned To',
        'Edit Notes': 'Own Notes',
        'Delete Notes': 'None',
        'Submission Bill Rate': 'Own Records',
        'Submission Pay Rate': 'Own Records',
        'View Notes': 'All Notes'
      }
    },
    {
      role: 'HR Executive',
      viewAccess: 'Own records',
      editAccess: 'Own records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Submit to Job Posting', 'Quick Submit'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'None',
        Client: 'Own Records',
        'Client Manager': 'Own Records',
        'Edit Notes': 'Own Notes',
        'Delete Notes': 'None',
        'Submission Bill Rate': 'None',
        'Submission Pay Rate': 'None',
        'View Notes': 'Own Notes'
      }
    },
    {
      role: 'HR Manager',
      viewAccess: 'View all records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Clone', 'Share', 'Export', 'Edit Job Posting Description', 'Quick Submit'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'Team Level Access',
        Client: "Everyone's record",
        'Client Manager': "Everyone's record",
        'Edit Notes': 'All Notes',
        'Delete Notes': 'Own Notes',
        'Submission Bill Rate': "Everyone's record",
        'Submission Pay Rate': "Everyone's record",
        'View Notes': 'All Notes'
      }
    },
    {
      role: 'MIS',
      viewAccess: 'View all records',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export', 'Submission/Pipeline Export'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'None',
        Client: "Everyone's record",
        'Client Manager': 'None',
        'Edit Notes': 'None',
        'Delete Notes': 'None',
        'Submission Bill Rate': 'None',
        'Submission Pay Rate': 'None',
        'View Notes': 'All Notes'
      }
    },
    {
      role: 'Payroll Manager',
      viewAccess: 'Own records',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': "Everyone's record",
        Client: "Everyone's record",
        'Client Manager': 'None',
        'Edit Notes': 'None',
        'Delete Notes': 'None',
        'Submission Bill Rate': "Everyone's record",
        'Submission Pay Rate': "Everyone's record",
        'View Notes': 'Own Notes'
      }
    },
    {
      role: 'Recruiter',
      viewAccess: 'Team & Associated Job Postings',
      editAccess: 'Own records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Share', 'Submit to Job Posting', 'Quick Submit', 'Linkedin', 'Tag to Other Job Posting'],
      fieldLevelAccess: {
        'Client Bill Rate/Salary': 'Own Records',
        Client: 'Associated Job Postings',
        'Client Manager': 'Own Records',
        'Edit Notes': 'Own Notes',
        'Delete Notes': 'None',
        'Submission Bill Rate': 'Own Records',
        'Submission Pay Rate': 'Own Records',
        'View Notes': 'Own Notes'
      }
    }
  ],
  Applicants: [
    {
      role: 'SuperAdmin',
      viewAccess: 'View all records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Delete all records',
      actionPermissions: ['Schedule Interview', 'Interview Feedback', 'Profile Status', 'Resume Parsing', 'Applicant Summary', 'Activate Account', 'Export', 'Submit to Client', 'Import Applicants', 'Download Resume', 'Bulk Resume Parsing', 'Macro', 'Send Email', 'Pipeline Status'],
      fieldLevelAccess: { 'Edit Notes': 'All Notes', 'Delete Notes': 'All Notes', 'View Notes': 'All Notes', 'View Call Logs': 'All Records', 'Edit Call Logs': 'All Records', 'Delete Call Logs': 'All Records' }
    },
    {
      role: 'Account Manager',
      viewAccess: 'Team & Associated Records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Schedule Interview', 'Interview Feedback', 'Profile Status', 'Submit to Client', 'Download Resume', 'Send Email', 'Pipeline Status'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'Own Records', 'Delete Call Logs': 'None' }
    },
    {
      role: 'CRO',
      viewAccess: 'View all records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [
        'Schedule Interview', 'Interview Feedback', 'Profile Status', 'Resume Parsing',
        'Applicant Summary', 'Activate Account', 'Submit to Client', 'Import Applicants',
        'Add Interviewer', 'Migrate Applicant', 'Download Resume', 'Bulk Resume Parsing',
        'Macro', 'Applicant Rating', 'Submission Rating', 'Applicant Status', 'Send Email',
        'Pipeline Status', 'Request eForm Details', 'Initiate Feedback Review',
        'Add Document', 'Edit Document', 'Resume Builder', 'Edit Source', 'Remove Tag',
        'Pipeline Interview', 'Request More Details from Applicant', 'Bulk Share Job Posting',
        'Share Job Posting', 'Send Survey'
      ],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'None', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'CRO - Hiring Manager',
      viewAccess: 'Team & Associated Records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Schedule Interview', 'Interview Feedback', 'Download Resume'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'Hiring Manager',
      viewAccess: 'Team & Associated Records',
      editAccess: 'Created & Ownership',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Schedule Interview', 'Interview Feedback', 'Download Resume'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'HR Executive',
      viewAccess: 'View all records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Download Resume', 'Onboarding Documents'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'Own Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'HR Manager',
      viewAccess: 'View all records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export', 'Download Resume', 'Onboarding Documents', 'Send Email'],
      fieldLevelAccess: { 'Edit Notes': 'All Notes', 'Delete Notes': 'Own Notes', 'View Notes': 'All Notes', 'View Call Logs': 'All Records', 'Edit Call Logs': 'Own Records', 'Delete Call Logs': 'None' }
    },
    {
      role: 'MIS',
      viewAccess: 'View all records',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export'],
      fieldLevelAccess: { 'Edit Notes': 'None', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'All Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'Payroll Manager',
      viewAccess: 'Cannot view records',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [],
      fieldLevelAccess: { 'Edit Notes': 'None', 'Delete Notes': 'None', 'View Notes': 'None', 'View Call Logs': 'None', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'Recruiter',
      viewAccess: 'Team & Associated Records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Schedule Interview', 'Submit to Client', 'Download Resume', 'Send Email'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'Own Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'Own Records', 'Delete Call Logs': 'None' }
    }
  ],
  Client: [
    {
      role: 'SuperAdmin',
      viewAccess: 'View all records',
      editAccess: 'Edit all records',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Delete all records',
      actionPermissions: ['Export', 'Hires', 'Snip List', 'Import Clients', 'Blacklist', 'Merge Client', 'Change Ownership', 'Clone Client Contact', 'Notes', 'Requirements', 'Documents', 'Activities', 'Send Survey', 'Add & Edit Client Contacts', 'Financial Approval'],
      fieldLevelAccess: { 'Edit Notes': 'All Notes', 'Delete Notes': 'All Notes', 'View Notes': 'All Notes', 'View Call Logs': 'All Records', 'Edit Call Logs': 'All Records', 'Delete Call Logs': 'All Records' }
    },
    {
      role: 'Account Manager',
      viewAccess: 'Created & Ownership',
      editAccess: 'Created & Ownership',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Send Survey'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'None', 'View Call Logs': 'None', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'CRO',
      viewAccess: 'View all records',
      editAccess: 'Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export', 'Notes', 'Requirements', 'Documents', 'Send Survey'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'CRO - Hiring Manager',
      viewAccess: 'Team & Created & Ownership Records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Notes', 'Requirements'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'Hiring Manager',
      viewAccess: 'Team & Created & Ownership Records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Notes', 'Requirements'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'HR Executive',
      viewAccess: 'Ownership',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: [],
      fieldLevelAccess: { 'Edit Notes': 'None', 'Delete Notes': 'None', 'View Notes': 'Own Notes', 'View Call Logs': 'None', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'HR Manager',
      viewAccess: 'View all records',
      editAccess: 'Created & Ownership',
      addAccess: 'Allowed to add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export', 'Notes', 'Documents'],
      fieldLevelAccess: { 'Edit Notes': 'All Notes', 'Delete Notes': 'Own Notes', 'View Notes': 'All Notes', 'View Call Logs': 'All Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'MIS',
      viewAccess: 'View all records',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Export'],
      fieldLevelAccess: { 'Edit Notes': 'None', 'Delete Notes': 'None', 'View Notes': 'All Notes', 'View Call Logs': 'None', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'Payroll Manager',
      viewAccess: 'Ownership',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Financial Approval'],
      fieldLevelAccess: { 'Edit Notes': 'None', 'Delete Notes': 'None', 'View Notes': 'None', 'View Call Logs': 'None', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    },
    {
      role: 'Recruiter',
      viewAccess: 'Created & Ownership',
      editAccess: 'Cannot edit records',
      addAccess: 'Cannot add records',
      deleteAccess: 'Cannot delete records',
      actionPermissions: ['Notes', 'Requirements'],
      fieldLevelAccess: { 'Edit Notes': 'Own Notes', 'Delete Notes': 'None', 'View Notes': 'Own Notes', 'View Call Logs': 'Own Records', 'Edit Call Logs': 'None', 'Delete Call Logs': 'None' }
    }
  ],
  'Job Templates': [
    { role: 'SuperAdmin', viewAccess: 'View all records', editAccess: 'Edit all records', addAccess: 'Allowed to add records', deleteAccess: 'Delete all records', actionPermissions: ['Clone', 'Export', 'Archive'] },
    { role: 'Account Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Can edit Created & Team Records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Clone'] },
    { role: 'CRO', viewAccess: 'View all records', editAccess: 'Can edit Created & Team Records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Clone', 'Export'] },
    { role: 'CRO - Hiring Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Clone'] },
    { role: 'Hiring Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Clone'] },
    { role: 'HR Executive', viewAccess: 'Own records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: [] },
    { role: 'HR Manager', viewAccess: 'View all records', editAccess: 'Can edit Created & Team Records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Clone', 'Export'] },
    { role: 'MIS', viewAccess: 'View all records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Export'] },
    { role: 'Payroll Manager', viewAccess: 'Cannot view records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: [] },
    { role: 'Recruiter', viewAccess: 'Can view Created & Team Records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Clone'] }
  ],
  'Form Templates': [
    { role: 'SuperAdmin', viewAccess: 'View all records', editAccess: 'Edit all records', addAccess: 'Allowed to add records', deleteAccess: 'Delete all records', actionPermissions: ['Evaluation Template', 'Employment Test', 'Reference Check', 'Survey Template', 'Additional Details'] },
    { role: 'Account Manager', viewAccess: 'View all records', editAccess: 'Edit all records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Evaluation Template', 'Employment Test', 'Reference Check', 'Survey Template', 'Additional Details'] },
    { role: 'CRO', viewAccess: 'View all records', editAccess: 'Edit all records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Evaluation Template', 'Employment Test', 'Reference Check', 'Survey Template', 'Additional Details'] },
    { role: 'CRO - Hiring Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Evaluation Template', 'Reference Check'] },
    { role: 'Hiring Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Evaluation Template', 'Reference Check'] },
    { role: 'HR Executive', viewAccess: 'View all records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Reference Check', 'Survey Template'] },
    { role: 'HR Manager', viewAccess: 'View all records', editAccess: 'Edit all records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Evaluation Template', 'Employment Test', 'Reference Check', 'Survey Template', 'Additional Details'] },
    { role: 'MIS', viewAccess: 'Cannot view records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: [] },
    { role: 'Payroll Manager', viewAccess: 'Cannot view records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: [] },
    { role: 'Recruiter', viewAccess: 'View all records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Evaluation Template', 'Reference Check', 'Survey Template'] }
  ],
  Submissions: [
    { role: 'SuperAdmin', viewAccess: 'View all records', editAccess: 'Edit all records', addAccess: 'Allowed to add records', deleteAccess: 'Delete all records', actionPermissions: ['Export', 'Change Stage', 'Approve Offer', 'Lock Rate'] },
    { role: 'Account Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Edit all records', addAccess: 'Allowed to add records', deleteAccess: 'Delete all records', actionPermissions: ['Export', 'Change Stage', 'Approve Offer'] },
    { role: 'CRO', viewAccess: 'View all records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Export', 'Approve Offer'] },
    { role: 'CRO - Hiring Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Cannot edit records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Change Stage'] },
    { role: 'Hiring Manager', viewAccess: 'Can view Created & Team Records', editAccess: 'Cannot edit records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Change Stage', 'Approve Offer'] },
    { role: 'HR Executive', viewAccess: 'Cannot view records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: [] },
    { role: 'HR Manager', viewAccess: 'View all records', editAccess: 'Can edit Created & Team Records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Change Stage'] },
    { role: 'MIS', viewAccess: 'View all records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Export'] },
    { role: 'Payroll Manager', viewAccess: 'Cannot view records', editAccess: 'Cannot edit records', addAccess: 'Cannot add records', deleteAccess: 'Cannot delete records', actionPermissions: [] },
    { role: 'Recruiter', viewAccess: 'Own records', editAccess: 'Own records', addAccess: 'Allowed to add records', deleteAccess: 'Cannot delete records', actionPermissions: ['Change Stage'] }
  ]
};

export const INITIAL_ACCESS_CONTROL_ACTIVITIES: SecurityActivityEntry[] = [
  {
    id: 'ac-act-1',
    dateTime: '12/11/2026 18:02:54 PM',
    description: 'Access Control has been modified by shraddha.kokane+3@ampcustech.com.',
    subDetails: 'Assigned the [Add System Group] permission for Applicants to the role Recruiter'
  },
  {
    id: 'ac-act-2',
    dateTime: '03/11/2026 16:25:09 PM',
    description: 'Access Control has been modified by shraddha.kokane+3@ampcustech.com.',
    subDetails: 'Assigned the [Add System Group] permission for Applicants to the role Hiring Manager'
  },
  {
    id: 'ac-act-3',
    dateTime: '17/09/2026 16:26:36 PM',
    description: 'Access Control has been modified by shraddha.kokane+3@ampcustech.com.',
    subDetails:
      'Field Permission of Client for module Job Posting to the role of HR Manager has been added.\nField Permission of Client Manager for module Job Posting to the role of HR Manager has been added.'
  },
  {
    id: 'ac-act-4',
    dateTime: '15/09/2026 15:34:37 PM',
    description: 'Access Control has been modified by shraddha.kokane+3@ampcustech.com.',
    subDetails: 'Field Permission of Client Manager for module Job Posting to the role of Hiring Manager has been added.'
  },
  {
    id: 'ac-act-5',
    dateTime: '13/04/2026 17:59:06 PM',
    description: 'Access Control has been modified by gaurav.mishra@ampcustech.com.',
    subDetails: 'Edit permission for Job Posting to the role HR Manager has been changed from [ Team & Associated Jobs ] to [ All Records ].'
  }
];

export const INITIAL_ACCESS_SETTINGS_ACTIVITIES: SecurityActivityEntry[] = [
  {
    id: 'as-act-1',
    dateTime: '18/11/2026 15:12:40 PM',
    description: 'Access Settings updated by shraddha.kokane+3@ampcustech.com.',
    subDetails: 'Personal Contact Groups permissions updated for Account Manager, CRO, Hiring Manager, Recruiter.'
  },
  {
    id: 'as-act-2',
    dateTime: '12/11/2026 11:04:19 AM',
    description: 'Enable Google 2-step Verification modified by Priya Sharma.',
    subDetails: 'Assigned 2-step verification to [Shraddha Kokane, Priya Sharma].'
  }
];

export const ACCESS_SETTINGS_ROLES = [
  'Account Manager',
  'CRO',
  'CRO - Hiring Manager',
  'Hiring Manager',
  'HR Executive',
  'HR Manager',
  'MIS',
  'Payroll Manager',
  'Recruiter'
] as const;

export const JOB_STAKEHOLDER_ROLES = [
  'Recruitment Manager of the Job',
  'Sales Manager of the Job',
  'Primary Recruiter of the Job',
  'AssignedTo for the Job',
  'AccountManager of the Job',
  'Team Bench Account Manager',
  'Team Bench Sales Team members'
] as const;

export interface AccessSettingsState {
  // Contact Groups & Mass Email
  enableContactGroupPermissions: string[];
  enableEmailStatistics: string[];
  deletePersonalContactGroups: string[];
  unsubscribeContactFromGroup: string[];
  subscribeContactFromGroup: string[];
  deleteEmailsFromContactGroups: string[];
  mergeGroups: string[];
  assignRolesToMergedGroups: string[];
  // General Workspace, Tasks & Job Visibility
  tagListVisibility: string[];
  accessDenyCompletedTaskStatus: string[];
  dashboardCompanyStats: string[];
  displayJobReqToCreator: boolean;
  displayJobReqToApprover: boolean;
  hideClientNameOnJobReq: string[];
  defaultViewForInterviewSchedules: boolean;
  changeProfileStatus: string[];
  removeSubmission: string[];
  // Users, Authentication, Dashboards & Quick Access
  eBoardingSecureDocuments: boolean;
  deleteUserNotification: string[];
  enableGoogle2StepVerification: boolean;
  google2StepUsers: string[];
  outlookDesktopSyncUsers: string[];
  createCustomDashboardsUsers: string[];
  bgvDashboardAccessUsers: string[];
  employeeReferralsRoles: string[];
  customEmailTemplateUsers: string[];
  submissionStatusImportUsers: string[];
  // Access Settings for Submission View
  subViewShowAll: string[];
  subViewBasedOnApplicantsSecurity: string[];
  subViewOnlyUser: string[];
  subViewBasedOnJobSecurity: string[];
  // Access Settings for Talent Bench Submissions
  benchShowAll: string[];
  benchShowOnlyUser: string[];
  benchShowTeamAndAssociated: string[];
  // Apps Default Interviews View
  intViewShowAll: string[];
  intViewBasedOnApplicantsSecurity: string[];
  intViewOnlyUser: string[];
  intViewBasedOnJobSecurity: string[];
  // View Permissions for Dashboard and Reports
  reportsHierarchyLevelAccess: string[];
  reportsHierarchyAndReportingAccess: string[];
  // View Permissions for Synced Emails
  emailViewAllUsers: string[];
  emailViewOnlyOwn: string[];
  emailViewOnlyTeam: string[];
  emailNoAccess: string[];
  emailDoNotConsiderInternalMail: boolean;
  // Access for eForms Library
  eFormEditAccess: string[];
  eFormDeleteAccess: string[];
  eFormActiveDeactivateAccess: string[];
}

export const INITIAL_ACCESS_SETTINGS: AccessSettingsState = {
  // Contact Groups & Mass Email
  enableContactGroupPermissions: ['Account Manager', 'CRO', 'Hiring Manager', 'Recruiter'],
  enableEmailStatistics: [],
  deletePersonalContactGroups: [],
  unsubscribeContactFromGroup: [],
  subscribeContactFromGroup: [],
  deleteEmailsFromContactGroups: [],
  mergeGroups: [],
  assignRolesToMergedGroups: [],
  // General Workspace, Tasks & Job Visibility
  tagListVisibility: [],
  accessDenyCompletedTaskStatus: [],
  dashboardCompanyStats: ['Recruiter'],
  displayJobReqToCreator: true,
  displayJobReqToApprover: false,
  hideClientNameOnJobReq: [],
  defaultViewForInterviewSchedules: false,
  changeProfileStatus: [],
  removeSubmission: [],
  // Users, Authentication, Dashboards & Quick Access
  eBoardingSecureDocuments: true,
  deleteUserNotification: ['Priya Sharma'],
  enableGoogle2StepVerification: true,
  google2StepUsers: ['Shraddha Kokane', 'Priya Sharma'],
  outlookDesktopSyncUsers: [],
  createCustomDashboardsUsers: [],
  bgvDashboardAccessUsers: [],
  employeeReferralsRoles: [],
  customEmailTemplateUsers: [],
  submissionStatusImportUsers: [],
  // Access Settings for Submission View
  subViewShowAll: [],
  subViewBasedOnApplicantsSecurity: [],
  subViewOnlyUser: [],
  subViewBasedOnJobSecurity: [],
  // Access Settings for Talent Bench Submissions
  benchShowAll: [],
  benchShowOnlyUser: [],
  benchShowTeamAndAssociated: [],
  // Apps Default Interviews View
  intViewShowAll: [],
  intViewBasedOnApplicantsSecurity: [],
  intViewOnlyUser: [],
  intViewBasedOnJobSecurity: [],
  // View Permissions for Dashboard and Reports
  reportsHierarchyLevelAccess: [],
  reportsHierarchyAndReportingAccess: [],
  // View Permissions for Synced Emails
  emailViewAllUsers: [],
  emailViewOnlyOwn: [],
  emailViewOnlyTeam: [],
  emailNoAccess: [],
  emailDoNotConsiderInternalMail: false,
  // Access for eForms Library
  eFormEditAccess: [],
  eFormDeleteAccess: [],
  eFormActiveDeactivateAccess: []
};

export interface UserFieldRestrictionField {
  id: string;
  label: string;
  mode: 'all' | 'specific';
  roles: string[];
}

export interface UserFieldRestrictionSection {
  id: string;
  title: string;
  fields: UserFieldRestrictionField[];
}

export const INITIAL_USER_FIELD_RESTRICTION_SECTIONS: UserFieldRestrictionSection[] = [
  {
    id: 'job-requisition-job',
    title: 'Job Requisition/Job',
    fields: [
      { id: 'ufr-sales-mgr', label: 'Sales Manager', mode: 'specific', roles: ['Account Manager'] },
      {
        id: 'ufr-rec-mgr',
        label: 'Recruitment Manager',
        mode: 'specific',
        roles: ['Account Manager', 'Administrator', 'CRO - Hiring Manager', 'Hiring Manager', 'Payroll Manager']
      },
      {
        id: 'ufr-acct-mgr',
        label: 'Account Manager',
        mode: 'specific',
        roles: ['Account Manager', 'Administrator', 'Payroll Manager']
      },
      {
        id: 'ufr-assigned-to',
        label: 'Assigned To',
        mode: 'specific',
        roles: ['CRO', 'Hiring Manager', 'HR Manager', 'Recruiter']
      },
      { id: 'ufr-primary-rec', label: 'Primary Recruiter', mode: 'all', roles: [] },
      { id: 'ufr-sec-sales-mgr', label: 'Secondary Sales Manager', mode: 'all', roles: [] },
      { id: 'ufr-sec-rec-mgr', label: 'Secondary Recruitment Manager', mode: 'all', roles: [] }
    ]
  },
  {
    id: 'placements',
    title: 'Placements',
    fields: [
      { id: 'ufr-pl-rec', label: 'Recruiter/Sales Executive', mode: 'all', roles: [] },
      { id: 'ufr-pl-acct', label: 'Account Manager', mode: 'all', roles: [] },
      { id: 'ufr-pl-onb', label: 'Onboarding Owner', mode: 'all', roles: [] },
      { id: 'ufr-pl-prim', label: 'Primary Recruiter', mode: 'all', roles: [] },
      { id: 'ufr-pl-recmgr', label: 'Recruitment Manager', mode: 'all', roles: [] },
      { id: 'ufr-pl-salesmgr', label: 'Sales Manager', mode: 'all', roles: [] },
      { id: 'ufr-pl-secsales', label: 'Secondary Sales Manager', mode: 'all', roles: [] }
    ]
  },
  {
    id: 'talentbench',
    title: 'Talentbench',
    fields: [
      { id: 'ufr-tb-sales', label: 'Sales Team Member', mode: 'all', roles: [] },
      { id: 'ufr-tb-acct', label: 'Account Manager', mode: 'all', roles: [] }
    ]
  },
  {
    id: 'clients',
    title: 'Clients',
    fields: [
      { id: 'ufr-cl-prim', label: 'Primary Owner', mode: 'all', roles: [] },
      { id: 'ufr-cl-owner', label: 'Ownership', mode: 'all', roles: [] }
    ]
  }
];

export const INITIAL_USER_FIELD_RESTRICTION_ACTIVITIES: SecurityActivityEntry[] = [
  {
    id: 'ufr-act-1',
    dateTime: '07/01/2026 17:39:06 PM',
    description: 'Job Requisition/Job',
    subDetails:
      'Recruitment Manager permission has been changed from [Hiring Manager, Administrator, Payroll Manager, CRO - Hiring Manager] to [Hiring Manager, Administrator, Account Manager, Payroll Manager, CRO - Hiring Manager] By Gaurav Ashok Mishra'
  },
  {
    id: 'ufr-act-2',
    dateTime: '20/06/2025 18:05:17 PM',
    description: 'Job Requisition/Job',
    subDetails:
      'Assigned To permission has been changed from [HR Manager, Hiring Manager, Recruiter] to [HR Manager, Hiring Manager, Recruiter, CRO] By Gaurav Ashok Mishra'
  },
  {
    id: 'ufr-act-3',
    dateTime: '08/05/2025 14:15:01 PM',
    description: 'Job Requisition/Job',
    subDetails:
      'Recruitment Manager permission has been changed from [Hiring Manager, Administrator, Payroll Manager] to [Hiring Manager, Administrator, Payroll Manager, CRO - Hiring Manager] By Gaurav Ashok Mishra'
  },
  {
    id: 'ufr-act-4',
    dateTime: '13/09/2024 12:36:12 PM',
    description: 'Job Requisition/Job',
    subDetails:
      'Recruitment Manager permission has been changed from [Hiring Manager, Payroll Manager] to [Hiring Manager, Administrator, Payroll Manager] By Gaurav Ashok Mishra\nAccount Manager permission has been changed from [Account Manager, Payroll Manager] to [Administrator, Account Manager, Payroll Manager] By Gaurav Ashok Mishra'
  }
];

export const INITIAL_USER_FIELD_RESTRICTIONS = [
  { id: 'f-1', key: 'currentCTC', label: 'Current CTC / Salary', module: 'Applicants', visible: true, editable: false, mandatory: false },
  { id: 'f-2', key: 'expectedCTC', label: 'Expected CTC', module: 'Applicants', visible: true, editable: true, mandatory: true },
  { id: 'f-3', key: 'panNumber', label: 'PAN Card Number', module: 'Applicants', visible: false, editable: false, mandatory: false },
  { id: 'f-4', key: 'aadhaarNumber', label: 'Aadhaar Card Number', module: 'Applicants', visible: false, editable: false, mandatory: false },
  { id: 'f-5', key: 'passportNumber', label: 'Passport Number', module: 'Applicants', visible: false, editable: false, mandatory: false },
  { id: 'f-6', key: 'phone', label: 'Mobile Number', module: 'Applicants', visible: true, editable: true, mandatory: true },
  { id: 'f-7', key: 'email', label: 'Email Address', module: 'Applicants', visible: true, editable: true, mandatory: true },
  { id: 'f-8', key: 'noticePeriod', label: 'Notice Period', module: 'Applicants', visible: true, editable: true, mandatory: false },
  { id: 'f-9', key: 'dob', label: 'Date of Birth', module: 'Applicants', visible: true, editable: false, mandatory: true },
  { id: 'f-10', key: 'billRate', label: 'Client Bill Rate', module: 'Job Requisition', visible: false, editable: false, mandatory: false },
  { id: 'f-11', key: 'payRate', label: 'Target Pay Rate', module: 'Job Requisition', visible: true, editable: true, mandatory: true },
  { id: 'f-12', key: 'margin', label: 'Target Gross Margin %', module: 'Job Requisition', visible: false, editable: false, mandatory: false },
  { id: 'f-13', key: 'clientContactPhone', label: 'Client Contact Direct Phone', module: 'Clients', visible: false, editable: false, mandatory: false }
];

export const BUSINESS_UNITS = [
  'Ampcus Tech Pvt Ltd.',
  'Ampcus Tech Inc',
  'Global Talent Reach'
] as const;

export const TEAM_HIERARCHY_USER_POOL: string[] = [
  'Shreeya Gaikwad',
  'Neha Hatole',
  'Jafar Khan',
  'Akshay Shinde',
  'Dattatray Pimparkar',
  'Priya Shelke',
  'Pritesh Bodke',
  'Rutuja Mayekar',
  'Abhishek Bhalerao',
  'Akansh Malaviya',
  'Ganesh Kshirsagar',
  'Pranita Jagtap',
  'Anandi Pai',
  'Darshan Kulkarni',
  'Devyani Zadgaonkar',
  'Ganesh Godse',
  'Gaurav Mahadik',
  'Mayuri Rokade',
  'MIS',
  'Onboarding',
  'Sachin Wadeyar',
  'Srikanth Rao',
  'Samimahmad Khan',
  'Sonali Naik',
  'Pooja Sasane',
  'Shreya Kulal',
  'Ravindra Karella'
];

export const INITIAL_TEAMS: SecurityTeamItem[] = [
  {
    id: 'team-1',
    name: 'Anandi Nashik 2',
    leadName: 'Anandi Pai',
    leadRole: 'Account Manager',
    leadEmail: 'anandi.pai@ampcustech.com',
    department: 'Enterprise Recruitment',
    memberCount: 4,
    members: ['Abhishek Bhalerao', 'Akansh Malaviya', 'Ganesh Kshirsagar', 'Pranita Jagtap'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'Nashik Delivery Cluster 2',
    dataAccessPermission: 'shared',
    allowSubordinateDrilldown: false,
    status: 'Active'
  },
  {
    id: 'team-2',
    name: 'Nashik Darshan Kulkarni',
    leadName: 'Darshan Kulkarni',
    leadRole: 'Hiring Manager',
    leadEmail: 'darshan.k@ampcustech.com',
    department: 'Enterprise Recruitment',
    memberCount: 4,
    members: ['Sonali Naik', 'Pooja Sasane', 'Mayuri Rokade', 'Ravindra Karella'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'Nashik Delivery Operations',
    dataAccessPermission: 'shared',
    allowSubordinateDrilldown: true,
    status: 'Active'
  },
  {
    id: 'team-3',
    name: 'Srikant Rao',
    leadName: 'Srikanth Rao',
    leadRole: 'Hiring Manager',
    leadEmail: 'srikanth.rao@ampcustech.com',
    department: 'Domestic IT',
    memberCount: 1,
    members: ['Jafar Khan'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'South Region Sourcing',
    dataAccessPermission: 'lead_only',
    allowSubordinateDrilldown: false,
    status: 'Active'
  },
  {
    id: 'team-4',
    name: 'Sachin Wadeyar',
    leadName: 'Sachin Wadeyar',
    leadRole: 'CRO',
    leadEmail: 'sachin.w@ampcustech.com',
    department: 'Executive Search',
    memberCount: 3,
    members: ['Ganesh Godse', 'Onboarding', 'Shreya Kulal'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'Executive & Client Escalations',
    dataAccessPermission: 'shared',
    allowSubordinateDrilldown: true,
    status: 'Active'
  },
  {
    id: 'team-5',
    name: 'Ch Sambhaji Nagar',
    leadName: 'Darshan Kulkarni',
    leadRole: 'Hiring Manager',
    leadEmail: 'darshan.k@ampcustech.com',
    department: 'Domestic IT',
    memberCount: 31,
    members: ['Shreeya Gaikwad', 'Neha Hatole', 'Akshay Shinde', 'Dattatray Pimparkar'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'Chhatrapati Sambhaji Nagar Delivery Team',
    dataAccessPermission: 'shared',
    allowSubordinateDrilldown: true,
    status: 'Active'
  },
  {
    id: 'team-6',
    name: 'Anandi Thane',
    leadName: 'Anandi Pai',
    leadRole: 'Account Manager',
    leadEmail: 'anandi.pai@ampcustech.com',
    department: 'Financial Services',
    memberCount: 1,
    members: ['Priya Shelke'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'Thane Hub',
    dataAccessPermission: 'shared',
    allowSubordinateDrilldown: false,
    status: 'Active'
  },
  {
    id: 'team-7',
    name: 'Anandi Nashik 1',
    leadName: 'Samimahmad Khan',
    leadRole: 'Hiring Manager',
    leadEmail: 'samimahmad.khan@ampcustech.com',
    department: 'Enterprise Recruitment',
    memberCount: 16,
    members: ['Pritesh Bodke', 'Rutuja Mayekar', 'Shreya Kulal'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'Nashik Delivery Cluster 1',
    dataAccessPermission: 'shared',
    allowSubordinateDrilldown: true,
    status: 'Active'
  },
  {
    id: 'team-8',
    name: 'Gaurav Mahadik',
    leadName: 'Gaurav Mahadik',
    leadRole: 'Hiring Manager',
    leadEmail: 'gaurav.mahadik@ampcustech.com',
    department: 'Healthcare RPO',
    memberCount: 18,
    members: ['Shreeya Gaikwad', 'Akshay Shinde', 'Neha Hatole'],
    businessUnit: 'Ampcus Tech Pvt Ltd.',
    description: 'West Zone Healthcare & IT',
    dataAccessPermission: 'shared',
    allowSubordinateDrilldown: false,
    status: 'Active'
  }
];

export const INITIAL_TEAM_ACTIVITIES: SecurityActivityEntry[] = [
  {
    id: 'team-act-1',
    dateTime: '17/11/2026 14:47:22 PM',
    description: 'Team [Anandi Nashik 2 ] Created by Shraddha Kokane.'
  },
  {
    id: 'team-act-2',
    dateTime: '17/11/2026 14:46:15 PM',
    description: 'Team [Nashik Darshan Kulkarni] is modified by [Shraddha Kokane].',
    subDetails: 'Team members changed from [Anjali Garud,Rutuja Tayade,Prachi Pawar,Aliza Shaikh,Tripty Singh] to [Anjali Garud,Rutuja Tayade,Aliza Shaikh,Tripty Singh].'
  },
  {
    id: 'team-act-3',
    dateTime: '02/11/2026 17:34:21 PM',
    description: 'Team [Neelam Gujrathi] Deleted by Shraddha Kokane.'
  },
  {
    id: 'team-act-4',
    dateTime: '02/11/2026 17:34:07 PM',
    description: 'Team [Anandi Nashik 2] Deleted by Shraddha Kokane.'
  },
  {
    id: 'team-act-5',
    dateTime: '02/11/2026 17:22:16 PM',
    description: 'Team [Anandi Nashik 2 ] Created by Shraddha Kokane.'
  },
  {
    id: 'team-act-6',
    dateTime: '02/11/2026 17:20:50 PM',
    description: 'Team [Anandi Nashik 1] is modified by [Shraddha Kokane].',
    subDetails: 'Team Name Changed from Anandi Nashik to [Anandi Nashik 1] by Shraddha Kokane.'
  }
];

export const USER_WORKING_LOCATIONS = [
  'Nashik',
  'Pune',
  'Thane',
  'Chhatrapati Sambhaji Nagar',
  'Chantilly, VA',
  'Remote'
] as const;

export const USER_TIMEZONES = [
  '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
  '(UTC-05:00) Eastern Time (US & Canada)',
  '(UTC-06:00) Central Time (US & Canada)',
  '(UTC-08:00) Pacific Time (US & Canada)',
  '(UTC+00:00) Coordinated Universal Time'
] as const;

export const USER_IP_RESTRICTION_OPTIONS = [
  'No Restriction',
  'Restrict to Office IPs',
  'Custom IP Whitelist'
] as const;

export const USER_GROUPS = [
  'Administrators',
  'Hiring Managers',
  'HR Managers',
  'Technical Recruiters'
] as const;

export const INITIAL_SECURITY_USERS: SecurityUserItem[] = [
  {
    id: 'u-1',
    firstName: 'Ganesh',
    middleName: '',
    lastName: 'Godse',
    nickName: 'Ganesh',
    name: 'Ganesh Godse',
    email: 'ganesh.godse@ampcustech.com',
    mobile: '+91 9423022506',
    workingLocation: 'Nashik',
    dob: '',
    dateOfJoin: '02/11/2026',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    employeeId: 'AMP-1042',
    officeNumber: '',
    officeExtn: '',
    directNumber: '',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    createReferralEmployee: false,
    ticketingToolAccess: true,
    role: 'Recruiter',
    azureEmailId: '',
    groups: ['Technical Recruiters'],
    team: 'Sachin Wadeyar',
    teams: ['Sachin Wadeyar'],
    reportingManager: 'Sachin Wadeyar',
    autoCreateCommission: false,
    jobBoardEnabled: true,
    status: 'Active',
    lastLogin: '2026-11-24 12:15',
    avatarBg: '#0EA5E9',
    activities: [
      { id: 'ua-1', dateTime: '12/11/2026 18:08:32', description: 'The password has been set successfully.\nby ganesh.godse@ampcustech.com.' },
      { id: 'ua-2', dateTime: '12/11/2026 18:07:24', description: "Password recovery process initiated via 'Forgot Password' requested\nby ganesh.godse@ampcustech.com." },
      { id: 'ua-3', dateTime: '09/11/2026 15:34:06', description: 'The password has been set successfully.\nby ganesh.godse@ampcustech.com.' },
      { id: 'ua-4', dateTime: '09/11/2026 15:33:39', description: 'Requested for reset password\nby ganesh.godse@ampcustech.com.' },
      { id: 'ua-5', dateTime: '09/11/2026 14:36:58', description: 'The password has been set successfully.\nby ganesh.godse@ampcustech.com.' },
      { id: 'ua-6', dateTime: '09/11/2026 15:22:20', description: 'Profile has been created\nby shraddha.kokane+3@ampcustech.com.' }
    ]
  },
  {
    id: 'u-2',
    firstName: 'Sonali',
    lastName: 'Naik',
    nickName: 'Sonali',
    name: 'Sonali Naik',
    email: 'sonali.naik@ampcustech.com',
    mobile: '+91 9823011224',
    dateOfJoin: '14/06/2025',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    createReferralEmployee: false,
    ticketingToolAccess: true,
    role: 'Recruiter',
    groups: ['Technical Recruiters'],
    team: 'Nashik Darshan Kulkarni',
    teams: ['Nashik Darshan Kulkarni'],
    reportingManager: 'Darshan Kulkarni',
    autoCreateCommission: true,
    jobBoardEnabled: true,
    status: 'Active',
    lastLogin: '2026-11-24 13:42',
    avatarBg: '#6366F1'
  },
  {
    id: 'u-3',
    firstName: 'Pooja',
    lastName: 'Sasane',
    nickName: 'Pooja',
    name: 'Pooja Sasane',
    email: 'pooja.sasane@ampcustech.com',
    mobile: '+91 9822334455',
    dateOfJoin: '19/08/2025',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    ticketingToolAccess: false,
    role: 'Recruiter',
    team: 'Nashik Darshan Kulkarni',
    teams: ['Nashik Darshan Kulkarni'],
    reportingManager: 'Darshan Kulkarni',
    jobBoardEnabled: true,
    status: 'Active',
    lastLogin: '2026-11-24 11:20',
    avatarBg: '#10B981'
  },
  {
    id: 'u-4',
    firstName: 'Mayuri',
    lastName: 'Rokade',
    nickName: 'Mayuri',
    name: 'Mayuri Rokade',
    email: 'mayuri.rokade@ampcustech.com',
    mobile: '+91 9765443322',
    dateOfJoin: '01/03/2025',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    ticketingToolAccess: true,
    role: 'Recruiter',
    team: 'Nashik Darshan Kulkarni',
    teams: ['Nashik Darshan Kulkarni'],
    reportingManager: 'Darshan Kulkarni',
    jobBoardEnabled: true,
    status: 'Active',
    lastLogin: '2026-11-24 09:30',
    avatarBg: '#F59E0B'
  },
  {
    id: 'u-5',
    firstName: 'Shreya',
    lastName: 'Kulal',
    nickName: 'Shreya',
    name: 'Shreya Kulal',
    email: 'shreya.kulal+1@ampcustech.com',
    mobile: '+91 9123456780',
    dateOfJoin: '12/01/2026',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    ticketingToolAccess: true,
    role: 'Recruiter',
    team: 'Anandi Nashik 1',
    teams: ['Anandi Nashik 1'],
    reportingManager: 'Anandi Pai',
    jobBoardEnabled: true,
    status: 'Active',
    lastLogin: '2026-11-23 18:45',
    avatarBg: '#EC4899'
  },
  {
    id: 'u-6',
    firstName: 'Onboarding',
    lastName: 'Desk',
    nickName: 'Onboarding',
    name: 'Onboarding',
    email: 'onboarding@ampcustech.com',
    mobile: '+91 9123456789',
    dateOfJoin: '05/04/2024',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    ticketingToolAccess: true,
    role: 'HR Manager',
    groups: ['HR Managers'],
    team: 'Sachin Wadeyar',
    teams: ['Sachin Wadeyar'],
    reportingManager: 'Sachin Wadeyar',
    jobBoardEnabled: false,
    status: 'Active',
    lastLogin: '2026-11-24 13:05',
    avatarBg: '#8B5CF6'
  },
  {
    id: 'u-7',
    firstName: 'Ravindra',
    lastName: 'Karella',
    nickName: 'Ravindra',
    name: 'Ravindra Karella',
    email: 'ravindra.karella@ampcustech.com',
    mobile: '+91 9876543211',
    dateOfJoin: '10/07/2024',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    ticketingToolAccess: true,
    role: 'Hiring Manager',
    groups: ['Hiring Managers'],
    team: 'Nashik Darshan Kulkarni',
    teams: ['Nashik Darshan Kulkarni'],
    reportingManager: 'Anandi Pai',
    jobBoardEnabled: true,
    status: 'Active',
    lastLogin: '2026-11-23 17:10',
    avatarBg: '#14B8A6'
  },
  {
    id: 'u-8',
    firstName: 'Shraddha',
    lastName: 'Kokane',
    nickName: 'Shraddha',
    name: 'Shraddha Kokane',
    email: 'shraddha.kokane+3@ampcustech.com',
    mobile: '+91 9876501122',
    dateOfJoin: '01/01/2024',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.', 'Ampcus Tech Inc'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: ['Ampcus Tech Pvt Ltd.'],
    adminPrivilege: true,
    ticketingToolAccess: true,
    role: 'Administrator',
    groups: ['Administrators'],
    team: 'Sachin Wadeyar',
    teams: ['Sachin Wadeyar'],
    reportingManager: 'Priya Sharma',
    jobBoardEnabled: true,
    status: 'Active',
    lastLogin: '2026-11-24 14:20',
    avatarBg: '#2563EB'
  },
  {
    id: 'u-9',
    firstName: 'Amitabh',
    lastName: 'Verma',
    nickName: 'Amitabh',
    name: 'Amitabh Verma',
    email: 'amitabh.v@ampcustech.com',
    mobile: '+91 9876543210',
    dateOfJoin: '18/05/2023',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    role: 'Recruiter',
    team: 'Gaurav Mahadik',
    teams: ['Gaurav Mahadik'],
    reportingManager: 'Anandi Pai',
    jobBoardEnabled: false,
    status: 'Inactive',
    lastLogin: '2026-10-12 16:00',
    avatarBg: '#64748B'
  },
  {
    id: 'u-10',
    firstName: 'Devyani',
    lastName: 'Zadgaonkar',
    nickName: 'Devyani',
    name: 'Devyani Zadgaonkar',
    email: 'devyani.z@ampcustech.com',
    mobile: '+91 9823445511',
    dateOfJoin: '20/11/2026',
    timezone: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
    ipRestrictions: 'No Restriction',
    businessUnits: ['Ampcus Tech Pvt Ltd.'],
    defaultBusinessUnit: 'Ampcus Tech Pvt Ltd.',
    buAdmin: [],
    adminPrivilege: false,
    role: 'Recruiter',
    team: 'Unassigned',
    teams: [],
    reportingManager: 'Darshan Kulkarni',
    jobBoardEnabled: false,
    status: 'Pending Activation',
    lastLogin: 'Never logged in',
    avatarBg: '#7C3AED'
  }
];

export const INITIAL_ROLE_ACTIVITIES: SecurityActivityEntry[] = [
  {
    id: 'role-act-1',
    dateTime: '12/11/2026 15:10:02 PM',
    description: 'Role "Recruiter" category preferences updated by shraddha.kokane+3@ampcustech.com.',
    subDetails: 'Selected categories: Technical Recruiter, Bench Recruiter'
  },
  {
    id: 'role-act-2',
    dateTime: '08/10/2026 11:42:19 AM',
    description: 'Role "CRO - Hiring Manager" cloned from "CRO" by Administrator.',
    subDetails: 'Initial access control baseline inherited.'
  }
];

export const INITIAL_QUICK_APPS_ACTIVITIES: SecurityActivityEntry[] = [
  {
    id: 'qa-act-1',
    dateTime: '21/10/2024 19:43:19 PM',
    description: 'Send Notifications if Applicants are Tagged has been modified by Sachin Wadeyar.',
    subDetails:
      'Send Notifications if Applicants are Tagged has been modified from [Enabled] to [Disabled]\nApplicant Submission Notification has been modified by Sachin Wadeyar.\nApplicant Submission Notification has been modified from [Recruitment Manager] to [Recruitment Manager,Account Manager]'
  },
  {
    id: 'qa-act-2',
    dateTime: '12/09/2024 23:08:38 PM',
    description: 'Quick Apps Access Config permission has been modified by Sachin Wadeyar.',
    subDetails:
      'Custom Views Access has been changed from [Account Manager,Hiring Manager,HR Executive,HR Manager,Payroll Manager,Recruiter] to [Recruiter]'
  },
  {
    id: 'qa-act-3',
    dateTime: '12/09/2024 23:05:28 PM',
    description: 'Quick Apps Access Config permission has been modified by Sachin Wadeyar.',
    subDetails:
      'Custom Views Access has been changed from [Recruiter] to [Account Manager,Hiring Manager,HR Executive,HR Manager,Payroll Manager,Recruiter]'
  },
  {
    id: 'qa-act-4',
    dateTime: '12/09/2024 23:03:19 PM',
    description: 'Quick Apps Access Config permission has been modified by Sachin Wadeyar.',
    subDetails: 'Custom Views Access has been changed from [] to [Recruiter]'
  },
  {
    id: 'qa-act-5',
    dateTime: '02/09/2024 14:15:10 PM',
    description: 'Apply with Resume Library Notification has been modified by Sachin Wadeyar.',
    subDetails: 'Apply with Resume Library Notification has been changed from [Enabled] to [Disabled]'
  }
];

const buildReportPermissions = (
  defaultLevel: BIReportPermissionLevel,
  overrides: Partial<Record<BIReportModule, BIReportPermissionLevel>> = {}
): Record<BIReportModule, BIReportPermissionLevel> => {
  const result = {} as Record<BIReportModule, BIReportPermissionLevel>;
  for (const mod of BI_REPORT_MODULES) {
    result[mod] = overrides[mod] ?? defaultLevel;
  }
  return result;
};

export const INITIAL_REPORTS_ACCESS: ReportAccessItem[] = [
  {
    role: 'HR Manager',
    permissions: buildReportPermissions('Full Access', {
      'AGENTIC AI': 'No Access'
    })
  },
  {
    role: 'Hiring Manager',
    permissions: buildReportPermissions('Full Access', {
      'CEIPAL ENGAGE': 'No Access',
      DEALS: 'No Access',
      'SMS REPORT': 'No Access',
      'AI AGENTS': 'No Access',
      'AGENTIC AI': 'No Access'
    })
  },
  {
    role: 'Recruiter',
    permissions: buildReportPermissions('No Access', {
      'GENERAL REPORTS': 'View Access',
      'JOB POSTINGS': 'View Access',
      APPLICANTS: 'View Access',
      'APPLICANT SUBMISSIONS': 'View Access',
      'USER ACTIVITIES': 'View Access',
      PIPELINES: 'View Access',
      INTERVIEWS: 'View Access'
    })
  },
  {
    role: 'HR Executive',
    permissions: buildReportPermissions('No Access', {
      'GENERAL REPORTS': 'View Access'
    })
  },
  {
    role: 'Account Manager',
    permissions: buildReportPermissions('Full Access', {
      'CEIPAL ENGAGE': 'No Access',
      DEALS: 'No Access',
      'SMS REPORT': 'No Access',
      'AI AGENTS': 'No Access',
      'AGENTIC AI': 'No Access'
    })
  },
  {
    role: 'Payroll Manager',
    permissions: buildReportPermissions('No Access', {
      'GENERAL REPORTS': 'View Access'
    })
  },
  {
    role: 'CRO',
    permissions: buildReportPermissions('No Access', {
      'GENERAL REPORTS': 'View Access'
    })
  },
  {
    role: 'CRO - Hiring Manager',
    permissions: buildReportPermissions('Full Access', {
      'AI AGENTS': 'No Access',
      'AGENTIC AI': 'No Access'
    })
  },
  {
    role: 'MIS',
    permissions: buildReportPermissions('Full Access', {
      'USER ACTIVITIES': 'View Access',
      'AI AGENTS': 'No Access',
      'AGENTIC AI': 'No Access'
    })
  }
];

export const INITIAL_QUICK_APPS_CONFIG: QuickAppsAccessConfig = {
  filesModuleRoles: [],
  targetModuleRoles: [],
  usersManagementUsers: [],
  searchStringsListRoles: [],
  referenceModuleRoles: [],
  referenceExportRoles: [],
  taskAssignersMode: 'All Roles',
  taskAssignersRoles: [],
  customViewsRoles: ['Recruiter'],
  eFormsModuleRoles: [],
  candidateRelevancyConfigureRolesAndUsers: [],
  candidateRelevancySubmissionRolesAndUsers: []
};

export interface ImportHistoryItem {
  id: string;
  importedOn: string;
  importedBy: string;
  moduleName: string;
  importedFile: string;
  addedRecords: number;
  updatedRecords: number;
  skippedRecords: number;
  status: 'Completed' | 'Failed' | 'In Progress';
}

export interface ModuleExportHistoryItem {
  id: string;
  exportedOn: string;
  exportedBy: string;
  moduleName: string;
  recordsExported: number;
}

export interface ReportsExportHistoryItem {
  id: string;
  exportedOn: string;
  exportedBy: string;
  moduleName: string;
  reportName: string;
  exportType: 'From Automation' | 'Manual Export';
}

export const INITIAL_IMPORT_HISTORY: ImportHistoryItem[] = [
  { id: 'imp-1', importedOn: '01/07/2024 18:20:51', importedBy: 'Sachin Wadeyar', moduleName: 'Job Posting', importedFile: 'JobsList1719837906.xlsx', addedRecords: 1, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-2', importedOn: '01/07/2024 15:13:44', importedBy: 'Sachin Wadeyar', moduleName: 'Job Posting', importedFile: 'UST_JobsList1719824136.xlsx', addedRecords: 49, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-3', importedOn: '01/07/2024 15:10:12', importedBy: 'Sachin Wadeyar', moduleName: 'Job Posting', importedFile: 'Pronoesis_JobsList1719824614.xlsx', addedRecords: 11, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-4', importedOn: '01/07/2024 15:05:31', importedBy: 'Sachin Wadeyar', moduleName: 'Job Posting', importedFile: 'J & J_JobsList1719823599.xlsx', addedRecords: 106, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-5', importedOn: '01/07/2024 12:54:12', importedBy: 'Sachin Wadeyar', moduleName: 'Job Posting', importedFile: 'Sompo_JobsList1719818274.xlsx', addedRecords: 19, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-6', importedOn: '01/07/2024 12:37:19', importedBy: 'Sachin Wadeyar', moduleName: 'Job Posting', importedFile: 'JPMC_34_30dys_exportjbs.xlsx', addedRecords: 34, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-7', importedOn: '12/06/2024 16:46:13', importedBy: 'Sachin Wadeyar', moduleName: 'Client Contacts', importedFile: 'Copy of clients_contact_import_template (1) (1).xlsx', addedRecords: 4, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-8', importedOn: '12/06/2024 16:44:19', importedBy: 'Sachin Wadeyar', moduleName: 'Clients', importedFile: 'Copy of clients_import_template (17) (002).xlsx', addedRecords: 5, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-9', importedOn: '12/06/2024 16:42:07', importedBy: 'Sachin Wadeyar', moduleName: 'Client Contacts', importedFile: 'Clients_contact_import_template - Protectt.AI.xlsx', addedRecords: 0, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-10', importedOn: '12/06/2024 16:34:09', importedBy: 'Sachin Wadeyar', moduleName: 'Client Contacts', importedFile: 'Clients_contact_import_template - Protectt.AI.xlsx', addedRecords: 0, updatedRecords: 0, skippedRecords: 0, status: 'Completed' },
  { id: 'imp-11', importedOn: '12/06/2024 16:31:52', importedBy: 'Sachin Wadeyar', moduleName: 'Clients', importedFile: 'Copy of clients_import_template - Protectt.AI.xlsx', addedRecords: 2, updatedRecords: 0, skippedRecords: 0, status: 'Completed' }
];

export const INITIAL_MODULE_EXPORT_HISTORY: ModuleExportHistoryItem[] = [
  { id: 'mexp-1', exportedOn: '21/08/2026 15:28:36', exportedBy: 'MIS', moduleName: 'Placements', recordsExported: 89 },
  { id: 'mexp-2', exportedOn: '03/06/2026 14:59:26', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Job Posting', recordsExported: 43 },
  { id: 'mexp-3', exportedOn: '28/05/2026 10:34:31', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Clients', recordsExported: 91 },
  { id: 'mexp-4', exportedOn: '26/05/2026 13:11:37', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Job Posting', recordsExported: 42 },
  { id: 'mexp-5', exportedOn: '20/05/2026 19:00:37', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Clients', recordsExported: 43 },
  { id: 'mexp-6', exportedOn: '19/05/2026 11:11:41', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Job Posting', recordsExported: 40 },
  { id: 'mexp-7', exportedOn: '19/05/2026 11:10:35', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Job Posting', recordsExported: 40 },
  { id: 'mexp-8', exportedOn: '28/04/2026 14:14:51', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Job Posting', recordsExported: 37 },
  { id: 'mexp-9', exportedOn: '15/04/2026 16:31:57', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Job Posting', recordsExported: 28 },
  { id: 'mexp-10', exportedOn: '14/04/2026 14:19:32', exportedBy: 'Gaurav Ashok Mishra', moduleName: 'Job Posting', recordsExported: 28 },
  { id: 'mexp-11', exportedOn: '10/04/2026 09:45:12', exportedBy: 'Priya Sharma', moduleName: 'Applicants', recordsExported: 120 },
  { id: 'mexp-12', exportedOn: '02/04/2026 17:12:04', exportedBy: 'Shraddha Kokane', moduleName: 'Submissions', recordsExported: 64 }
];

export const INITIAL_REPORTS_EXPORT_HISTORY: ReportsExportHistoryItem[] = [
  { id: 'rexp-1', exportedOn: '21/11/2026 06:02:14', exportedBy: 'MIS', moduleName: 'Placements', reportName: 'Start List MIS - Schedule Rpt', exportType: 'From Automation' },
  { id: 'rexp-2', exportedOn: '21/11/2026 02:30:41', exportedBy: 'MIS', moduleName: 'Placements', reportName: 'Start List MIS - Schedule Rpt', exportType: 'From Automation' },
  { id: 'rexp-3', exportedOn: '20/11/2026 23:30:19', exportedBy: 'MIS', moduleName: 'Placements', reportName: 'Start List MIS - Schedule Rpt', exportType: 'From Automation' },
  { id: 'rexp-4', exportedOn: '20/11/2026 22:00:36', exportedBy: 'MIS', moduleName: 'User Activities', reportName: 'User List - MIS Rpt', exportType: 'From Automation' },
  { id: 'rexp-5', exportedOn: '20/11/2026 09:31:29', exportedBy: 'Rajlaxmi Attarde', moduleName: 'Placements', reportName: 'In-house Recruitment Not Joined (Today)', exportType: 'From Automation' },
  { id: 'rexp-6', exportedOn: '20/11/2026 09:31:28', exportedBy: 'Rajlaxmi Attarde', moduleName: 'Placements', reportName: 'In-house Recruitment Placement Report (Today)', exportType: 'From Automation' },
  { id: 'rexp-7', exportedOn: '20/11/2026 09:31:28', exportedBy: 'Davinder Saini', moduleName: 'Placements', reportName: 'In-house Recruitment Not Joined (Today)', exportType: 'From Automation' },
  { id: 'rexp-8', exportedOn: '20/11/2026 09:31:28', exportedBy: 'Nilofer Galhate', moduleName: 'Placements', reportName: 'In-house Recruitment Not Joined (Today)', exportType: 'From Automation' },
  { id: 'rexp-9', exportedOn: '20/11/2026 09:31:27', exportedBy: 'Nilofer Galhate', moduleName: 'Interviews', reportName: 'In-house Recruitment Interview Report (Today)', exportType: 'From Automation' },
  { id: 'rexp-10', exportedOn: '20/11/2026 09:31:27', exportedBy: 'Rajlaxmi Attarde', moduleName: 'Interviews', reportName: 'In-house Recruitment Interview Report (Today)', exportType: 'From Automation' },
  { id: 'rexp-11', exportedOn: '19/11/2026 16:40:10', exportedBy: 'Priya Sharma', moduleName: 'Job Posting', reportName: 'Open Requisitions Summary Report', exportType: 'Manual Export' }
];

// ---------------------------------------------------------------------------
// 9. Jobseekers (Career Portal Registrants)
// ---------------------------------------------------------------------------

export type JobSeekerPortalStatus = 'Active' | 'Inactive' | 'Confirmation Pending';

export interface JobSeekerPortalAccount {
  id: string;
  name: string;
  email: string;
  lastLoggedOn: string;
  status: JobSeekerPortalStatus;
  isLocked: boolean;
}

export const INITIAL_JOB_SEEKERS: JobSeekerPortalAccount[] = [
  { id: 'js-1', name: 'Manish Dahake', email: 'dahakemanish50@gmail.com', lastLoggedOn: 'N/A', status: 'Confirmation Pending', isLocked: false },
  { id: 'js-2', name: 'Pendhari Aniket', email: 'aniketpen8478@gmail.com', lastLoggedOn: 'N/A', status: 'Active', isLocked: false },
  { id: 'js-3', name: 'Rushikesh Desale', email: 'desalerushi2024@gmail.com', lastLoggedOn: 'N/A', status: 'Confirmation Pending', isLocked: false },
  { id: 'js-4', name: 'Nimisha Sivanesan', email: 'nimisha.sivanesan@gmail.com', lastLoggedOn: 'N/A', status: 'Confirmation Pending', isLocked: false },
  { id: 'js-5', name: 'Dhanraj Ravindra Kadam', email: 'drkadam077@gmail.com', lastLoggedOn: 'N/A', status: 'Confirmation Pending', isLocked: false },
  { id: 'js-6', name: 'Dhanraj Kadam', email: 'drkadam04@gmail.com', lastLoggedOn: 'N/A', status: 'Confirmation Pending', isLocked: false },
  { id: 'js-7', name: 'Vaishnavi Arjun Kanade', email: 'vaishnavikanade1525@gmail.com', lastLoggedOn: '18/11/2026 14:22:08', status: 'Active', isLocked: false },
  { id: 'js-8', name: 'Rahuul Pawar', email: 'rahuulpawar9@gmail.com', lastLoggedOn: '15/11/2026 09:41:50', status: 'Active', isLocked: false },
  { id: 'js-9', name: 'Rahul Metre', email: 'rahulmetre03@gmail.com', lastLoggedOn: '12/11/2026 17:15:32', status: 'Active', isLocked: false },
  { id: 'js-10', name: 'Sneha Kulkarni', email: 'sneha.kulkarni@outlook.com', lastLoggedOn: '10/11/2026 11:04:19', status: 'Inactive', isLocked: false },
  { id: 'js-11', name: 'Aditya Deshmukh', email: 'aditya.deshmukh98@gmail.com', lastLoggedOn: '04/11/2026 16:48:02', status: 'Active', isLocked: true },
  { id: 'js-12', name: 'Kavita Joshi', email: 'kavita.joshi@yahoo.com', lastLoggedOn: 'N/A', status: 'Confirmation Pending', isLocked: false }
];
