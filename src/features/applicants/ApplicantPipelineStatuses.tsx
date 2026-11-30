import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Mail,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

type PipelineStatusRecord = {
  id: string;
  name: string;
  createdBy: string;
  modifiedBy: string;
  lastModified: string;
  emailEnabled: boolean;
  active: boolean;
  isDefault?: boolean;
  displayOnSubmissionStatuses?: string[];
  displayOnAllSubmissionStatuses?: boolean;
  nextStepStatuses?: string[];
  nextStepOnAllSubmissionStatuses?: boolean;
};

type PipelineStatusActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type PipelineStatusesData = {
  statuses: PipelineStatusRecord[];
  activities: PipelineStatusActivity[];
};

type SortKey = 'name' | 'createdBy' | 'modifiedBy' | 'lastModified';
type PipelineStatusEditor = {
  id?: string;
  name: string;
  emailEnabled: boolean;
  active: boolean;
  isDefault: boolean;
  displayOnSubmissionStatuses: string[];
  displayOnAllSubmissionStatuses: boolean;
  nextStepStatuses: string[];
  nextStepOnAllSubmissionStatuses: boolean;
};

const STORAGE_KEY = 'ats_applicant_pipeline_statuses';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const SUBMISSION_STATUS_OPTIONS = [
  'Submitted to Client',
  'Client Review',
  'Interview Requested',
  'Client Rejected',
  'Waiting for Evaluation by Internal Reviewer',
  'Internal Disqualified',
  'Placed',
  'Offered',
  'Not Joined',
  'Interview Scheduled',
];
const INITIAL_STATUSES: PipelineStatusRecord[] = [
  'Interview Scheduled',
  'Withdrawn',
  'Contacted',
  'Rejected',
  'Applicant not reachable',
  'Profile is not suitable',
].map((name, index) => ({
  id: `pipeline-status-${index + 1}`,
  name,
  createdBy: 'System',
  modifiedBy: 'System',
  lastModified: '03/06/2024 22:51:26',
  emailEnabled: false,
  active: false,
}));

INITIAL_STATUSES.push({
  id: 'pipeline-status-7',
  name: 'Tagged',
  createdBy: 'System',
  modifiedBy: 'Gaurav Ashok Mishra',
  lastModified: '21/04/2026 16:09:22',
  emailEnabled: true,
  active: false,
});

const INITIAL_DATA: PipelineStatusesData = { statuses: INITIAL_STATUSES, activities: [] };
const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

type StatusMultiSelectProps = {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  label: string;
};

const StatusMultiSelect: React.FC<StatusMultiSelectProps> = ({ value, onChange, disabled, label }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const visibleOptions = SUBMISSION_STATUS_OPTIONS.filter((status) =>
    status.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const toggleOption = (status: string) => {
    onChange(value.includes(status) ? value.filter((item) => item !== status) : [...value, status]);
  };

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-full items-center justify-between rounded-lg border border-[#CBD5E1] bg-white px-3 text-left text-xs text-[#334155] outline-none transition-colors hover:border-[#2563EB] focus:border-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:disabled:bg-[#1E293B]"
      >
        <span className="truncate">
          {value.length ? `${value.length} status${value.length === 1 ? '' : 'es'} selected` : 'Select'}
        </span>
        <ChevronDown className={`ml-2 h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 rounded-xl border border-[#D8E3F1] bg-white p-2 shadow-xl dark:border-[#334155] dark:bg-[#1E293B]">
          <label className="mb-2 flex items-center gap-2 rounded-lg border border-[#D8E3F1] px-2.5 py-2 text-[#64748B] dark:border-[#334155] dark:text-slate-400">
            <Search className="h-3.5 w-3.5" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search statuses"
              aria-label={`Search ${label}`}
              className="min-w-0 flex-1 bg-transparent text-xs text-[#1E293B] outline-none dark:text-white"
            />
          </label>
          <div className="max-h-44 space-y-0.5 overflow-y-auto">
            {visibleOptions.map((status) => (
              <label key={status} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-2 text-xs text-[#334155] hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-[#334155]">
                <input
                  type="checkbox"
                  checked={value.includes(status)}
                  onChange={() => toggleOption(status)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>{status}</span>
              </label>
            ))}
            {!visibleOptions.length && <p className="px-2 py-3 text-center text-xs text-[#94A3B8]">No statuses found</p>}
          </div>
        </div>
      )}
    </div>
  );
};

function loadData(): PipelineStatusesData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DATA;
    const parsed: Partial<PipelineStatusesData> = JSON.parse(stored);
    return {
      statuses: Array.isArray(parsed.statuses) ? parsed.statuses : INITIAL_STATUSES,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load applicant pipeline statuses:', error);
    return INITIAL_DATA;
  }
}

function formatNow(): string {
  return new Date().toLocaleString(undefined, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export const ApplicantPipelineStatuses: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<PipelineStatusesData>(loadData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);
  const [editing, setEditing] = useState<PipelineStatusEditor | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredStatuses = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = data.statuses.filter((status) =>
      `${status.name} ${status.createdBy} ${status.modifiedBy}`.toLowerCase().includes(query),
    );
    if (!sort) return matches;
    return [...matches].sort((a, b) => {
      const comparison = a[sort.key].localeCompare(b[sort.key], undefined, {
        numeric: true,
        sensitivity: 'base',
      });
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [data.statuses, search, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredStatuses.length / pageSize));
  const pageStart = filteredStatuses.length ? (page - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(page * pageSize, filteredStatuses.length);
  const visibleStatuses = filteredStatuses.slice((page - 1) * pageSize, page * pageSize);

  const commit = (next: PipelineStatusesData, successMessage: string): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      setNotice({ type: 'success', text: successMessage });
      window.setTimeout(() => setNotice(null), 3500);
      return true;
    } catch (error) {
      console.error('Unable to save applicant pipeline statuses:', error);
      setNotice({ type: 'error', text: 'Could not save your changes. Please try again.' });
      window.setTimeout(() => setNotice(null), 3500);
      return false;
    }
  };

  const makeActivity = (action: string): PipelineStatusActivity => ({
    id: `pipeline-status-activity-${Date.now()}`,
    action,
    user: currentUser?.name || 'Admin',
    date: formatNow(),
  });

  const openNewStatus = () => {
    setEditing({
      name: '',
      emailEnabled: false,
      active: false,
      isDefault: false,
      displayOnSubmissionStatuses: [],
      displayOnAllSubmissionStatuses: false,
      nextStepStatuses: [],
      nextStepOnAllSubmissionStatuses: false,
    });
  };

  const openStatusEditor = (status: PipelineStatusRecord) => {
    setEditing({
      id: status.id,
      name: status.name,
      emailEnabled: status.emailEnabled,
      active: status.active,
      isDefault: status.isDefault ?? false,
      displayOnSubmissionStatuses: status.displayOnSubmissionStatuses || [],
      displayOnAllSubmissionStatuses: status.displayOnAllSubmissionStatuses ?? false,
      nextStepStatuses: status.nextStepStatuses || [],
      nextStepOnAllSubmissionStatuses: status.nextStepOnAllSubmissionStatuses ?? false,
    });
  };

  const saveStatus = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    const name = editing.name.trim();
    if (!name) return;
    if (data.statuses.some((status) =>
      status.name.toLowerCase() === name.toLowerCase() && status.id !== editing.id,
    )) {
      setNotice({ type: 'error', text: 'A pipeline status with this name already exists.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }

    const actor = currentUser?.name || 'Admin';
    const lastModified = formatNow();
    const existing = data.statuses.find((status) => status.id === editing.id);
    const status: PipelineStatusRecord = {
      id: editing.id || `pipeline-status-${Date.now()}`,
      name,
      createdBy: existing?.createdBy || actor,
      modifiedBy: actor,
      lastModified,
      emailEnabled: editing.emailEnabled,
      active: editing.active,
      isDefault: editing.isDefault,
      displayOnSubmissionStatuses: [...editing.displayOnSubmissionStatuses],
      displayOnAllSubmissionStatuses: editing.displayOnAllSubmissionStatuses,
      nextStepStatuses: [...editing.nextStepStatuses],
      nextStepOnAllSubmissionStatuses: editing.nextStepOnAllSubmissionStatuses,
    };
    const updatedStatuses = editing.id
      ? data.statuses.map((item) => (item.id === editing.id ? status : item))
      : [...data.statuses, status];
    const statuses = editing.isDefault
      ? updatedStatuses.map((item) => (item.id === status.id ? item : { ...item, isDefault: false }))
      : updatedStatuses;
    const activity = makeActivity(`${editing.id ? 'Updated' : 'Added'} pipeline status “${name}”`);

    if (commit({ ...data, statuses, activities: [activity, ...data.activities] }, 'Pipeline status saved.')) {
      setEditing(null);
      setPage(Math.ceil(statuses.length / pageSize));
    }
  };

  const toggleStatus = (status: PipelineStatusRecord, field: 'emailEnabled' | 'active') => {
    const enabled = !status[field];
    const modifiedBy = currentUser?.name || 'Admin';
    const lastModified = formatNow();
    const label = field === 'emailEnabled' ? 'Email notifications' : 'Pipeline status';
    const activity = makeActivity(`${enabled ? 'Enabled' : 'Disabled'} ${label.toLowerCase()} for “${status.name}”`);
    commit(
      {
        ...data,
        statuses: data.statuses.map((item) =>
          item.id === status.id ? { ...item, [field]: enabled, modifiedBy, lastModified } : item,
        ),
        activities: [activity, ...data.activities],
      },
      `${label} ${enabled ? 'enabled' : 'disabled'}.`,
    );
  };

  const setSortFor = (key: SortKey) => {
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    );
  };

  const sortButton = (label: string, key: SortKey) => (
    <button
      type="button"
      onClick={() => setSortFor(key)}
      className="inline-flex items-center gap-1.5 text-left"
      aria-label={`Sort by ${label}`}
    >
      {label}
      {sort?.key === key
        ? sort.direction === 'asc'
          ? <ArrowUp className="h-3 w-3" />
          : <ArrowDown className="h-3 w-3" />
        : <span className="text-[#94A3B8]">↕</span>}
    </button>
  );

  if (editing) {
    return (
      <div className="pb-8">
        {notice && (
          <div
            role={notice.type === 'error' ? 'alert' : 'status'}
            className={`fixed right-6 top-20 z-[110] flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-white shadow-xl ${
              notice.type === 'success' ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {notice.text}
          </div>
        )}
        <section className="overflow-visible rounded-2xl border border-[#D8E3F1] bg-white shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
          <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4 dark:border-[#334155] sm:px-6">
            <h1 className="text-base font-bold text-[#1E293B] dark:text-white">Pipeline Statuses</h1>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-[#F1F5F9] px-3 text-xs font-medium text-[#334155] hover:bg-[#E2E8F0] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>

          <form onSubmit={saveStatus} className="space-y-7 p-5 sm:p-6">
            <div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_minmax(300px,1fr)] md:items-start md:gap-8">
              <label htmlFor="pipeline-status-name" className="pt-2 text-xs font-medium text-[#334155] dark:text-slate-200">
                Status Name <span className="text-red-500">*</span>
              </label>
              <div>
                <input
                  id="pipeline-status-name"
                  autoFocus
                  required
                  maxLength={100}
                  value={editing.name}
                  onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                  className={inputClass}
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-[#475569] dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={editing.isDefault}
                    onChange={(event) => setEditing({ ...editing, isDefault: event.target.checked })}
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  Is Default
                </label>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_minmax(300px,1fr)] md:items-center md:gap-8">
              <div>
                <p className="text-xs font-medium text-[#334155] dark:text-slate-200">
                  Display When Submission Status Is:
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#94A3B8]">
                  (Will be displayed when the current submission status is one of the selected statuses.)
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <StatusMultiSelect
                  label="Choose submission statuses that display this pipeline status"
                  value={editing.displayOnSubmissionStatuses}
                  disabled={editing.displayOnAllSubmissionStatuses}
                  onChange={(value) => setEditing({ ...editing, displayOnSubmissionStatuses: value })}
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs text-[#334155] dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={editing.displayOnAllSubmissionStatuses}
                    onChange={(event) =>
                      setEditing({ ...editing, displayOnAllSubmissionStatuses: event.target.checked })
                    }
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  All Statuses
                </label>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_minmax(300px,1fr)] md:items-center md:gap-8">
              <div>
                <p className="text-xs font-medium text-[#334155] dark:text-slate-200">
                  Display These Statuses As Next Step Options When the Submission Is
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#94A3B8]">
                  (When the submission status is selected, these statuses will be shown as potential next steps.)
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <StatusMultiSelect
                  label="Choose submission statuses that show these next-step options"
                  value={editing.nextStepStatuses}
                  disabled={editing.nextStepOnAllSubmissionStatuses}
                  onChange={(value) => setEditing({ ...editing, nextStepStatuses: value })}
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs text-[#334155] dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={editing.nextStepOnAllSubmissionStatuses}
                    onChange={(event) =>
                      setEditing({ ...editing, nextStepOnAllSubmissionStatuses: event.target.checked })
                    }
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  All Statuses
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8EEF6] pt-4 dark:border-[#334155]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] dark:border-[#334155] dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-xl bg-[#2563EB] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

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
        <div className="flex flex-col gap-4 border-b border-[#E8EEF6] p-5 dark:border-[#334155] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <h1 className="text-lg font-bold text-[#1E293B] dark:text-white">Pipeline Statuses</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActivitiesOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]"
            >
              <Clock3 className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
              Activities
            </button>
            <button
              type="button"
              onClick={openNewStatus}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>

        <div className="p-4 sm:px-6">
          <label className="flex h-9 w-full max-w-[360px] items-center gap-2 rounded-lg border border-[#D8E3F1] bg-white px-3 text-[#64748B] transition-colors focus-within:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-400">
            <Search className="h-4 w-4 shrink-0" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search"
              aria-label="Search pipeline statuses"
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                <th scope="col" className="px-6 py-3">{sortButton('Name', 'name')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Created by', 'createdBy')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Modified by', 'modifiedBy')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Last modified', 'lastModified')}</th>
                <th scope="col" className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
              {visibleStatuses.map((status) => (
                <tr key={status.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                  <td className="px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">{status.name}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{status.createdBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{status.modifiedBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{status.lastModified}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        aria-label={`Edit pipeline status ${status.name}`}
                        onClick={() => openStatusEditor(status)}
                        className="rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={status.emailEnabled}
                        aria-label={`${status.emailEnabled ? 'Disable' : 'Enable'} email for ${status.name}`}
                        onClick={() => toggleStatus(status, 'emailEnabled')}
                        className={`rounded-md p-1.5 transition-colors ${
                          status.emailEnabled
                            ? 'bg-[#F0FDF4] text-[#16A34A] dark:bg-green-950/40 dark:text-green-300'
                            : 'text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-300 dark:hover:bg-[#334155]'
                        }`}
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={status.active}
                        aria-label={`${status.active ? 'Disable' : 'Enable'} pipeline status ${status.name}`}
                        onClick={() => toggleStatus(status, 'active')}
                        className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                          status.active ? 'bg-[#2563EB]' : 'bg-[#CBD5E1] dark:bg-slate-600'
                        }`}
                      >
                        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                          status.active ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!visibleStatuses.length && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Search className="mx-auto h-6 w-6 text-[#94A3B8]" />
                    <p className="mt-2 text-sm font-semibold text-[#334155] dark:text-slate-200">No pipeline statuses found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-4 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Showing {pageStart} to {pageEnd} of {filteredStatuses.length} entries</p>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="First page" disabled={page <= 1} onClick={() => setPage(1)} className="rounded-md px-1 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">«</button>
            <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-md p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-6 rounded-full bg-[#DBEAFE] px-2 py-1 text-center font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">{page}</span>
            <button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-md p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">
              <ChevronRight className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Last page" disabled={page >= pageCount} onClick={() => setPage(pageCount)} className="rounded-md px-1 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">»</button>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="ml-1 rounded-md border border-[#D8E3F1] bg-white px-2 py-1.5 text-xs text-[#334155] outline-none focus:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
            >
              {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </div>
        </div>
      </section>

      {activitiesOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-slate-950/35"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActivitiesOpen(false);
          }}
        >
          <aside
            aria-label="Pipeline status activity history"
            className="flex h-full w-full max-w-md flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF6] p-5 dark:border-[#334155]">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#93C5FD]">
                  <Clock3 className="h-4 w-4" /> Activities
                </p>
                <h2 className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">Recent changes</h2>
              </div>
              <button type="button" aria-label="Close activities" onClick={() => setActivitiesOpen(false)} className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {data.activities.length ? (
                data.activities.map((activity) => (
                  <article key={activity.id} className="rounded-xl border border-[#E2E8F0] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                    <p className="text-sm font-semibold text-[#1E293B] dark:text-white">{activity.action}</p>
                    <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">{activity.user} · {activity.date}</p>
                  </article>
                ))
              ) : (
                <div className="py-12 text-center">
                  <Activity className="mx-auto h-7 w-7 text-[#94A3B8]" />
                  <p className="mt-3 text-sm font-semibold text-[#334155] dark:text-slate-200">No activities yet</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
