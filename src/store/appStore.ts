import { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { ApiService } from '../services/api';
import { INITIAL_USERS } from '../services/mockData';
import {
  ThemeId,
  ThemePalette,
  DEFAULT_THEME_ID,
  DEFAULT_DARK_MODE,
  STORAGE_KEYS,
  applyThemeToDocument,
  getSavedThemePreference,
  normalizeThemeId,
  saveThemePreference
} from '../theme/themes';

export type { ThemeId, ThemePalette };

export type AppRoute =
  | 'landing'
  | 'login'
  | 'dashboard'
  | 'jobs'
  | 'job-new'
  | 'job-edit'
  | 'job-detail'
  | 'applicant-profile-submission'
  | 'client-submission'
  | 'job-templates'
  | 'matching-jobs'
  | 'applicants'
  | 'applicant-new'
  | 'applicant-detail'
  | 'applicant-pipeline-detail'
  | 'applicant-matching-jobs'
  | 'applicant-email-share'
  | 'pipeline'
  | 'clients'
  | 'vendors'
  | 'interviews'
  | 'submissions'
  | 'placements'
  | 'search'
  | 'tasks'
  | 'reports'
  | 'admin-users'
  | 'organization'
  | 'requisition-code'
  | 'requisition-lookups'
  | 'requisition-settings'
  | 'requisition-workflows'
  | 'integrations'
  | 'resume-search'
  | 'job-posting'
  | 'background-check'
  | 'sms'
  | 'voip'
  | 'candidate-management'
  | 'interview'
  | 'video'
  | 'sso'
  | 'email-integrations'
  | 'integration-settings'
  | 'marketplace'
  | 'vms-integrations'
  | 'vms-jobs-auto-publish'
  | 'job-board-questions'
  | 'passive-applicants'
  | 'payroll'
  | 'license-verification'
  | 'settings'
  | 'security';

interface AppState {
  currentRoute: AppRoute;
  selectedId?: string;
  currentUser: User | null;
  isAuthenticated: boolean;
  isDark: boolean;
  themePalette: ThemeId;
  searchOpen: boolean;
  quickCreateOpen: boolean;
  notificationsOpen: boolean;
  selectedRoleForLogin: UserRole;
}

// Parse URL params for direct links / new tab navigation
function parseInitialUrlState(): { route?: AppRoute; id?: string } {
  if (typeof window === 'undefined') return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const route = params.get('route') as AppRoute | null;
    const id = params.get('id') || undefined;
    if (route) {
      return { route, id };
    }
  } catch (e) {
    console.error('URL parse error:', e);
  }
  return {};
}

const initialUrlState = parseInitialUrlState();

let initialUser: User | null = null;
let initialAuth = false;
if (typeof localStorage !== 'undefined') {
  try {
    const savedUser = localStorage.getItem('talentember_current_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser) as User;
      if ((parsedUser.role as string) === 'super_admin') {
        initialUser = { ...parsedUser, role: 'admin' };
        localStorage.setItem('talentember_current_user', JSON.stringify(initialUser));
      } else {
        initialUser = parsedUser;
      }
      initialAuth = true;
    }
  } catch (e) {
    console.error('Storage parse error:', e);
  }
}

// If opened directly via a link/new tab (like ?route=job-detail), ensure recruiter access
if (initialUrlState.route && initialUrlState.route !== 'landing' && initialUrlState.route !== 'login' && !initialAuth) {
  initialAuth = true;
  initialUser = INITIAL_USERS[2]; // Priya Sharma (Lead Recruiter)
  ApiService.setCurrentUser(INITIAL_USERS[2]);
}

const initialThemePref = getSavedThemePreference(initialUser?.id);

let globalState: AppState = {
  currentRoute: initialUrlState.route || 'landing',
  selectedId: initialUrlState.id,
  currentUser: initialUser,
  isAuthenticated: initialAuth,
  isDark: initialThemePref.isDark,
  themePalette: initialThemePref.themeId,
  searchOpen: false,
  quickCreateOpen: false,
  notificationsOpen: false,
  selectedRoleForLogin: 'recruiter'
};

export function getJobDetailUrl(jobId: string): string {
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('route', 'job-detail');
    url.searchParams.set('id', jobId);
    return url.toString();
  }
  return `?route=job-detail&id=${jobId}`;
}

// Track whether the user explicitly changed theme/mode in this session (e.g. on Landing or Login)
let hasSessionThemeSelection = false;

// Sync initial data-theme and dark class without transition flash
applyThemeToDocument(initialThemePref.themeId, initialThemePref.isDark, false);

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const r = (params.get('route') as AppRoute) || 'landing';
    const id = params.get('id') || undefined;
    globalState.currentRoute = r;
    globalState.selectedId = id;
    if (r !== 'login' && r !== 'landing' && !globalState.isAuthenticated) {
      globalState.isAuthenticated = true;
      globalState.currentUser = INITIAL_USERS[2];
    }
    applyThemeToDocument(globalState.themePalette, globalState.isDark, false);
    notify();
  });

  // Synchronize theme & appearance mode across tabs
  window.addEventListener('storage', (event) => {
    if (
      event.key === STORAGE_KEYS.themeId ||
      event.key === STORAGE_KEYS.themeMode ||
      event.key === STORAGE_KEYS.updatedAt
    ) {
      const synced = getSavedThemePreference(globalState.currentUser?.id);
      if (
        synced.themeId !== globalState.themePalette ||
        synced.isDark !== globalState.isDark
      ) {
        globalState.themePalette = synced.themeId;
        globalState.isDark = synced.isDark;
        applyThemeToDocument(synced.themeId, synced.isDark, true);
        notify();
      }
    }
  });
}

export function useAppStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const listener = () => setTick((t) => t + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const navigate = (route: AppRoute, id?: string) => {
    globalState.currentRoute = route;
    globalState.selectedId = id;
    if (typeof window !== 'undefined') {
      try {
        const newUrl = new URL(window.location.href);
        if (route === 'landing') {
          newUrl.searchParams.delete('route');
          newUrl.searchParams.delete('id');
        } else if (route === 'login') {
          newUrl.searchParams.set('route', 'login');
          newUrl.searchParams.delete('id');
        } else {
          newUrl.searchParams.set('route', route);
          if (id) {
            newUrl.searchParams.set('id', id);
          } else {
            newUrl.searchParams.delete('id');
          }
        }
        window.history.pushState({}, '', newUrl.toString());
      } catch (e) {
        console.error('URL history push error:', e);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify();
  };

  const loginAs = (role: UserRole) => {
    const user = INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[2];
    globalState.currentUser = user;
    globalState.isAuthenticated = true;
    try {
      localStorage.setItem('talentember_current_user', JSON.stringify(user));
      localStorage.setItem('talentember_authenticated', 'true');
    } catch (e) {
      console.error(e);
    }

    // Preserve the theme selected on Landing/Login (or any newer global selection) and sync it to this user
    const resolvedThemePref = hasSessionThemeSelection
      ? { themeId: globalState.themePalette, isDark: globalState.isDark }
      : getSavedThemePreference(user.id);
    globalState.themePalette = resolvedThemePref.themeId;
    globalState.isDark = resolvedThemePref.isDark;
    applyThemeToDocument(resolvedThemePref.themeId, resolvedThemePref.isDark, false);
    saveThemePreference(resolvedThemePref, user.id);

    ApiService.setCurrentUser(user);
    globalState.currentRoute = 'dashboard';
    if (typeof window !== 'undefined') {
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.set('route', 'dashboard');
      newUrl.searchParams.delete('id');
      window.history.pushState({}, '', newUrl.toString());
    }
    notify();
  };

  const logout = () => {
    globalState.currentUser = null;
    globalState.isAuthenticated = false;
    globalState.currentRoute = 'login';
    try {
      localStorage.removeItem('talentember_current_user');
      localStorage.removeItem('talentember_authenticated');
    } catch (e) {
      console.error(e);
    }
    applyThemeToDocument(globalState.themePalette, globalState.isDark, false);
    saveThemePreference({ themeId: globalState.themePalette, isDark: globalState.isDark }, null);
    if (typeof window !== 'undefined') {
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.set('route', 'login');
      newUrl.searchParams.delete('id');
      window.history.pushState({}, '', newUrl.toString());
    }
    notify();
  };

  const setThemeMode = (isDark: boolean) => {
    if (globalState.isDark === isDark) return;
    hasSessionThemeSelection = true;
    globalState.isDark = isDark;
    applyThemeToDocument(globalState.themePalette, isDark, true);
    saveThemePreference(
      { themeId: globalState.themePalette, isDark },
      globalState.currentUser?.id
    );
    notify();
  };

  const toggleTheme = () => {
    setThemeMode(!globalState.isDark);
  };

  const setThemePalette = (palette: ThemeId) => {
    const normalized = normalizeThemeId(palette);
    hasSessionThemeSelection = true;
    globalState.themePalette = normalized;
    applyThemeToDocument(normalized, globalState.isDark, true);
    saveThemePreference(
      { themeId: normalized, isDark: globalState.isDark },
      globalState.currentUser?.id
    );
    notify();
  };

  const resetTheme = () => {
    hasSessionThemeSelection = true;
    globalState.themePalette = DEFAULT_THEME_ID;
    globalState.isDark = DEFAULT_DARK_MODE;
    applyThemeToDocument(DEFAULT_THEME_ID, DEFAULT_DARK_MODE, true);
    saveThemePreference(
      { themeId: DEFAULT_THEME_ID, isDark: DEFAULT_DARK_MODE },
      globalState.currentUser?.id
    );
    notify();
  };

  const setGlobalSearch = (open: boolean) => {
    globalState.searchOpen = open;
    notify();
  };

  const setQuickCreate = (open: boolean) => {
    globalState.quickCreateOpen = open;
    notify();
  };

  const setNotifications = (open: boolean) => {
    globalState.notificationsOpen = open;
    notify();
  };

  const setLoginRole = (role: UserRole) => {
    globalState.selectedRoleForLogin = role;
    notify();
  };

  return {
    ...globalState,
    navigate,
    loginAs,
    logout,
    toggleTheme,
    setThemeMode,
    setThemePalette,
    resetTheme,
    setGlobalSearch,
    setQuickCreate,
    setNotifications,
    setLoginRole
  };
}
