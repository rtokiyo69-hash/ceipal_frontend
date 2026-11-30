import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import { SecurityActivityEntry } from '../securityMockData';

interface SecurityActivitiesViewProps {
  title: string;
  activities: SecurityActivityEntry[];
  onBack: () => void;
}

type SortColumn = 'dateTime' | 'description';
type SortDirection = 'asc' | 'desc';

function parseActivityTimestamp(value: string): number {
  if (!value) return 0;
  // Supports DD/MM/YYYY HH:mm:ss (AM/PM) or YYYY-MM-DD HH:mm
  const cleaned = value.replace(/\s+(AM|PM)$/i, '');
  const [datePart, timePart = '00:00:00'] = cleaned.split(' ');
  const parts = datePart.split(/[-/]/).map(Number);
  const [hh = 0, mm = 0, ss = 0] = timePart.split(':').map(Number);
  if (parts.length !== 3) return 0;
  const [p1, p2, p3] = parts;
  const year = p1 > 31 ? p1 : p3;
  const month = p1 > 31 ? p2 - 1 : p2 - 1;
  const day = p1 > 31 ? p3 : p1;
  return new Date(year, month, day, hh, mm, ss).getTime();
}

/** Shared Ceipal-style Activities table sub-view with Back navigation, sorting, and pagination. */
export const SecurityActivitiesView: React.FC<SecurityActivitiesViewProps> = ({
  title,
  activities,
  onBack
}) => {
  const [sortCol, setSortCol] = useState<SortColumn | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'dateTime' ? 'desc' : 'asc');
    }
    setCurrentPage(1);
  };

  const sortedActivities = useMemo(() => {
    if (!sortCol) return activities;
    return [...activities].sort((a, b) => {
      if (sortCol === 'dateTime') {
        const diff = parseActivityTimestamp(a.dateTime) - parseActivityTimestamp(b.dateTime);
        return sortDir === 'asc' ? diff : -diff;
      }
      const valA = a.description.toLowerCase();
      const valB = b.description.toLowerCase();
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [activities, sortCol, sortDir]);

  const totalEntries = sortedActivities.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return sortedActivities.slice(startIdx, startIdx + pageSize);
  }, [sortedActivities, safePage, pageSize]);

  const startEntry = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalEntries);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + maxVisible - 1);
    start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [safePage, totalPages]);

  const renderSortIcon = (col: SortColumn) => {
    if (sortCol !== col) return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#1877F2]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#1877F2]" />
    );
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">{title}</h2>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Table */}
        <div className="ceipal-table-scroll overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0F172A]">
                <th className="w-[240px] px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <button
                    type="button"
                    onClick={() => handleSort('dateTime')}
                    className="inline-flex items-center gap-1.5 font-bold uppercase transition hover:text-[#1877F2] cursor-pointer"
                  >
                    DATE & TIME
                    {renderSortIcon('dateTime')}
                  </button>
                </th>
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <button
                    type="button"
                    onClick={() => handleSort('description')}
                    className="inline-flex items-center gap-1.5 font-bold uppercase transition hover:text-[#1877F2] cursor-pointer"
                  >
                    DESCRIPTION
                    {renderSortIcon('description')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={2}
                    className="px-5 py-5 text-[13px] text-slate-500 dark:text-slate-400"
                  >
                    No Records Found.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 align-top text-[12.5px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {entry.dateTime}
                    </td>
                    <td className="px-5 py-3.5 align-top text-[12.5px] text-slate-700 dark:text-slate-200 space-y-1">
                      <p className="font-medium text-slate-800 dark:text-white">
                        {entry.description}
                      </p>
                      {entry.subDetails && (
                        <p className="text-[12px] text-slate-500 dark:text-slate-400 whitespace-pre-line">
                          {entry.subDetails}
                        </p>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3 text-[12px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div>
            Showing {startEntry} to {endEntry} of {totalEntries} entries
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(1)}
                title="First page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                title="Previous page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              {totalEntries > 0 &&
                pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-[26px] rounded px-2 py-0.5 text-[12px] font-medium transition ${
                      page === safePage
                        ? 'bg-[#1877F2] text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              <button
                type="button"
                disabled={safePage >= totalPages || totalEntries === 0}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                title="Next page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages || totalEntries === 0}
                onClick={() => setCurrentPage(totalPages)}
                title="Last page"
                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronsRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Rows per page"
              className="h-7 rounded border border-slate-300 bg-white px-2 text-[12px] text-slate-700 focus:border-[#1877F2] focus:outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200"
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
