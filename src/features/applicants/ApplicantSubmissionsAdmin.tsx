import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ChevronsDown,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUp,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { RichTextEditor } from '../../components/common/RichTextEditor';
import { useAppStore } from '../../store/appStore';

type SubmissionsTab = 'Default Client Submission' | 'Internal Submission Format' | 'Submission Summary';
type FormatStyle = 'Default Format' | 'Tabular Format';
type InternalFormatToggle =
  | 'addReferences'
  | 'addSkills'
  | 'addCandidateRanking'
  | 'includeAcceptReject'
  | 'enabled';

type InternalSubmissionFormat = {
  id: string;
  module: string;
  name: string;
  replyTo: string;
  clients: string[];
  formatStyle: FormatStyle;
  emailDescriptions: string[];
  emailSubject: string;
  addReferences: boolean;
  addSkills: boolean;
  addCandidateRanking: boolean;
  includeAcceptReject: boolean;
  enabled: boolean;
  emailBody: string;
  excelFields: string[];
  isDefault: boolean;
  modifiedOn: string;
};

type SubmissionsActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type SubmissionsAdminData = {
  internalFormats: InternalSubmissionFormat[];
  defaultClientFields: string[];
  summaryFields: string[];
  activities: SubmissionsActivity[];
};

const STORAGE_KEY = 'ats_applicant_submissions_admin';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const SUMMARY_SOURCE_FIELDS = [
  'Current Location',
  'Total IT Experience',
  'Salary expectations',
  'Location Constraints',
  'Applied Position',
  'Applied Location',
  'Comments',
  'Bill Rate/Salary',
];
const SUMMARY_TARGET_FIELDS = [
  'Full Name',
  'Work Authorization',
  'Email',
  'Contact Number',
  'Pay Rate/Salary',
  'Client Bill Rate/Salary',
  'Submitted By',
  'Outlook MSG',
];
const DEFAULT_CLIENT_SOURCE_FIELDS = [
  'Applicant Full Name',
  'Applicant ID',
  'Email Address',
  'Phone Number',
  'Work Authorization',
  'Resume',
  'Current Location',
  'Total Experience',
  'Salary Expectations',
  'Job Title',
  'Client Name',
  'Submitted By',
];
const DEFAULT_CLIENT_TARGET_FIELDS = [
  'Applicant Full Name',
  'Email Address',
  'Phone Number',
  'Work Authorization',
  'Resume',
];
const EXCEL_SOURCE_FIELDS = [
  'Aadhaar Number',
  'Address',
  'Alternate Email Address',
  'Applicant Full Name',
  'Applicant ID',
  'Applicant Remarks',
  'City',
  'Country',
  'Email Address',
  'Mobile Number',
  'Current Location',
  'Work Authorization',
  'Resume',
];
const CLIENT_OPTIONS = ['Ampcus Cyber', 'Infosys', 'JPMC', 'Saggility', 'UST'];
const INTERNAL_FORMAT_TOGGLES: { key: InternalFormatToggle; label: string }[] = [
  { key: 'addReferences', label: 'Add References (For Applicant Submissions Only)' },
  { key: 'addSkills', label: 'Add Skills (For Applicant Submissions Only)' },
  { key: 'addCandidateRanking', label: 'Add Candidate Ranking Summary' },
  { key: 'includeAcceptReject', label: 'Include Accept and Reject Buttons' },
  { key: 'enabled', label: 'Enable This Email Template' },
];
const EMAIL_BODY_DEFAULT =
  '<p>Good day!</p><p>Please find the attached profile of {JobSeeker:firstName} {JobSeeker:lastName} for {JobPosting:position_title} role at {JobPosting:location}.</p><p>Note: ________________________________</p>';
const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';
const selectClass = `${inputClass} cursor-pointer`;

const createFormat = (name: string, subject: string, isDefault = false, id = ''): InternalSubmissionFormat => ({
  id,
  module: 'Applicants',
  name,
  replyTo: '',
  clients: [],
  formatStyle: 'Default Format',
  emailDescriptions: [],
  emailSubject: subject,
  addReferences: false,
  addSkills: false,
  addCandidateRanking: false,
  includeAcceptReject: false,
  enabled: true,
  emailBody: EMAIL_BODY_DEFAULT,
  excelFields: [],
  isDefault,
  modifiedOn: '12 Nov 2026',
});

const INITIAL_FORMATS = [
  createFormat('Saggility - Thanveer I Internal Submission', 'Saggility | Thanveer - Profile for {JobPosting:position_title}', false, 'internal-format-1'),
  createFormat('Ampcus Cyber - Submission template', 'Ampcus Cyber - {JobPosting:position_title} - {JobSeeker:consultant_name}', false, 'internal-format-2'),
  createFormat('Infosys candidate - Internal Submission -Tm Sam', 'Infosys candidate | {JobPosting:position_title} - {JobSeeker:consultant_name}', false, 'internal-format-3'),
  createFormat('Sample Format - Internal Submission', 'Sample Submission Format - DNU', true, 'internal-format-4'),
  createFormat('UST IT Internal Profile submission', 'Ampcustech - Profile for {JobPosting:position_title}', false, 'internal-format-5'),
  createFormat('ProNoesis - Internal Submission Email', 'ProNoesis - {JobPosting:position_title} - Candidate Name', false, 'internal-format-6'),
  createFormat('JPMC - Internal Submission Format', 'Position ID: {JobPosting:client_job_id} - {JobPosting:position_title}', false, 'internal-format-7'),
  createFormat('Infosys - Internal/External submissions to Manager', 'Internal/External submissions to Managers/CRM Lead', false, 'internal-format-8'),
];

const INITIAL_DATA: SubmissionsAdminData = {
  internalFormats: INITIAL_FORMATS,
  defaultClientFields: DEFAULT_CLIENT_TARGET_FIELDS,
  summaryFields: SUMMARY_TARGET_FIELDS,
  activities: [],
};

function loadData(): SubmissionsAdminData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DATA;
    const parsed: Partial<SubmissionsAdminData> = JSON.parse(stored);
    return {
      internalFormats: Array.isArray(parsed.internalFormats) ? parsed.internalFormats : INITIAL_FORMATS,
      defaultClientFields: Array.isArray(parsed.defaultClientFields)
        ? parsed.defaultClientFields
        : DEFAULT_CLIENT_TARGET_FIELDS,
      summaryFields: Array.isArray(parsed.summaryFields) ? parsed.summaryFields : SUMMARY_TARGET_FIELDS,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load applicant submissions settings:', error);
    return INITIAL_DATA;
  }
}

function formatNow(): string {
  return new Date().toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

type FieldMappingEditorProps = {
  sourceFields: string[];
  selectedFields: string[];
  onChange: (fields: string[]) => void;
};

const FieldMappingEditor: React.FC<FieldMappingEditorProps> = ({ sourceFields, selectedFields, onChange }) => {
  const [sourceSearch, setSourceSearch] = useState('');
  const [targetSearch, setTargetSearch] = useState('');
  const [sourceSelection, setSourceSelection] = useState('');
  const [targetSelection, setTargetSelection] = useState('');

  const availableFields = sourceFields.filter((field) => !selectedFields.includes(field));
  const visibleSourceFields = availableFields.filter((field) => field.toLowerCase().includes(sourceSearch.toLowerCase()));
  const visibleTargetFields = selectedFields.filter((field) => field.toLowerCase().includes(targetSearch.toLowerCase()));

  const moveRight = () => {
    if (!sourceSelection || !availableFields.includes(sourceSelection)) return;
    onChange([...selectedFields, sourceSelection]);
    setSourceSelection('');
  };
  const moveAllRight = () => onChange([...selectedFields, ...availableFields]);
  const moveLeft = () => {
    if (!targetSelection) return;
    onChange(selectedFields.filter((field) => field !== targetSelection));
    setTargetSelection('');
  };
  const moveAllLeft = () => onChange([]);
  const moveTarget = (from: number, to: number) => {
    if (to < 0 || to >= selectedFields.length) return;
    const next = [...selectedFields];
    const [field] = next.splice(from, 1);
    next.splice(to, 0, field);
    onChange(next);
  };
  const selectedIndex = selectedFields.indexOf(targetSelection);

  const listClass =
    'min-h-[250px] max-h-[360px] flex-1 space-y-1 overflow-y-auto p-2';
  const rowClass = (selected: boolean) =>
    `w-full rounded-lg px-3 py-2 text-left text-xs transition-colors ${
      selected
        ? 'bg-[#DBEAFE] font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]'
        : 'text-[#475569] hover:bg-[#F8FAFC] dark:text-slate-300 dark:hover:bg-[#334155]'
    }`;

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)]">
      <section className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white dark:border-[#334155] dark:bg-[#0F172A]">
        <div className="flex items-center justify-between border-b border-[#E8EEF6] px-4 py-3 dark:border-[#334155]">
          <div>
            <h3 className="text-xs font-semibold text-[#334155] dark:text-slate-200">Source List</h3>
            <p className="mt-0.5 text-[10px] text-[#94A3B8]">{availableFields.length} available</p>
          </div>
          <Search className="h-3.5 w-3.5 text-[#94A3B8]" />
        </div>
        <label className="block border-b border-[#E8EEF6] px-3 py-2 dark:border-[#334155]">
          <span className="sr-only">Search source fields</span>
          <input
            value={sourceSearch}
            onChange={(event) => setSourceSearch(event.target.value)}
            placeholder="Search by name"
            className="w-full bg-transparent text-xs text-[#334155] outline-none placeholder:text-[#94A3B8] dark:text-white"
          />
        </label>
        <div role="listbox" aria-label="Available fields" className={listClass}>
          {visibleSourceFields.map((field) => (
            <button
              key={field}
              type="button"
              role="option"
              aria-selected={sourceSelection === field}
              onClick={() => setSourceSelection(field)}
              className={rowClass(sourceSelection === field)}
            >
              {field}
            </button>
          ))}
          {!visibleSourceFields.length && (
            <p className="px-3 py-6 text-center text-xs text-[#94A3B8]">No fields available</p>
          )}
        </div>
      </section>

      <div className="flex items-center justify-center gap-1 lg:flex-col">
        <button type="button" aria-label="Add selected field" title="Add selected field" disabled={!sourceSelection} onClick={moveRight} className="rounded-lg bg-[#2563EB] p-2 text-white hover:bg-[#1D4ED8] disabled:opacity-40">
          <ChevronRight className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Add all fields" title="Add all fields" disabled={!availableFields.length} onClick={moveAllRight} className="rounded-lg bg-[#2563EB] p-2 text-white hover:bg-[#1D4ED8] disabled:opacity-40">
          <ChevronsRight className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Remove selected field" title="Remove selected field" disabled={!targetSelection} onClick={moveLeft} className="rounded-lg border border-[#D8E3F1] bg-white p-2 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40 dark:border-[#334155] dark:bg-[#1E293B] dark:text-slate-200">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Remove all fields" title="Remove all fields" disabled={!selectedFields.length} onClick={moveAllLeft} className="rounded-lg border border-[#D8E3F1] bg-white p-2 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40 dark:border-[#334155] dark:bg-[#1E293B] dark:text-slate-200">
          <ChevronsLeft className="h-4 w-4" />
        </button>
      </div>

      <section className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white dark:border-[#334155] dark:bg-[#0F172A]">
        <div className="flex items-center justify-between border-b border-[#E8EEF6] px-4 py-3 dark:border-[#334155]">
          <div>
            <h3 className="text-xs font-semibold text-[#334155] dark:text-slate-200">Target List</h3>
            <p className="mt-0.5 text-[10px] text-[#94A3B8]">{selectedFields.length} selected</p>
          </div>
          <div className="flex gap-0.5">
            <button type="button" aria-label="Move field to top" title="Move to top" disabled={selectedIndex <= 0} onClick={() => moveTarget(selectedIndex, 0)} className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] disabled:opacity-30 dark:text-slate-300 dark:hover:bg-[#334155]"><ChevronsUp className="h-3.5 w-3.5" /></button>
            <button type="button" aria-label="Move field up" title="Move up" disabled={selectedIndex <= 0} onClick={() => moveTarget(selectedIndex, selectedIndex - 1)} className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] disabled:opacity-30 dark:text-slate-300 dark:hover:bg-[#334155]"><ArrowUp className="h-3.5 w-3.5" /></button>
            <button type="button" aria-label="Move field down" title="Move down" disabled={selectedIndex < 0 || selectedIndex >= selectedFields.length - 1} onClick={() => moveTarget(selectedIndex, selectedIndex + 1)} className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] disabled:opacity-30 dark:text-slate-300 dark:hover:bg-[#334155]"><ArrowDown className="h-3.5 w-3.5" /></button>
            <button type="button" aria-label="Move field to bottom" title="Move to bottom" disabled={selectedIndex < 0 || selectedIndex >= selectedFields.length - 1} onClick={() => moveTarget(selectedIndex, selectedFields.length - 1)} className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] disabled:opacity-30 dark:text-slate-300 dark:hover:bg-[#334155]"><ChevronsDown className="h-3.5 w-3.5" /></button>
          </div>
        </div>
        <label className="block border-b border-[#E8EEF6] px-3 py-2 dark:border-[#334155]">
          <span className="sr-only">Search selected fields</span>
          <input
            value={targetSearch}
            onChange={(event) => setTargetSearch(event.target.value)}
            placeholder="Search by name"
            className="w-full bg-transparent text-xs text-[#334155] outline-none placeholder:text-[#94A3B8] dark:text-white"
          />
        </label>
        <div role="listbox" aria-label="Selected fields" className={listClass}>
          {visibleTargetFields.map((field) => (
            <button
              key={field}
              type="button"
              role="option"
              aria-selected={targetSelection === field}
              onClick={() => setTargetSelection(field)}
              className={rowClass(targetSelection === field)}
            >
              {field}
            </button>
          ))}
          {!visibleTargetFields.length && (
            <p className="px-3 py-6 text-center text-xs text-[#94A3B8]">Move fields here to include them.</p>
          )}
        </div>
      </section>
    </div>
  );
};

type InternalSubmissionEditorProps = {
  initial: InternalSubmissionFormat;
  onSave: (format: InternalSubmissionFormat) => void;
  onCancel: () => void;
};

const InternalSubmissionEditor: React.FC<InternalSubmissionEditorProps> = ({ initial, onSave, onCancel }) => {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  const [tableChoice, setTableChoice] = useState('');
  const [fieldChoice, setFieldChoice] = useState('');
  const [formatChoice, setFormatChoice] = useState('');

  const update = <K extends keyof InternalSubmissionFormat>(key: K, value: InternalSubmissionFormat[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const addEmailDescription = () => {
    if (!tableChoice || !fieldChoice || !formatChoice) {
      setError('Choose a table, field, and format before adding an email description.');
      return;
    }
    update('emailDescriptions', [...draft.emailDescriptions, `${tableChoice}.${fieldChoice} · ${formatChoice}`]);
    setTableChoice('');
    setFieldChoice('');
    setFormatChoice('');
    setError('');
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError('Template Name is required.');
      return;
    }
    if (!draft.emailSubject.trim()) {
      setError('Email Subject is required.');
      return;
    }
    if (!draft.emailBody.replace(/<[^>]*>/g, '').trim()) {
      setError('Email Body is required.');
      return;
    }
    onSave({ ...draft, name: draft.name.trim(), emailSubject: draft.emailSubject.trim() });
  };

  const toggleClient = (client: string) => {
    update(
      'clients',
      draft.clients.includes(client)
        ? draft.clients.filter((item) => item !== client)
        : [...draft.clients, client],
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-235px)] flex-col rounded-2xl border border-[#D8E3F1] bg-white shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
      <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4 dark:border-[#334155]">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-[#93C5FD]">Internal Submission Format</p>
          <h2 className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">
            {draft.id ? 'Edit submission format' : 'Add submission format'}
          </h2>
        </div>
        <button type="button" onClick={onCancel} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8E3F1] px-3 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
      </div>

      <form onSubmit={submit} className="flex flex-1 flex-col">
        <div className="flex-1 space-y-6 p-5 sm:p-6">
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid gap-x-8 gap-y-4 md:grid-cols-[160px_minmax(0,1fr)]">
            <label htmlFor="submission-module" className="pt-2 text-xs font-medium text-[#475569] dark:text-slate-300">Module</label>
            <select id="submission-module" value={draft.module} onChange={(event) => update('module', event.target.value)} className={`${selectClass} max-w-[420px]`}>
              <option>Applicants</option>
              <option>Vendors</option>
              <option>Clients</option>
            </select>

            <label htmlFor="submission-template-name" className="pt-2 text-xs font-medium text-[#475569] dark:text-slate-300">
              Template Name <span className="text-red-500">*</span>
            </label>
            <input id="submission-template-name" required value={draft.name} onChange={(event) => update('name', event.target.value)} className={`${inputClass} max-w-[420px]`} />

            <label htmlFor="submission-reply-to" className="pt-2 text-xs font-medium text-[#475569] dark:text-slate-300">Reply To</label>
            <input id="submission-reply-to" type="email" value={draft.replyTo} onChange={(event) => update('replyTo', event.target.value)} className={`${inputClass} max-w-[420px]`} />

            <span className="pt-2 text-xs font-medium text-[#475569] dark:text-slate-300">Clients</span>
            <div className="flex min-h-11 max-w-[420px] flex-wrap gap-2 rounded-xl border border-[#D8E3F1] p-2 dark:border-[#334155]">
              {CLIENT_OPTIONS.map((client) => (
                <label key={client} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] ${
                  draft.clients.includes(client)
                    ? 'bg-[#DBEAFE] text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]'
                    : 'bg-[#F1F5F9] text-[#475569] dark:bg-[#334155] dark:text-slate-200'
                }`}>
                  <input type="checkbox" checked={draft.clients.includes(client)} onChange={() => toggleClient(client)} className="sr-only" />
                  {client}
                </label>
              ))}
            </div>

            <span className="pt-2 text-xs font-medium text-[#475569] dark:text-slate-300">Format Style</span>
            <div className="flex flex-wrap gap-5 pt-1">
              {(['Default Format', 'Tabular Format'] as const).map((style) => (
                <label key={style} className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#334155] dark:text-slate-200">
                  <input type="radio" name="submission-format-style" checked={draft.formatStyle === style} onChange={() => update('formatStyle', style)} className="h-3.5 w-3.5 accent-[#2563EB]" />
                  {style}
                </label>
              ))}
            </div>

            <span className="pt-2 text-xs font-medium text-[#475569] dark:text-slate-300">Email Description</span>
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                <select aria-label="Email description table" value={tableChoice} onChange={(event) => setTableChoice(event.target.value)} className={selectClass}>
                  <option value="">Select Table</option>
                  <option>Applicant</option>
                  <option>Submission</option>
                  <option>Job Posting</option>
                </select>
                <select aria-label="Email description field" value={fieldChoice} onChange={(event) => setFieldChoice(event.target.value)} className={selectClass}>
                  <option value="">Select Field</option>
                  <option>Full Name</option>
                  <option>Applicant ID</option>
                  <option>Position Title</option>
                  <option>Client Name</option>
                  <option>Location</option>
                  <option>Submission Date</option>
                </select>
                <select aria-label="Email description format" value={formatChoice} onChange={(event) => setFormatChoice(event.target.value)} className={selectClass}>
                  <option value="">Select Format</option>
                  <option>Text</option>
                  <option>Link</option>
                  <option>Currency</option>
                </select>
                <button type="button" onClick={addEmailDescription} className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Add</button>
              </div>
              {!!draft.emailDescriptions.length && (
                <div className="flex flex-wrap gap-2">
                  {draft.emailDescriptions.map((description, index) => (
                    <span key={`${description}-${index}`} className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[10px] text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">
                      {description}
                      <button type="button" aria-label={`Remove ${description}`} onClick={() => update('emailDescriptions', draft.emailDescriptions.filter((_, itemIndex) => itemIndex !== index))} className="rounded-full p-0.5 hover:bg-[#DBEAFE]"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <label htmlFor="submission-email-subject" className="pt-2 text-xs font-medium text-[#475569] dark:text-slate-300">
              Email Subject <span className="text-red-500">*</span>
            </label>
            <input id="submission-email-subject" required value={draft.emailSubject} onChange={(event) => update('emailSubject', event.target.value)} className={inputClass} />

            <span className="text-xs font-medium text-[#475569] dark:text-slate-300">Options</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {INTERNAL_FORMAT_TOGGLES.map(({ key, label }) => (
                <label key={key} className="inline-flex cursor-pointer items-start gap-2 text-xs text-[#475569] dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={draft[key]}
                    onChange={(event) => update(key, event.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  {label}
                </label>
              ))}
            </div>

            <label className="block space-y-2">
              <span className="text-xs font-medium text-[#475569] dark:text-slate-300">
                Email Body <span className="text-red-500">*</span>
              </span>
              <RichTextEditor
                value={draft.emailBody}
                label="Internal submission email body"
                onChange={(value) => update('emailBody', value)}
                onError={setError}
              />
            </label>

            <div className="space-y-3">
              <div>
                <h3 className="text-xs font-semibold text-[#334155] dark:text-slate-200">Fields to show in Excel</h3>
                <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">Choose and arrange the fields included in the exported spreadsheet.</p>
              </div>
              <FieldMappingEditor
                sourceFields={EXCEL_SOURCE_FIELDS}
                selectedFields={draft.excelFields}
                onChange={(excelFields) => update('excelFields', excelFields)}
              />
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[#E8EEF6] bg-white/95 px-5 py-4 backdrop-blur dark:border-[#334155] dark:bg-[#1E293B]/95">
          <button type="button" onClick={onCancel} className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]">Cancel</button>
          <button type="submit" className="h-10 rounded-xl bg-[#2563EB] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8]">Save</button>
        </div>
      </form>
    </div>
  );
};

export const ApplicantSubmissionsAdmin: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<SubmissionsAdminData>(loadData);
  const [tab, setTab] = useState<SubmissionsTab>('Internal Submission Format');
  const [editor, setEditor] = useState<InternalSubmissionFormat | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('Applicants');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [summaryFieldsDraft, setSummaryFieldsDraft] = useState(data.summaryFields);
  const [defaultClientFieldsDraft, setDefaultClientFieldsDraft] = useState(data.defaultClientFields);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const matchingFormats = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.internalFormats.filter((format) =>
      format.module === moduleFilter
      && `${format.name} ${format.emailSubject}`.toLowerCase().includes(query),
    );
  }, [data.internalFormats, moduleFilter, search]);
  const pageCount = Math.max(1, Math.ceil(matchingFormats.length / pageSize));
  const visibleFormats = matchingFormats.slice((page - 1) * pageSize, page * pageSize);

  const notify = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 3500);
  };

  const commit = (
    patch: Partial<SubmissionsAdminData>,
    action: string,
    successMessage: string,
  ): boolean => {
    const activity: SubmissionsActivity = {
      id: `submission-admin-activity-${Date.now()}`,
      action,
      user: currentUser?.name || 'Admin',
      date: formatNow(),
    };
    const next = { ...data, ...patch, activities: [activity, ...data.activities] };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      notify('success', successMessage);
      return true;
    } catch (error) {
      console.error('Unable to save applicant submissions settings:', error);
      notify('error', 'Could not save your changes. Please try again.');
      return false;
    }
  };

  const openNewFormat = () => {
    setEditor(createFormat('', ''));
    setSearch('');
    setPage(1);
  };

  const saveInternalFormat = (format: InternalSubmissionFormat) => {
    const name = format.name.trim();
    if (data.internalFormats.some((item) => item.name.toLowerCase() === name.toLowerCase() && item.id !== format.id)) {
      notify('error', 'A submission format with this name already exists.');
      return;
    }
    const saved: InternalSubmissionFormat = {
      ...format,
      id: format.id || `internal-format-${Date.now()}`,
      modifiedOn: formatNow(),
    };
    const nextFormats = format.id
      ? data.internalFormats.map((item) => item.id === format.id ? saved : item)
      : [...data.internalFormats, saved];
    const formats = saved.isDefault
      ? nextFormats.map((item) => item.id === saved.id ? item : { ...item, isDefault: false })
      : nextFormats;
    if (commit(
      { internalFormats: formats },
      `${format.id ? 'Updated' : 'Added'} internal submission format “${name}”`,
      'Submission format saved.',
    )) {
      setEditor(null);
      setModuleFilter(saved.module);
      setSearch('');
      setPage(1);
    }
  };

  const updateDefault = (format: InternalSubmissionFormat) => {
    const enabled = !format.isDefault;
    const formats = data.internalFormats.map((item) => ({
      ...item,
      isDefault: enabled ? item.id === format.id : item.id === format.id ? false : item.isDefault,
    }));
    commit(
      { internalFormats: formats },
      `${enabled ? 'Set' : 'Removed'} default submission format “${format.name}”`,
      enabled ? 'Default format updated.' : 'Default format removed.',
    );
  };

  const duplicateFormat = (format: InternalSubmissionFormat) => {
    const duplicated: InternalSubmissionFormat = {
      ...format,
      id: `internal-format-${Date.now()}`,
      name: `${format.name} (Copy)`,
      isDefault: false,
      modifiedOn: formatNow(),
    };
    commit(
      { internalFormats: [...data.internalFormats, duplicated] },
      `Duplicated internal submission format “${format.name}”`,
      'Submission format duplicated.',
    );
  };

  const deleteFormat = (format: InternalSubmissionFormat) => {
    if (!window.confirm(`Delete the "${format.name}" submission format?`)) return;
    commit(
      { internalFormats: data.internalFormats.filter((item) => item.id !== format.id) },
      `Deleted internal submission format “${format.name}”`,
      'Submission format deleted.',
    );
  };

  const saveFieldList = (fieldType: 'defaultClientFields' | 'summaryFields') => {
    const isSummary = fieldType === 'summaryFields';
    const fields = isSummary ? summaryFieldsDraft : defaultClientFieldsDraft;
    if (commit(
      { [fieldType]: fields },
      `Updated ${isSummary ? 'submission summary' : 'default client submission'} field order`,
      'Submission fields saved.',
    )) {
      if (isSummary) setSummaryFieldsDraft(fields);
      else setDefaultClientFieldsDraft(fields);
    }
  };

  const cancelFieldList = (fieldType: 'defaultClientFields' | 'summaryFields') => {
    if (fieldType === 'summaryFields') setSummaryFieldsDraft(data.summaryFields);
    else setDefaultClientFieldsDraft(data.defaultClientFields);
  };

  if (editor) {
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
        <InternalSubmissionEditor
          key={editor.id || 'new-format'}
          initial={editor}
          onSave={saveInternalFormat}
          onCancel={() => setEditor(null)}
        />
      </div>
    );
  }

  const renderFieldTab = (
    title: string,
    description: string,
    sourceFields: string[],
    selectedFields: string[],
    fieldType: 'defaultClientFields' | 'summaryFields',
  ) => (
    <section className="rounded-2xl border border-[#D8E3F1] bg-white p-5 shadow-sm dark:border-[#334155] dark:bg-[#1E293B] sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#1E293B] dark:text-white">{title}</h2>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{description}</p>
        </div>
        <button type="button" onClick={() => setActivitiesOpen(true)} className="inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#D8E3F1] bg-white px-3 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]">
          <Clock3 className="h-3.5 w-3.5 text-[#2563EB]" />
          Activities
        </button>
      </div>
      <FieldMappingEditor
        sourceFields={sourceFields}
        selectedFields={selectedFields}
        onChange={fieldType === 'summaryFields' ? setSummaryFieldsDraft : setDefaultClientFieldsDraft}
      />
      <div className="mt-5 flex justify-end gap-2 border-t border-[#E8EEF6] pt-4 dark:border-[#334155]">
        <button type="button" onClick={() => cancelFieldList(fieldType)} className="h-9 rounded-lg border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-slate-200 dark:hover:bg-[#334155]">
          Cancel
        </button>
        <button type="button" onClick={() => saveFieldList(fieldType)} className="h-9 rounded-lg bg-[#2563EB] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8]">
          Save
        </button>
      </div>
    </section>
  );

  return (
    <div className="space-y-4 pb-8">
      {notice && (
        <div role={notice.type === 'error' ? 'alert' : 'status'} className={`fixed right-6 top-20 z-[110] flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-white shadow-xl ${notice.type === 'success' ? 'bg-[#15803D]' : 'bg-[#B91C1C]'}`}>
          <CheckCircle2 className="h-4 w-4" />
          {notice.text}
        </div>
      )}

      <nav aria-label="Submission administration" className="flex overflow-x-auto rounded-xl border border-[#D8E3F1] bg-white px-2 shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
        {(['Default Client Submission', 'Internal Submission Format', 'Submission Summary'] as const).map((label) => (
          <button
            key={label}
            type="button"
            aria-current={tab === label ? 'page' : undefined}
            onClick={() => {
              setTab(label);
              setSearch('');
              setPage(1);
            }}
            className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
              tab === label
                ? 'border-[#2563EB] text-[#1D4ED8] dark:text-[#93C5FD]'
                : 'border-transparent text-[#64748B] hover:text-[#1E293B] dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === 'Default Client Submission' && renderFieldTab(
        'Default Client Submission',
        'Choose and arrange the fields included when submitting an applicant to a client.',
        DEFAULT_CLIENT_SOURCE_FIELDS,
        defaultClientFieldsDraft,
        'defaultClientFields',
      )}

      {tab === 'Submission Summary' && renderFieldTab(
        'Submission Summary',
        'Fields selected here will be displayed in the Submissions tab on the submission records.',
        SUMMARY_SOURCE_FIELDS,
        summaryFieldsDraft,
        'summaryFields',
      )}

      {tab === 'Internal Submission Format' && (
        <section className="overflow-hidden rounded-2xl border border-[#D8E3F1] bg-white shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
          <div className="flex flex-col gap-4 border-b border-[#E8EEF6] p-5 dark:border-[#334155] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="flex items-center gap-2 text-xs font-medium text-[#475569] dark:text-slate-300">
                Module
                <select value={moduleFilter} onChange={(event) => { setModuleFilter(event.target.value); setPage(1); }} className="h-9 rounded-lg border border-[#D8E3F1] bg-white px-3 text-xs text-[#334155] outline-none focus:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white">
                  <option>Applicants</option>
                  <option>Vendors</option>
                  <option>Clients</option>
                </select>
              </label>
              <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-[#D8E3F1] bg-white px-3 text-[#64748B] focus-within:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-400 sm:w-64">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search templates" aria-label="Search submission formats" className="min-w-0 flex-1 bg-transparent text-xs text-[#1E293B] outline-none placeholder:text-[#94A3B8] dark:text-white" />
                {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(''); setPage(1); }}><X className="h-3.5 w-3.5" /></button>}
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setActivitiesOpen(true)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white dark:hover:bg-[#334155]">
                <Clock3 className="h-3.5 w-3.5 text-[#2563EB]" />
                Activities
              </button>
              <button type="button" onClick={openNewFormat} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]">
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                  <th scope="col" className="px-5 py-3">Template Name</th>
                  <th scope="col" className="px-4 py-3">Email Subject</th>
                  <th scope="col" className="px-4 py-3">Default Template</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
                {visibleFormats.map((format) => (
                  <tr key={format.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                    <td className="px-5 py-3.5 font-semibold text-[#1E293B] dark:text-white">{format.name}</td>
                    <td className="max-w-[360px] truncate px-4 py-3.5 text-[#475569] dark:text-slate-300">{format.emailSubject}</td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={format.isDefault}
                        aria-label={`${format.isDefault ? 'Unset' : 'Set'} ${format.name} as default template`}
                        onClick={() => updateDefault(format)}
                        className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${format.isDefault ? 'bg-[#2563EB]' : 'bg-[#CBD5E1] dark:bg-slate-600'}`}
                      >
                        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${format.isDefault ? 'translate-x-5' : 'translate-x-1'}`} />
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button type="button" aria-label={`Edit ${format.name}`} onClick={() => setEditor(format)} className="rounded-lg p-2 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]"><Pencil className="h-3.5 w-3.5" /></button>
                        <button type="button" aria-label={`Duplicate ${format.name}`} onClick={() => duplicateFormat(format)} className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-300 dark:hover:bg-[#334155]"><Copy className="h-3.5 w-3.5" /></button>
                        <button type="button" aria-label={`Delete ${format.name}`} onClick={() => deleteFormat(format)} className="rounded-lg p-2 text-[#64748B] hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-950/30"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!visibleFormats.length && (
                  <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-[#64748B] dark:text-slate-400">No submission formats found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-5 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>Showing {matchingFormats.length ? (page - 1) * pageSize + 1 : 0} to {Math.min(page * pageSize, matchingFormats.length)} of {matchingFormats.length} entries</p>
            <div className="flex items-center gap-1.5">
              <button type="button" aria-label="First page" disabled={page <= 1} onClick={() => setPage(1)} className="rounded px-1.5 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">«</button>
              <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"><ChevronLeft className="h-4 w-4" /></button>
              <span className="min-w-6 rounded-full bg-[#DBEAFE] px-2 py-1 text-center font-semibold text-[#1D4ED8] dark:bg-[#1E3A5F] dark:text-[#BFDBFE]">{page}</span>
              <button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded p-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]"><ChevronRight className="h-4 w-4" /></button>
              <button type="button" aria-label="Last page" disabled={page >= pageCount} onClick={() => setPage(pageCount)} className="rounded px-1.5 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 dark:hover:bg-[#334155]">»</button>
              <select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="ml-1 rounded-md border border-[#D8E3F1] bg-white px-2 py-1.5 text-xs text-[#334155] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white">
                {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </div>
          </div>
        </section>
      )}

      {activitiesOpen && (
        <div className="fixed inset-0 z-[120] flex justify-end bg-slate-950/35" onMouseDown={(event) => { if (event.target === event.currentTarget) setActivitiesOpen(false); }}>
          <aside aria-label="Submission settings activity history" className="flex h-full w-full max-w-md flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]">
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
