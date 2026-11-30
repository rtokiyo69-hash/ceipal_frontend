import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, X, Check } from 'lucide-react';

export interface AccessSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  group?: string;
}

interface AccessMultiSelectProps {
  selected: string[];
  options: AccessSelectOption[];
  placeholder: string;
  hint?: string;
  icon: React.ElementType;
  onChange: (next: string[]) => void;
  singleSelect?: boolean;
}

/** Shared searchable dropdown for assigning role, user, group, team, or category selections. */
export const AccessMultiSelect: React.FC<AccessMultiSelectProps> = ({
  selected,
  options,
  placeholder,
  hint,
  icon: ScopeIcon,
  onChange,
  singleSelect = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q)) ||
        (opt.group && opt.group.toLowerCase().includes(q))
    );
  }, [options, query]);

  const toggleItem = (val: string) => {
    if (singleSelect) {
      onChange([val]);
      setIsOpen(false);
      return;
    }
    onChange(
      selected.includes(val) ? selected.filter((item) => item !== val) : [...selected, val]
    );
  };

  const removeItem = (e: React.MouseEvent, val: string) => {
    e.stopPropagation();
    onChange(selected.filter((item) => item !== val));
  };

  const groupedOptions = useMemo(() => {
    const groups: Record<string, AccessSelectOption[]> = {};
    for (const opt of filteredOptions) {
      const g = opt.group || '_default';
      if (!groups[g]) groups[g] = [];
      groups[g].push(opt);
    }
    return groups;
  }, [filteredOptions]);

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        role="button"
        tabIndex={0}
        title={hint}
        onClick={() => setIsOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((o) => !o);
          }
        }}
        className={`min-h-[38px] w-full flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all cursor-pointer bg-white dark:bg-[#0F172A] ${
          isOpen
            ? 'border-[#1877F2] ring-2 ring-[#1877F2]/20'
            : 'border-[#CBD5E1] hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-500'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
          <ScopeIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          {selected.length === 0 ? (
            <span className="text-slate-400 dark:text-slate-500">{placeholder}</span>
          ) : singleSelect ? (
            <span className="truncate font-medium text-slate-800 dark:text-slate-100">
              {selected[0]}
            </span>
          ) : (
            <>
              {selected.slice(0, 2).map((val) => (
                <span
                  key={val}
                  className="inline-flex items-center gap-1 rounded-md bg-blue-50 text-[#1877F2] border border-blue-200 px-2 py-0.5 text-[11px] font-semibold max-w-[135px] dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800"
                >
                  <span className="truncate">{val}</span>
                  <button
                    type="button"
                    onClick={(e) => removeItem(e, val)}
                    className="hover:text-rose-600 transition-colors cursor-pointer"
                    aria-label={`Remove ${val}`}
                  >
                    <X className="h-3 w-3 shrink-0" />
                  </button>
                </span>
              ))}
              {selected.length > 2 && (
                <span className="inline-flex items-center rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-[11px] font-bold dark:bg-slate-800 dark:text-slate-200">
                  +{selected.length - 2} more
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {selected.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              className="p-0.5 rounded text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title="Clear selection"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              isOpen ? 'rotate-180 text-[#1877F2]' : ''
            }`}
          />
        </div>
      </div>

      {isOpen && (
        <div className="absolute right-0 z-40 mt-1.5 w-full min-w-[260px] rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#1E293B] overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-slate-800 space-y-1.5 bg-slate-50/70 dark:bg-slate-900/50">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder={placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-800 outline-none focus:border-[#1877F2] dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
              />
            </div>
            {!singleSelect && (
              <div className="flex items-center justify-between px-1 text-[11px]">
                <span className="text-slate-400">{selected.length} selected</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChange(options.map((o) => o.value))}
                    className="font-semibold text-[#1877F2] hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <span className="text-slate-300 dark:text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={() => onChange([])}
                    className="font-medium text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No matching items found
              </div>
            ) : (
              Object.entries(groupedOptions).map(([groupName, items]) => (
                <div key={groupName}>
                  {groupName !== '_default' && (
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 dark:bg-slate-800/60">
                      {groupName}
                    </div>
                  )}
                  {items.map((opt) => {
                    const isChecked = selected.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => toggleItem(opt.value)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-blue-50/70 text-[#1877F2] dark:bg-blue-950/30 dark:text-blue-300'
                            : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                              isChecked
                                ? 'border-[#1877F2] bg-[#1877F2] text-white'
                                : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                            }`}
                          >
                            {isChecked && <Check className="h-3 w-3" />}
                          </span>
                          <div className="min-w-0">
                            <div className="font-medium truncate">{opt.label}</div>
                            {opt.sublabel && (
                              <div className="text-[10px] text-slate-400 truncate">
                                {opt.sublabel}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
