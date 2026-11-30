import React, { useEffect, useMemo, useRef, useState } from 'react';
import { History, RotateCcw, Save, Shield } from 'lucide-react';
import {
  INITIAL_USER_FIELD_RESTRICTION_ACTIVITIES,
  INITIAL_USER_FIELD_RESTRICTION_SECTIONS,
  SECURITY_ROLES,
  SecurityActivityEntry,
  UserFieldRestrictionSection
} from '../securityMockData';
import { AccessMultiSelect, AccessSelectOption } from '../components/AccessMultiSelect';
import { SecurityActivitiesView } from '../components/SecurityActivitiesView';

interface Props {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  resetVersion?: number;
}

function formatNow(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
}

export const FieldRestrictionsTab: React.FC<Props> = ({ onShowToast, resetVersion = 0 }) => {
  const prevResetRef = useRef(resetVersion);
  const [sections, setSections] = useState<UserFieldRestrictionSection[]>(() =>
    INITIAL_USER_FIELD_RESTRICTION_SECTIONS.map((sec) => ({
      ...sec,
      fields: sec.fields.map((f) => ({ ...f, roles: [...f.roles] }))
    }))
  );
  const [showActivities, setShowActivities] = useState<boolean>(false);
  const [activities, setActivities] = useState<SecurityActivityEntry[]>(
    INITIAL_USER_FIELD_RESTRICTION_ACTIVITIES
  );

  useEffect(() => {
    if (resetVersion !== prevResetRef.current) {
      prevResetRef.current = resetVersion;
      setShowActivities(false);
    }
  }, [resetVersion]);

  const roleOptions: AccessSelectOption[] = useMemo(
    () => SECURITY_ROLES.map((r) => ({ value: r.name, label: r.name })),
    []
  );

  const updateFieldMode = (sectionId: string, fieldId: string, mode: 'all' | 'specific') => {
    setSections((prev) =>
      prev.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              fields: sec.fields.map((f) =>
                f.id === fieldId ? { ...f, mode } : f
              )
            }
          : sec
      )
    );
  };

  const updateFieldRoles = (sectionId: string, fieldId: string, roles: string[]) => {
    setSections((prev) =>
      prev.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              fields: sec.fields.map((f) =>
                f.id === fieldId ? { ...f, roles } : f
              )
            }
          : sec
      )
    );
  };

  const handleRestoreDefault = () => {
    setSections(
      INITIAL_USER_FIELD_RESTRICTION_SECTIONS.map((sec) => ({
        ...sec,
        fields: sec.fields.map((f) => ({ ...f, roles: [...f.roles] }))
      }))
    );
    setActivities((prev) => [
      {
        id: `ufr-act-${Date.now()}`,
        dateTime: formatNow(),
        description: 'User Field Restrictions',
        subDetails: 'Restored all dropdown role restrictions to default settings By SuperAdmin'
      },
      ...prev
    ]);
    onShowToast('User Field Restrictions restored to defaults.', 'info');
  };

  const handleSave = () => {
    setActivities((prev) => [
      {
        id: `ufr-act-${Date.now()}`,
        dateTime: formatNow(),
        description: 'User Field Restrictions',
        subDetails: 'Updated role restrictions across Job Requisition/Job, Placements, Talentbench, and Clients By SuperAdmin'
      },
      ...prev
    ]);
    onShowToast('User Field Restrictions saved successfully!', 'success');
  };

  if (showActivities) {
    return (
      <SecurityActivitiesView
        title="User Field Restrictions"
        activities={activities}
        onBack={() => setShowActivities(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[#D8E3F1] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
        {/* Header Bar (Matches Ceipal image (41).png) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              User Field Restrictions
            </h2>
            <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
              Set users&apos; roles to be displayed in various user dropdown fields across the system.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowActivities(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-slate-500" />
              <span>Activities</span>
            </button>
            <button
              type="button"
              onClick={handleRestoreDefault}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E3F1] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              <span>Restore to default</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1464cc] transition-colors cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Section Cards (Job Requisition/Job, Placements, Talentbench, Clients) */}
        <div className="p-5 space-y-5">
          {sections.map((section) => (
            <div
              key={section.id}
              className="rounded-xl border border-[#D8E3F1] bg-[#F8FAFC] p-5 dark:border-slate-800 dark:bg-[#162032] space-y-4"
            >
              <h3 className="text-[13px] font-bold text-slate-900 dark:text-white border-b border-slate-200/80 pb-2.5 dark:border-slate-700/70">
                {section.title}
              </h3>

              <div className="space-y-4">
                {section.fields.map((field) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start py-1"
                  >
                    <div className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-200 pt-0.5">
                      {field.label}
                    </div>

                    <div className="lg:col-span-3 pt-0.5">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="radio"
                          name={`mode-${field.id}`}
                          checked={field.mode === 'all'}
                          onChange={() => updateFieldMode(section.id, field.id, 'all')}
                          className="h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                        />
                        <span>User From all Roles</span>
                      </label>
                    </div>

                    <div className="lg:col-span-6 space-y-2">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer pt-0.5">
                        <input
                          type="radio"
                          name={`mode-${field.id}`}
                          checked={field.mode === 'specific'}
                          onChange={() => updateFieldMode(section.id, field.id, 'specific')}
                          className="h-3.5 w-3.5 text-[#1877F2] accent-[#1877F2] cursor-pointer"
                        />
                        <span>User from Specific Roles</span>
                      </label>

                      {field.mode === 'specific' && (
                        <div className="max-w-md">
                          <AccessMultiSelect
                            selected={field.roles}
                            options={roleOptions}
                            placeholder="Select roles..."
                            hint={`Select roles allowed in ${field.label} dropdown`}
                            icon={Shield}
                            onChange={(next) => updateFieldRoles(section.id, field.id, next)}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
