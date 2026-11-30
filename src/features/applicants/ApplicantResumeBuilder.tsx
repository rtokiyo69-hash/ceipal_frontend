import React, { useState } from 'react';
import { Check, CheckCircle2, FileText, LayoutTemplate, Pencil, Plus, Trash2, X } from 'lucide-react';

type ResumeTemplate = {
  id: string;
  name: string;
  description: string;
  accent: string;
  layout: 'classic' | 'modern' | 'minimal';
};

type ResumeTemplateRecord = {
  id: string;
  name: string;
  templateId: string;
  modifiedOn: string;
};

type ResumeTemplateEditor = {
  id?: string;
  name: string;
  templateId: string;
};

const STORAGE_KEY = 'ats_applicant_resume_builder';
const TEMPLATES: ResumeTemplate[] = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean, contemporary layout with clear section hierarchy.',
    accent: '#2563EB',
    layout: 'modern',
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional resume layout with a balanced single-column design.',
    accent: '#0F766E',
    layout: 'classic',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Simple typography and generous spacing for a focused profile.',
    accent: '#7C3AED',
    layout: 'minimal',
  },
];

const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

function loadTemplates(): ResumeTemplateRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed as ResumeTemplateRecord[] : [];
  } catch (error) {
    console.error('Unable to load applicant resume builder templates:', error);
    return [];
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

const ResumePreview: React.FC<{ template: ResumeTemplate; compact?: boolean }> = ({ template, compact = false }) => (
  <div
    aria-hidden="true"
    className={`relative mx-auto overflow-hidden border border-[#E2E8F0] bg-white shadow-sm ${compact ? 'h-40 w-28' : 'h-52 w-36'}`}
  >
    <div className="h-1.5 w-full" style={{ backgroundColor: template.accent }} />
    <div className={`${compact ? 'p-2.5' : 'p-3.5'}`}>
      {template.layout === 'modern' && (
        <div className="mb-2 flex items-center gap-1.5">
          <div className="h-5 w-5 rounded-full" style={{ backgroundColor: `${template.accent}22` }} />
          <div className="min-w-0 flex-1">
            <div className="h-1 w-12 rounded bg-slate-700" />
            <div className="mt-1 h-0.5 w-9 rounded bg-slate-300" />
          </div>
        </div>
      )}
      {template.layout !== 'modern' && (
        <div className="mb-2">
          <div className={`h-1 w-14 rounded ${template.layout === 'classic' ? 'mx-auto' : ''}`} style={{ backgroundColor: template.accent }} />
          <div className={`mt-1 h-0.5 w-9 rounded bg-slate-300 ${template.layout === 'classic' ? 'mx-auto' : ''}`} />
        </div>
      )}
      <div className="space-y-1.5">
        {['Profile', 'Experience', 'Education', 'Skills'].map((section, index) => (
          <div key={section}>
            <div className="mb-1 h-0.5 w-10 rounded" style={{ backgroundColor: index === 0 ? template.accent : '#64748B' }} />
            <div className="mb-0.5 h-0.5 w-full rounded bg-slate-200" />
            <div className="h-0.5 w-4/5 rounded bg-slate-200" />
            {index === 1 && <div className="mt-1 h-0.5 w-2/3 rounded bg-slate-200" />}
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ApplicantResumeBuilder: React.FC = () => {
  const [records, setRecords] = useState<ResumeTemplateRecord[]>(loadTemplates);
  const [editor, setEditor] = useState<ResumeTemplateEditor | null>(null);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [error, setError] = useState('');

  const openNewTemplate = () => {
    setError('');
    setSelectedTemplateId('');
    setEditor({ name: '', templateId: '' });
  };

  const openEditTemplate = (record: ResumeTemplateRecord) => {
    setError('');
    setSelectedTemplateId(record.templateId);
    setEditor({ id: record.id, name: record.name, templateId: record.templateId });
  };

  const saveTemplates = (next: ResumeTemplateRecord[]): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setRecords(next);
      return true;
    } catch (saveError) {
      console.error('Unable to save applicant resume builder templates:', saveError);
      setError('Could not save your template. Please try again.');
      return false;
    }
  };

  const saveTemplate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;
    const name = editor.name.trim();
    if (!name) {
      setError('Enter a template name.');
      return;
    }
    if (!editor.templateId) {
      setError('Choose a resume design before saving.');
      return;
    }
    if (records.some((record) => record.name.toLowerCase() === name.toLowerCase() && record.id !== editor.id)) {
      setError('A template with this name already exists.');
      return;
    }

    const updated: ResumeTemplateRecord = {
      id: editor.id || `resume-template-${Date.now()}`,
      name,
      templateId: editor.templateId,
      modifiedOn: formatNow(),
    };
    const next = editor.id
      ? records.map((record) => record.id === editor.id ? updated : record)
      : [...records, updated];
    if (saveTemplates(next)) setEditor(null);
  };

  const deleteTemplate = (record: ResumeTemplateRecord) => {
    if (!window.confirm(`Delete the "${record.name}" template?`)) return;
    saveTemplates(records.filter((item) => item.id !== record.id));
  };

  const selectedTemplate = TEMPLATES.find((template) => template.id === editor?.templateId);

  return (
    <div className="space-y-4 pb-8">
      {error && !editor && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
        <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4 dark:border-[#334155] sm:px-6">
          <div>
            <h1 className="text-base font-bold text-[#1E293B] dark:text-white">Resume Builder</h1>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
              Create and manage resume formats for applicants.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewTemplate}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            <Plus className="h-4 w-4" />
            Add Template
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                <th scope="col" className="px-6 py-3">Template Name</th>
                <th scope="col" className="px-4 py-3">Modified On</th>
                <th scope="col" className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
              {records.map((record) => (
                <tr key={record.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                  <td className="px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">{record.name}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{record.modifiedOn}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${record.name}`}
                        onClick={() => openEditTemplate(record)}
                        className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${record.name}`}
                        onClick={() => deleteTemplate(record)}
                        className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!records.length && (
                <tr>
                  <td colSpan={3} className="px-6 py-14 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E3A5F] dark:text-[#93C5FD]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#334155] dark:text-slate-200">No resume templates yet</p>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">Add a template to get started.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#E8EEF6] px-5 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400">
          Showing {records.length ? `1 to ${records.length}` : '0 to 0'} of {records.length} entries
        </div>
      </section>

      {editor && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/35"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditor(null);
              setChooserOpen(false);
              setError('');
            }
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-template-editor-title"
            className="ml-auto flex h-full w-full max-w-[440px] flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4 dark:border-[#334155]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-[#93C5FD]">
                  Resume Builder
                </p>
                <h2 id="resume-template-editor-title" className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">
                  {editor.id ? 'Edit template' : 'Add template'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close template form"
                onClick={() => {
                  setEditor(null);
                  setError('');
                }}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveTemplate} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-5 overflow-y-auto p-5">
                {error && (
                  <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                    {error}
                  </div>
                )}
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                    Template Name <span className="text-red-500">*</span>
                  </span>
                  <input
                    autoFocus
                    required
                    maxLength={100}
                    value={editor.name}
                    onChange={(event) => {
                      setError('');
                      setEditor({ ...editor, name: event.target.value });
                    }}
                    placeholder="e.g. Standard applicant resume"
                    className={inputClass}
                  />
                </label>

                <div className="rounded-xl border border-[#D8E3F1] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DBEAFE] text-[#2563EB] dark:bg-[#1E3A5F] dark:text-[#93C5FD]">
                      <LayoutTemplate className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#334155] dark:text-slate-200">Resume design</p>
                      {selectedTemplate ? (
                        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{selectedTemplate.name} template selected</p>
                      ) : (
                        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">Choose a design for this template.</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-[#334155] dark:bg-[#1E293B]">
                    {selectedTemplate ? (
                      <>
                        <ResumePreview template={selectedTemplate} compact />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1E293B] dark:text-white">{selectedTemplate.name}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#64748B] dark:text-slate-400">{selectedTemplate.description}</p>
                        </div>
                      </>
                    ) : (
                      <div className="flex h-20 flex-1 items-center justify-center rounded-md border border-dashed border-[#CBD5E1] text-xs text-[#94A3B8] dark:border-[#475569]">
                        No design selected
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTemplateId(editor.templateId);
                      setChooserOpen(true);
                    }}
                    className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#BFDBFE] bg-white text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#93C5FD] dark:hover:bg-[#334155]"
                  >
                    <LayoutTemplate className="h-4 w-4" />
                    Choose Template
                  </button>
                </div>
              </div>

              <div className="flex gap-2 border-t border-[#E8EEF6] p-5 dark:border-[#334155]">
                <button
                  type="button"
                  onClick={() => {
                    setEditor(null);
                    setError('');
                  }}
                  className="h-10 flex-1 rounded-xl border border-[#D8E3F1] text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 flex-1 rounded-xl bg-[#2563EB] text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  Save template
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}

      {chooserOpen && editor && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-template-chooser-title"
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4 dark:border-[#334155]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-[#93C5FD]">Choose a design</p>
                <h2 id="resume-template-chooser-title" className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">
                  Select a resume template
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close template chooser"
                onClick={() => setChooserOpen(false)}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid flex-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATES.map((template) => {
                const selected = selectedTemplateId === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedTemplateId(template.id)}
                    className={`group rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/15 dark:border-[#60A5FA] dark:bg-[#0F172A]'
                        : 'border-[#E2E8F0] bg-white hover:border-[#93C5FD] hover:shadow-md dark:border-[#334155] dark:bg-[#1E293B] dark:hover:border-[#60A5FA]'
                    }`}
                  >
                    <div className="relative flex min-h-56 items-center justify-center rounded-lg bg-[#F1F5F9] p-4 dark:bg-[#0F172A]">
                      <ResumePreview template={template} />
                      {selected && (
                        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-md">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#1E293B] dark:text-white">{template.name}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">{template.description}</p>
                      </div>
                      {selected && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E8EEF6] px-5 py-4 dark:border-[#334155]">
              <button
                type="button"
                onClick={() => setChooserOpen(false)}
                className="h-9 rounded-lg border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedTemplateId}
                onClick={() => {
                  setEditor({ ...editor, templateId: selectedTemplateId });
                  setError('');
                  setChooserOpen(false);
                }}
                className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Use selected template
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
