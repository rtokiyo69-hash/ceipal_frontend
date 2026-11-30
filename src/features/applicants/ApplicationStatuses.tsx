import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Mail,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

type StatusCategory = {
  id: string;
  name: string;
  createdBy: string;
  modifiedBy: string;
  modifiedAt: string;
};

type ApplicationStatus = {
  id: string;
  name: string;
  restrictions: string;
  category: string;
  createdBy: string;
  modifiedBy: string;
  modifiedAt: string;
  emailEnabled: boolean;
  active: boolean;
};

type StatusActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type ApplicationStatusesData = {
  categories: StatusCategory[];
  statuses: ApplicationStatus[];
  activities: StatusActivity[];
};

type ApplicationStatusTab = 'categories' | 'statuses';
type SortKey = 'name' | 'restrictions' | 'category' | 'createdBy' | 'modifiedBy' | 'modifiedAt';
type Editor =
  | { kind: 'category'; id: string; name: string }
  | {
      kind: 'status';
      id?: string;
      name: string;
      restrictions: string;
      category: string;
      emailEnabled: boolean;
      active: boolean;
    };

const STORAGE_KEY = 'ats_application_statuses_admin';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const INITIAL_CATEGORIES: StatusCategory[] = [
  ['Disqualified', 'N/A', 'N/A', '27/09/2025 06:09:28'],
  ['Onboarding Cancelled', 'N/A', 'N/A', '27/09/2025 06:09:28'],
  ['Wish to Discuss', 'N/A', 'N/A', '12/11/2026 14:53:28'],
  ['Onboarding Initiated', 'N/A', 'N/A', '12/11/2026 14:53:28'],
  ['Submitted in VMS', 'N/A', 'N/A', '12/11/2026 14:53:28'],
  ['VMS Submission Initiated', 'N/A', 'N/A', '12/11/2026 14:53:28'],
  ['Confirmed', 'N/A', 'N/A', '11/06/2024 18:41:21'],
  ['Interview Scheduled', 'N/A', 'N/A', '03/06/2024 22:51:27'],
  ['Internal Interview', 'N/A', 'N/A', 'N/A'],
  ['Drop', 'N/A', 'N/A', 'N/A'],
  ['Default', 'N/A', 'N/A', 'N/A'],
].map(([name, createdBy, modifiedBy, modifiedAt], index) => ({
  id: `application-status-category-${index + 1}`,
  name,
  createdBy,
  modifiedBy,
  modifiedAt,
}));

const INITIAL_STATUSES: ApplicationStatus[] = [
  {
    name: 'Tech Evaluation Select',
    restrictions: 'Tech Interview scheduled',
    category: 'Internal Interview',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    modifiedAt: '28/04/2026 14:41:56',
    emailEnabled: false,
    active: false,
  },
  {
    name: 'Tech Evaluation Reject',
    restrictions: 'Tech Interview scheduled',
    category: 'Internal Interview',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    modifiedAt: '28/04/2026 11:59:55',
    emailEnabled: false,
    active: false,
  },
  {
    name: 'Tech Interview scheduled',
    restrictions: 'Tech Interview scheduled, Tech …',
    category: 'Internal Interview',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    modifiedAt: '28/04/2026 12:04:33',
    emailEnabled: false,
    active: true,
  },
  {
    name: 'Disqualified',
    restrictions: 'N/A',
    category: 'Disqualified',
    createdBy: 'System Default',
    modifiedBy: 'Gaurav Ashok Mishra',
    modifiedAt: '11/03/2026 17:27:05',
    emailEnabled: false,
    active: false,
  },
  {
    name: 'Onboarding Cancelled',
    restrictions: 'N/A',
    category: 'Onboarding Cancelled',
    createdBy: 'System Default',
    modifiedBy: 'N/A',
    modifiedAt: '27/09/2025 06:09:28',
    emailEnabled: false,
    active: false,
  },
  {
    name: 'Drop L1',
    restrictions: 'Waiting for Evaluation by Inte…',
    category: 'Drop',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    modifiedAt: '10/09/2025 13:02:00',
    emailEnabled: false,
    active: false,
  },
  {
    name: 'Drop L2',
    restrictions: 'Waiting for Evaluation by Inte…',
    category: 'Drop',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    modifiedAt: '10/09/2025 13:01:45',
    emailEnabled: false,
    active: false,
  },
  {
    name: 'Wish to Discuss',
    restrictions: 'L1 Reject, Drop L2, Drop L1',
    category: 'Default',
    createdBy: 'System Default',
    modifiedBy: 'N/A',
    modifiedAt: '12/11/2026 14:53:42',
    emailEnabled: false,
    active: false,
  },
].map((status, index) => ({ ...status, id: `application-status-${index + 1}` }));

const INITIAL_DATA: ApplicationStatusesData = {
  categories: INITIAL_CATEGORIES,
  statuses: INITIAL_STATUSES,
  activities: [],
};

const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

function loadData(): ApplicationStatusesData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DATA;
    const parsed: Partial<ApplicationStatusesData> = JSON.parse(stored);
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : INITIAL_CATEGORIES,
      statuses: Array.isArray(parsed.statuses) ? parsed.statuses : INITIAL_STATUSES,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load application statuses:', error);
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

export const ApplicationStatuses: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<ApplicationStatusesData>(loadData);
  const [activeTab, setActiveTab] = useState<ApplicationStatusTab>('categories');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);
  const [editing, setEditing] = useState<Editor | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ApplicationStatus | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rows = activeTab === 'categories'
      ? data.categories.filter((category) =>
          `${category.name} ${category.createdBy} ${category.modifiedBy}`.toLowerCase().includes(query),
        )
      : data.statuses.filter((status) =>
          `${status.name} ${status.restrictions} ${status.category} ${status.createdBy} ${status.modifiedBy}`
            .toLowerCase()
            .includes(query),
        );
    if (!sort) return rows;
    const valueFor = (row: StatusCategory | ApplicationStatus): string => {
      switch (sort.key) {
        case 'restrictions':
          return activeTab === 'statuses'
            ? data.statuses.find((status) => status.id === row.id)?.restrictions || ''
            : '';
        case 'category':
          return activeTab === 'statuses'
            ? data.statuses.find((status) => status.id === row.id)?.category || ''
            : '';
        case 'name':
          return row.name;
        case 'createdBy':
          return row.createdBy;
        case 'modifiedBy':
          return row.modifiedBy;
        case 'modifiedAt':
          return row.modifiedAt;
      }
    };
    return [...rows].sort((a, b) => {
      const comparison = valueFor(a).localeCompare(valueFor(b), undefined, {
        numeric: true,
        sensitivity: 'base',
      });
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [activeTab, data.categories, data.statuses, search, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const pageStart = filteredRows.length ? (page - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(page * pageSize, filteredRows.length);
  const visibleRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  const commit = (next: ApplicationStatusesData, successMessage: string): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      setNotice({ type: 'success', text: successMessage });
      window.setTimeout(() => setNotice(null), 3500);
      return true;
    } catch (error) {
      console.error('Unable to save application statuses:', error);
      setNotice({ type: 'error', text: 'Could not save your changes. Please try again.' });
      window.setTimeout(() => setNotice(null), 3500);
      return false;
    }
  };

  const recordActivity = (action: string): StatusActivity => ({
    id: `application-status-activity-${Date.now()}`,
    action,
    user: currentUser?.name || 'Admin',
    date: formatNow(),
  });

  const saveCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || editing.kind !== 'category') return;
    const name = editing.name.trim();
    if (!name) return;
    if (data.categories.some((category) => category.name.toLowerCase() === name.toLowerCase() && category.id !== editing.id)) {
      setNotice({ type: 'error', text: 'An application status category with this name already exists.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }

    const actor = currentUser?.name || 'Admin';
    const modifiedAt = formatNow();
    const previousName = data.categories.find((category) => category.id === editing.id)?.name;
    const categories = data.categories.map((category) =>
      category.id === editing.id ? { ...category, name, modifiedBy: actor, modifiedAt } : category,
    );
    const statuses = previousName
      ? data.statuses.map((status) =>
          status.category === previousName ? { ...status, category: name, modifiedBy: actor, modifiedAt } : status,
        )
      : data.statuses;

    if (
      commit(
        {
          ...data,
          categories,
          statuses,
          activities: [recordActivity(`Updated application status category “${name}”`), ...data.activities],
        },
        'Application status category saved.',
      )
    ) {
      setEditing(null);
    }
  };

  const saveStatus = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || editing.kind !== 'status') return;
    const name = editing.name.trim();
    if (!name || !editing.category) return;
    if (data.statuses.some((status) => status.name.toLowerCase() === name.toLowerCase() && status.id !== editing.id)) {
      setNotice({ type: 'error', text: 'An application status with this name already exists.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }
    if (!data.categories.some((category) => category.name === editing.category)) {
      setNotice({ type: 'error', text: 'Select an application status category.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }

    const actor = currentUser?.name || 'Admin';
    const modifiedAt = formatNow();
    const updatedStatus: ApplicationStatus = {
      id: editing.id || `application-status-${Date.now()}`,
      name,
      restrictions: editing.restrictions.trim() || 'N/A',
      category: editing.category,
      createdBy: editing.id
        ? data.statuses.find((status) => status.id === editing.id)?.createdBy || actor
        : actor,
      modifiedBy: actor,
      modifiedAt,
      emailEnabled: editing.emailEnabled,
      active: editing.active,
    };
    const statuses = editing.id
      ? data.statuses.map((status) => (status.id === editing.id ? updatedStatus : status))
      : [...data.statuses, updatedStatus];
    const activity = recordActivity(`${editing.id ? 'Updated' : 'Added'} application status “${name}”`);

    if (commit({ ...data, statuses, activities: [activity, ...data.activities] }, 'Application status saved.')) {
      setEditing(null);
      setPage(Math.ceil(statuses.length / pageSize));
    }
  };

  const deleteStatus = () => {
    if (!pendingDelete) return;
    const activity = recordActivity(`Deleted application status “${pendingDelete.name}”`);
    const statuses = data.statuses.filter((status) => status.id !== pendingDelete.id);
    if (
      commit(
        {
          ...data,
          statuses,
          activities: [activity, ...data.activities],
        },
        'Application status deleted.',
      )
    ) {
      setPendingDelete(null);
      setPage((current) => Math.min(current, Math.max(1, Math.ceil(statuses.length / pageSize))));
    }
  };

  const updateStatusFlag = (status: ApplicationStatus, field: 'emailEnabled' | 'active') => {
    const enabled = !status[field];
    const label = field === 'emailEnabled' ? 'Email notification' : 'Application status';
    const activity = recordActivity(`${enabled ? 'Enabled' : 'Disabled'} ${label.toLowerCase()} for “${status.name}”`);
    const modifiedAt = formatNow();
    const modifiedBy = currentUser?.name || 'Admin';
    commit(
      {
        ...data,
        statuses: data.statuses.map((item) =>
          item.id === status.id ? { ...item, [field]: enabled, modifiedBy, modifiedAt } : item,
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

  const toggleButton = (status: ApplicationStatus) => (
    <button
      type="button"
      role="switch"
      aria-checked={status.active}
      aria-label={`${status.active ? 'Disable' : 'Enable'} ${status.name}`}
      onClick={() => updateStatusFlag(status, 'active')}
      className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
        status.active ? 'bg-[#2563EB]' : 'bg-[#CBD5E1] dark:bg-slate-600'
      }`}
    >
      <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
        status.active ? 'translate-x-5' : 'translate-x-1'
      }`} />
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
        <div className="flex items-center justify-between border-b border-[#E8EEF6] px-4 dark:border-[#334155] sm:px-6">
          <nav aria-label="Application status views" className="flex items-center gap-5">
            {([
              ['categories', 'Application Statuses Categories'],
              ['statuses', 'Application Statuses'],
            ] as const).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                aria-current={activeTab === tab ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(tab);
                  setSearch('');
                  setPage(1);
                  setSort(null);
                }}
                className={`border-b-2 py-4 text-xs font-semibold transition-colors ${
                  activeTab === tab
                    ? 'border-[#2563EB] text-[#1D4ED8] dark:text-[#93C5FD]'
                    : 'border-transparent text-[#64748B] hover:text-[#1E293B] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActivitiesOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]"
            >
              <Clock3 className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
              Activities
            </button>
            {activeTab === 'statuses' && (
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    kind: 'status',
                    name: '',
                    restrictions: '',
                    category: data.categories[0]?.name || '',
                    emailEnabled: false,
                    active: false,
                  })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <label className="flex h-9 w-full max-w-[360px] items-center gap-2 rounded-lg border border-[#D8E3F1] bg-white px-3 text-[#64748B] transition-colors focus-within:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-400">
            <Search className="h-4 w-4 shrink-0" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search"
              aria-label={`Search ${activeTab === 'categories' ? 'application status categories' : 'application statuses'}`}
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
          {activeTab === 'categories' ? (
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                  <th scope="col" className="px-6 py-3">{sortButton('Name', 'name')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Created by', 'createdBy')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Modified by', 'modifiedBy')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Last modified', 'modifiedAt')}</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
                {(visibleRows as StatusCategory[]).map((category) => (
                  <tr key={category.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                    <td className="px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">{category.name}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{category.createdBy}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{category.modifiedBy}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{category.modifiedAt}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        aria-label={`Edit category ${category.name}`}
                        onClick={() => setEditing({ kind: 'category', id: category.id, name: category.name })}
                        className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F] dark:hover:text-[#BFDBFE]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[1160px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                  <th scope="col" className="px-5 py-3">{sortButton('Name', 'name')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Status selection restrictions', 'restrictions')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Category', 'category')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Created by', 'createdBy')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Modified by', 'modifiedBy')}</th>
                  <th scope="col" className="px-4 py-3">{sortButton('Last modified', 'modifiedAt')}</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
                {(visibleRows as ApplicationStatus[]).map((status) => (
                  <tr key={status.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                    <td className="max-w-[220px] px-5 py-3.5 font-semibold text-[#1E293B] dark:text-white">{status.name}</td>
                    <td className="max-w-[230px] truncate px-4 py-3.5 text-[#475569] dark:text-slate-300" title={status.restrictions}>
                      {status.restrictions}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{status.category}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{status.createdBy}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{status.modifiedBy}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{status.modifiedAt}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit application status ${status.name}`}
                          onClick={() =>
                            setEditing({
                              kind: 'status',
                              id: status.id,
                              name: status.name,
                              restrictions: status.restrictions === 'N/A' ? '' : status.restrictions,
                              category: status.category,
                              emailEnabled: status.emailEnabled,
                              active: status.active,
                            })
                          }
                          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={status.emailEnabled}
                          aria-label={`${status.emailEnabled ? 'Disable' : 'Enable'} email notification for ${status.name}`}
                          onClick={() => updateStatusFlag(status, 'emailEnabled')}
                          className={`rounded-md p-1.5 transition-colors ${
                            status.emailEnabled
                              ? 'bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]'
                              : 'text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-300 dark:hover:bg-[#334155]'
                          }`}
                        >
                          <Mail className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete application status ${status.name}`}
                          onClick={() => setPendingDelete(status)}
                          className="rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-slate-300 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        {toggleButton(status)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!visibleRows.length && (
            <div className="px-6 py-12 text-center">
              <Search className="mx-auto h-6 w-6 text-[#94A3B8]" />
              <p className="mt-2 text-sm font-semibold text-[#334155] dark:text-slate-200">No results found</p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-4 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Showing {pageStart} to {pageEnd} of {filteredRows.length} entries</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="First page"
              disabled={page <= 1}
              onClick={() => setPage(1)}
              className="rounded-md px-1 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"
            >
              «
            </button>
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-md p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-6 rounded-full bg-[#DBEAFE] px-2 py-1 text-center font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">
              {page}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= pageCount}
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              className="rounded-md p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Last page"
              disabled={page >= pageCount}
              onClick={() => setPage(pageCount)}
              className="rounded-md px-1 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"
            >
              »
            </button>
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
            aria-labelledby="application-status-editor-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-start justify-between border-b border-[#E8EEF6] p-5 dark:border-[#334155]">
              <div>
                <h2 id="application-status-editor-title" className="text-base font-bold text-[#1E293B] dark:text-white">
                  {editing.kind === 'category'
                    ? 'Edit application status category'
                    : editing.id
                      ? 'Edit application status'
                      : 'Add application status'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setEditing(null)}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {editing.kind === 'category' ? (
              <form onSubmit={saveCategory} className="space-y-4 p-5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Name</span>
                  <input
                    autoFocus
                    required
                    maxLength={100}
                    value={editing.name}
                    onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                    className={inputClass}
                  />
                </label>
                <div className="flex justify-end gap-2 border-t border-[#E8EEF6] pt-4 dark:border-[#334155]">
                  <button type="button" onClick={() => setEditing(null)} className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] dark:border-[#334155] dark:text-slate-200">Cancel</button>
                  <button type="submit" className="h-10 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                </div>
              </form>
            ) : (
              <form onSubmit={saveStatus} className="space-y-4 p-5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Name</span>
                  <input
                    autoFocus
                    required
                    maxLength={100}
                    value={editing.name}
                    onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Status selection restrictions</span>
                  <input
                    value={editing.restrictions}
                    onChange={(event) => setEditing({ ...editing, restrictions: event.target.value })}
                    placeholder="N/A"
                    className={inputClass}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Category</span>
                  <select
                    required
                    value={editing.category}
                    onChange={(event) => setEditing({ ...editing, category: event.target.value })}
                    className={inputClass}
                  >
                    {data.categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
                  </select>
                </label>
                <div className="flex justify-end gap-2 border-t border-[#E8EEF6] pt-4 dark:border-[#334155]">
                  <button type="button" onClick={() => setEditing(null)} className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] dark:border-[#334155] dark:text-slate-200">Cancel</button>
                  <button type="submit" className="h-10 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-application-status-title"
            className="w-full max-w-md rounded-2xl border border-[#D8E3F1] bg-white p-5 shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <h2 id="delete-application-status-title" className="text-base font-bold text-[#1E293B] dark:text-white">
              Delete application status?
            </h2>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
              “{pendingDelete.name}” will be removed.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setPendingDelete(null)} className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] dark:border-[#334155] dark:text-slate-200">Cancel</button>
              <button type="button" onClick={deleteStatus} className="h-10 rounded-xl bg-[#B91C1C] px-4 text-xs font-semibold text-white hover:bg-[#991B1B]">Delete</button>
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
            aria-label="Application status activity history"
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
