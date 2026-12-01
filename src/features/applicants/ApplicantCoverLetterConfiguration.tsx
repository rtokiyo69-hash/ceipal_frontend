import React, { useMemo, useState } from 'react';
import { Activity, ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Pencil, Plus, Search, X } from 'lucide-react';
import { RichTextEditor } from '../../components/common/RichTextEditor';
import { useAppStore } from '../../store/appStore';

type CoverLetterTemplate = {
  id: string;
  name: string;
  createdBy: string;
  createdOn: string;
  status: boolean;
  descriptionFields: string[];
  documentName: string;
  body: string;
};

type CoverLetterActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type CoverLetterData = {
  templates: CoverLetterTemplate[];
  activities: CoverLetterActivity[];
};

type CoverLetterEditor = {
  id?: string;
  name: string;
  status: boolean;
  descriptionFields: string[];
  documentName: string;
  body: string;
};

const STORAGE_KEY = 'ats_applicant_cover_letter_configuration';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const TABLE_OPTIONS = ['Applicant', 'Job Posting', 'Submission'];
const FIELD_OPTIONS = [
  'Applicant Full Name',
  'Applicant ID',
  'Email Address',
  'Phone Number',
  'Current Location',
  'Job Title',
  'Client Name',
  'Submission Date',
];
const DISPLAY_OPTIONS = ['Text', 'Link', 'Date', 'Currency'];
const INITIAL_BODY = '<p style="text-align:center"><strong>VISTA TALENT</strong></p><p><br></p>';
const INITIAL_TEMPLATES: CoverLetterTemplate[] = [
  {
    id: 'cover-letter-default',
    name: 'Cover Letter',
    createdBy: 'System',
    createdOn: '12/11/2026 14:57:21',
    status: true,
    descriptionFields: [],
    documentName: 'Cover Letter',
    body: INITIAL_BODY,
  },
];
const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';
const selectClass = `${inputClass} cursor-pointer`;

function loadData(): CoverLetterData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { templates: INITIAL_TEMPLATES, activities: [] };
    const parsed: Partial<CoverLetterData> = JSON.parse(stored);
    return {
      templates: Array.isArray(parsed.templates) ? parsed.templates : INITIAL_TEMPLATES,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load applicant cover letter configuration:', error);
    return { templates: INITIAL_TEMPLATES, activities: [] };
  }
}

function formatNow(): string {
  return new Date().toLocaleString(undefined, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ApplicantCoverLetterConfiguration: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<CoverLetterData>(loadData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editor, setEditor] = useState<CoverLetterEditor | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [tableChoice, setTableChoice] = useState('');
  const [fieldChoice, setFieldChoice] = useState('');
  const [displayChoice, setDisplayChoice] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredTemplates = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.templates.filter((template) =>
      `${template.name} ${template.createdBy} ${template.createdOn}`.toLowerCase().includes(query),
    );
  }, [data.templates, search]);
  const pageCount = Math.max(1, Math.ceil(filteredTemplates.length / pageSize));
  const visibleTemplates = filteredTemplates.slice((page - 1) * pageSize, page * pageSize);

  const notify = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 3500);
  };

  const commit = (templates: CoverLetterTemplate[], action: string, successMessage: string): boolean => {
    const activity: CoverLetterActivity = {
      id: `cover-letter-activity-${Date.now()}`,
      action,
      user: currentUser?.name || 'Admin',
      date: formatNow(),
    };
    const next = { templates, activities: [activity, ...data.activities] };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      notify('success', successMessage);
      return true;
    } catch (error) {
      console.error('Unable to save applicant cover letter configuration:', error);
      notify('error', 'Could not save your changes. Please try again.');
      return false;
    }
  };

  const openNewTemplate = () => {
    setTableChoice('');
    setFieldChoice('');
    setDisplayChoice('');
    setEditor({
      name: '',
      status: true,
      descriptionFields: [],
      documentName: '',
      body: INITIAL_BODY,
    });
  };

  const openEditTemplate = (template: CoverLetterTemplate) => {
    setTableChoice('');
    setFieldChoice('');
    setDisplayChoice('');
    setEditor({
      id: template.id,
      name: template.name,
      status: template.status,
      descriptionFields: [...template.descriptionFields],
      documentName: template.documentName,
      body: template.body,
    });
  };

  const saveTemplate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;
    const name = editor.name.trim();
    if (!name) {
      notify('error', 'Cover Letter Name is required.');
      return;
    }
    if (data.templates.some((template) => template.name.toLowerCase() === name.toLowerCase() && template.id !== editor.id)) {
      notify('error', 'A cover letter template with this name already exists.');
      return;
    }

    const existing = data.templates.find((template) => template.id === editor.id);
    const template: CoverLetterTemplate = {
      id: editor.id || `cover-letter-${Date.now()}`,
      name,
      createdBy: existing?.createdBy || currentUser?.name || 'Admin',
      createdOn: existing?.createdOn || formatNow(),
      status: editor.status,
      descriptionFields: [...editor.descriptionFields],
      documentName: editor.documentName.trim(),
      body: editor.body,
    };
    const templates = editor.id
      ? data.templates.map((item) => item.id === editor.id ? template : item)
      : [...data.templates, template];
    if (commit(templates, `${editor.id ? 'Updated' : 'Added'} cover letter “${name}”`, 'Cover letter saved.')) {
      setEditor(null);
      setPage(Math.ceil(templates.length / pageSize));
    }
  };

  const toggleStatus = (template: CoverLetterTemplate) => {
    const status = !template.status;
    const templates = data.templates.map((item) =>
      item.id === template.id ? { ...item, status } : item,
    );
    commit(
      templates,
      `${status ? 'Enabled' : 'Disabled'} cover letter “${template.name}”`,
      `Cover letter ${status ? 'enabled' : 'disabled'}.`,
    );
  };

  const addDescriptionField = () => {
    if (!editor) return;
    if (!tableChoice || !fieldChoice || !displayChoice) {
      notify('error', 'Select a table, field, and display type before adding.');
      return;
    }
    const descriptionField = `${tableChoice}.${fieldChoice} · ${displayChoice}`;
    if (editor.descriptionFields.includes(descriptionField)) {
      notify('error', 'This description field has already been added.');
      return;
    }
    setEditor({ ...editor, descriptionFields: [...editor.descriptionFields, descriptionField] });
    setTableChoice('');
    setFieldChoice('');
    setDisplayChoice('');
    setNotice(null);
  };

  const pageStart = filteredTemplates.length ? (page - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(page * pageSize, filteredTemplates.length);

  return (
    <div className="space-y-4 pb-8">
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

      <section className="overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
        <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4 dark:border-[#334155] sm:px-6">
          <h1 className="text-base font-bold text-[#1E293B] dark:text-white">Cover Letter Configuration</h1>
          {editor ? (
            <button type="button" onClick={() => setEditor(null)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-[#F8FAFC] px-3 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setActivitiesOpen(true)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white">
                <Clock3 className="h-3.5 w-3.5 text-[#2563EB]" />
                Activities
              </button>
              <button type="button" onClick={openNewTemplate} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]">
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          )}
        </div>

        {editor ? (
          <form onSubmit={saveTemplate} className="space-y-5 p-4 sm:p-6">
            <section className="rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-4 dark:border-[#7C2D12] dark:bg-[#431407]/30 sm:p-5">
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Cover Letter Name</span>
                  <input
                    autoFocus
                    required
                    maxLength={100}
                    value={editor.name}
                    onChange={(event) => setEditor({ ...editor, name: event.target.value })}
                    className={inputClass}
                  />
                </label>
                <div>
                  <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Status</span>
                  <label className="mt-2 flex h-10 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={editor.status}
                      onChange={(event) => setEditor({ ...editor, status: event.target.checked })}
                      aria-label="Cover letter status"
                      className="peer sr-only"
                    />
                    <span className={`relative h-5 w-10 rounded-full transition-colors ${editor.status ? 'bg-[#2563EB]' : 'bg-[#CBD5E1] dark:bg-slate-600'}`}>
                      <span className={`absolute top-[3px] h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${editor.status ? 'translate-x-5' : 'translate-x-1'}`} />
                    </span>
                    <span className="text-xs text-[#475569] dark:text-slate-300">{editor.status ? 'Active' : 'Inactive'}</span>
                  </label>
                </div>
              </div>

              <div className="mt-4 grid gap-2 lg:grid-cols-[160px_minmax(0,1fr)] lg:items-end">
                <div className="text-xs font-semibold text-[#334155] dark:text-slate-200">Cover Letter Description</div>
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                  <label>
                    <span className="mb-1 block text-[10px] font-medium text-[#64748B] dark:text-slate-400">Select Table</span>
                    <select value={tableChoice} onChange={(event) => setTableChoice(event.target.value)} className={selectClass}>
                      <option value="">Select</option>
                      {TABLE_OPTIONS.map((table) => <option key={table}>{table}</option>)}
                    </select>
                  </label>
                  <label>
                    <span className="mb-1 block text-[10px] font-medium text-[#64748B] dark:text-slate-400">Select Fields</span>
                    <select value={fieldChoice} onChange={(event) => setFieldChoice(event.target.value)} className={selectClass}>
                      <option value="">Select</option>
                      {FIELD_OPTIONS.map((field) => <option key={field}>{field}</option>)}
                    </select>
                  </label>
                  <label>
                    <span className="mb-1 block text-[10px] font-medium text-[#64748B] dark:text-slate-400">Display</span>
                    <select value={displayChoice} onChange={(event) => setDisplayChoice(event.target.value)} className={selectClass}>
                      <option value="">Select</option>
                      {DISPLAY_OPTIONS.map((display) => <option key={display}>{display}</option>)}
                    </select>
                  </label>
                  <button type="button" onClick={addDescriptionField} className="inline-flex h-10 items-center justify-center self-end rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]">
                    Add
                  </button>
                </div>
              </div>

              {!!editor.descriptionFields.length && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {editor.descriptionFields.map((field, index) => (
                    <span key={`${field}-${index}`} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] text-[#475569] shadow-sm dark:bg-[#1E293B] dark:text-slate-200">
                      {field}
                      <button
                        type="button"
                        aria-label={`Remove ${field}`}
                        onClick={() => setEditor({ ...editor, descriptionFields: editor.descriptionFields.filter((_, itemIndex) => itemIndex !== index) })}
                        className="rounded-full p-0.5 hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <label className="mt-4 block space-y-1.5">
                <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">Cover Letter Document Name</span>
                <input
                  value={editor.documentName}
                  onChange={(event) => setEditor({ ...editor, documentName: event.target.value })}
                  placeholder="e.g. Cover Letter"
                  className={inputClass}
                />
              </label>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white dark:border-[#334155] dark:bg-[#1E293B]">
              <div className="flex items-center justify-between border-b border-[#E8EEF6] px-4 py-3 dark:border-[#334155]">
                <div>
                  <h2 className="text-xs font-semibold text-[#334155] dark:text-slate-200">Cover Letter Body</h2>
                  <p className="mt-1 text-[10px] text-[#94A3B8]">Compose the letter and insert fields from the description above.</p>
                </div>
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[10px] font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">Rich text</span>
              </div>
              <RichTextEditor
                value={editor.body}
                label="Cover letter body"
                onChange={(body) => setEditor({ ...editor, body })}
                onError={(message) => notify('error', message)}
              />
            </section>

            <div className="flex justify-end gap-2 border-t border-[#E8EEF6] pt-4 dark:border-[#334155]">
              <button type="button" onClick={() => setEditor(null)} className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]">
                Cancel
              </button>
              <button type="submit" className="h-10 rounded-xl bg-[#2563EB] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8]">
                Save
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="p-4 sm:px-6">
              <label className="flex h-9 w-full max-w-[360px] items-center gap-2 rounded-lg border border-[#D8E3F1] bg-white px-3 text-[#64748B] focus-within:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-400">
                <Search className="h-4 w-4 shrink-0" />
                <input
                  value={search}
                  onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                  placeholder="Search"
                  aria-label="Search cover letter templates"
                  className="min-w-0 flex-1 bg-transparent text-xs text-[#1E293B] outline-none placeholder:text-[#94A3B8] dark:text-white"
                />
                {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(''); setPage(1); }}><X className="h-4 w-4" /></button>}
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-y border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                    <th scope="col" className="px-6 py-3">Template Name</th>
                    <th scope="col" className="px-4 py-3">Created By</th>
                    <th scope="col" className="px-4 py-3">Created On</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
                  {visibleTemplates.map((template) => (
                    <tr key={template.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                      <td className="px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">{template.name}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{template.createdBy}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{template.createdOn}</td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={template.status}
                          aria-label={`${template.status ? 'Disable' : 'Enable'} ${template.name}`}
                          onClick={() => toggleStatus(template)}
                          className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${template.status ? 'bg-[#2563EB]' : 'bg-[#CBD5E1] dark:bg-slate-600'}`}
                        >
                          <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${template.status ? 'translate-x-5' : 'translate-x-1'}`} />
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button type="button" aria-label={`Edit ${template.name}`} onClick={() => openEditTemplate(template)} className="rounded-lg p-2 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]">
                          <Pencil className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!visibleTemplates.length && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <Search className="mx-auto h-6 w-6 text-[#94A3B8]" />
                        <p className="mt-2 text-sm font-semibold text-[#334155] dark:text-slate-200">No cover letter templates found</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-4 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p>Showing {pageStart} to {pageEnd} of {filteredTemplates.length} entries</p>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="First page" disabled={page <= 1} onClick={() => setPage(1)} className="rounded-md px-1 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">«</button>
                <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-md p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"><ChevronLeft className="h-4 w-4" /></button>
                <span className="min-w-6 rounded-full bg-[#DBEAFE] px-2 py-1 text-center font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">{page}</span>
                <button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-md p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"><ChevronRight className="h-4 w-4" /></button>
                <button type="button" aria-label="Last page" disabled={page >= pageCount} onClick={() => setPage(pageCount)} className="rounded-md px-1 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">»</button>
                <select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="ml-1 rounded-md border border-[#D8E3F1] bg-white px-2 py-1.5 text-xs text-[#334155] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white">
                  {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </div>
            </div>
          </>
        )}
      </section>

      {activitiesOpen && (
        <div className="fixed inset-0 z-[120] flex justify-end bg-slate-950/35" onMouseDown={(event) => { if (event.target === event.currentTarget) setActivitiesOpen(false); }}>
          <aside aria-label="Cover letter activity history" className="flex h-full w-full max-w-md flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]">
            <div className="flex items-center justify-between border-b border-[#E8EEF6] p-5 dark:border-[#334155]">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#93C5FD]"><Clock3 className="h-4 w-4" /> Activities</p>
                <h2 className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">Recent changes</h2>
              </div>
              <button type="button" aria-label="Close activities" onClick={() => setActivitiesOpen(false)} className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {data.activities.length ? data.activities.map((activity) => (
                <article key={activity.id} className="rounded-xl border border-[#E2E8F0] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                  <p className="text-sm font-semibold text-[#1E293B] dark:text-white">{activity.action}</p>
                  <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">{activity.user} · {activity.date}</p>
                </article>
              )) : (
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
