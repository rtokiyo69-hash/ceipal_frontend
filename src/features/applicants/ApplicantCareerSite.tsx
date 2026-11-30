import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Code2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FolderOpen,
  Image,
  List,
  Pencil,
  Plus,
  Search,
  Share2,
  Settings,
  Save,
  X,
} from 'lucide-react';
import { getAllCountries } from 'countries-and-timezones';
import { RichTextEditor } from '../../components/common/RichTextEditor';
import { useAppStore } from '../../store/appStore';

type CareerPortal = {
  id: string;
  title: string;
  businessUnits: string;
  defaultCountry?: string;
  modifiedBy: string;
  lastModified: string;
};

type CareerSiteActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type CareerSiteData = {
  portals: CareerPortal[];
  termsAndConditions: string;
  displayTermsOnSubmit?: boolean;
  activities: CareerSiteActivity[];
};

type CareerSiteTab = 'career-site' | 'terms-and-conditions';
type PortalEditor = { id?: string; title: string; businessUnits: string; defaultCountry: string };

const STORAGE_KEY = 'ats_applicant_career_site';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const COUNTRY_OPTIONS = Object.values(getAllCountries())
  .map((country) => country.name)
  .sort((a, b) => a.localeCompare(b));
const PORTAL_SECTIONS = [
  { label: 'Portal Details', icon: Building2 },
  { label: 'Logo', icon: Image },
  { label: 'Job Detail List & Sort Order', icon: List },
  { label: 'Social Media', icon: Share2 },
  { label: 'Submission Settings', icon: FolderOpen },
  { label: 'Embed Code', icon: Code2 },
  { label: 'Portal Settings', icon: Settings },
] as const;
const INITIAL_DATA: CareerSiteData = {
  portals: [
    {
      id: 'career-portal-default',
      title: 'Default Career portal',
      businessUnits: 'Ampcus Tech Pvt Ltd.',
      modifiedBy: 'Sachin Wadeyar',
      lastModified: '03/06/2024 22:51:27',
    },
  ],
  termsAndConditions: '',
  displayTermsOnSubmit: false,
  activities: [],
};

const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

function loadData(): CareerSiteData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DATA;
    const parsed: Partial<CareerSiteData> = JSON.parse(stored);
    return {
      portals: Array.isArray(parsed.portals) ? parsed.portals : INITIAL_DATA.portals,
      termsAndConditions:
        typeof parsed.termsAndConditions === 'string'
          ? parsed.termsAndConditions
          : INITIAL_DATA.termsAndConditions,
      displayTermsOnSubmit:
        typeof parsed.displayTermsOnSubmit === 'boolean'
          ? parsed.displayTermsOnSubmit
          : INITIAL_DATA.displayTermsOnSubmit,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load applicant career site:', error);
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

function getBusinessUnitOptions(portals: CareerPortal[], userBusinessUnit?: string): string[] {
  const options = new Set<string>(['Ampcus Tech Pvt Ltd.']);
  if (userBusinessUnit?.trim()) options.add(userBusinessUnit.trim());
  portals.forEach((portal) => {
    if (portal.businessUnits.trim()) options.add(portal.businessUnits.trim());
  });

  try {
    const stored = localStorage.getItem('ats_org_business_units');
    if (stored) {
      const units: unknown = JSON.parse(stored);
      if (Array.isArray(units)) {
        units.forEach((unit) => {
          if (unit && typeof unit === 'object' && 'name' in unit && typeof unit.name === 'string' && unit.name.trim()) {
            options.add(unit.name.trim());
          }
        });
      }
    }
  } catch (error) {
    console.error('Unable to load career site business unit options:', error);
  }

  return [...options].sort((a, b) => a.localeCompare(b));
}

export const ApplicantCareerSite: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<CareerSiteData>(loadData);
  const [activeTab, setActiveTab] = useState<CareerSiteTab>('career-site');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editor, setEditor] = useState<PortalEditor | null>(null);
  const [termsDraft, setTermsDraft] = useState(data.termsAndConditions);
  const [displayTermsDraft, setDisplayTermsDraft] = useState(data.displayTermsOnSubmit ?? false);
  const [termsResetKey, setTermsResetKey] = useState(0);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const businessUnitOptions = useMemo(
    () => getBusinessUnitOptions(data.portals, currentUser?.businessUnit),
    [data.portals, currentUser?.businessUnit],
  );

  const filteredPortals = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.portals.filter((portal) =>
      `${portal.title} ${portal.businessUnits} ${portal.modifiedBy}`.toLowerCase().includes(query),
    );
  }, [data.portals, search]);
  const pageCount = Math.max(1, Math.ceil(filteredPortals.length / pageSize));
  const pageStart = filteredPortals.length ? (page - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(page * pageSize, filteredPortals.length);
  const visiblePortals = filteredPortals.slice((page - 1) * pageSize, page * pageSize);

  const commit = (next: CareerSiteData, successMessage: string): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      setNotice({ type: 'success', text: successMessage });
      window.setTimeout(() => setNotice(null), 3500);
      return true;
    } catch (error) {
      console.error('Unable to save applicant career site:', error);
      setNotice({ type: 'error', text: 'Could not save your changes. Please try again.' });
      window.setTimeout(() => setNotice(null), 3500);
      return false;
    }
  };

  const savePortal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;
    const title = editor.title.trim();
    const businessUnits = editor.businessUnits.trim();
    if (!title || !businessUnits) return;
    if (data.portals.some((portal) => portal.title.toLowerCase() === title.toLowerCase() && portal.id !== editor.id)) {
      setNotice({ type: 'error', text: 'A career portal with this title already exists.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }

    const actor = currentUser?.name || 'Admin';
    const lastModified = formatNow();
    const portal: CareerPortal = {
      id: editor.id || `career-portal-${Date.now()}`,
      title,
      businessUnits,
      defaultCountry: editor.defaultCountry,
      modifiedBy: actor,
      lastModified,
    };
    const portals = editor.id
      ? data.portals.map((entry) => (entry.id === editor.id ? portal : entry))
      : [...data.portals, portal];
    const activity: CareerSiteActivity = {
      id: `career-site-activity-${Date.now()}`,
      action: `${editor.id ? 'Updated' : 'Added'} career portal “${title}”`,
      user: actor,
      date: lastModified,
    };

    if (commit({ ...data, portals, activities: [activity, ...data.activities] }, 'Career portal saved.')) {
      setEditor(null);
      setPage(Math.ceil(portals.length / pageSize));
    }
  };

  const saveTerms = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const actor = currentUser?.name || 'Admin';
    const timestamp = formatNow();
    const activity: CareerSiteActivity = {
      id: `career-site-activity-${Date.now()}`,
      action: 'Updated career site terms and conditions',
      user: actor,
      date: timestamp,
    };
    commit(
      {
        ...data,
        termsAndConditions: termsDraft,
        displayTermsOnSubmit: displayTermsDraft,
        activities: [activity, ...data.activities],
      },
      'Terms and conditions saved.',
    );
  };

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
          <nav aria-label="Career site settings" className="flex items-center gap-5">
            {([
              ['career-site', 'Career Site'],
              ['terms-and-conditions', 'Terms And Conditions'],
            ] as const).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                aria-current={activeTab === tab ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(tab);
                  setSearch('');
                  setPage(1);
                  if (tab === 'terms-and-conditions') {
                    setEditor(null);
                    setTermsDraft(data.termsAndConditions);
                    setDisplayTermsDraft(data.displayTermsOnSubmit ?? false);
                    setTermsResetKey((current) => current + 1);
                  }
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
            {!editor && (
              <button
                type="button"
                onClick={() => setActivitiesOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]"
              >
                <Clock3 className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                Activities
              </button>
            )}
            {activeTab === 'career-site' && !editor && (
              <button
                type="button"
                onClick={() => setEditor({ title: '', businessUnits: '', defaultCountry: '' })}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            )}
          </div>
        </div>

        {activeTab === 'career-site' ? (editor ? (
          <div className="space-y-5 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-[#334155] dark:text-slate-200">
                {editor.id ? 'Edit Career site configuration' : 'Add Career site configuration'}
              </h2>
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-medium text-[#334155] transition-colors hover:bg-[#E2E8F0] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
              <nav aria-label="Career portal configuration sections" className="space-y-1">
                {PORTAL_SECTIONS.map((section, index) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.label}
                      type="button"
                      disabled={index !== 0}
                      aria-current={index === 0 ? 'page' : undefined}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs ${
                        index === 0
                          ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]'
                          : 'cursor-not-allowed text-[#94A3B8] dark:text-slate-500'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      {section.label}
                    </button>
                  );
                })}
              </nav>

              <section className="min-w-0 border border-[#D8E3F1] bg-white dark:border-[#334155] dark:bg-[#1E293B]">
                <h3 className="border-b border-[#E8EEF6] px-4 py-3 text-xs font-semibold text-[#334155] dark:border-[#334155] dark:text-slate-200">
                  Portal Details
                </h3>
                <form onSubmit={savePortal} className="space-y-5 p-4 sm:p-5">
                  <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,325px)] sm:items-center sm:gap-5">
                    <label htmlFor="career-portal-title" className="text-xs text-[#475569] dark:text-slate-300">
                      Portal Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="career-portal-title"
                      autoFocus
                      required
                      maxLength={100}
                      value={editor.title}
                      onChange={(event) => setEditor({ ...editor, title: event.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,325px)] sm:items-center sm:gap-5">
                    <label htmlFor="career-portal-business-unit" className="text-xs text-[#475569] dark:text-slate-300">
                      Business Units <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="career-portal-business-unit"
                      required
                      value={editor.businessUnits}
                      onChange={(event) => setEditor({ ...editor, businessUnits: event.target.value })}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="">Select</option>
                      {businessUnitOptions.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
                    </select>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,325px)] sm:items-center sm:gap-5">
                    <label htmlFor="career-portal-default-country" className="text-xs text-[#475569] dark:text-slate-300">
                      Default Country
                    </label>
                    <select
                      id="career-portal-default-country"
                      value={editor.defaultCountry}
                      onChange={(event) => setEditor({ ...editor, defaultCountry: event.target.value })}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="">Select</option>
                      {COUNTRY_OPTIONS.map((country) => <option key={country} value={country}>{country}</option>)}
                    </select>
                  </div>
                  <div className="sm:pl-[200px]">
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3B82F6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </button>
                  </div>
                </form>
              </section>
            </div>
          </div>
        ) : (
          <>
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
                  aria-label="Search career portals"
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
              <table className="w-full min-w-[850px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-y border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                    <th scope="col" className="px-6 py-3">Portal title <span aria-hidden="true">↕</span></th>
                    <th scope="col" className="px-4 py-3">Applicable business units</th>
                    <th scope="col" className="px-4 py-3">Modified by <span aria-hidden="true">↕</span></th>
                    <th scope="col" className="px-4 py-3">Last modified <span aria-hidden="true">↕</span></th>
                    <th scope="col" className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
                  {visiblePortals.map((portal) => (
                    <tr key={portal.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                      <td className="px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">{portal.title}</td>
                      <td className="px-4 py-3.5 text-[#475569] dark:text-slate-300">{portal.businessUnits}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{portal.modifiedBy}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{portal.lastModified}</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          aria-label={`Edit ${portal.title}`}
                          onClick={() => setEditor({
                            id: portal.id,
                            title: portal.title,
                            businessUnits: portal.businessUnits,
                            defaultCountry: portal.defaultCountry || '',
                          })}
                          className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F] dark:hover:text-[#BFDBFE]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!visiblePortals.length && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <Search className="mx-auto h-6 w-6 text-[#94A3B8]" />
                        <p className="mt-2 text-sm font-semibold text-[#334155] dark:text-slate-200">No career portals found</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-4 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p>Showing {pageStart} to {pageEnd} of {filteredPortals.length} entries</p>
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
          </>
        )) : (
          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-[#334155] dark:text-slate-200">
                  Career Portal terms and conditions
                </h2>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  Please write your own terms and conditions that will be displayed to Job seekers who are applying through the Career Portal.
                </p>
              </div>
            </div>
            <form onSubmit={saveTerms} className="space-y-4">
              <RichTextEditor
                value={termsDraft}
                resetKey={termsResetKey}
                label="Career portal terms and conditions"
                onChange={setTermsDraft}
                onError={(message) => {
                  setNotice({ type: 'error', text: message });
                  window.setTimeout(() => setNotice(null), 3500);
                }}
              />
              <label className="flex cursor-pointer items-start gap-2 text-xs text-[#334155] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={displayTermsDraft}
                  onChange={(event) => setDisplayTermsDraft(event.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Display the given Terms and condition on Submit Resume Form</span>
              </label>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3B82F6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]">
                  <Save className="h-3.5 w-3.5" />
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTermsDraft(data.termsAndConditions);
                    setDisplayTermsDraft(data.displayTermsOnSubmit ?? false);
                    setTermsResetKey((current) => current + 1);
                  }}
                  className="inline-flex h-9 items-center rounded-md border border-[#CBD5E1] bg-[#F1F5F9] px-4 text-xs font-medium text-[#334155] transition-colors hover:bg-[#E2E8F0] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      {activitiesOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-slate-950/35"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActivitiesOpen(false);
          }}
        >
          <aside
            aria-label="Career site activity history"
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
