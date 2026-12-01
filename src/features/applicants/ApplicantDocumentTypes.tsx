import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CircleHelp,
  Clock3,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { AVAILABLE_RESTRICTED_ROLES } from '../../services/clientSettingsMockData';

type DocumentPermissions = {
  view: boolean;
  edit: boolean;
  delete: boolean;
};

type DocumentTypeRecord = {
  id: string;
  type: string;
  source: string;
  createdBy: string;
  modifiedBy: string;
  lastModified: string;
  addToEforms?: boolean;
  expires?: boolean;
  restrictedRoles?: string[];
  requestMoreDetails?: DocumentPermissions;
  candidatePortal?: DocumentPermissions;
};

type DocumentTypeActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type DocumentTypesData = {
  documentTypes: DocumentTypeRecord[];
  activities: DocumentTypeActivity[];
};

type SortKey = 'type' | 'source' | 'createdBy' | 'modifiedBy' | 'lastModified';
type PermissionSection = 'requestMoreDetails' | 'candidatePortal';
type PermissionKey = keyof DocumentPermissions;
type DocumentTypeEditor = {
  id?: string;
  type: string;
  source: string;
  addToEforms: boolean;
  expires: boolean;
  restrictedRoles: string[];
  requestMoreDetails: DocumentPermissions;
  candidatePortal: DocumentPermissions;
};

const STORAGE_KEY = 'ats_applicant_document_types';
const PAGE_SIZE_OPTIONS = [10, 25, 50];
const INITIAL_DOCUMENT_TYPES: DocumentTypeRecord[] = [
  {
    id: 'applicant-document-type-1',
    type: 'Interview Feedback',
    source: 'ATS',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '03/06/2024 22:51:26',
  },
  {
    id: 'applicant-document-type-2',
    type: 'Employment Application Form',
    source: 'ATS',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    lastModified: '30/04/2025 17:52:28',
  },
  {
    id: 'applicant-document-type-3',
    type: 'Pan Card',
    source: 'Eboarding',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '28/06/2024 21:26:58',
  },
  {
    id: 'applicant-document-type-4',
    type: 'Aadhar Card',
    source: 'ATS',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    lastModified: '19/06/2024 20:34:26',
  },
  {
    id: 'applicant-document-type-5',
    type: 'Pan Card',
    source: 'ATS',
    createdBy: 'Gaurav Ashok Mishra',
    modifiedBy: 'Gaurav Ashok Mishra',
    lastModified: '19/06/2024 20:34:35',
  },
  {
    id: 'applicant-document-type-6',
    type: 'EMI File',
    source: 'ATS',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '03/06/2024 22:51:26',
  },
  {
    id: 'applicant-document-type-7',
    type: 'SSN',
    source: 'ATS',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '03/06/2024 22:51:26',
  },
  {
    id: 'applicant-document-type-8',
    type: 'Passport',
    source: 'ATS',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '03/06/2024 22:51:26',
  },
  {
    id: 'applicant-document-type-9',
    type: 'Driving License',
    source: 'ATS',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '03/06/2024 22:51:26',
  },
  {
    id: 'applicant-document-type-10',
    type: 'Resume',
    source: 'ATS',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '03/06/2024 22:51:26',
  },
  {
    id: 'applicant-document-type-11',
    type: 'Transcripts',
    source: 'ATS',
    createdBy: 'Sachin Wadeyar',
    modifiedBy: 'Sachin Wadeyar',
    lastModified: '03/06/2024 22:51:26',
  },
];

const INITIAL_DATA: DocumentTypesData = {
  documentTypes: INITIAL_DOCUMENT_TYPES,
  activities: [],
};

const inputClass =
  'w-full rounded-xl border border-[#D8E3F1] bg-white px-3 py-2.5 text-sm text-[#1E293B] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

function loadData(): DocumentTypesData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_DATA;
    const parsed: Partial<DocumentTypesData> = JSON.parse(stored);
    return {
      documentTypes: Array.isArray(parsed.documentTypes) ? parsed.documentTypes : INITIAL_DOCUMENT_TYPES,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load applicant document types:', error);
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

export const ApplicantDocumentTypes: React.FC = () => {
  const { currentUser } = useAppStore();
  const [data, setData] = useState<DocumentTypesData>(loadData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);
  const [editor, setEditor] = useState<DocumentTypeEditor | null>(null);
  const [rolesDropdownOpen, setRolesDropdownOpen] = useState(false);
  const [roleSearch, setRoleSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<DocumentTypeRecord | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredDocumentTypes = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = data.documentTypes.filter((documentType) =>
      `${documentType.type} ${documentType.source} ${documentType.createdBy} ${documentType.modifiedBy}`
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
  }, [data.documentTypes, search, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredDocumentTypes.length / pageSize));
  const pageStart = filteredDocumentTypes.length ? (page - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(page * pageSize, filteredDocumentTypes.length);
  const visibleDocumentTypes = filteredDocumentTypes.slice((page - 1) * pageSize, page * pageSize);

  const commit = (next: DocumentTypesData, successMessage: string): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      setNotice({ type: 'success', text: successMessage });
      window.setTimeout(() => setNotice(null), 3500);
      return true;
    } catch (error) {
      console.error('Unable to save applicant document types:', error);
      setNotice({ type: 'error', text: 'Could not save your changes. Please try again.' });
      window.setTimeout(() => setNotice(null), 3500);
      return false;
    }
  };

  const recordActivity = (action: string): DocumentTypeActivity => ({
    id: `applicant-document-type-activity-${Date.now()}`,
    action,
    user: currentUser?.name || 'Admin',
    date: formatNow(),
  });

  const openAddEditor = () => {
    setRolesDropdownOpen(false);
    setRoleSearch('');
    setEditor({
      type: '',
      source: 'ATS',
      addToEforms: false,
      expires: false,
      restrictedRoles: [],
      requestMoreDetails: { view: false, edit: false, delete: false },
      candidatePortal: { view: false, edit: false, delete: false },
    });
  };

  const openEditEditor = (documentType: DocumentTypeRecord) => {
    setRolesDropdownOpen(false);
    setRoleSearch('');
    setEditor({
      id: documentType.id,
      type: documentType.type,
      source: documentType.source,
      addToEforms: documentType.addToEforms ?? false,
      expires: documentType.expires ?? false,
      restrictedRoles: documentType.restrictedRoles || [],
      requestMoreDetails: documentType.requestMoreDetails || { view: false, edit: false, delete: false },
      candidatePortal: documentType.candidatePortal || { view: false, edit: false, delete: false },
    });
  };

  const toggleRole = (role: string) => {
    setEditor((current) => {
      if (!current) return current;
      const restrictedRoles = current.restrictedRoles.includes(role)
        ? current.restrictedRoles.filter((item) => item !== role)
        : [...current.restrictedRoles, role];
      return { ...current, restrictedRoles };
    });
  };

  const updatePermission = (
    section: PermissionSection,
    permission: PermissionKey,
    checked: boolean,
  ) => {
    setEditor((current) =>
      current
        ? { ...current, [section]: { ...current[section], [permission]: checked } }
        : current,
    );
  };

  const visibleRoles = AVAILABLE_RESTRICTED_ROLES.filter((role) =>
    role.toLowerCase().includes(roleSearch.trim().toLowerCase()),
  );

  const saveDocumentType = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;
    const type = editor.type.trim();
    if (!type || !editor.source) return;
    if (data.documentTypes.some(
      (item) =>
        item.type.toLowerCase() === type.toLowerCase() &&
        item.source === editor.source &&
        item.id !== editor.id,
    )) {
      setNotice({ type: 'error', text: 'This document type already exists for the selected source.' });
      window.setTimeout(() => setNotice(null), 3500);
      return;
    }

    const actor = currentUser?.name || 'Admin';
    const lastModified = formatNow();
    const existing = data.documentTypes.find((item) => item.id === editor.id);
    const documentType: DocumentTypeRecord = {
      id: editor.id || `applicant-document-type-${Date.now()}`,
      type,
      source: editor.source,
      createdBy: existing?.createdBy || actor,
      modifiedBy: actor,
      lastModified,
      addToEforms: editor.addToEforms,
      expires: editor.expires,
      restrictedRoles: [...editor.restrictedRoles],
      requestMoreDetails: { ...editor.requestMoreDetails },
      candidatePortal: { ...editor.candidatePortal },
    };
    const documentTypes = editor.id
      ? data.documentTypes.map((item) => (item.id === editor.id ? documentType : item))
      : [...data.documentTypes, documentType];
    const activity = recordActivity(
      `${editor.id ? 'Updated' : 'Added'} document type “${type}”`,
    );

    if (commit({ ...data, documentTypes, activities: [activity, ...data.activities] }, 'Document type saved.')) {
      setEditor(null);
      setRolesDropdownOpen(false);
      setPage(Math.ceil(documentTypes.length / pageSize));
    }
  };

  const deleteDocumentType = () => {
    if (!pendingDelete) return;
    const documentTypes = data.documentTypes.filter((item) => item.id !== pendingDelete.id);
    const activity = recordActivity(`Deleted document type “${pendingDelete.type}”`);
    if (
      commit(
        { ...data, documentTypes, activities: [activity, ...data.activities] },
        'Document type deleted.',
      )
    ) {
      setPendingDelete(null);
      setPage((current) => Math.min(current, Math.max(1, Math.ceil(documentTypes.length / pageSize))));
    }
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
          <h1 className="text-lg font-bold text-[#1E293B] dark:text-white">Document Types</h1>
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
              onClick={openAddEditor}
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
              aria-label="Search document types"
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
          <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-[#E8EEF6] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-slate-300">
                <th scope="col" className="px-6 py-3">{sortButton('Type', 'type')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Source', 'source')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Created by', 'createdBy')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Modified by', 'modifiedBy')}</th>
                <th scope="col" className="px-4 py-3">{sortButton('Last modified', 'lastModified')}</th>
                <th scope="col" className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEF6] dark:divide-[#334155]">
              {visibleDocumentTypes.map((documentType) => (
                <tr key={documentType.id} className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                  <td className="px-6 py-3.5 font-semibold text-[#1E293B] dark:text-white">{documentType.type}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{documentType.source}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{documentType.createdBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#475569] dark:text-slate-300">{documentType.modifiedBy}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] dark:text-slate-400">{documentType.lastModified}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit document type ${documentType.type}`}
                        onClick={() => openEditEditor(documentType)}
                        className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:bg-[#1E3A5F]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete document type ${documentType.type} from ${documentType.source}`}
                        onClick={() => setPendingDelete(documentType)}
                        className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-slate-400 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!visibleDocumentTypes.length && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Search className="mx-auto h-6 w-6 text-[#94A3B8]" />
                    <p className="mt-2 text-sm font-semibold text-[#334155] dark:text-slate-200">No document types found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E8EEF6] px-4 py-3 text-xs text-[#64748B] dark:border-[#334155] dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Showing {pageStart} to {pageEnd} of {filteredDocumentTypes.length} entries</p>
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
          className="fixed inset-0 z-[100] flex justify-end bg-slate-950/45"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditor(null);
              setRolesDropdownOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="document-type-editor-title"
            className="flex h-full w-full max-w-md flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4 dark:border-[#334155]">
              <h2 id="document-type-editor-title" className="text-base font-bold text-[#1E293B] dark:text-white">
                {editor.id ? 'Edit document type' : 'Add document type'}
              </h2>
              <button
                type="button"
                aria-label="Close document type form"
                onClick={() => {
                  setEditor(null);
                  setRolesDropdownOpen(false);
                }}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={saveDocumentType} className="flex-1 space-y-4 overflow-y-auto p-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                  Document Type <span className="text-red-500">*</span>
                </span>
                <input
                  autoFocus
                  required
                  maxLength={100}
                  value={editor.type}
                  onChange={(event) => setEditor({ ...editor, type: event.target.value })}
                  placeholder="Enter document type"
                  className={inputClass}
                />
              </label>

              <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-snug text-[#475569] dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={editor.addToEforms}
                  onChange={(event) => setEditor({ ...editor, addToEforms: event.target.checked })}
                  className="mt-0.5 h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>When checked, the document type will be added to eForms</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#475569] dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={editor.expires}
                  onChange={(event) => setEditor({ ...editor, expires: event.target.checked })}
                  className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Does it expire?</span>
                <span title="Enable this when documents of this type can expire." className="text-[#2563EB] dark:text-[#93C5FD]">
                  <CircleHelp className="h-3.5 w-3.5" />
                </span>
              </label>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1 text-[11px] font-medium text-[#475569] dark:text-slate-300">
                  Select Roles to Restrict Access to the Document
                  <span title="Selected roles will have restricted access to this document." className="text-[#2563EB] dark:text-[#93C5FD]">
                    <CircleHelp className="h-3.5 w-3.5" />
                  </span>
                </label>
                <button
                  type="button"
                  aria-expanded={rolesDropdownOpen}
                  onClick={() => setRolesDropdownOpen((open) => !open)}
                  className="flex w-full items-center justify-between rounded-lg border border-[#D8E3F1] bg-white px-3 py-2 text-left text-xs text-[#334155] hover:border-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
                >
                  <span className={editor.restrictedRoles.length ? '' : 'text-[#94A3B8]'}>
                    {editor.restrictedRoles.length
                      ? `${editor.restrictedRoles.length} role${editor.restrictedRoles.length === 1 ? '' : 's'} selected`
                      : 'Select'}
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${rolesDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {rolesDropdownOpen && (
                  <div className="rounded-lg border border-[#D8E3F1] bg-white p-2 shadow-sm dark:border-[#334155] dark:bg-[#0F172A]">
                    <label className="mb-2 flex items-center gap-2 rounded-md border border-[#D8E3F1] px-2 py-1.5 text-[#64748B] dark:border-[#334155] dark:text-slate-400">
                      <Search className="h-3.5 w-3.5" />
                      <input
                        value={roleSearch}
                        onChange={(event) => setRoleSearch(event.target.value)}
                        placeholder="Search roles"
                        aria-label="Search roles"
                        className="min-w-0 flex-1 bg-transparent text-xs text-[#1E293B] outline-none dark:text-white"
                      />
                    </label>
                    <div className="max-h-32 space-y-1 overflow-y-auto">
                      {visibleRoles.map((role) => (
                        <label key={role} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-[#475569] hover:bg-[#F8FAFC] dark:text-slate-300 dark:hover:bg-[#1E293B]">
                          <input
                            type="checkbox"
                            checked={editor.restrictedRoles.includes(role)}
                            onChange={() => toggleRole(role)}
                            className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                          />
                          {role}
                        </label>
                      ))}
                      {!visibleRoles.length && <p className="px-2 py-2 text-center text-xs text-[#94A3B8]">No roles found</p>}
                    </div>
                  </div>
                )}
              </div>

              {([
                ['requestMoreDetails', 'Do you want to display the document under Request more details?'],
                ['candidatePortal', 'Do you want to display the document under Candidate Portal?'],
              ] as const).map(([section, title]) => (
                <fieldset key={section} className="space-y-2">
                  <legend className="text-[11px] font-medium leading-snug text-[#475569] dark:text-slate-300">
                    {title}
                  </legend>
                  <div className="flex items-center gap-5">
                    {([
                      ['view', 'View'],
                      ['edit', 'Edit'],
                      ['delete', 'Delete'],
                    ] as const).map(([permission, label]) => (
                      <label key={permission} className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#475569] dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={editor[section][permission]}
                          onChange={(event) => updatePermission(section, permission, event.target.checked)}
                          className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              <div className="sticky bottom-0 flex items-center gap-2 border-t border-[#E8EEF6] bg-white py-3 dark:border-[#334155] dark:bg-[#1E293B]">
                <button type="submit" className="rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditor(null);
                    setRolesDropdownOpen(false);
                  }}
                  className="rounded-lg border border-[#D8E3F1] bg-white px-5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
                >
                  Cancel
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
            aria-labelledby="delete-document-type-title"
            className="w-full max-w-md rounded-2xl border border-[#D8E3F1] bg-white p-5 shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <h2 id="delete-document-type-title" className="text-base font-bold text-[#1E293B] dark:text-white">
              Delete document type?
            </h2>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
              “{pendingDelete.type}” from {pendingDelete.source} will be removed.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setPendingDelete(null)} className="h-10 rounded-xl border border-[#D8E3F1] px-4 text-xs font-semibold text-[#475569] dark:border-[#334155] dark:text-slate-200">
                Cancel
              </button>
              <button type="button" onClick={deleteDocumentType} className="h-10 rounded-xl bg-[#B91C1C] px-4 text-xs font-semibold text-white hover:bg-[#991B1B]">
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
            aria-label="Document type activity history"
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
