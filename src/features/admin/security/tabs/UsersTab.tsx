import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Download,
  Edit2,
  Eye,
  FileSpreadsheet,
  KeyRound,
  Lock,
  Plus,
  Search,
  Smartphone,
  Ticket,
  Trash2,
  Unlock,
  Upload,
  UserCheck,
  Users,
  X,
  XCircle,
  CheckCircle
} from 'lucide-react';
import {
  BUSINESS_UNITS,
  INITIAL_SECURITY_USERS,
  INITIAL_TEAMS,
  SECURITY_ROLES,
  SecurityActivityEntry,
  SecurityUserItem,
  TEAM_HIERARCHY_USER_POOL,
  USER_GROUPS,
  USER_IP_RESTRICTION_OPTIONS,
  USER_TIMEZONES,
  USER_WORKING_LOCATIONS,
  UserDirectoryStatus
} from '../securityMockData';
import { AccessMultiSelect, AccessSelectOption } from '../components/AccessMultiSelect';
import {
  CEIPAL_TIME_ZONES,
  downloadUserImportTemplate,
  parseAndValidateUserImportFile,
  USER_IMPORT_TEMPLATE_HEADERS,
  UserImportParseResult
} from '../utils/userBulkImport';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  resetVersion?: number;
}

type UserSubTab = UserDirectoryStatus;
type UserSortCol = 'name' | 'role' | 'email' | 'defaultBusinessUnit' | 'reportingManager' | 'adminPrivilege';
type SortDir = 'asc' | 'desc';

const USER_SUB_TABS: { id: UserSubTab; label: string }[] = [
  { id: 'Active', label: 'Active Users' },
  { id: 'Inactive', label: 'Inactive Users' },
  { id: 'Deleted', label: 'Deleted Users' },
  { id: 'Pending Activation', label: 'Pending Activation Users' },
  { id: 'Removed From Billing', label: 'Removed From Billing' }
];

function formatNowTimestamp(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
}

export const UsersTab: React.FC<Props> = ({ onShowToast, resetVersion = 0 }) => {
  const prevResetRef = useRef(resetVersion);
  const [users, setUsers] = useState<SecurityUserItem[]>(INITIAL_SECURITY_USERS);
  const [activeSubTab, setActiveSubTab] = useState<UserSubTab>('Active');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortCol, setSortCol] = useState<UserSortCol | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Modals
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [viewModalUser, setViewModalUser] = useState<SecurityUserItem | null>(null);
  const [activityModalUser, setActivityModalUser] = useState<SecurityUserItem | null>(null);
  const [activitySortDir, setActivitySortDir] = useState<SortDir>('desc');
  const [editingUser, setEditingUser] = useState<SecurityUserItem | null>(null);
  const [importPreview, setImportPreview] = useState<UserImportParseResult | null>(null);
  const [isImportParsing, setIsImportParsing] = useState<boolean>(false);
  const [isImportDragOver, setIsImportDragOver] = useState<boolean>(false);
  const importFileInputRef = useRef<HTMLInputElement | null>(null);
  const [lockedUsers, setLockedUsers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setShowUserModal(false);
      setShowImportModal(false);
      setImportPreview(null);
      setIsImportParsing(false);
      setIsImportDragOver(false);
      setViewModalUser(null);
      setActivityModalUser(null);
    }
  }, [resetVersion]);

  // 24-field Ceipal User Form State (Matches image (27) - (31))
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nickName, setNickName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [mobile, setMobile] = useState('');
  const [workingLocation, setWorkingLocation] = useState('');
  const [dob, setDob] = useState('');
  const [dateOfJoin, setDateOfJoin] = useState('');
  const [timezone, setTimezone] = useState<string>(USER_TIMEZONES[0]);
  const [ipRestrictions, setIpRestrictions] = useState<string>('No Restriction');
  const [employeeId, setEmployeeId] = useState('');
  const [officeNumber, setOfficeNumber] = useState('');
  const [officeExtn, setOfficeExtn] = useState('');
  const [directNumber, setDirectNumber] = useState('');
  const [email, setEmail] = useState('');
  const [businessUnits, setBusinessUnits] = useState<string[]>([BUSINESS_UNITS[0]]);
  const [defaultBusinessUnit, setDefaultBusinessUnit] = useState<string>(BUSINESS_UNITS[0]);
  const [buAdmin, setBuAdmin] = useState<string[]>([]);
  const [adminPrivilege, setAdminPrivilege] = useState(false);
  const [createReferralEmployee, setCreateReferralEmployee] = useState(false);
  const [ticketingToolAccess, setTicketingToolAccess] = useState(true);
  const [role, setRole] = useState('Recruiter');
  const [azureEmailId, setAzureEmailId] = useState('');
  const [groups, setGroups] = useState<string[]>([]);
  const [reportingTo, setReportingTo] = useState<string[]>([]);
  const [teams, setTeams] = useState<string[]>([]);
  const [autoCreateCommission, setAutoCreateCommission] = useState(false);

  // Options for Searchable Selectors
  const businessUnitOptions: AccessSelectOption[] = useMemo(
    () => BUSINESS_UNITS.map((b) => ({ value: b, label: b })),
    []
  );
  const groupOptions: AccessSelectOption[] = useMemo(
    () => USER_GROUPS.map((g) => ({ value: g, label: g })),
    []
  );
  const reportingOptions: AccessSelectOption[] = useMemo(
    () => TEAM_HIERARCHY_USER_POOL.map((u) => ({ value: u, label: u })),
    []
  );
  const teamOptions: AccessSelectOption[] = useMemo(
    () => INITIAL_TEAMS.map((t) => ({ value: t.name, label: t.name })),
    []
  );

  // Plan Stats Summary
  const stats = useMemo(() => {
    const activeCount = users.filter((u) => u.status === 'Active').length;
    const pendingCount = users.filter((u) => u.status === 'Pending Activation').length;
    const inactiveCount = users.filter((u) => u.status === 'Inactive').length;
    const purchased = 100;
    const balance = Math.max(0, purchased - activeCount - pendingCount);
    return { activeCount, pendingCount, inactiveCount, purchased, balance };
  }, [users]);

  const handleSort = (col: UserSortCol) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (col: UserSortCol) => {
    if (sortCol !== col) return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#1877F2]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#1877F2]" />
    );
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = users.filter((u) => {
      if (u.status !== activeSubTab) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.defaultBusinessUnit || '').toLowerCase().includes(q) ||
        u.reportingManager.toLowerCase().includes(q)
      );
    });

    if (!sortCol) return filtered;
    return [...filtered].sort((a, b) => {
      let valA = '';
      let valB = '';
      if (sortCol === 'adminPrivilege') {
        valA = a.adminPrivilege ? 'yes' : 'no';
        valB = b.adminPrivilege ? 'yes' : 'no';
      } else if (sortCol === 'defaultBusinessUnit') {
        valA = (a.defaultBusinessUnit || BUSINESS_UNITS[0]).toLowerCase();
        valB = (b.defaultBusinessUnit || BUSINESS_UNITS[0]).toLowerCase();
      } else {
        valA = (a[sortCol] || '').toLowerCase();
        valB = (b[sortCol] || '').toLowerCase();
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [users, activeSubTab, searchTerm, sortCol, sortDir]);

  const totalEntries = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedUsers = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(startIdx, startIdx + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const startEntry = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalEntries);

  const openAddModal = () => {
    setEditingUser(null);
    setFirstName('');
    setMiddleName('');
    setLastName('');
    setNickName('');
    setDisplayName('');
    setMobile('');
    setWorkingLocation('');
    setDob('');
    setDateOfJoin(new Date().toLocaleDateString('en-GB'));
    setTimezone(USER_TIMEZONES[0]);
    setIpRestrictions('No Restriction');
    setEmployeeId('');
    setOfficeNumber('');
    setOfficeExtn('');
    setDirectNumber('');
    setEmail('');
    setBusinessUnits([BUSINESS_UNITS[0]]);
    setDefaultBusinessUnit(BUSINESS_UNITS[0]);
    setBuAdmin([]);
    setAdminPrivilege(false);
    setCreateReferralEmployee(false);
    setTicketingToolAccess(true);
    setRole('Recruiter');
    setAzureEmailId('');
    setGroups([]);
    setReportingTo([]);
    setTeams([]);
    setAutoCreateCommission(false);
    setShowUserModal(true);
  };

  const openEditModal = (user: SecurityUserItem) => {
    const nameParts = user.name.split(' ');
    const fName = user.firstName ?? (nameParts[0] || '');
    const lName = user.lastName ?? (nameParts.slice(1).join(' ') || '');
    setEditingUser(user);
    setFirstName(fName);
    setMiddleName(user.middleName || '');
    setLastName(lName);
    setNickName(user.nickName || fName);
    setDisplayName(user.name);
    setMobile(user.mobile || '');
    setWorkingLocation(user.workingLocation || '');
    setDob(user.dob || '');
    setDateOfJoin(user.dateOfJoin || '02/11/2026');
    setTimezone(user.timezone || USER_TIMEZONES[0]);
    setIpRestrictions(user.ipRestrictions || 'No Restriction');
    setEmployeeId(user.employeeId || '');
    setOfficeNumber(user.officeNumber || '');
    setOfficeExtn(user.officeExtn || '');
    setDirectNumber(user.directNumber || '');
    setEmail(user.email);
    setBusinessUnits(user.businessUnits?.length ? [...user.businessUnits] : [BUSINESS_UNITS[0]]);
    setDefaultBusinessUnit(user.defaultBusinessUnit || BUSINESS_UNITS[0]);
    setBuAdmin(user.buAdmin ? [...user.buAdmin] : []);
    setAdminPrivilege(Boolean(user.adminPrivilege));
    setCreateReferralEmployee(Boolean(user.createReferralEmployee));
    setTicketingToolAccess(Boolean(user.ticketingToolAccess));
    setRole(user.role);
    setAzureEmailId(user.azureEmailId || '');
    setGroups(user.groups ? [...user.groups] : []);
    setReportingTo(user.reportingManager ? [user.reportingManager] : []);
    setTeams(user.teams?.length ? [...user.teams] : user.team && user.team !== 'Unassigned' ? [user.team] : []);
    setAutoCreateCommission(Boolean(user.autoCreateCommission));
    setShowUserModal(true);
  };

  const syncDisplayName = (f: string, m: string, l: string) => {
    setDisplayName([f.trim(), m.trim(), l.trim()].filter(Boolean).join(' '));
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !nickName.trim() || !dateOfJoin.trim() || !email.trim() || businessUnits.length === 0) {
      onShowToast('Please fill all required fields marked with *.', 'error');
      return;
    }

    const fullName = displayName.trim() || [firstName.trim(), middleName.trim(), lastName.trim()].filter(Boolean).join(' ');
    const resolvedReporting = reportingTo[0] || 'Unassigned';
    const resolvedTeams = teams;
    const resolvedTeamLabel = resolvedTeams[0] || 'Unassigned';

    if (editingUser) {
      const updatedActivity: SecurityActivityEntry = {
        id: `ua-${Date.now()}`,
        dateTime: formatNowTimestamp(),
        description: `User profile updated (${role}${adminPrivilege ? ', Admin Privilege' : ''})\nby SuperAdmin.`
      };
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                name: fullName,
                firstName: firstName.trim(),
                middleName: middleName.trim(),
                lastName: lastName.trim(),
                nickName: nickName.trim(),
                mobile,
                workingLocation,
                dob,
                dateOfJoin,
                timezone,
                ipRestrictions,
                employeeId,
                officeNumber,
                officeExtn,
                directNumber,
                email: email.trim(),
                businessUnits: [...businessUnits],
                defaultBusinessUnit,
                buAdmin: [...buAdmin],
                adminPrivilege,
                createReferralEmployee,
                ticketingToolAccess,
                role,
                azureEmailId,
                groups: [...groups],
                reportingManager: resolvedReporting,
                teams: [...resolvedTeams],
                team: resolvedTeamLabel,
                autoCreateCommission,
                activities: [updatedActivity, ...(u.activities || [])]
              }
            : u
        )
      );
      onShowToast(`User profile for ${fullName} saved successfully.`, 'success');
    } else {
      const colors = ['#6366F1', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];
      const newUser: SecurityUserItem = {
        id: `u-${Date.now()}`,
        name: fullName,
        firstName: firstName.trim(),
        middleName: middleName.trim(),
        lastName: lastName.trim(),
        nickName: nickName.trim(),
        email: email.trim(),
        mobile,
        workingLocation,
        dob,
        dateOfJoin,
        timezone,
        ipRestrictions,
        employeeId,
        officeNumber,
        officeExtn,
        directNumber,
        businessUnits: [...businessUnits],
        defaultBusinessUnit,
        buAdmin: [...buAdmin],
        adminPrivilege,
        createReferralEmployee,
        ticketingToolAccess,
        role,
        azureEmailId,
        groups: [...groups],
        reportingManager: resolvedReporting,
        teams: [...resolvedTeams],
        team: resolvedTeamLabel,
        autoCreateCommission,
        jobBoardEnabled: true,
        status: 'Active',
        lastLogin: 'Never logged in',
        avatarBg: colors[Math.floor(Math.random() * colors.length)],
        activities: [
          {
            id: `ua-${Date.now()}`,
            dateTime: formatNowTimestamp(),
            description: 'Profile has been created\nby SuperAdmin.'
          }
        ]
      };
      setUsers((prev) => [newUser, ...prev]);
      onShowToast(`User ${fullName} created successfully!`, 'success');
    }

    setShowUserModal(false);
  };

  const toggleUserStatus = (user: SecurityUserItem) => {
    const nextStatus: UserDirectoryStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );
    onShowToast(`${user.name} moved to ${nextStatus} Users.`, 'info');
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const headers = [
      'User Name,Role,Email,Business Unit,Reporting To,Admin Privileges,BU Admin,Status\n'
    ];
    const rows = filteredAndSorted.map(
      (u) =>
        `"${u.name}","${u.role}","${u.email}","${u.defaultBusinessUnit || BUSINESS_UNITS[0]}","${u.reportingManager}","${
          u.adminPrivilege ? 'Yes' : 'No'
        }","${(u.buAdmin || []).length > 0 ? 'Yes' : 'No'}","${u.status}"`
    );
    const mime = format === 'csv' ? 'text/csv' : 'application/vnd.ms-excel';
    const blob = new Blob([headers.concat(rows.join('\n')).join('')], { type: mime });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ceipal_users_export_${new Date().toISOString().split('T')[0]}.${format}`;
    a.click();
    window.URL.revokeObjectURL(url);
    setShowExportMenu(false);
    onShowToast(`Exported ${filteredAndSorted.length} users as ${format.toUpperCase()}.`, 'success');
  };

  const handleDownloadSampleExcel = () => {
    downloadUserImportTemplate();
    onShowToast(
      'Downloaded users_import_sample_template.xlsx (Sample Template, Time Zones, Business Units, Sample User Upload Rules).',
      'info'
    );
  };

  const resetImportModalState = () => {
    setImportPreview(null);
    setIsImportParsing(false);
    setIsImportDragOver(false);
    if (importFileInputRef.current) {
      importFileInputRef.current.value = '';
    }
  };

  const openImportModal = () => {
    resetImportModalState();
    setShowImportModal(true);
  };

  const closeImportModal = () => {
    setShowImportModal(false);
    resetImportModalState();
  };

  const handleImportFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    setIsImportParsing(true);
    const result = await parseAndValidateUserImportFile(file, users);
    setImportPreview(result);
    setIsImportParsing(false);
  };

  const handleDeleteUser = (user: SecurityUserItem) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: 'Deleted' } : u))
    );
    onShowToast(`${user.name} moved to Deleted Users.`, 'info');
  };

  const toggleUserLock = (user: SecurityUserItem) => {
    const next = !lockedUsers[user.id];
    setLockedUsers((prev) => ({ ...prev, [user.id]: next }));
    onShowToast(`${user.name} account ${next ? 'locked' : 'unlocked'}.`, next ? 'info' : 'success');
  };

  const toggleUserTicketing = (user: SecurityUserItem) => {
    const next = !user.ticketingToolAccess;
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, ticketingToolAccess: next } : u))
    );
    onShowToast(
      `Ticketing Tool Access ${next ? 'enabled' : 'disabled'} for ${user.name}.`,
      'info'
    );
  };

  const handleProcessImport = () => {
    if (!importPreview || importPreview.fatalError || importPreview.validUsers.length === 0) return;

    const importedCount = importPreview.validUsers.length;
    const skippedErrors = importPreview.errorCount;
    const importedFileName = importPreview.fileName;

    setUsers((prev) => [...importPreview.validUsers, ...prev]);
    setActiveSubTab('Active');
    setCurrentPage(1);
    closeImportModal();
    onShowToast(
      skippedErrors > 0
        ? `Imported ${importedCount} valid user(s) from ${importedFileName} (${skippedErrors} invalid row(s) skipped).`
        : `Successfully imported ${importedCount} user(s) from ${importedFileName}.`,
      'success'
    );
  };

  const sortedActivityLogs = useMemo(() => {
    if (!activityModalUser) return [];
    const list = activityModalUser.activities || [
      {
        id: 'default-act',
        dateTime: activityModalUser.lastLogin !== 'Never logged in' ? activityModalUser.lastLogin : '09/11/2026 15:22:20',
        description: 'Profile has been created\nby shraddha.kokane+3@ampcustech.com.'
      }
    ];
    return [...list].sort((a, b) =>
      activitySortDir === 'desc'
        ? b.dateTime.localeCompare(a.dateTime)
        : a.dateTime.localeCompare(b.dateTime)
    );
  }, [activityModalUser, activitySortDir]);

  const activePct = Math.min(100, Math.round((stats.activeCount / stats.purchased) * 100));

  return (
    <div className="space-y-4">
      {/* Header & Subscription Usage Banner (Matches Ceipal 144055.png) */}
      <div className="rounded-xl border border-[#D8E3F1] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            User Information
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-600 dark:text-slate-300">
              Your plan allows adding <span className="font-bold">{stats.balance}</span> more user(s).
            </span>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Plan Allocation Summary Card */}
        <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/50 dark:bg-sky-950/20 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Subscribe User Count</div>
              <div className="font-bold text-slate-800 dark:text-white mt-0.5">Web - 100 | Mobile 100</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Next Subscription User Count</div>
              <div className="font-bold text-slate-800 dark:text-white mt-0.5">Web - 200 | Mobile 10</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Purchased Users</div>
              <div className="font-bold text-slate-800 dark:text-white mt-0.5">{stats.purchased}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Good Will Users</div>
              <div className="font-bold text-slate-800 dark:text-white mt-0.5">0</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Next Subscription Date</div>
              <div className="font-bold text-slate-800 dark:text-white mt-0.5">2027-08-08</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Users</div>
              <div className="font-bold text-slate-800 dark:text-white mt-0.5">{stats.purchased}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-sky-200/70 pt-3 dark:border-sky-900/50 text-xs">
            <div className="flex items-center gap-3 min-w-[220px]">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Current User</span>
              <div className="h-3 w-36 overflow-hidden rounded-xs bg-white border border-sky-200 dark:bg-slate-900 dark:border-slate-700">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.max(8, activePct)}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-[11.5px] font-medium text-slate-700 dark:text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                Active - {stats.activeCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1877F2]" />
                Pending - {stats.pendingCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                In Active - {stats.inactiveCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
                Balance - {stats.balance}
              </span>
            </div>
          </div>
        </div>

        {/* Status Sub-Tabs & Import / Export Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {USER_SUB_TABS.map((tab) => {
              const isActive = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveSubTab(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#1877F2] text-[#1877F2] dark:text-blue-400'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={openImportModal}
              className="rounded-md bg-[#1877F2] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
            >
              Import User
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExportMenu((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 cursor-pointer"
              >
                <span>Export</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {showExportMenu && (
                <div className="absolute right-0 mt-1 w-36 rounded-lg border border-slate-200 bg-white py-1 shadow-lg z-30 dark:border-slate-700 dark:bg-[#1E293B]">
                  <button
                    type="button"
                    onClick={() => handleExport('csv')}
                    className="w-full px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('xlsx')}
                    className="w-full px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Export Excel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Directory Table */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {USER_SUB_TABS.find((t) => t.id === activeSubTab)?.label}
            </h3>
            <div className="relative w-full max-w-[260px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-8 w-full rounded-md border border-slate-300 bg-white pl-8 pr-7 text-[12.5px] text-slate-800 placeholder-slate-400 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-100"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="ceipal-table-scroll overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0F172A]">
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      USER NAME
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort('role')}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      ROLE
                      {renderSortIcon('role')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort('email')}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      EMAIL
                      {renderSortIcon('email')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort('defaultBusinessUnit')}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      BUSINESS UNIT
                      {renderSortIcon('defaultBusinessUnit')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort('reportingManager')}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      REPORTING TO
                      {renderSortIcon('reportingManager')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort('adminPrivilege')}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      ADMIN PRIVILEGES
                      {renderSortIcon('adminPrivilege')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    BU ADMIN
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 text-center">
                    JOB BOARD
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    ACTIONS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-6 text-[13px] text-slate-500 dark:text-slate-400"
                    >
                      No Records Found.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 text-[12.5px] font-medium">
                        <button
                          type="button"
                          onClick={() => setViewModalUser(user)}
                          className="text-[#1877F2] hover:underline text-left font-medium cursor-pointer"
                        >
                          {user.name}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-slate-700 dark:text-slate-200">
                        {user.role}
                      </td>
                      <td className="px-4 py-3 text-[12.5px]">
                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          className="text-[#1877F2] hover:underline text-left cursor-pointer"
                        >
                          {user.email}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-slate-700 dark:text-slate-200">
                        {user.defaultBusinessUnit || BUSINESS_UNITS[0]}
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-slate-700 dark:text-slate-200">
                        {user.reportingManager}
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-slate-700 dark:text-slate-200">
                        {user.adminPrivilege ? 'Yes' : 'No'}
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-slate-700 dark:text-slate-200">
                        {(user.buAdmin || []).length > 0 ? 'Yes' : 'No'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            onShowToast(`Job Board allocation enabled for ${user.name}`, 'info')
                          }
                          title="Job Board Credits"
                          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1877F2] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Briefcase className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewModalUser(user)}
                            title="View User Profile"
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1877F2] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            title="User Edit"
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1877F2] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onShowToast(`Mobile app access verified for ${user.name}.`, 'info')
                            }
                            title="Mobile Access"
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1877F2] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Smartphone className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleUserTicketing(user)}
                            title="Ticketing Tool Access"
                            className={`rounded p-1 transition-colors cursor-pointer ${
                              user.ticketingToolAccess
                                ? 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400'
                                : 'text-slate-400 hover:bg-slate-100'
                            }`}
                          >
                            <Ticket className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(user)}
                            title="Delete User"
                            className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/30 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleUserStatus(user)}
                            title={user.status === 'Active' ? 'Deactivate User' : 'Activate User'}
                            className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/30 cursor-pointer"
                          >
                            {user.status === 'Active' ? (
                              <XCircle className="h-3.5 w-3.5" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleUserLock(user)}
                            title={lockedUsers[user.id] ? 'Unlock User' : 'Lock User'}
                            className={`rounded p-1 transition-colors cursor-pointer ${
                              lockedUsers[user.id]
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {lockedUsers[user.id] ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onShowToast(`Password reset email sent to ${user.email}`, 'success')
                            }
                            title="Reset Password"
                            className="rounded p-1 text-slate-500 hover:bg-amber-50 hover:text-amber-600 dark:text-slate-300 dark:hover:bg-amber-950/30 cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={user.status === 'Active'}
                            onClick={() => toggleUserStatus(user)}
                            title={user.status === 'Active' ? 'Active' : 'Inactive'}
                            className={`ml-1 relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                              user.status === 'Active'
                                ? 'bg-[#1877F2]'
                                : 'bg-slate-300 dark:bg-slate-700'
                            }`}
                          >
                            <span
                              className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-2xs transition ${
                                user.status === 'Active' ? 'translate-x-3' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[12px] text-slate-500 dark:text-slate-400">
            <div>
              Showing {startEntry} to {endEntry} of {totalEntries} entries
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage(1)}
                  className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
                >
                  <ChevronsLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                {totalEntries > 0 &&
                  Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`min-w-[26px] rounded px-2 py-0.5 text-[12px] font-medium ${
                        page === safePage
                          ? 'bg-[#1877F2] text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages || totalEntries === 0}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages || totalEntries === 0}
                  onClick={() => setCurrentPage(totalPages)}
                  className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
                >
                  <ChevronsRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Rows per page"
                className="h-7 rounded border border-slate-300 bg-white px-2 text-[12px] text-slate-700 focus:border-[#1877F2] focus:outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* User Detail Preview Modal (Matches Ceipal image (25).png) */}
      {viewModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setViewModalUser(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {viewModalUser.name}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewModalUser;
                    setViewModalUser(null);
                    setActivityModalUser(target);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                  <span>Activities</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = viewModalUser;
                    setViewModalUser(null);
                    openEditModal(target);
                  }}
                  className="rounded-md bg-[#1877F2] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1464cc] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setViewModalUser(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
                <div>
                  <div className="font-semibold text-slate-800 dark:text-white">
                    {viewModalUser.firstName || viewModalUser.name.split(' ')[0]}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-slate-800 dark:text-white">
                    {viewModalUser.middleName || 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-slate-800 dark:text-white">
                    {viewModalUser.lastName || viewModalUser.name.split(' ').slice(1).join(' ') || 'N/A'}
                  </div>
                </div>

                {[
                  { label: 'Nickname', val: viewModalUser.nickName || viewModalUser.firstName || 'N/A' },
                  { label: 'Display Name', val: viewModalUser.name },
                  { label: 'Mobile Number', val: viewModalUser.mobile || 'N/A' },
                  { label: 'Office Number', val: viewModalUser.officeNumber || 'N/A' },
                  { label: 'Email', val: viewModalUser.email },
                  { label: 'Direct Number', val: viewModalUser.directNumber || 'N/A' },
                  { label: 'Employee Id', val: viewModalUser.employeeId || 'N/A' },
                  { label: 'Role', val: viewModalUser.role },
                  { label: 'Azure Email ID', val: viewModalUser.azureEmailId || 'N/A' },
                  { label: 'Location', val: viewModalUser.workingLocation || 'N/A' },
                  { label: 'Reporting To', val: viewModalUser.reportingManager || 'N/A' },
                  { label: 'Date of Join', val: viewModalUser.dateOfJoin || 'N/A' },
                  { label: 'Team', val: (viewModalUser.teams || []).join(', ') || viewModalUser.team || 'N/A' },
                  { label: 'Date of Birth', val: viewModalUser.dob || 'N/A' },
                  { label: 'Timezone', val: viewModalUser.timezone || USER_TIMEZONES[0] },
                  { label: 'Default Business Unit', val: viewModalUser.defaultBusinessUnit || BUSINESS_UNITS[0] },
                  { label: 'IP Ranges', val: viewModalUser.ipRestrictions || 'N/A' },
                  { label: 'Group', val: (viewModalUser.groups || []).join(', ') || 'N/A' }
                ].map((field) => (
                  <div key={field.label}>
                    <div className="text-[11px] text-slate-400">{field.label}</div>
                    <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
                      {field.val}
                    </div>
                  </div>
                ))}

                <div>
                  <div className="text-[11px] text-slate-400">Accessible Business Units</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {(viewModalUser.businessUnits?.length ? viewModalUser.businessUnits : [BUSINESS_UNITS[0]]).map((bu) => (
                      <span
                        key={bu}
                        className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {bu}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">BU Admin</div>
                  <div className="mt-1">
                    <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {(viewModalUser.buAdmin || []).length > 0 ? viewModalUser.buAdmin!.join(', ') : 'No'}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">
                    Create Commission Automatically When Recruiter Selected In Placement
                  </div>
                  <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
                    {viewModalUser.autoCreateCommission ? 'Yes' : 'No'}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <h4 className="text-[13px] font-bold text-slate-900 dark:text-white">
                  User Defined Fields
                </h4>
                <p className="mt-1 text-xs text-slate-400">
                  No custom user-defined fields configured for this tenant.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Activity Modal (Matches Ceipal image (26).png) */}
      {activityModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setActivityModalUser(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                User Activities — {activityModalUser.name}
              </h3>
              <button
                type="button"
                onClick={() => setActivityModalUser(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0F172A]">
                    <th className="w-[220px] px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={() => setActivitySortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                        className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                      >
                        DATE & TIME
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      DESCRIPTION
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {sortedActivityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3 align-top text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {log.dateTime}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                        {log.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-500 dark:border-slate-800">
              <span>
                Showing 1 to {sortedActivityLogs.length} of {sortedActivityLogs.length} entries
              </span>
              <button
                type="button"
                onClick={() => setActivityModalUser(null)}
                className="rounded-md bg-slate-100 px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Edit / Add User Modal (Matches Ceipal image (27).png - image (31).png) */}
      {showUserModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setShowUserModal(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-[#1E293B]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingUser ? 'User Edit' : 'Add User'}
              </h3>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              {/* Row 1 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      syncDisplayName(e.target.value, middleName, lastName);
                    }}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Middle Name
                  </label>
                  <input
                    type="text"
                    value={middleName}
                    onChange={(e) => {
                      setMiddleName(e.target.value);
                      syncDisplayName(firstName, e.target.value, lastName);
                    }}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      syncDisplayName(firstName, middleName, e.target.value);
                    }}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
              </div>

              {/* Row 2 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Nick Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={nickName}
                    onChange={(e) => setNickName(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
              </div>

              {/* Row 3 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Working Location
                  </label>
                  <div className="relative">
                    <select
                      value={workingLocation}
                      onChange={(e) => setWorkingLocation(e.target.value)}
                      className="w-full appearance-none rounded-md border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
                    >
                      <option value="">Select</option>
                      {workingLocation &&
                        !USER_WORKING_LOCATIONS.includes(
                          workingLocation as (typeof USER_WORKING_LOCATIONS)[number]
                        ) && <option value={workingLocation}>{workingLocation}</option>}
                      {USER_WORKING_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Date of Join <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="DD/MM/YYYY"
                    value={dateOfJoin}
                    onChange={(e) => setDateOfJoin(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
              </div>

              {/* Row 4 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Timezone <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full appearance-none rounded-md border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
                    >
                      {Array.from(new Set([...USER_TIMEZONES, ...CEIPAL_TIME_ZONES])).map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    IP Restrictions
                  </label>
                  <div className="relative">
                    <select
                      value={ipRestrictions}
                      onChange={(e) => setIpRestrictions(e.target.value)}
                      className="w-full appearance-none rounded-md border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
                    >
                      {ipRestrictions &&
                        !USER_IP_RESTRICTION_OPTIONS.includes(
                          ipRestrictions as (typeof USER_IP_RESTRICTION_OPTIONS)[number]
                        ) && <option value={ipRestrictions}>{ipRestrictions}</option>}
                      {USER_IP_RESTRICTION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Employee Id
                  </label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
              </div>

              {/* Row 5 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Office Number
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={officeNumber}
                      onChange={(e) => setOfficeNumber(e.target.value)}
                      className="col-span-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Extn"
                      value={officeExtn}
                      onChange={(e) => setOfficeExtn(e.target.value)}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Direct Number
                  </label>
                  <input
                    type="text"
                    value={directNumber}
                    onChange={(e) => setDirectNumber(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
              </div>

              {/* Row 6: Business Units *, Default Business Unit *, BU Admin */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Business Units <span className="text-rose-500">*</span>
                  </label>
                  <AccessMultiSelect
                    selected={businessUnits}
                    options={businessUnitOptions}
                    placeholder="Select Business Units"
                    icon={Building2}
                    onChange={(next) => {
                      setBusinessUnits(next);
                      if (next.length > 0 && !next.includes(defaultBusinessUnit)) {
                        setDefaultBusinessUnit(next[0]);
                      }
                    }}
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Default Business Unit <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={defaultBusinessUnit}
                      onChange={(e) => setDefaultBusinessUnit(e.target.value)}
                      className="w-full appearance-none rounded-md border border-slate-300 bg-white py-2 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
                    >
                      {(businessUnits.length > 0 ? businessUnits : [...BUSINESS_UNITS]).map((bu) => (
                        <option key={bu} value={bu}>
                          {bu}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    BU Admin
                  </label>
                  <AccessMultiSelect
                    selected={buAdmin}
                    options={businessUnitOptions}
                    placeholder="Select BU Admin"
                    icon={Building2}
                    onChange={setBuAdmin}
                  />
                </div>
              </div>

              {/* Row 7: 3 Toggles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-1">
                <div>
                  <div className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Admin Privilege
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminPrivilege((v) => !v)}
                    aria-pressed={adminPrivilege}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      adminPrivilege ? 'bg-[#1877F2]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition ${
                        adminPrivilege ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Do you want to create referral employee
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateReferralEmployee((v) => !v)}
                    aria-pressed={createReferralEmployee}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      createReferralEmployee ? 'bg-[#1877F2]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition ${
                        createReferralEmployee ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Ticketing Tool Access
                  </div>
                  <button
                    type="button"
                    onClick={() => setTicketingToolAccess((v) => !v)}
                    aria-pressed={ticketingToolAccess}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      ticketingToolAccess ? 'bg-[#1877F2]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition ${
                        ticketingToolAccess ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Row 8: Role *, Azure Email ID, Group */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Role <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full appearance-none rounded-md border border-slate-300 bg-white py-2 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
                    >
                      {SECURITY_ROLES.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Azure Email ID
                  </label>
                  <input
                    type="email"
                    value={azureEmailId}
                    onChange={(e) => setAzureEmailId(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Group
                  </label>
                  <AccessMultiSelect
                    selected={groups}
                    options={groupOptions}
                    placeholder="Select Groups"
                    icon={Users}
                    onChange={setGroups}
                  />
                </div>
              </div>

              {/* Row 9: Reporting To, Team, Auto Create Commission */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Reporting To
                  </label>
                  <AccessMultiSelect
                    selected={reportingTo}
                    options={reportingOptions}
                    placeholder="Select"
                    icon={Users}
                    singleSelect
                    onChange={setReportingTo}
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Team
                  </label>
                  <AccessMultiSelect
                    selected={teams}
                    options={teamOptions}
                    placeholder="Select Teams"
                    icon={Users}
                    onChange={setTeams}
                  />
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Create Commission Automatically When Recruiter Selected In Placement
                  </div>
                  <button
                    type="button"
                    onClick={() => setAutoCreateCommission((v) => !v)}
                    aria-pressed={autoCreateCommission}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      autoCreateCommission ? 'bg-[#1877F2]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition ${
                        autoCreateCommission ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="submit"
                  className="rounded-md bg-[#1877F2] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="rounded-md bg-slate-200 px-6 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import User Modal (4-sheet Ceipal users_import_sample_template.xlsx) */}
      {showImportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={closeImportModal}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Bulk Import Users
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Upload the 24-column Ceipal{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Sample Template
                    </span>{' '}
                    workbook (.xlsx, .xls, .csv)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeImportModal}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl border border-blue-200 bg-blue-50/70 dark:border-blue-900/50 dark:bg-blue-950/30">
                <div className="text-xs text-blue-900 dark:text-blue-200">
                  <span className="font-bold">Step 1:</span> Download sample 4-sheet Excel template
                  <span className="block text-[11px] text-blue-700/80 dark:text-blue-300/80 mt-0.5">
                    Includes sheets: Sample Template, Time Zones, Business Units, Sample User Upload Rules
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSampleExcel}
                  className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#1877F2] shadow-xs border border-blue-200 hover:bg-blue-50 dark:bg-slate-800 dark:border-slate-700 dark:text-blue-400 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  users_import_sample_template.xlsx
                </button>
              </div>

              <input
                ref={importFileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => {
                  void handleImportFileSelected(e.target.files?.[0]);
                }}
              />

              <div
                role="button"
                tabIndex={0}
                onClick={() => importFileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    importFileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsImportDragOver(true);
                }}
                onDragLeave={() => setIsImportDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsImportDragOver(false);
                  void handleImportFileSelected(e.dataTransfer.files?.[0]);
                }}
                className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer ${
                  isImportDragOver
                    ? 'border-[#1877F2] bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-[#CBD5E1] dark:border-slate-700 hover:border-[#1877F2] bg-slate-50/50 dark:bg-slate-900/40'
                }`}
              >
                <Upload className="h-7 w-7 text-[#1877F2] mx-auto mb-2" />
                {isImportParsing ? (
                  <p className="text-xs font-semibold text-[#1877F2]">
                    Reading &amp; validating workbook against Ceipal upload rules...
                  </p>
                ) : importPreview ? (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center justify-center gap-1.5">
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                      {importPreview.fileName}
                      {importPreview.sheetName && (
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          (Sheet: {importPreview.sheetName})
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#1877F2] hover:underline">
                      Click or drag &amp; drop a different file to replace
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Click to browse or drag &amp; drop your completed{' '}
                      <span className="text-[#1877F2]">users_import_sample_template.xlsx</span>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Supports .xlsx, .xls, and .csv matching the 24-column Sample Template sheet
                    </p>
                  </div>
                )}
              </div>

              {importPreview?.fatalError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <div>
                    <div className="font-semibold">Template Validation Failed</div>
                    <div className="mt-0.5">{importPreview.fatalError}</div>
                  </div>
                </div>
              )}

              {importPreview && !importPreview.fatalError && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Parsed Rows: {importPreview.totalDataRows}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Ready to Import: {importPreview.validUsers.length}
                      </span>
                      {importPreview.errorCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/50">
                          <XCircle className="h-3.5 w-3.5" />
                          Rule Errors: {importPreview.errorCount}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={resetImportModalState}
                      className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400 cursor-pointer"
                    >
                      Clear File
                    </button>
                  </div>

                  {importPreview.missingHeaders.length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                      <span className="font-semibold">Optional template columns omitted:</span>{' '}
                      {importPreview.missingHeaders.join(', ')}
                    </div>
                  )}

                  {importPreview.skippedSampleRow && (
                    <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200">
                      {importPreview.totalDataRows === 0
                        ? 'Only the built-in placeholder row (sample@sample.com) was found and automatically skipped. Add real user rows in the "Sample Template" sheet and re-upload.'
                        : 'Built-in sample placeholder row (sample@sample.com) was automatically skipped.'}
                    </div>
                  )}

                  {importPreview.rows.length > 0 && (
                    <div className="max-h-52 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                      <table className="w-full text-left text-[11.5px]">
                        <thead className="sticky top-0 bg-slate-100 text-slate-600 uppercase text-[10px] font-bold dark:bg-slate-800 dark:text-slate-300">
                          <tr>
                            <th className="px-3 py-2">Row</th>
                            <th className="px-3 py-2">User / Email</th>
                            <th className="px-3 py-2">Role &amp; Default BU</th>
                            <th className="px-3 py-2">Validation Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {importPreview.rows.map((row) => (
                            <tr
                              key={`${row.rowNumber}-${row.email}`}
                              className={
                                row.status === 'error'
                                  ? 'bg-rose-50/50 dark:bg-rose-950/15'
                                  : 'bg-white dark:bg-[#1E293B]'
                              }
                            >
                              <td className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                #{row.rowNumber}
                              </td>
                              <td className="px-3 py-2">
                                <div className="font-semibold text-slate-800 dark:text-slate-100">
                                  {row.fullName}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {row.email}
                                </div>
                              </td>
                              <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                                <div>{row.role}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {row.defaultBusinessUnit}
                                </div>
                              </td>
                              <td className="px-3 py-2">
                                {row.status === 'valid' ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                                    <CheckCircle className="h-3 w-3" /> Valid
                                  </span>
                                ) : (
                                  <ul className="space-y-0.5 text-[11px] text-rose-700 dark:text-rose-300 list-disc pl-3.5">
                                    {row.errors.map((err, idx) => (
                                      <li key={idx}>{err}</li>
                                    ))}
                                  </ul>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400 space-y-1">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    24 Template Columns:
                  </span>{' '}
                  {USER_IMPORT_TEMPLATE_HEADERS.join(', ')}.
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Upload Rules:
                  </span>{' '}
                  Dates use <code className="font-mono">mm/dd/Year</code>; multi-values use commas
                  and must match system dropdowns;{' '}
                  <span className="font-medium">Default Business Unit</span> must fall under{' '}
                  <span className="font-medium">Accessble Business Unit</span>;{' '}
                  <span className="font-medium">BU Admin</span> must fall under{' '}
                  <span className="font-medium">Accessble Business Unit</span> and cannot be
                  assigned with Admin Privilege.
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 mt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={closeImportModal}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  isImportParsing ||
                  !importPreview ||
                  Boolean(importPreview.fatalError) ||
                  importPreview.validUsers.length === 0
                }
                onClick={handleProcessImport}
                className={`rounded-lg px-5 py-2 text-xs font-semibold text-white transition-colors ${
                  !isImportParsing &&
                  importPreview &&
                  !importPreview.fatalError &&
                  importPreview.validUsers.length > 0
                    ? 'bg-[#1877F2] hover:bg-[#1464cc] cursor-pointer'
                    : 'bg-gray-300 cursor-not-allowed dark:bg-slate-700'
                }`}
              >
                {importPreview && importPreview.validUsers.length > 0
                  ? `Upload & Import (${importPreview.validUsers.length})`
                  : 'Upload & Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
