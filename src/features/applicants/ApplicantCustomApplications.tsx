import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

type CustomApplication = {
  id: string;
  name: string;
  createdBy: string;
  modifiedBy: string;
  modifiedOn: string;
  downloadable: boolean;
};

type CustomApplicationActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type CustomApplicationsData = {
  applications: CustomApplication[];
  activities: CustomApplicationActivity[];
};

type SortKey = 'name' | 'createdBy' | 'modifiedBy' | 'modifiedOn';

const STORAGE_KEY = 'ats_applicant_custom_applications';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const INITIAL_APPLICATIONS: CustomApplication[] = [
  {
    id: 'custom-application-1',
    name: 'Applicant creation and apply in Campus Module',
    createdBy: 'System',
    modifiedBy: 'Sachin Wadeyar',
    modifiedOn: '03/06/2024 22:51:26',
    downloadable: false,
  },
  {
    id: 'custom-application-2',
    name: 'Applicant creation and apply in Career Portal',
    createdBy: 'System',
    modifiedBy: 'Titus Joe Mathew',
    modifiedOn: '25/07/2024 16:10:09',
    downloadable: true,
  },
  {
    id: 'custom-application-3',
    name: 'Candidate Portal Apply Form',
    createdBy: 'System',
    modifiedBy: 'Sachin Wadeyar',
    modifiedOn: '14/07/2025 18:38:39',
    downloadable: false,
  },
  {
    id: 'custom-application-4',
    name: 'Consent Application Form',
    createdBy: 'System',
    modifiedBy: '',
    modifiedOn: '26/12/2024 16:50:11',
    downloadable: false,
  },
  {
    id: 'custom-application-5',
    name: 'General Application',
    createdBy: 'System',
    modifiedBy: 'Gaurav Ashok Mishra',
    modifiedOn: '01/12/2025 15:53:50',
    downloadable: true,
  },
  {
    id: 'custom-application-6',
    name: 'Reference Form',
    createdBy: 'System',
    modifiedBy: 'Sachin Wadeyar',
    modifiedOn: '03/06/2024 22:51:26',
    downloadable: false,
  },
  {
    id: 'custom-application-7',
    name: 'Referral Portal Form',
    createdBy: 'System',
    modifiedBy: 'Sachin Wadeyar',
    modifiedOn: '03/06/2024 22:51:26',
    downloadable: false,
  },
];

const INITIAL_DATA: CustomApplicationsData = {
  applications: INITIAL_APPLICATIONS,
  activities: [],
};

const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

function loadData(): CustomApplicationsData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DATA;
    const parsed: Partial<CustomApplicationsData> = JSON.parse(stored);
    return {
      applications: Array.isArray(parsed.applications) ? parsed.applications : INITIAL_APPLICATIONS,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load applicant custom applications:', error);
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

export const ApplicantCustomApplications: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<CustomApplicationsData>(loadData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);
  const [editor, setEditor] = useState<{ id?: string; name: string } | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = data.applications.filter((application) =>
      `${application.name} ${application.createdBy} ${application.modifiedBy}`
        .toLowerCase()
        .includes(query),
    );
    if (!sort) return matches;
    return [...matches].sort((a, b) => {
      const comparison = a[sort.key].localeCompare(b[sort.key], undefined, {
        numeric: true,
        sensitivity: 'base',
      });
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [data.applications, search, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredApplications.length / pageSize));
  const pageStart = filteredApplications.length ? (page - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(page * pageSize, filteredApplications.length);
  const visibleApplications = filteredApplications.slice((page - 1) * pageSize, page * pageSize);

  const commit = (next: CustomApplicationsData, successMessage: string): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      setNotice({ type: 'success', text: successMessage });
      window.setTimeout(() => setNotice(null), 3500);
      return true;
    } catch (error) {
      console.error('Unable to save applicant custom applications:', error);
      setNotice({ type: 'error', text: 'Could not save your changes. Please try again.' });
      window.setTimeout(() => setNotice(null), 3500);
      return false;
    }
  };

  const saveApplication = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;
    const name = editor.name.trim();
    if (!name) return;
    if (data.applications.some((application) =>
      application.name.toLowerCase() === name.toLowerCase() && application.id !== editor.id,
    )) {
      setNotice({ type: 'error', text: 'A custom application with this name already exists.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }

    const actor = currentUser?.name || 'Admin';
    const modifiedOn = formatNow();
    const existing = data.applications.find((application) => application.id === editor.id);
    const application: CustomApplication = {
      id: editor.id || `custom-application-${Date.now()}`,
      name,
      createdBy: existing?.createdBy || actor,
      modifiedBy: actor,
      modifiedOn,
      downloadable: existing?.downloadable || false,
    };
    const applications = editor.id
      ? data.applications.map((item) => (item.id === editor.id ? application : item))
      : [...data.applications, application];
    const activity: CustomApplicationActivity = {
      id: `custom-application-activity-${Date.now()}`,
      action: `${editor.id ? 'Updated' : 'Added'} custom application “${name}”`,
      user: actor,
      date: modifiedOn,
    };

    if (commit({ ...data, applications, activities: [activity, ...data.activities] }, 'Custom application saved.')) {
      setEditor(null);
      setPage(Math.ceil(applications.length / pageSize));
    }
  };

  const downloadApplication = (application: CustomApplication) => {
    const exportData = {
      applicationName: application.name,
      createdBy: application.createdBy,
      modifiedBy: application.modifiedBy,
      modifiedOn: application.modifiedOn,
    };
    const file = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${application.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice({ type: 'success', text: 'Application details downloaded.' });
    window.setTimeout(() => setNotice(null), 3500);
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
          <h1 className="text-lg font-bold text-[#1E293B] dark:text-white">Custom Applications</h1>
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
              onClick={() => setEditor({ name: '' })}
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
              aria-label="Search custom applications"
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
                <th scope="col" className="px-6 py-3">{sortButton('Application name', 'name')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Created by', 'createdBy')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Modified by', 'modifiedBy')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Modified on', 'modifiedOn')}</th>
                <th scope="col" className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
              {visibleApplications.map((application) => (
                <tr key={application.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                  <td className="px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">{application.name}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{application.createdBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{application.modifiedBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{application.modifiedOn}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${application.name}`}
                        onClick={() => setEditor({ id: application.id, name: application.name })}
                        className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {application.downloadable && (
                        <button
                          type="button"
                          aria-label={`Download ${application.name}`}
                          onClick={() => downloadApplication(application)}
                          className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!visibleApplications.length && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Search className="mx-auto h-6 w-6 text-[#94A3B8]" />
                    <p className="mt-2 text-sm font-semibold text-[#334155] dark:text-slate-200">No custom applications found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-4 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Showing {pageStart} to {pageEnd} of {filteredApplications.length} entries</p>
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

      {editor && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditor(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-application-editor-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-start justify-between border-b border-[#E8EEF6] p-5 dark:border-[#334155]">
              <h2 id="custom-application-editor-title" className="text-base font-bold text-[#1E293B] dark:text-white">
                {editor.id ? 'Edit custom application' : 'Add custom application'}
              </h2>
              <button type="button" aria-label="Close form" onClick={() => setEditor(null)} className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={saveApplication} className="space-y-4 p-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Application name</span>
                <input
                  autoFocus
                  required
                  maxLength={120}
                  value={editor.name}
                  onChange={(event) => setEditor({ ...editor, name: event.target.value })}
                  placeholder="Enter application name"
                  className={inputClass}
                />
              </label>
              <div className="flex justify-end gap-2 border-t border-[#E8EEF6] pt-4 dark:border-[#334155]">
                <button type="button" onClick={() => setEditor(null)} className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] dark:border-[#334155] dark:text-slate-200">
                  Cancel
                </button>
                <button type="submit" className="h-10 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]">
                  Save application
                </button>
              </div>
            </form>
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
            aria-label="Custom application activity history"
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
