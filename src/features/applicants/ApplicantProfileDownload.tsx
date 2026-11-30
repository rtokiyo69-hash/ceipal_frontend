import React, { useMemo, useState } from 'react';
import { Activity, Check, CheckCircle2, ChevronLeft, Clock3, X } from 'lucide-react';
import { useAppStore } from '../../store/appStore';

type ProfileDownloadActivity = {
  id: string;
  action: string;
  user: string;
  date: string;
};

type ProfileDownloadSettings = {
  limitProfileDownloads: boolean;
  activities: ProfileDownloadActivity[];
};

type DateRange = {
  start: string;
  end: string;
};

const STORAGE_KEY = 'ats_applicant_profile_download_notification';
const USERS = [
  'Abhishek Bhalerao',
  'Ajay Songe',
  'Akanksh Malaviya',
  'Akshay Jadhav',
  'Akshay Nalan',
  'Akshay Shinde',
  'Akshaydeep Divekar',
  'Aliza Shaikh',
];
const NOVEMBER_2026_DOWNLOAD_TOTALS = [
  1, 3, 0, 2, 0, 0, 0, 0, 0, 0,
  0, 0, 16, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 1, 5, 6, 0, 0, 6, 5,
];

const INITIAL_SETTINGS: ProfileDownloadSettings = {
  limitProfileDownloads: false,
  activities: [],
};

const fieldClass =
  'h-8 rounded border border-[#CBD5E1] bg-white px-2 text-[11px] text-[#334155] outline-none focus:border-[#3B82F6] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white';

function loadSettings(): ProfileDownloadSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_SETTINGS;
    const parsed: Partial<ProfileDownloadSettings> = JSON.parse(stored);
    return {
      limitProfileDownloads:
        typeof parsed.limitProfileDownloads === 'boolean'
          ? parsed.limitProfileDownloads
          : INITIAL_SETTINGS.limitProfileDownloads,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch (error) {
    console.error('Unable to load profile download notification settings:', error);
    return INITIAL_SETTINGS;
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

function getDates(range: DateRange | null): Date[] {
  if (!range) return [];
  const start = new Date(`${range.start}T00:00:00`);
  const end = new Date(`${range.end}T00:00:00`);
  const dates: Date[] = [];
  for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    dates.push(new Date(date));
  }
  return dates;
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dailyTotal(date: Date): number {
  if (date.getFullYear() !== 2026 || date.getMonth() !== 10) return 0;
  return NOVEMBER_2026_DOWNLOAD_TOTALS[date.getDate() - 1] || 0;
}

export const ApplicantProfileDownload: React.FC = () => {
  const { currentUser } = useAppStore();
  const [settings, setSettings] = useState<ProfileDownloadSettings>(loadSettings);
  const [limitDraft, setLimitDraft] = useState(settings.limitProfileDownloads);
  const [view, setView] = useState<'notification' | 'history'>('notification');
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [startDraft, setStartDraft] = useState('');
  const [endDraft, setEndDraft] = useState('');
  const [appliedRange, setAppliedRange] = useState<DateRange | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const dates = useMemo(() => getDates(appliedRange), [appliedRange]);
  const setTimedNotice = (nextNotice: { type: 'success' | 'error'; text: string }) => {
    setNotice(nextNotice);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const saveSettings = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const actor = currentUser?.name || 'Admin';
    const updated: ProfileDownloadSettings = {
      limitProfileDownloads: limitDraft,
      activities: [
        {
          id: `profile-download-activity-${Date.now()}`,
          action: `${limitDraft ? 'Enabled' : 'Disabled'} limit profile downloads`,
          user: actor,
          date: formatNow(),
        },
        ...settings.activities,
      ],
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSettings(updated);
      setTimedNotice({ type: 'success', text: 'Profile download notification settings saved.' });
    } catch (error) {
      console.error('Unable to save profile download notification settings:', error);
      setTimedNotice({ type: 'error', text: 'Could not save your changes. Please try again.' });
    }
  };

  const applyDateRange = () => {
    if (!startDraft || !endDraft) {
      setTimedNotice({ type: 'error', text: 'Choose both a start date and an end date.' });
      return;
    }
    if (startDraft > endDraft) {
      setTimedNotice({ type: 'error', text: 'Start date must be on or before the end date.' });
      return;
    }
    setAppliedRange({ start: startDraft, end: endDraft });
  };

  const cancelDateRange = () => {
    setStartDraft(appliedRange?.start || '');
    setEndDraft(appliedRange?.end || '');
  };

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

      <section className="overflow-hidden border border-[#D8E3F1] bg-white shadow-sm dark:border-[#334155] dark:bg-[#1E293B]">
        <div className="flex flex-col gap-3 border-b border-[#E8EEF6] px-4 py-3 dark:border-[#334155] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <h1 className="text-sm font-bold text-[#1E293B] dark:text-white">
            {view === 'notification' ? 'Profile Download Notification' : 'Profile Download History'}
          </h1>
          <div className="flex items-center gap-2">
            {view === 'notification' ? (
              <>
                <button
                  type="button"
                  onClick={() => setActivitiesOpen(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded border border-[#D8E3F1] bg-[#F8FAFC] px-3 text-[11px] font-medium text-[#334155] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
                >
                  <Clock3 className="h-3.5 w-3.5" />
                  Activities
                </button>
                <button
                  type="button"
                  onClick={() => setView('history')}
                  className="inline-flex h-8 items-center gap-1.5 rounded bg-[#3B82F6] px-3 text-[11px] font-semibold text-white hover:bg-[#2563EB]"
                >
                  Download History
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setView('notification')}
                className="inline-flex h-8 items-center gap-1.5 rounded border border-[#D8E3F1] bg-[#F8FAFC] px-3 text-[11px] font-medium text-[#334155] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Profile Download Notification
              </button>
            )}
          </div>
        </div>

        {view === 'notification' ? (
          <form onSubmit={saveSettings} className="p-4 sm:px-6 sm:py-5">
            <div className="flex items-center justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-[#334155] dark:text-slate-200">Limit Profile Downloads</p>
                <p className="mt-1 max-w-[620px] text-[10px] leading-relaxed text-[#94A3B8]">
                  Restrict users from downloading applicant profiles. Enable to configure download limits and notifications and restrict users from downloading once the limit is reached.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={limitDraft}
                aria-label="Limit Profile Downloads"
                onClick={() => setLimitDraft((enabled) => !enabled)}
                className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] ${
                  limitDraft ? 'bg-[#3B82F6]' : 'bg-[#CBD5E1] dark:bg-slate-600'
                }`}
              >
                <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                  limitDraft ? 'translate-x-5' : 'translate-x-1'
                }`} />
              </button>
            </div>
            <div className="mt-4">
              <button
                type="submit"
                className="inline-flex h-8 items-center rounded bg-[#3B82F6] px-4 text-[11px] font-semibold text-white hover:bg-[#2563EB]"
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 sm:px-6 sm:py-3">
            <div className="flex flex-col gap-3 border-b border-[#E2E8F0] bg-[#F1F5F9] px-3 py-2 sm:flex-row sm:items-center sm:gap-2 dark:border-[#334155] dark:bg-[#0F172A]">
              <span className="text-[10px] font-medium text-[#334155] dark:text-slate-200">Date</span>
              <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                <label className="relative">
                  <span className="sr-only">Start Date</span>
                  <input
                    type="date"
                    aria-label="Start Date"
                    value={startDraft}
                    max={endDraft || undefined}
                    onChange={(event) => setStartDraft(event.target.value)}
                    className={`${fieldClass} w-[124px]`}
                  />
                </label>
                <label className="relative">
                  <span className="sr-only">End Date</span>
                  <input
                    type="date"
                    aria-label="End Date"
                    value={endDraft}
                    min={startDraft || undefined}
                    onChange={(event) => setEndDraft(event.target.value)}
                    className={`${fieldClass} w-[124px]`}
                  />
                </label>
                <button
                  type="button"
                  aria-label="Apply date range"
                  title="Apply date range"
                  onClick={applyDateRange}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#3B82F6] text-[#3B82F6] hover:bg-[#DBEAFE]"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Cancel date range"
                  title="Cancel date range"
                  onClick={cancelDateRange}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-500 text-red-500 hover:bg-red-50"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-max border-collapse text-center text-[9px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] dark:border-[#334155] dark:bg-[#1E293B] dark:text-slate-200">
                    <th scope="col" className="sticky left-0 z-10 min-w-32 bg-[#F8FAFC] px-2 py-2 text-left font-semibold dark:bg-[#1E293B]">DAYS</th>
                    {dates.map((date) => (
                      <th key={dateKey(date)} scope="col" className="min-w-[39px] px-1 py-1 font-medium">
                        <span className="block">{String(date.getDate()).padStart(2, '0')}</span>
                        <span className="mt-0.5 block text-[8px] uppercase text-[#3B82F6]">
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                      </th>
                    ))}
                    <th scope="col" className="sticky right-0 min-w-10 bg-[#F8FAFC] px-2 py-2 font-semibold dark:bg-[#1E293B]">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#334155]">
                  {appliedRange && USERS.map((user) => (
                    <tr key={user} className="text-[#2563EB] dark:text-[#93C5FD]">
                      <th scope="row" className="sticky left-0 z-10 whitespace-nowrap bg-white px-2 py-2 text-left font-normal dark:bg-[#1E293B]">
                        {user}
                      </th>
                      {dates.map((date) => (
                        <td key={dateKey(date)} className="px-1 py-2 text-[#64748B] dark:text-slate-400">N/A</td>
                      ))}
                      <td className="sticky right-0 bg-white px-2 py-2 text-[#334155] dark:bg-[#1E293B] dark:text-slate-200">0</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#DBEAFE] text-[#1E293B] dark:bg-[#1E3A5F] dark:text-white">
                    <th scope="row" className="sticky left-0 bg-[#DBEAFE] px-2 py-2 text-left font-medium dark:bg-[#1E3A5F]">Total.</th>
                    {dates.map((date) => (
                      <td key={dateKey(date)} className="px-1 py-2">
                        {appliedRange ? dailyTotal(date) : ''}
                      </td>
                    ))}
                    <td className="sticky right-0 bg-[#DBEAFE] px-2 py-2 font-medium dark:bg-[#1E3A5F]">
                      {appliedRange ? dates.reduce((sum, date) => sum + dailyTotal(date), 0) : ''}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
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
            aria-label="Profile download activity history"
            className="flex h-full w-full max-w-md flex-col border-l border-[#D8E3F1] bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF6] p-5 dark:border-[#334155]">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#93C5FD]">
                  <Clock3 className="h-4 w-4" /> Activities
                </p>
                <h2 className="mt-1 text-base font-bold text-[#1E293B] dark:text-white">Recent changes</h2>
              </div>
              <button
                type="button"
                aria-label="Close activities"
                onClick={() => setActivitiesOpen(false)}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {settings.activities.length ? (
                settings.activities.map((activity) => (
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
