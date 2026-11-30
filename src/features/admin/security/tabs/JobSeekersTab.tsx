import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Lock,
  Search,
  Unlock,
  UserCheck,
  UserX,
  X
} from 'lucide-react';
import {
  INITIAL_JOB_SEEKERS,
  JobSeekerPortalAccount,
  SecurityActivityEntry
} from '../securityMockData';
import { SecurityActivitiesView } from '../components/SecurityActivitiesView';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  resetVersion?: number;
}

type SortField = 'name' | 'email' | 'lastLoggedOn';
type SortDirection = 'asc' | 'desc';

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

function parsePortalDate(value: string): number {
  if (!value || value === 'N/A') return -1;
  const [datePart, timePart = '00:00:00'] = value.split(' ');
  const [dd, mm, yyyy] = datePart.split('/').map(Number);
  const [hh, min, ss] = timePart.split(':').map(Number);
  if (!dd || !mm || !yyyy) return -1;
  return new Date(yyyy, mm - 1, dd, hh || 0, min || 0, ss || 0).getTime();
}

export const JobSeekersTab: React.FC<Props> = ({ onShowToast, resetVersion = 0 }) => {
  const prevResetRef = useRef(resetVersion);
  const [jobSeekers, setJobSeekers] = useState<JobSeekerPortalAccount[]>(INITIAL_JOB_SEEKERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showActivitiesModal, setShowActivitiesModal] = useState(false);

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setShowActivitiesModal(false);
    }
  }, [resetVersion]);
  const [activities, setActivities] = useState<SecurityActivityEntry[]>([]);

  const appendActivity = (target: string, action: string) => {
    setActivities((prev) => [
      {
        id: `js-act-${Date.now()}`,
        dateTime: formatCurrentTimestamp(),
        description: `${action} for "${target}" by SuperAdmin.`
      },
      ...prev
    ]);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#1877F2]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#1877F2]" />
    );
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? jobSeekers.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.email.toLowerCase().includes(q)
        )
      : jobSeekers;

    if (!sortField) return filtered;

    return [...filtered].sort((a, b) => {
      if (sortField === 'lastLoggedOn') {
        const diff = parsePortalDate(a.lastLoggedOn) - parsePortalDate(b.lastLoggedOn);
        return sortDir === 'asc' ? diff : -diff;
      }
      const valA = a[sortField].toLowerCase();
      const valB = b[sortField].toLowerCase();
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [jobSeekers, searchQuery, sortField, sortDir]);

  const totalEntries = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(startIdx, startIdx + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const startEntry = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalEntries);

  const toggleActiveStatus = (item: JobSeekerPortalAccount) => {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active';
    setJobSeekers((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
    );
    const actionLabel =
      nextStatus === 'Active'
        ? 'Activated jobseeker portal account'
        : 'Deactivated jobseeker portal account';
    appendActivity(item.name, actionLabel);
    onShowToast(
      `${item.name} has been ${nextStatus === 'Active' ? 'activated' : 'deactivated'}.`,
      'success'
    );
  };

  const toggleLockStatus = (item: JobSeekerPortalAccount) => {
    const nextLocked = !item.isLocked;
    setJobSeekers((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, isLocked: nextLocked } : row))
    );
    const actionLabel = nextLocked
      ? 'Locked jobseeker portal account'
      : 'Unlocked jobseeker portal account';
    appendActivity(item.name, actionLabel);
    onShowToast(
      `${item.name}'s account has been ${nextLocked ? 'locked' : 'unlocked'}.`,
      nextLocked ? 'info' : 'success'
    );
  };

  const confirmPendingAccount = (item: JobSeekerPortalAccount) => {
    setJobSeekers((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, status: 'Active' } : row))
    );
    appendActivity(item.name, 'Confirmed and activated pending jobseeker registration');
    onShowToast(`${item.name} has been confirmed and activated.`, 'success');
  };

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

  if (showActivitiesModal) {
    return (
      <SecurityActivitiesView
        title="Jobseekers"
        activities={activities}
        onBack={() => setShowActivitiesModal(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        {/* Header Bar */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              Jobseekers
            </h2>
            <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
              (These settings allow you to view and Activate/Deactivate those applicants who registered in the Company Career Portal to apply for a Job)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowActivitiesModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Clock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            Activities
          </button>
        </div>

        {/* Search Toolbar */}
        <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <div className="relative w-full max-w-[260px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search"
              aria-label="Search jobseekers by name or email"
              className="h-8 w-full rounded-md border border-slate-300 bg-white pr-8 pl-8 text-[12.5px] text-slate-800 placeholder-slate-400 transition focus:border-[#1877F2] focus:outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-100 dark:placeholder-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                title="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="ceipal-table-scroll overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0F172A]">
                <th className="px-5 py-3 text-[11px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1.5 font-bold uppercase transition hover:text-[#1877F2]"
                  >
                    NAME
                    {renderSortIcon('name')}
                  </button>
                </th>
                <th className="px-5 py-3 text-[11px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  <button
                    type="button"
                    onClick={() => handleSort('email')}
                    className="inline-flex items-center gap-1.5 font-bold uppercase transition hover:text-[#1877F2]"
                  >
                    EMAIL
                    {renderSortIcon('email')}
                  </button>
                </th>
                <th className="px-5 py-3 text-[11px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  <button
                    type="button"
                    onClick={() => handleSort('lastLoggedOn')}
                    className="inline-flex items-center gap-1.5 font-bold uppercase transition hover:text-[#1877F2]"
                  >
                    LAST LOGGED ON
                    {renderSortIcon('lastLoggedOn')}
                  </button>
                </th>
                <th className="px-5 py-3 text-[11px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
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
                paginatedRows.map((item) => (
                  <tr
                    key={item.id}
                    className="group transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3 text-[13px] font-medium text-slate-800 dark:text-slate-100">
                      <div className="flex items-center gap-2">
                        <span>{item.name}</span>
                        {item.status === 'Inactive' && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            Inactive
                          </span>
                        )}
                        {item.isLocked && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                            Locked
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-slate-600 dark:text-slate-300">
                      {item.email}
                    </td>
                    <td className="px-5 py-3 text-[13px] text-slate-500 dark:text-slate-400">
                      {item.lastLoggedOn}
                    </td>
                    <td className="px-5 py-3 text-[12.5px]">
                      {item.status === 'Confirmation Pending' ? (
                        <div className="flex items-center gap-2.5">
                          <span className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                            Confirmation Pending
                          </span>
                          <button
                            type="button"
                            onClick={() => confirmPendingAccount(item)}
                            title="Confirm and activate jobseeker registration"
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#1877F2] opacity-0 transition group-hover:opacity-100 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => toggleActiveStatus(item)}
                            title={
                              item.status === 'Active'
                                ? 'Deactivate Jobseeker'
                                : 'Activate Jobseeker'
                            }
                            aria-label={
                              item.status === 'Active'
                                ? `Deactivate ${item.name}`
                                : `Activate ${item.name}`
                            }
                            className={`rounded p-1 transition ${
                              item.status === 'Active'
                                ? 'text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400'
                                : 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40'
                            }`}
                          >
                            {item.status === 'Active' ? (
                              <UserX className="h-4 w-4" />
                            ) : (
                              <UserCheck className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLockStatus(item)}
                            title={item.isLocked ? 'Unlock Account' : 'Lock Account'}
                            aria-label={
                              item.isLocked
                                ? `Unlock ${item.name}`
                                : `Lock ${item.name}`
                            }
                            className={`rounded p-1 transition ${
                              item.isLocked
                                ? 'text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                            }`}
                          >
                            {item.isLocked ? (
                              <Unlock className="h-4 w-4" />
                            ) : (
                              <Lock className="h-4 w-4" />
                            )}
                          </button>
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
                title="First page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                title="Previous page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              {totalEntries > 0 &&
                pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-[26px] rounded px-2 py-0.5 text-[12px] font-medium transition ${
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
                title="Next page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages || totalEntries === 0}
                onClick={() => setCurrentPage(totalPages)}
                title="Last page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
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
  );
};
