import React, { useState, useMemo } from 'react';
import {
  Search,
  Download,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import {
  INITIAL_IMPORT_HISTORY,
  INITIAL_MODULE_EXPORT_HISTORY,
  INITIAL_REPORTS_EXPORT_HISTORY,
  ImportHistoryItem
} from '../securityMockData';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

type HistorySubTab = 'import' | 'module-export' | 'reports-export';

const SUB_TABS: { id: HistorySubTab; label: string }[] = [
  { id: 'import', label: 'Import' },
  { id: 'module-export', label: 'Module Export' },
  { id: 'reports-export', label: 'Reports Export' }
];

const parseCeipalDate = (dateStr: string): number => {
  const [datePart, timePart = '00:00:00'] = dateStr.split(' ');
  const [day, month, year] = datePart.split('/').map(Number);
  const [hour, min, sec] = timePart.split(':').map(Number);
  return new Date(year, (month || 1) - 1, day || 1, hour || 0, min || 0, sec || 0).getTime();
};

export const ImportExportHistoryTab: React.FC<Props> = ({ onShowToast }) => {
  const [subTab, setSubTab] = useState<HistorySubTab>('import');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [moduleFilter, setModuleFilter] = useState<string>('All');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [recordDetailModal, setRecordDetailModal] = useState<{
    item: ImportHistoryItem;
    metricLabel: string;
    count: number;
  } | null>(null);

  const availableModules = useMemo(() => {
    const source =
      subTab === 'import'
        ? INITIAL_IMPORT_HISTORY.map((i) => i.moduleName)
        : subTab === 'module-export'
        ? INITIAL_MODULE_EXPORT_HISTORY.map((i) => i.moduleName)
        : INITIAL_REPORTS_EXPORT_HISTORY.map((i) => i.moduleName);
    return ['All', ...Array.from(new Set(source))];
  }, [subTab]);

  const handleTabSwitch = (nextTab: HistorySubTab) => {
    setSubTab(nextTab);
    setModuleFilter('All');
    setCurrentPage(1);
  };

  const filteredImport = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return INITIAL_IMPORT_HISTORY.filter((row) => {
      const matchModule = moduleFilter === 'All' || row.moduleName === moduleFilter;
      const matchQuery =
        !q ||
        row.importedBy.toLowerCase().includes(q) ||
        row.moduleName.toLowerCase().includes(q) ||
        row.importedFile.toLowerCase().includes(q) ||
        row.importedOn.toLowerCase().includes(q);
      return matchModule && matchQuery;
    }).sort((a, b) =>
      sortAsc
        ? parseCeipalDate(a.importedOn) - parseCeipalDate(b.importedOn)
        : parseCeipalDate(b.importedOn) - parseCeipalDate(a.importedOn)
    );
  }, [searchTerm, moduleFilter, sortAsc]);

  const filteredModuleExport = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return INITIAL_MODULE_EXPORT_HISTORY.filter((row) => {
      const matchModule = moduleFilter === 'All' || row.moduleName === moduleFilter;
      const matchQuery =
        !q ||
        row.exportedBy.toLowerCase().includes(q) ||
        row.moduleName.toLowerCase().includes(q) ||
        row.exportedOn.toLowerCase().includes(q);
      return matchModule && matchQuery;
    }).sort((a, b) =>
      sortAsc
        ? parseCeipalDate(a.exportedOn) - parseCeipalDate(b.exportedOn)
        : parseCeipalDate(b.exportedOn) - parseCeipalDate(a.exportedOn)
    );
  }, [searchTerm, moduleFilter, sortAsc]);

  const filteredReportsExport = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return INITIAL_REPORTS_EXPORT_HISTORY.filter((row) => {
      const matchModule = moduleFilter === 'All' || row.moduleName === moduleFilter;
      const matchQuery =
        !q ||
        row.exportedBy.toLowerCase().includes(q) ||
        row.moduleName.toLowerCase().includes(q) ||
        row.reportName.toLowerCase().includes(q) ||
        row.exportType.toLowerCase().includes(q) ||
        row.exportedOn.toLowerCase().includes(q);
      return matchModule && matchQuery;
    }).sort((a, b) =>
      sortAsc
        ? parseCeipalDate(a.exportedOn) - parseCeipalDate(b.exportedOn)
        : parseCeipalDate(b.exportedOn) - parseCeipalDate(a.exportedOn)
    );
  }, [searchTerm, moduleFilter, sortAsc]);

  const totalEntries =
    subTab === 'import'
      ? filteredImport.length
      : subTab === 'module-export'
      ? filteredModuleExport.length
      : filteredReportsExport.length;

  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalEntries);

  const handleDownloadImportedFile = (item: ImportHistoryItem) => {
    const csvContent = `Module,Imported By,Imported On,Added Records,Updated Records,Skipped Records,Status\n"${item.moduleName}","${item.importedBy}","${item.importedOn}",${item.addedRecords},${item.updatedRecords},${item.skippedRecords},"${item.status}"\n`;
    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.importedFile;
    a.click();
    window.URL.revokeObjectURL(url);
    onShowToast(`Downloading "${item.importedFile}"`, 'info');
  };

  const renderStatusBadge = (status: ImportHistoryItem['status']) => {
    if (status === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
          <CheckCircle2 className="h-3 w-3" />
          Completed
        </span>
      );
    }
    if (status === 'Failed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
          <XCircle className="h-3 w-3" />
          Failed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
        <Clock className="h-3 w-3" />
        In Progress
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Sub-Tabs & Controls Header */}
      <div className="rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        {/* Ceipal Top Sub-Tab Strip: Import | Module Export | Reports Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 pt-2 dark:border-slate-800">
          <nav className="flex items-center gap-1" aria-label="Import Export History tabs">
            {SUB_TABS.map((t) => {
              const isActive = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTabSwitch(t.id)}
                  className={`border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#1877F2] text-[#1877F2] dark:border-blue-400 dark:text-blue-400'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>

          {/* Search & Module Filter */}
          <div className="flex flex-wrap items-center gap-2 pb-2">
            <div className="relative min-w-[220px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search user, module, file, or report..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-7 text-xs text-[#1E293B] outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <select
                value={moduleFilter}
                onChange={(e) => {
                  setModuleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="appearance-none rounded-lg border border-[#CBD5E1] bg-white py-1.5 pl-3 pr-7 text-xs font-semibold text-slate-700 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
              >
                {availableModules.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod === 'All' ? 'All Modules' : mod}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto ceipal-table-scroll">
          {subTab === 'import' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
                <tr>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => setSortAsc((s) => !s)}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      <span>IMPORTED ON</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4">IMPORTED BY</th>
                  <th className="py-3 px-4">MODULE NAME</th>
                  <th className="py-3 px-4">IMPORTED FILE</th>
                  <th className="py-3 px-4 text-center">ADDED RECORDS</th>
                  <th className="py-3 px-4 text-center">UPDATED RECORDS</th>
                  <th className="py-3 px-4 text-center">SKIPPED RECORDS</th>
                  <th className="py-3 px-4 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {filteredImport.slice(startIdx, endIdx).map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.importedOn}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-white">
                      {item.importedBy}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      {item.moduleName}
                    </td>
                    <td className="py-3 px-4 max-w-[260px]">
                      <button
                        type="button"
                        onClick={() => handleDownloadImportedFile(item)}
                        title={`Download ${item.importedFile}`}
                        className="inline-flex items-start gap-1.5 text-left text-xs font-medium text-[#1877F2] hover:underline dark:text-blue-400 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-500 dark:text-slate-400" />
                        <span className="break-all">{item.importedFile}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.addedRecords > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setRecordDetailModal({
                              item,
                              metricLabel: 'Added Records',
                              count: item.addedRecords
                            })
                          }
                          className="font-semibold text-[#1877F2] hover:underline dark:text-blue-400 cursor-pointer"
                        >
                          {item.addedRecords}
                        </button>
                      ) : (
                        <span className="text-slate-500">0</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-300">
                      {item.updatedRecords}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-300">
                      {item.skippedRecords}
                    </td>
                    <td className="py-3 px-4 text-right">{renderStatusBadge(item.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {subTab === 'module-export' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
                <tr>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => setSortAsc((s) => !s)}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      <span>EXPORTED ON</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4">EXPORTED BY</th>
                  <th className="py-3 px-4">MODULE NAME</th>
                  <th className="py-3 px-4 text-right">RECORDS EXPORTED</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {filteredModuleExport.slice(startIdx, endIdx).map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.exportedOn}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-white">
                      {item.exportedBy}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      {item.moduleName}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-800 dark:text-white">
                      {item.recordsExported}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {subTab === 'reports-export' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
                <tr>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => setSortAsc((s) => !s)}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-[#1877F2] cursor-pointer"
                    >
                      <span>EXPORTED ON</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4">EXPORTED BY</th>
                  <th className="py-3 px-4">MODULE NAME</th>
                  <th className="py-3 px-4">REPORT NAME</th>
                  <th className="py-3 px-4 text-right">EXPORT TYPE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {filteredReportsExport.slice(startIdx, endIdx).map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.exportedOn}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-white">
                      {item.exportedBy}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      {item.moduleName}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                      {item.reportName}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                          item.exportType === 'From Automation'
                            ? 'bg-blue-50 text-[#1877F2] border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                            : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {item.exportType}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {totalEntries === 0 && (
            <div className="py-12 text-center text-xs text-slate-400">
              No records found matching your current search or filter.
            </div>
          )}
        </div>

        {/* Ceipal Style Pagination Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#E2E8F0] px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div>
            Showing {totalEntries === 0 ? 0 : startIdx + 1} to {endIdx} of {totalEntries} entries
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(1)}
                className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
                title="First page"
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
                title="Previous page"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`h-6 min-w-[24px] rounded-full px-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    pageNum === safePage
                      ? 'bg-[#DCE8FF] text-[#125B97] dark:bg-blue-950 dark:text-blue-300'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
                title="Next page"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="rounded p-1 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
                title="Last page"
              >
                <ChevronsRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-white cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Imported Records Detail Modal */}
      {recordDetailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#1E293B]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-blue-50 p-2 text-[#1877F2] dark:bg-blue-950/60 dark:text-blue-400">
                  <FileSpreadsheet className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {recordDetailModal.metricLabel}: {recordDetailModal.count}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {recordDetailModal.item.moduleName} &bull; {recordDetailModal.item.importedOn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRecordDetailModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/40">
                <div className="text-[11px] text-slate-400">Source File</div>
                <div className="font-semibold text-slate-800 dark:text-white break-all">
                  {recordDetailModal.item.importedFile}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {recordDetailModal.item.addedRecords}
                  </div>
                  <div className="text-[10px] text-slate-500">Added</div>
                </div>
                <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-2 dark:border-blue-900/40 dark:bg-blue-950/20">
                  <div className="text-sm font-bold text-[#1877F2] dark:text-blue-300">
                    {recordDetailModal.item.updatedRecords}
                  </div>
                  <div className="text-[10px] text-slate-500">Updated</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800/40">
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {recordDetailModal.item.skippedRecords}
                  </div>
                  <div className="text-[10px] text-slate-500">Skipped</div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500">
                Imported by <span className="font-semibold text-slate-700 dark:text-slate-300">{recordDetailModal.item.importedBy}</span> &bull; Status: <span className="font-semibold text-emerald-600">{recordDetailModal.item.status}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleDownloadImportedFile(recordDetailModal.item)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#1877F2] hover:bg-blue-50 dark:border-slate-700 dark:text-blue-400 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download File</span>
              </button>
              <button
                type="button"
                onClick={() => setRecordDetailModal(null)}
                className="rounded-lg bg-[#1877F2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1464cc] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
