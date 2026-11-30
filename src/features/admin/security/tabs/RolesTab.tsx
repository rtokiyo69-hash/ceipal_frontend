import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Edit2,
  FileText,
  History,
  Info,
  Plus,
  Printer,
  Search,
  Tag,
  Trash2,
  Users,
  X
} from 'lucide-react';
import {
  INITIAL_ROLE_ACTIVITIES,
  INITIAL_SECURITY_USERS,
  ROLE_CATEGORIES,
  SECURITY_ROLES,
  SecurityActivityEntry,
  SecurityRoleItem
} from '../securityMockData';
import { SecurityActivitiesView } from '../components/SecurityActivitiesView';
import { AccessMultiSelect, AccessSelectOption } from '../components/AccessMultiSelect';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onEditPermission?: (roleName: string) => void;
  resetVersion?: number;
}

type SortDirection = 'asc' | 'desc';

function formatTimestamp(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
}

export const RolesTab: React.FC<Props> = ({
  onShowToast,
  onEditPermission,
  resetVersion = 0
}) => {
  const prevResetRef = useRef(resetVersion);
  const [roles, setRoles] = useState<SecurityRoleItem[]>(SECURITY_ROLES);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Views: list | form | activities
  const [viewMode, setViewMode] = useState<'list' | 'form' | 'activities'>('list');
  const [editingRole, setEditingRole] = useState<SecurityRoleItem | null>(null);
  const [activities, setActivities] = useState<SecurityActivityEntry[]>(INITIAL_ROLE_ACTIVITIES);

  // Role Users Modal & Access PDF Preview Modal
  const [viewingUsersRole, setViewingUsersRole] = useState<SecurityRoleItem | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(false);

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setViewMode('list');
      setEditingRole(null);
      setViewingUsersRole(null);
      setShowPdfPreview(false);
    }
  }, [resetVersion]);

  // Add / Edit Form Fields (Matches Ceipal image (34).png)
  const [roleName, setRoleName] = useState<string>('');
  const [cloneRole, setCloneRole] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const cloneRoleOptions: AccessSelectOption[] = useMemo(
    () => roles.map((r) => ({ value: r.name, label: r.name })),
    [roles]
  );

  const categoryOptions: AccessSelectOption[] = useMemo(
    () => ROLE_CATEGORIES.map((c) => ({ value: c, label: c })),
    []
  );

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = q ? roles.filter((r) => r.name.toLowerCase().includes(q)) : roles;
    return [...filtered].sort((a, b) => {
      const valA = a.name.toLowerCase();
      const valB = b.name.toLowerCase();
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [roles, searchTerm, sortDir]);

  const totalEntries = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(startIdx, startIdx + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const startEntry = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalEntries);

  const openAddForm = () => {
    setEditingRole(null);
    setRoleName('');
    setCloneRole([]);
    setSelectedCategories([]);
    setViewMode('form');
  };

  const openEditForm = (role: SecurityRoleItem) => {
    setEditingRole(role);
    setRoleName(role.name);
    setCloneRole(role.cloneFrom ? [role.cloneFrom] : []);
    setSelectedCategories(role.categories ? [...role.categories] : []);
    setViewMode('form');
  };

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) {
      onShowToast('Please enter a Role Name.', 'error');
      return;
    }
    if (selectedCategories.length === 0) {
      onShowToast('Please choose at least one Category for this role.', 'error');
      return;
    }

    const clonedFrom = cloneRole[0] || '';

    if (editingRole) {
      setRoles((prev) =>
        prev.map((r) =>
          r.id === editingRole.id
            ? {
                ...r,
                name: roleName.trim(),
                cloneFrom: clonedFrom,
                categories: [...selectedCategories]
              }
            : r
        )
      );
      setActivities((prev) => [
        {
          id: `role-act-${Date.now()}`,
          dateTime: formatTimestamp(),
          description: `Role "${roleName.trim()}" updated by SuperAdmin.`,
          subDetails: `Categories: ${selectedCategories.join(', ')}${
            clonedFrom ? ` · Cloned From: ${clonedFrom}` : ''
          }`
        },
        ...prev
      ]);
      onShowToast(`Role "${roleName.trim()}" updated successfully!`, 'success');
    } else {
      const newRole: SecurityRoleItem = {
        id: `role-${Date.now()}`,
        name: roleName.trim(),
        description: clonedFrom
          ? `Cloned permissions from ${clonedFrom}`
          : 'Custom organizational role',
        userCount: 0,
        hasAdminPrivileges: false,
        isSystem: false,
        status: 'Active',
        createdAt: new Date().toISOString().split('T')[0],
        cloneFrom: clonedFrom,
        categories: [...selectedCategories]
      };
      setRoles((prev) => [...prev, newRole]);
      setActivities((prev) => [
        {
          id: `role-act-${Date.now()}`,
          dateTime: formatTimestamp(),
          description: `Role "${newRole.name}" created by SuperAdmin.`,
          subDetails: `Categories: ${selectedCategories.join(', ')}${
            clonedFrom ? ` · Cloned From: ${clonedFrom}` : ''
          }`
        },
        ...prev
      ]);
      onShowToast(`New role "${newRole.name}" created successfully!`, 'success');
    }

    setViewMode('list');
  };

  const handleDeleteRole = (role: SecurityRoleItem) => {
    if (role.isSystem || role.name === 'Administrator') {
      onShowToast(`System role "${role.name}" cannot be deleted.`, 'error');
      return;
    }
    if (role.userCount > 0) {
      onShowToast(
        `Cannot delete "${role.name}" because ${role.userCount} user(s) are assigned to it.`,
        'error'
      );
      return;
    }
    setRoles((prev) => prev.filter((r) => r.id !== role.id));
    setActivities((prev) => [
      {
        id: `role-act-${Date.now()}`,
        dateTime: formatTimestamp(),
        description: `Role "${role.name}" deleted by SuperAdmin.`
      },
      ...prev
    ]);
    onShowToast(`Role "${role.name}" deleted.`, 'success');
  };

  const usersForSelectedRole = useMemo(() => {
    if (!viewingUsersRole) return [];
    return INITIAL_SECURITY_USERS.filter(
      (u) => u.role.toLowerCase() === viewingUsersRole.name.toLowerCase()
    );
  }, [viewingUsersRole]);

  // 1. Activities Sub-View
  if (viewMode === 'activities') {
    return (
      <SecurityActivitiesView
        title="Roles"
        activities={activities}
        onBack={() => setViewMode('list')}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        {/* Header Bar (Matches Ceipal 143927.png & image (34).png) */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">Roles</h2>
            {viewMode === 'list' && (
              <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                You can configure the roles of your organization here. Configured roles are used to create an organizational hierarchy and users.
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('activities')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-slate-500" />
              <span>Activities</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPdfPreview(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              <span>Generate Role Access PDF</span>
            </button>
            {viewMode === 'form' ? (
              <button
                type="button"
                onClick={() => {
                  setViewMode('list');
                  setEditingRole(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. Add / Edit Role View (Matches Ceipal image (34).png) */}
        {viewMode === 'form' ? (
          <form onSubmit={handleSaveRole} className="p-6 space-y-5">
            {/* Role Name * */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <label className="md:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Role Name <span className="text-rose-500">*</span>
              </label>
              <div className="md:col-span-5">
                <input
                  type="text"
                  required
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="Enter role name"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                />
              </div>
            </div>

            {/* Clone Role */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <label className="md:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Clone Role
              </label>
              <div className="md:col-span-5">
                <AccessMultiSelect
                  selected={cloneRole}
                  options={cloneRoleOptions}
                  placeholder="Select Role to Clone"
                  hint="Clone permission baseline from an existing role"
                  icon={Copy}
                  singleSelect
                  onChange={setCloneRole}
                />
              </div>
            </div>

            {/* Choose Category * */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <label className="md:col-span-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>
                  Choose Category <span className="text-rose-500">*</span>
                </span>
                <span
                  title="Categorizes the role across Recruitment Manager, Sales Manager, Technical Recruiter, Bench Recruiter, or Bench Account Manager workflows."
                  className="text-[#1877F2] dark:text-blue-400 cursor-help"
                >
                  <Info className="h-3.5 w-3.5" />
                </span>
              </label>
              <div className="md:col-span-5">
                <AccessMultiSelect
                  selected={selectedCategories}
                  options={categoryOptions}
                  placeholder="Select"
                  hint="Select one or more role categories"
                  icon={Tag}
                  onChange={setSelectedCategories}
                />
              </div>
            </div>

            {/* Save / Cancel */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="submit"
                className="rounded-md bg-[#1877F2] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className="rounded-md bg-slate-200 px-6 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          /* 3. Default Ceipal Roles List Table (Matches Ceipal 143927.png) */
          <>
            <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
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

            <div className="ceipal-table-scroll overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0F172A]">
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                        className="inline-flex items-center gap-1.5 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                      >
                        ROLES
                        {sortDir === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-[#1877F2]" />
                        ) : sortDir === 'desc' ? (
                          <ArrowDown className="h-3 w-3 text-[#1877F2]" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-slate-400" />
                        )}
                      </button>
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      NUMBER OF USERS
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      PRIVILEGES
                    </th>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-5 text-[13px] text-slate-500 dark:text-slate-400"
                      >
                        No Records Found.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((role) => (
                      <tr
                        key={role.id}
                        className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-3 text-[13px] font-medium text-slate-800 dark:text-slate-100">
                          {role.name}
                        </td>
                        <td className="px-5 py-3 text-[13px]">
                          {role.userCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => setViewingUsersRole(role)}
                              className="font-medium text-[#1877F2] hover:underline cursor-pointer"
                            >
                              {role.userCount}
                            </button>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-400">0</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-[13px]">
                          {role.hasAdminPrivileges ? (
                            <span className="text-[#1877F2] dark:text-blue-400 font-medium">
                              Admin users have all privileges
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (onEditPermission) {
                                  onEditPermission(role.name);
                                } else {
                                  openEditForm(role);
                                }
                              }}
                              className="font-medium text-[#1877F2] hover:underline cursor-pointer"
                            >
                              Edit Permission
                            </button>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          {!role.hasAdminPrivileges && (
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => openEditForm(role)}
                                title="Edit Role"
                                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1877F2] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              {!role.isSystem && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRole(role)}
                                  title="Delete Role"
                                  className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/40 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3 text-[12px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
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
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
          </>
        )}
      </div>

      {/* Role Users Modal */}
      {viewingUsersRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setViewingUsersRole(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#1877F2]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Users in {viewingUsersRole.name} ({viewingUsersRole.userCount})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingUsersRole(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-5 space-y-2">
              {usersForSelectedRole.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing summary for {viewingUsersRole.userCount} assigned account(s). Open Users tab to manage individual assignments.
                </p>
              ) : (
                usersForSelectedRole.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0F172A]"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-white">{u.name}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </div>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#1877F2] dark:bg-blue-950/50 dark:text-blue-300">
                      {u.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generate Role Access PDF Preview Modal */}
      {showPdfPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setShowPdfPreview(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#1877F2]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Role Access Matrix Summary (PDF Export)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPdfPreview(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-5">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0F172A]">
                    <th className="py-2.5 px-3 font-bold uppercase text-[11px] text-slate-600 dark:text-slate-300">
                      Role
                    </th>
                    <th className="py-2.5 px-3 font-bold uppercase text-[11px] text-slate-600 dark:text-slate-300">
                      Users
                    </th>
                    <th className="py-2.5 px-3 font-bold uppercase text-[11px] text-slate-600 dark:text-slate-300">
                      Categories
                    </th>
                    <th className="py-2.5 px-3 font-bold uppercase text-[11px] text-slate-600 dark:text-slate-300">
                      Privilege Level
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {roles.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-white">
                        {r.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {r.userCount}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {(r.categories || []).join(', ') || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {r.hasAdminPrivileges ? 'All Admin Privileges' : 'Custom Module Access'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowPdfPreview(false)}
                className="rounded-lg border border-slate-300 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onShowToast('Prepared Role Access Summary for PDF / Print.', 'success');
                  window.print();
                  setShowPdfPreview(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1464cc] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
