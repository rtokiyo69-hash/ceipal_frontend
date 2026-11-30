import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pencil,
  Plus,
  Search,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

type NoticePeriodRecord = {
  id: string;
  name: string;
  days: number;
  createdBy: string;
  modifiedBy: string;
  modifiedAt: string;
};

type NoticePeriodActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type NoticePeriodsData = {
  periods: NoticePeriodRecord[];
  activities: NoticePeriodActivity[];
};

type SortKey = 'name' | 'days' | 'createdBy' | 'modifiedBy' | 'modifiedAt';

const STORAGE_KEY = 'ats_applicant_notice_periods';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const INITIAL_PERIODS: NoticePeriodRecord[] = [
  'Immediate Joiner|5',
  'Any|10',
  '45 Days|45',
  '7 Days|7',
  'Currently Serving Notice Period|40',
  'More than 3 Months|100',
  '3 Months|90',
  '2 Months|60',
  '1 Month|30',
  '15 Days or Less|15',
].map((entry, index) => {
  const [name, days] = entry.split('|');
  return {
    id: `notice-period-${index + 1}`,
    name,
    days: Number(days),
    createdBy: 'Default',
    modifiedBy: 'N/A',
    modifiedAt: 'N/A',
  };
});

const INITIAL_DATA: NoticePeriodsData = { periods: INITIAL_PERIODS, activities: [] };

const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

function loadData(): NoticePeriodsData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DATA;
    const parsed: Partial<NoticePeriodsData> = JSON.parse(stored);
    return {
      periods: Array.isArray(parsed.periods) ? parsed.periods : INITIAL_PERIODS,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load applicant notice periods:', error);
    return INITIAL_DATA;
  }
}

function formatNow(): string {
  return new Date().toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ApplicantNoticePeriods: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<NoticePeriodsData>(loadData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);
  const [editing, setEditing] = useState<{ id?: string; name: string; days: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<NoticePeriodRecord | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredPeriods = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = data.periods.filter((period) =>
      `${period.name} ${period.days} ${period.createdBy} ${period.modifiedBy}`
        .toLowerCase()
        .includes(query),
    );
    if (!sort) return matches;
    return [...matches].sort((a, b) => {
      const left = a[sort.key];
      const right = b[sort.key];
      const comparison =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' });
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [data.periods, search, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredPeriods.length / pageSize));
  const pageStart = filteredPeriods.length ? (page - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(page * pageSize, filteredPeriods.length);
  const visiblePeriods = filteredPeriods.slice((page - 1) * pageSize, page * pageSize);
  const averageDays = data.periods.length
    ? Math.round(data.periods.reduce((total, period) => total + period.days, 0) / data.periods.length)
    : 0;

  const commit = (next: NoticePeriodsData, successMessage: string): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      setNotice({ type: 'success', text: successMessage });
      window.setTimeout(() => setNotice(null), 3500);
      return true;
    } catch (error) {
      console.error('Unable to save applicant notice periods:', error);
      setNotice({ type: 'error', text: 'Could not save your changes. Please try again.' });
      window.setTimeout(() => setNotice(null), 3500);
      return false;
    }
  };

  const setSortFor = (key: SortKey) => {
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    );
  };

  const savePeriod = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;

    const name = editing.name.trim();
    const days = Number(editing.days);
    if (!name || !Number.isInteger(days) || days < 0) {
      setNotice({ type: 'error', text: 'Enter a name and a whole number of days (0 or more).' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }
    if (data.periods.some((period) => period.name.toLowerCase() === name.toLowerCase() && period.id !== editing.id)) {
      setNotice({ type: 'error', text: 'A notice period with this name already exists.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }

    const actor = currentUser?.name || 'Admin';
    const timestamp = formatNow();
    const action = `${editing.id ? 'Updated' : 'Added'} notice period “${name}”`;
    const activity: NoticePeriodActivity = {
      id: `activity-${Date.now()}`,
      action,
      user: actor,
      date: timestamp,
    };
    const periods = editing.id
      ? data.periods.map((period) =>
          period.id === editing.id
            ? { ...period, name, days, modifiedBy: actor, modifiedAt: timestamp }
            : period,
        )
      : [
          ...data.periods,
          {
            id: `notice-period-${Date.now()}`,
            name,
            days,
            createdBy: actor,
            modifiedBy: actor,
            modifiedAt: timestamp,
          },
        ];

    if (commit({ ...data, periods, activities: [activity, ...data.activities] }, 'Notice period saved.')) {
      setEditing(null);
    }
  };

  const deletePeriod = () => {
    if (!pendingDelete) return;
    const actor = currentUser?.name || 'Admin';
    const timestamp = formatNow();
    const activity: NoticePeriodActivity = {
      id: `activity-${Date.now()}`,
      action: `Deleted notice period “${pendingDelete.name}”`,
      user: actor,
      date: timestamp,
    };
    if (
      commit(
        {
          ...data,
          periods: data.periods.filter((period) => period.id !== pendingDelete.id),
          activities: [activity, ...data.activities],
        },
        'Notice period deleted.',
      )
    ) {
      setPendingDelete(null);
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sort?.key !== key) return <span className="text-[#94A3B8]">↕</span>;
    return sort.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;
  };

  const renderSortButton = (label: string, key: SortKey) => (
    <button
      type="button"
      onClick={() => setSortFor(key)}
      className="inline-flex items-center gap-1.5 text-left"
      aria-label={`Sort by ${label}`}
    >
      {label}
      {renderSortIcon(key)}
    </button>
  );

  return (
    <div className="space-y-4 pb-8">
      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`fixed right-6 top-20 z-[90] flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-white shadow-xl ${
            notice.type === 'success' ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {notice.text}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
        <div className="flex flex-col gap-4 border-b border-[#E8EEF6] bg-gradient-to-r from-white via-white to-[#EFF6FF] p-5 dark:border-[#334155] dark:from-[#1E293B] dark:via-[#1E293B] dark:to-[#172554] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB] dark:text-[#93C5FD]">
              Applicants · Administration
            </p>
            <h1 className="mt-1 text-lg font-bold text-[#1E293B] dark:text-white">Notice Periods</h1>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
              Manage the notice period options available on applicant profiles.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActivitiesOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#D8E3F1] bg-white px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]"
            >
              <Activity className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
              Activities
              {data.activities.length > 0 && (
                <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">
                  {data.activities.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setEditing({ name: '', days: '' })}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
            >
              <Plus className="h-4 w-4" />
              Add notice period
            </button>
          </div>
        </div>

        <div className="grid gap-3 border-b border-[#E8EEF6] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]/50 sm:grid-cols-3 sm:px-6">
          <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3 dark:border-[#334155] dark:bg-[#1E293B]">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E3A5F] dark:text-[#93C5FD]">
              <Timer className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">Notice period options</p>
              <p className="text-sm font-bold text-[#1E293B] dark:text-white">{data.periods.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3 dark:border-[#334155] dark:bg-[#1E293B]">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#15803D] dark:bg-green-950/40 dark:text-green-300">
              <Clock3 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">Average duration</p>
              <p className="text-sm font-bold text-[#1E293B] dark:text-white">{averageDays} days</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3 dark:border-[#334155] dark:bg-[#1E293B]">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#C2410C] dark:bg-orange-950/40 dark:text-orange-300">
              <Activity className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">Recent changes</p>
              <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                {data.activities.length ? data.activities[0].date : 'No changes yet'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <label className="flex h-10 w-full max-w-md items-center gap-2 rounded-xl border border-[#D8E3F1] bg-white px-3 text-[#64748B] transition-colors focus-within:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-400">
            <Search className="h-4 w-4 shrink-0" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search notice periods..."
              aria-label="Search notice periods"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#1E293B] outline-none placeholder:text-[#94A3B8] dark:text-white"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <span className="text-xs text-[#64748B] dark:text-slate-400">
            {filteredPeriods.length} {filteredPeriods.length === 1 ? 'notice period' : 'notice periods'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                <th scope="col" className="px-6 py-3">{renderSortButton('Applicant notice period', 'name')}</th>
                <th scope="col" className="px-4 py-3">{renderSortButton('Notice period in days', 'days')}</th>
                <th scope="col" className="px-4 py-3">{renderSortButton('Created by', 'createdBy')}</th>
                <th scope="col" className="px-4 py-3">{renderSortButton('Modified by', 'modifiedBy')}</th>
                <th scope="col" className="px-4 py-3">{renderSortButton('Last modified', 'modifiedAt')}</th>
                <th scope="col" className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
              {visiblePeriods.map((period) => (
                <tr key={period.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                  <td className="max-w-[360px] whitespace-normal px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">
                    {period.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="inline-flex min-w-14 items-center justify-center rounded-lg bg-[#EFF6FF] px-2.5 py-1.5 font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">
                      {period.days}
                      <span className="ml-1 font-normal text-[#64748B] dark:text-slate-300">days</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{period.createdBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{period.modifiedBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{period.modifiedAt}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit notice period ${period.name}`}
                        onClick={() => setEditing({ id: period.id, name: period.name, days: String(period.days) })}
                        className="rounded-lg p-2 text-[#475569] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F] dark:hover:text-[#BFDBFE]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete notice period ${period.name}`}
                        onClick={() => setPendingDelete(period)}
                        className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-slate-400 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!visiblePeriods.length && (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center">
                    <Search className="mx-auto h-7 w-7 text-[#94A3B8]" />
                    <p className="mt-3 text-sm font-semibold text-[#334155] dark:text-slate-200">No notice periods found</p>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                      Try a different search or add a new notice period.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-4 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            Showing {pageStart}–{pageEnd} of {filteredPeriods.length} entries
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="notice-period-page-size">Rows</label>
            <select
              id="notice-period-page-size"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-[#D8E3F1] bg-white px-2 py-1.5 text-xs text-[#334155] outline-none focus:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
            >
              {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-[#D8E3F1] p-1.5 text-[#475569] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#334155] dark:text-slate-300 dark:hover:bg-[#334155]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-14 text-center">Page {page} of {pageCount}</span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= pageCount}
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              className="rounded-lg border border-[#D8E3F1] p-1.5 text-[#475569] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#334155] dark:text-slate-300 dark:hover:bg-[#334155]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {editing && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditing(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="notice-period-editor-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-start justify-between border-b border-[#E8EEF6] p-5 dark:border-[#334155]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB] dark:text-[#93C5FD]">
                  Applicant settings
                </p>
                <h2 id="notice-period-editor-title" className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">
                  {editing.id ? 'Edit notice period' : 'Add notice period'}
                </h2>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  Add a clear label and its equivalent duration in days.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close notice period form"
                onClick={() => setEditing(null)}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-300 dark:hover:bg-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={savePeriod} className="space-y-4 p-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Applicant notice period</span>
                <input
                  autoFocus
                  required
                  maxLength={80}
                  value={editing.name}
                  onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                  placeholder="e.g. 30 Days"
                  className={inputClass}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Notice period in days</span>
                <span className="relative block">
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={editing.days}
                    onChange={(event) => setEditing({ ...editing, days: event.target.value })}
                    placeholder="e.g. 30"
                    className={`${inputClass} pr-14`}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-[#64748B] dark:text-slate-400">
                    days
                  </span>
                </span>
              </label>
              <div className="flex justify-end gap-2 border-t border-[#E8EEF6] pt-4 dark:border-[#334155]">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Save notice period
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-notice-period-title"
            className="w-full max-w-md rounded-2xl border border-[#D8E3F1] bg-white p-5 shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <h2 id="delete-notice-period-title" className="text-base font-bold text-[#1E293B] dark:text-white">
              Delete notice period?
            </h2>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
              “{pendingDelete.name}” will be removed from the available applicant options.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]"
              >
                Keep it
              </button>
              <button
                type="button"
                onClick={deletePeriod}
                className="h-10 rounded-xl bg-[#B91C1C] px-4 text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                Delete
              </button>
            </div>
          </section>
        </div>
      )}

      {activitiesOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-slate-950/35"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActivitiesOpen(false);
          }}
        >
          <aside
            aria-label="Notice period activity history"
            className="flex h-full w-full max-w-md flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF6] p-5 dark:border-[#334155]">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#93C5FD]">
                  <Clock3 className="h-4 w-4" /> Audit trail
                </p>
                <h2 className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">Notice period activity</h2>
              </div>
              <button
                type="button"
                aria-label="Close activity history"
                onClick={() => setActivitiesOpen(false)}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {data.activities.length ? (
                data.activities.map((activity) => (
                  <article key={activity.id} className="rounded-xl border border-[#E2E8F0] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                    <p className="text-sm font-semibold text-[#1E293B] dark:text-white">{activity.action}</p>
                    <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
                      {activity.user} · {activity.date}
                    </p>
                  </article>
                ))
              ) : (
                <div className="py-12 text-center">
                  <Activity className="mx-auto h-7 w-7 text-[#94A3B8]" />
                  <p className="mt-3 text-sm font-semibold text-[#334155] dark:text-slate-200">No activity yet</p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                    Changes to notice periods will appear here.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
