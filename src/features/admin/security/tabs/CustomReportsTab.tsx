import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Search,
  Save,
  RotateCcw,
  Edit2,
  X,
  CheckCircle2,
  Ban,
  ChevronLeft,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';
import {
  BI_REPORT_MODULES,
  BIReportCrudFlags,
  BIReportModule,
  BIReportPermissionLevel,
  INITIAL_REPORTS_ACCESS,
  ReportAccessItem
} from '../securityMockData';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  resetVersion?: number;
}

const PERMISSION_STYLES: Record<
  BIReportPermissionLevel,
  { textClass: string; badgeClass: string; Icon: React.ElementType }
> = {
  'Full Access': {
    textClass: 'text-emerald-600 dark:text-emerald-400',
    badgeClass:
      'bg-emerald-50/80 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    Icon: CheckCircle2
  },
  'View Access': {
    textClass: 'text-amber-500 dark:text-amber-400',
    badgeClass:
      'bg-amber-50/80 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    Icon: CheckCircle2
  },
  'No Access': {
    textClass: 'text-rose-600 dark:text-rose-400',
    badgeClass:
      'bg-rose-50/80 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
    Icon: Ban
  }
};

function levelToCrudFlags(level: BIReportPermissionLevel): BIReportCrudFlags {
  if (level === 'Full Access') {
    return { view: true, add: true, edit: true, export: true };
  }
  if (level === 'View Access') {
    return { view: true, add: false, edit: false, export: false };
  }
  return { view: false, add: false, edit: false, export: false };
}

function crudFlagsToLevel(
  mod: BIReportModule,
  flags: BIReportCrudFlags
): BIReportPermissionLevel {
  if (mod === 'GENERAL REPORTS') {
    return flags.view ? 'Full Access' : 'No Access';
  }
  if (flags.view && flags.add && flags.edit && flags.export) {
    return 'Full Access';
  }
  if (!flags.view && !flags.add && !flags.edit && !flags.export) {
    return 'No Access';
  }
  return 'View Access';
}

export const CustomReportsTab: React.FC<Props> = ({ onShowToast, resetVersion = 0 }) => {
  const prevResetRef = useRef(resetVersion);
  const [rows, setRows] = useState<ReportAccessItem[]>(INITIAL_REPORTS_ACCESS);
  const [roleQuery, setRoleQuery] = useState<string>('');
  const [columnQuery, setColumnQuery] = useState<string>('');
  const tableScrollRef = useRef<HTMLDivElement>(null);

  // Ceipal Role Permission Editor Sub-View State (Matches image (36)-(40))
  const [editingRow, setEditingRow] = useState<ReportAccessItem | null>(null);
  const [draftCrud, setDraftCrud] = useState<Record<BIReportModule, BIReportCrudFlags> | null>(
    null
  );

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setEditingRow(null);
      setDraftCrud(null);
    }
  }, [resetVersion]);

  const visibleRoles = useMemo(() => {
    const q = roleQuery.trim().toLowerCase();
    return q ? rows.filter((r) => r.role.toLowerCase().includes(q)) : rows;
  }, [rows, roleQuery]);

  const visibleColumns = useMemo(() => {
    const q = columnQuery.trim().toLowerCase();
    return q
      ? BI_REPORT_MODULES.filter((col) => col.toLowerCase().includes(q))
      : [...BI_REPORT_MODULES];
  }, [columnQuery]);

  const updateCellPermission = (
    roleName: string,
    reportCol: BIReportModule,
    level: BIReportPermissionLevel
  ) => {
    setRows((prev) =>
      prev.map((row) =>
        row.role === roleName
          ? {
              ...row,
              permissions: {
                ...row.permissions,
                [reportCol]: level
              },
              crudPermissions: row.crudPermissions
                ? { ...row.crudPermissions, [reportCol]: levelToCrudFlags(level) }
                : undefined
            }
          : row
      )
    );
  };

  const scrollTable = (dir: 'left' | 'right') => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollBy({
        left: dir === 'left' ? -360 : 360,
        behavior: 'smooth'
      });
    }
  };

  const handleOpenEditRole = (row: ReportAccessItem) => {
    const initialCrud = {} as Record<BIReportModule, BIReportCrudFlags>;
    for (const mod of BI_REPORT_MODULES) {
      initialCrud[mod] = row.crudPermissions?.[mod]
        ? { ...row.crudPermissions[mod] }
        : levelToCrudFlags(row.permissions[mod] || 'No Access');
    }
    setEditingRow(row);
    setDraftCrud(initialCrud);
  };

  const isFullAccessChecked = useMemo(() => {
    if (!draftCrud) return false;
    return BI_REPORT_MODULES.every((mod) => {
      const f = draftCrud[mod];
      if (mod === 'GENERAL REPORTS') return f.view;
      return f.view && f.add && f.edit && f.export;
    });
  }, [draftCrud]);

  const handleToggleMasterFullAccess = (checked: boolean) => {
    if (!draftCrud) return;
    const next = {} as Record<BIReportModule, BIReportCrudFlags>;
    for (const mod of BI_REPORT_MODULES) {
      next[mod] = { view: checked, add: checked, edit: checked, export: checked };
    }
    setDraftCrud(next);
  };

  const handleToggleModuleFlag = (
    mod: BIReportModule,
    flag: keyof BIReportCrudFlags
  ) => {
    if (!draftCrud) return;
    setDraftCrud((prev) =>
      prev
        ? {
            ...prev,
            [mod]: {
              ...prev[mod],
              [flag]: !prev[mod][flag]
            }
          }
        : null
    );
  };

  const handleSaveRoleEditor = () => {
    if (!editingRow || !draftCrud) return;
    const derivedLevels = {} as Record<BIReportModule, BIReportPermissionLevel>;
    for (const mod of BI_REPORT_MODULES) {
      derivedLevels[mod] = crudFlagsToLevel(mod, draftCrud[mod]);
    }
    setRows((prev) =>
      prev.map((r) =>
        r.role === editingRow.role
          ? { ...r, permissions: derivedLevels, crudPermissions: draftCrud }
          : r
      )
    );
    onShowToast(`Updated BI Reports permissions for "${editingRow.role}"`, 'success');
    setEditingRow(null);
    setDraftCrud(null);
  };

  const handleSaveAll = () => {
    onShowToast('BI Reports Access Control matrix saved successfully!', 'success');
  };

  const handleReset = () => {
    setRows(INITIAL_REPORTS_ACCESS);
    onShowToast('BI Reports Access Control reset to default permissions.', 'info');
  };

  // Ceipal Role Permission Editor View (Matches image (36).png - image (40).png)
  if (editingRow && draftCrud) {
    return (
      <div className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          {/* Header with Back Button */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">
              BI Reports Access Control
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingRow(null);
                setDraftCrud(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          </div>

          {/* Horizontal Matrix with Left Pinned Role + Save/Cancel + Full Access */}
          <div className="ceipal-table-scroll overflow-x-auto p-5">
            <div className="flex items-start gap-6 min-w-max">
              {/* Pinned Left Role Column */}
              <div className="sticky left-0 z-10 w-[165px] shrink-0 space-y-3 bg-white pr-4 border-r border-slate-200 dark:bg-[#1E293B] dark:border-slate-800">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                  {editingRow.role}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveRoleEditor}
                    title="Save permissions"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#1877F2] text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRow(null);
                      setDraftCrud(null);
                    }}
                    title="Cancel"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-rose-100 text-rose-600 hover:bg-rose-200 dark:bg-rose-950/50 dark:text-rose-300 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <label className="inline-flex items-center gap-2 pt-1 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFullAccessChecked}
                    onChange={(e) => handleToggleMasterFullAccess(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                  />
                  <span>Full Access</span>
                </label>
              </div>

              {/* 31 Module Columns with View / Add / Edit / Export Checkboxes */}
              {BI_REPORT_MODULES.map((mod) => {
                const flags = draftCrud[mod];
                const isGeneral = mod === 'GENERAL REPORTS';
                const crudList: { key: keyof BIReportCrudFlags; label: string }[] = isGeneral
                  ? [{ key: 'view', label: 'View' }]
                  : [
                      { key: 'view', label: 'View' },
                      { key: 'add', label: 'Add' },
                      { key: 'edit', label: 'Edit' },
                      { key: 'export', label: 'Export' }
                    ];

                return (
                  <div key={mod} className="w-[140px] shrink-0 space-y-2.5">
                    <div className="text-[10.5px] font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100 leading-snug min-h-[32px]">
                      {mod}
                      <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        ACCESS
                      </div>
                    </div>
                    <div className="space-y-2">
                      {crudList.map(({ key, label }) => (
                        <label
                          key={key}
                          className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={flags[key]}
                            onChange={() => handleToggleModuleFlag(mod, key)}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-[#D8E3F1] bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        <div>
          <h2 className="text-sm font-bold text-[#1E293B] dark:text-white">
            BI Reports Access Control
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Configure Full Access, View Access, or No Access across all {BI_REPORT_MODULES.length}{' '}
            BI report modules per role.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[180px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search roles..."
              value={roleQuery}
              onChange={(e) => setRoleQuery(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-3 text-xs text-[#1E293B] outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
            />
          </div>

          <div className="relative min-w-[200px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter report columns..."
              value={columnQuery}
              onChange={(e) => setColumnQuery(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-7 text-xs text-[#1E293B] outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
            />
            {columnQuery && (
              <button
                type="button"
                onClick={() => setColumnQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollTable('left')}
              title="Scroll columns left"
              className="rounded-lg border border-[#CBD5E1] bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-[#1877F2] dark:border-slate-700 dark:bg-[#252525] dark:text-slate-300 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTable('right')}
              title="Scroll columns right"
              className="rounded-lg border border-[#CBD5E1] bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-[#1877F2] dark:border-slate-700 dark:bg-[#252525] dark:text-slate-300 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#252525] dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            className="flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Ceipal BI Reports Matrix */}
      <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        <div ref={tableScrollRef} className="overflow-x-auto ceipal-table-scroll">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
              <tr>
                <th className="sticky left-0 z-20 min-w-[195px] border-r border-[#E2E8F0] bg-[#F8FAFC] py-3.5 px-4 dark:border-slate-800 dark:bg-[#0F172A]">
                  ROLES
                </th>
                {visibleColumns.map((col) => (
                  <th
                    key={col}
                    className="min-w-[125px] max-w-[140px] py-3 px-3 text-center leading-snug align-middle"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
              {visibleRoles.length === 0 || visibleColumns.length === 0 ? (
                <tr>
                  <td
                    colSpan={Math.max(visibleColumns.length + 1, 2)}
                    className="py-10 text-center text-xs text-slate-400"
                  >
                    No matching roles or report columns found.
                  </td>
                </tr>
              ) : (
                visibleRoles.map((row) => (
                  <tr
                    key={row.role}
                    className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="sticky left-0 z-10 border-r border-[#E2E8F0] bg-white py-3 px-4 font-semibold text-slate-800 group-hover:bg-slate-50 dark:border-slate-800 dark:bg-[#1E293B] dark:text-white dark:group-hover:bg-slate-800/70">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditRole(row)}
                          title={`Edit View/Add/Edit/Export BI report permissions for ${row.role}`}
                          className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-[#1877F2] dark:hover:bg-slate-700 cursor-pointer transition-colors"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <span className="whitespace-nowrap">{row.role}</span>
                      </div>
                    </td>

                    {visibleColumns.map((col) => {
                      const level = row.permissions[col] || 'No Access';
                      const style = PERMISSION_STYLES[level];
                      const StatusIcon = style.Icon;

                      return (
                        <td key={col} className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center justify-center gap-1 rounded-md px-1.5 py-1 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors">
                            <StatusIcon className={`h-3.5 w-3.5 shrink-0 ${style.textClass}`} />
                            <select
                              aria-label={`${row.role} - ${col}`}
                              value={level}
                              onChange={(e) =>
                                updateCellPermission(
                                  row.role,
                                  col,
                                  e.target.value as BIReportPermissionLevel
                                )
                              }
                              className={`bg-transparent text-[11px] font-medium outline-none cursor-pointer pr-1 ${style.textClass}`}
                            >
                              <option value="Full Access" className="text-emerald-700 bg-white dark:bg-slate-900">
                                Full Access
                              </option>
                              <option value="View Access" className="text-amber-600 bg-white dark:bg-slate-900">
                                View Access
                              </option>
                              <option value="No Access" className="text-rose-600 bg-white dark:bg-slate-900">
                                No Access
                              </option>
                            </select>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
