import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUp,
  Edit2,
  Eye,
  History,
  Plus,
  Search,
  Trash2,
  Users,
  X
} from 'lucide-react';
import {
  BUSINESS_UNITS,
  INITIAL_TEAM_ACTIVITIES,
  INITIAL_TEAMS,
  SECURITY_ROLES,
  SecurityActivityEntry,
  SecurityTeamItem,
  TEAM_HIERARCHY_USER_POOL,
  TeamDataAccessPermission
} from '../securityMockData';
import { SecurityActivitiesView } from '../components/SecurityActivitiesView';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  resetVersion?: number;
}

type TeamSortCol = 'name' | 'businessUnit' | 'leadName';
type SortDir = 'asc' | 'desc';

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

export const TeamsTab: React.FC<Props> = ({ onShowToast, resetVersion = 0 }) => {
  const prevResetRef = useRef(resetVersion);
  const [teams, setTeams] = useState<SecurityTeamItem[]>(INITIAL_TEAMS);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortCol, setSortCol] = useState<TeamSortCol | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Views: list | form | activities
  const [viewMode, setViewMode] = useState<'list' | 'form' | 'activities'>('list');
  const [editingTeam, setEditingTeam] = useState<SecurityTeamItem | null>(null);
  const [viewingTeam, setViewingTeam] = useState<SecurityTeamItem | null>(null);

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setViewMode('list');
      setEditingTeam(null);
      setViewingTeam(null);
    }
  }, [resetVersion]);
  const [activities, setActivities] = useState<SecurityActivityEntry[]>(INITIAL_TEAM_ACTIVITIES);

  // Add / Edit Form Fields (Matches Ceipal image (32) & (33))
  const [businessUnit, setBusinessUnit] = useState<string>(BUSINESS_UNITS[0]);
  const [teamName, setTeamName] = useState<string>('');
  const [leadRole, setLeadRole] = useState<string>('Recruiter');
  const [leadName, setLeadName] = useState<string>('');
  const [teamDescription, setTeamDescription] = useState<string>('');
  const [dataAccessPermission, setDataAccessPermission] =
    useState<TeamDataAccessPermission>('shared');
  const [allowSubordinateDrilldown, setAllowSubordinateDrilldown] = useState<boolean>(false);

  // Dual-list Shuttle State (Source List <-> Target List)
  const [targetMembers, setTargetMembers] = useState<string[]>([]);
  const [selectedSourceUsers, setSelectedSourceUsers] = useState<string[]>([]);
  const [selectedTargetUsers, setSelectedTargetUsers] = useState<string[]>([]);
  const [sourceSearch, setSourceSearch] = useState<string>('');
  const [targetSearch, setTargetSearch] = useState<string>('');

  const unassignedUsers = useMemo(() => {
    const assigned = new Set<string>();
    for (const t of teams) {
      for (const m of t.members || []) {
        assigned.add(m);
      }
    }
    return TEAM_HIERARCHY_USER_POOL.filter((u) => !assigned.has(u));
  }, [teams]);

  const sourceListUsers = useMemo(() => {
    const q = sourceSearch.trim().toLowerCase();
    return TEAM_HIERARCHY_USER_POOL.filter(
      (u) => !targetMembers.includes(u) && (!q || u.toLowerCase().includes(q))
    );
  }, [targetMembers, sourceSearch]);

  const filteredTargetMembers = useMemo(() => {
    const q = targetSearch.trim().toLowerCase();
    return targetMembers.filter((u) => !q || u.toLowerCase().includes(q));
  }, [targetMembers, targetSearch]);

  const handleSort = (col: TeamSortCol) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (col: TeamSortCol) => {
    if (sortCol !== col) return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#1877F2]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#1877F2]" />
    );
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = q
      ? teams.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.businessUnit.toLowerCase().includes(q) ||
            t.leadName.toLowerCase().includes(q)
        )
      : teams;

    if (!sortCol) return filtered;
    return [...filtered].sort((a, b) => {
      const valA = a[sortCol].toLowerCase();
      const valB = b[sortCol].toLowerCase();
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [teams, searchTerm, sortCol, sortDir]);

  const totalEntries = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const startEntry = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalEntries);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + maxVisible - 1);
    start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [safePage, totalPages]);

  const openAddForm = () => {
    setEditingTeam(null);
    setBusinessUnit(BUSINESS_UNITS[0]);
    setTeamName('');
    setLeadRole('Recruiter');
    setLeadName('');
    setTeamDescription('');
    setDataAccessPermission('shared');
    setAllowSubordinateDrilldown(false);
    setTargetMembers([]);
    setSelectedSourceUsers([]);
    setSelectedTargetUsers([]);
    setSourceSearch('');
    setTargetSearch('');
    setViewMode('form');
  };

  const openEditForm = (team: SecurityTeamItem) => {
    setEditingTeam(team);
    setBusinessUnit(team.businessUnit || BUSINESS_UNITS[0]);
    setTeamName(team.name);
    setLeadRole(team.leadRole || 'Account Manager');
    setLeadName(team.leadName);
    setTeamDescription(team.description || '');
    setDataAccessPermission(team.dataAccessPermission || 'shared');
    setAllowSubordinateDrilldown(Boolean(team.allowSubordinateDrilldown));
    setTargetMembers(team.members ? [...team.members] : []);
    setSelectedSourceUsers([]);
    setSelectedTargetUsers([]);
    setSourceSearch('');
    setTargetSearch('');
    setViewMode('form');
  };

  const handleSaveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessUnit.trim() || !teamName.trim() || !leadName.trim()) {
      onShowToast('Please fill Business Unit, Team Name, and Team Lead.', 'error');
      return;
    }

    const memberCount = targetMembers.length > 0 ? targetMembers.length : editingTeam?.memberCount || 0;

    if (editingTeam) {
      setTeams((prev) =>
        prev.map((t) =>
          t.id === editingTeam.id
            ? {
                ...t,
                name: teamName.trim(),
                businessUnit,
                leadRole,
                leadName,
                description: teamDescription.trim(),
                dataAccessPermission,
                allowSubordinateDrilldown,
                members: [...targetMembers],
                memberCount
              }
            : t
        )
      );
      setActivities((prev) => [
        {
          id: `team-act-${Date.now()}`,
          dateTime: formatTimestamp(),
          description: `Team "${teamName.trim()}" updated by SuperAdmin.`,
          subDetails: `Team Lead: ${leadName} (${leadRole}); Members in hierarchy: ${memberCount}.`
        },
        ...prev
      ]);
      onShowToast(`Team "${teamName.trim()}" updated successfully.`, 'success');
    } else {
      const newTeam: SecurityTeamItem = {
        id: `team-${Date.now()}`,
        name: teamName.trim(),
        businessUnit,
        leadRole,
        leadName,
        leadEmail: `${leadName.toLowerCase().replace(/\s+/g, '.')}@ampcustech.com`,
        department: 'Enterprise Recruitment',
        description: teamDescription.trim(),
        dataAccessPermission,
        allowSubordinateDrilldown,
        members: [...targetMembers],
        memberCount,
        status: 'Active'
      };
      setTeams((prev) => [newTeam, ...prev]);
      setActivities((prev) => [
        {
          id: `team-act-${Date.now()}`,
          dateTime: formatTimestamp(),
          description: `Team "${newTeam.name}" created by SuperAdmin.`,
          subDetails: `Business Unit: ${businessUnit}; Team Lead: ${leadName}.`
        },
        ...prev
      ]);
      onShowToast(`New team "${newTeam.name}" created successfully.`, 'success');
    }

    setViewMode('list');
  };

  const handleDelete = (team: SecurityTeamItem) => {
    setTeams((prev) => prev.filter((t) => t.id !== team.id));
    setActivities((prev) => [
      {
        id: `team-act-${Date.now()}`,
        dateTime: formatTimestamp(),
        description: `Team "${team.name}" deleted by SuperAdmin.`
      },
      ...prev
    ]);
    onShowToast(`Team "${team.name}" removed.`, 'success');
  };

  // Shuttle Transfer Helpers
  const moveSelectedToTarget = () => {
    if (selectedSourceUsers.length === 0) return;
    setTargetMembers((prev) => [...prev, ...selectedSourceUsers.filter((u) => !prev.includes(u))]);
    setSelectedSourceUsers([]);
  };

  const moveAllToTarget = () => {
    if (sourceListUsers.length === 0) return;
    setTargetMembers((prev) => [...prev, ...sourceListUsers.filter((u) => !prev.includes(u))]);
    setSelectedSourceUsers([]);
  };

  const moveSelectedToSource = () => {
    if (selectedTargetUsers.length === 0) return;
    setTargetMembers((prev) => prev.filter((u) => !selectedTargetUsers.includes(u)));
    setSelectedTargetUsers([]);
  };

  const moveAllToSource = () => {
    const visibleSet = new Set(filteredTargetMembers);
    setTargetMembers((prev) => prev.filter((u) => !visibleSet.has(u)));
    setSelectedTargetUsers([]);
  };

  const reorderTarget = (direction: 'top' | 'up' | 'down' | 'bottom') => {
    if (selectedTargetUsers.length === 0) return;
    const selectedSet = new Set(selectedTargetUsers);
    setTargetMembers((prev) => {
      const list = [...prev];
      if (direction === 'top') {
        const moved = list.filter((u) => selectedSet.has(u));
        const rest = list.filter((u) => !selectedSet.has(u));
        return [...moved, ...rest];
      }
      if (direction === 'bottom') {
        const moved = list.filter((u) => selectedSet.has(u));
        const rest = list.filter((u) => !selectedSet.has(u));
        return [...rest, ...moved];
      }
      if (direction === 'up') {
        for (let i = 1; i < list.length; i += 1) {
          if (selectedSet.has(list[i]) && !selectedSet.has(list[i - 1])) {
            [list[i - 1], list[i]] = [list[i], list[i - 1]];
          }
        }
        return list;
      }
      for (let i = list.length - 2; i >= 0; i -= 1) {
        if (selectedSet.has(list[i]) && !selectedSet.has(list[i + 1])) {
          [list[i], list[i + 1]] = [list[i + 1], list[i]];
        }
      }
      return list;
    });
  };

  // 1. Activities Sub-View
  if (viewMode === 'activities') {
    return (
      <SecurityActivitiesView
        title="Teams"
        activities={activities}
        onBack={() => setViewMode('list')}
      />
    );
  }

  // 2. Add / Edit Team Sub-View (Matches Ceipal image (32).png & image (33).png)
  if (viewMode === 'form') {
    return (
      <div className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Teams</h2>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          </div>

          <form onSubmit={handleSaveTeam} className="p-6 space-y-5">
            {/* Business Unit * */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <label className="md:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Business Unit <span className="text-rose-500">*</span>
              </label>
              <div className="md:col-span-4 relative">
                <select
                  value={businessUnit}
                  onChange={(e) => setBusinessUnit(e.target.value)}
                  className="w-full appearance-none rounded-md border border-slate-300 bg-white py-2 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
                >
                  {BUSINESS_UNITS.map((bu) => (
                    <option key={bu} value={bu}>
                      {bu}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {/* Team Name * */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <label className="md:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Team Name <span className="text-rose-500">*</span>
              </label>
              <div className="md:col-span-4">
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Enter team name"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                />
              </div>
            </div>

            {/* Team Lead * (Role + User Side-by-Side) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <label className="md:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Team Lead <span className="text-rose-500">*</span>
              </label>
              <div className="md:col-span-4 relative">
                <select
                  value={leadRole}
                  onChange={(e) => setLeadRole(e.target.value)}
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
              <div className="md:col-span-5 relative">
                <select
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className={`w-full appearance-none rounded-md border py-2 pl-3 pr-8 text-xs outline-none cursor-pointer bg-white dark:bg-[#0F172A] ${
                    !leadName
                      ? 'border-rose-400 text-slate-500 dark:border-rose-500'
                      : 'border-slate-300 text-slate-800 focus:border-[#1877F2] dark:border-slate-700 dark:text-white'
                  }`}
                >
                  <option value="">Select</option>
                  {TEAM_HIERARCHY_USER_POOL.map((user) => (
                    <option key={user} value={user}>
                      {user}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {/* Team Description */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <label className="md:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Team Description
              </label>
              <div className="md:col-span-4">
                <input
                  type="text"
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  placeholder="Optional description"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                />
              </div>
            </div>

            {/* Team Data Access Permissions */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start pt-1">
              <label className="md:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-1">
                Team Data Access Permissions
              </label>
              <div className="md:col-span-4 space-y-2.5">
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="radio"
                    name="teamDataAccess"
                    checked={dataAccessPermission === 'shared'}
                    onChange={() => setDataAccessPermission('shared')}
                    className="h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                  />
                  <span>Data is shared across the team members</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="radio"
                    name="teamDataAccess"
                    checked={dataAccessPermission === 'lead_only'}
                    onChange={() => setDataAccessPermission('lead_only')}
                    className="h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                  />
                  <span>Only team lead can view the data of team members</span>
                </label>
              </div>
              <div className="md:col-span-5 pt-0.5">
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowSubordinateDrilldown}
                    onChange={(e) => setAllowSubordinateDrilldown(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                  />
                  <span>Allow team lead to drilldown to view subordinate data</span>
                </label>
              </div>
            </div>

            {/* Team members under this hierarchy Dual Shuttle (Matches Ceipal image (33).png) */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Team members under this hierarchy
              </div>

              <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                {/* Source List */}
                <div className="flex-1 rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0F172A] overflow-hidden">
                  <div className="border-b border-slate-200 bg-[#F8FAFC] px-3 py-2 text-center text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    Source List
                  </div>
                  <div className="p-2.5 border-b border-slate-100 dark:border-slate-800">
                    <div className="relative">
                      <input
                        type="text"
                        value={sourceSearch}
                        onChange={(e) => setSourceSearch(e.target.value)}
                        placeholder="Search by name"
                        className="w-full rounded border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#1E293B] dark:text-white"
                      />
                      <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>
                  <div className="h-60 overflow-y-auto p-1.5 space-y-0.5">
                    {sourceListUsers.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400">
                        No available users match your search.
                      </div>
                    ) : (
                      sourceListUsers.map((user) => {
                        const isSelected = selectedSourceUsers.includes(user);
                        return (
                          <button
                            key={user}
                            type="button"
                            onClick={() =>
                              setSelectedSourceUsers((prev) =>
                                prev.includes(user)
                                  ? prev.filter((x) => x !== user)
                                  : [...prev, user]
                              )
                            }
                            className={`w-full rounded px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-blue-100 font-semibold text-[#1877F2] dark:bg-blue-950/60 dark:text-blue-300'
                                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            {user}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Middle Transfer Controls */}
                <div className="flex lg:flex-col items-center justify-center gap-1.5 py-1">
                  <button
                    type="button"
                    onClick={moveSelectedToTarget}
                    title="Add selected to team"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#3B82F6] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={moveAllToTarget}
                    title="Add all to team"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#3B82F6] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={moveSelectedToSource}
                    title="Remove selected from team"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#3B82F6] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={moveAllToSource}
                    title="Remove all from team"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#3B82F6] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </button>
                </div>

                {/* Target List */}
                <div className="flex-1 rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0F172A] overflow-hidden">
                  <div className="border-b border-slate-200 bg-[#F8FAFC] px-3 py-2 text-center text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    Target List ({targetMembers.length})
                  </div>
                  <div className="p-2.5 border-b border-slate-100 dark:border-slate-800">
                    <div className="relative">
                      <input
                        type="text"
                        value={targetSearch}
                        onChange={(e) => setTargetSearch(e.target.value)}
                        placeholder="Search by name"
                        className="w-full rounded border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#1E293B] dark:text-white"
                      />
                      <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>
                  <div className="h-60 overflow-y-auto p-1.5 space-y-0.5">
                    {filteredTargetMembers.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400">
                        No members assigned to this hierarchy yet.
                      </div>
                    ) : (
                      filteredTargetMembers.map((member) => {
                        const isSelected = selectedTargetUsers.includes(member);
                        return (
                          <button
                            key={member}
                            type="button"
                            onClick={() =>
                              setSelectedTargetUsers((prev) =>
                                prev.includes(member)
                                  ? prev.filter((x) => x !== member)
                                  : [...prev, member]
                              )
                            }
                            className={`w-full rounded px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-blue-100 font-semibold text-[#1877F2] dark:bg-blue-950/60 dark:text-blue-300'
                                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            {member}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right Reorder Controls */}
                <div className="flex lg:flex-col items-center justify-center gap-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => reorderTarget('up')}
                    title="Move up"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#60A5FA] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4 rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderTarget('top')}
                    title="Move to top"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#60A5FA] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronsUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderTarget('down')}
                    title="Move down"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#60A5FA] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4 rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderTarget('bottom')}
                    title="Move to bottom"
                    className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#60A5FA] text-white shadow-2xs hover:bg-[#1877F2] transition-colors cursor-pointer"
                  >
                    <ChevronsDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Footer Save / Cancel */}
            <div className="flex items-center justify-center gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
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
        </div>
      </div>
    );
  }

  // 3. Main Teams List + Unassigned Users Sidebar (Matches Ceipal image (19).png)
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">Teams</h2>
          <div className="flex items-center gap-2">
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
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Two-column Body: Teams Table + Unassigned Users Sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 p-5">
          {/* Left: Search + Table + Pagination */}
          <div className="xl:col-span-9 space-y-3 min-w-0">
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

            <div className="ceipal-table-scroll overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0F172A]">
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={() => handleSort('name')}
                        className="inline-flex items-center gap-1.5 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                      >
                        TEAM NAME
                        {renderSortIcon('name')}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={() => handleSort('businessUnit')}
                        className="inline-flex items-center gap-1.5 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                      >
                        BUSINESS UNIT
                        {renderSortIcon('businessUnit')}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={() => handleSort('leadName')}
                        className="inline-flex items-center gap-1.5 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                      >
                        TEAM LEAD
                        {renderSortIcon('leadName')}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      NUMBER OF MEMBERS IN TEAM
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-6 text-[13px] text-slate-500 dark:text-slate-400"
                      >
                        No Records Found.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((team) => (
                      <tr
                        key={team.id}
                        className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3 text-[13px] font-medium text-slate-800 dark:text-slate-100">
                          {team.name}
                        </td>
                        <td className="px-4 py-3 text-[13px] text-slate-600 dark:text-slate-300">
                          {team.businessUnit}
                        </td>
                        <td className="px-4 py-3 text-[13px] text-slate-700 dark:text-slate-200">
                          {team.leadName}
                        </td>
                        <td className="px-4 py-3 text-[13px] text-slate-700 dark:text-slate-200">
                          {team.memberCount}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => openEditForm(team)}
                              title="Edit Team"
                              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1877F2] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewingTeam(team)}
                              title="View Team Members"
                              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1877F2] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(team)}
                              title="Delete Team"
                              className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/40 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
                    pageNumbers.map((page) => (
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

          {/* Right: Unassigned Users Panel (Matches Ceipal image (19).png) */}
          <div className="xl:col-span-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[13.5px] font-bold text-slate-800 dark:text-white">
                Unassigned Users
              </h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {unassignedUsers.length}
              </span>
            </div>
            <div className="max-h-[430px] overflow-y-auto rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5 space-y-2 dark:border-slate-800 dark:bg-[#0F172A]">
              {unassignedUsers.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  All users are assigned to teams.
                </div>
              ) : (
                unassignedUsers.map((user) => (
                  <div
                    key={user}
                    className="rounded-md border border-slate-200/80 bg-white px-3.5 py-2.5 text-[12.5px] font-medium text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-[#1E293B] dark:text-slate-200"
                  >
                    {user}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* View Team Members Modal */}
      {viewingTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setViewingTeam(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#1877F2]" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {viewingTeam.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Lead: {viewingTeam.leadName} · {viewingTeam.businessUnit}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingTeam(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-5 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Members in Hierarchy ({viewingTeam.members?.length || viewingTeam.memberCount})
              </div>
              {(viewingTeam.members || []).length === 0 ? (
                <p className="text-xs text-slate-500">No members listed yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {(viewingTeam.members || []).map((member, idx) => (
                    <div
                      key={member}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-200"
                    >
                      <span>{member}</span>
                      <span className="text-[10px] text-slate-400">#{idx + 1}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  const target = viewingTeam;
                  setViewingTeam(null);
                  openEditForm(target);
                }}
                className="rounded-lg bg-[#1877F2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1464cc] cursor-pointer"
              >
                Edit Team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
