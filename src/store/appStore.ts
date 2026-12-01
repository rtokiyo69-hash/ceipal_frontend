import { useSyncExternalStore } from 'react';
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

import { appConfig } from '../config/env';
import { reportAppError } from '../services/errorReporting';
import { readJson, removeStorageItem, writeJson, writeStorageItem } from '../services/storage';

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
    reportAppError(e, 'Parsing the initial URL');
  }
  return {};
}

const initialUrlState = parseInitialUrlState();

let initialUser: User | null = readJson<User | null>('talentember_current_user', null);
let initialAuth = initialUser !== null;
if (initialUser && (initialUser.role as string) === 'super_admin') {
  initialUser = { ...initialUser, role: 'admin' };
  try {
    writeJson('talentember_current_user', initialUser);
  } catch (error) {
    reportAppError(error, 'Migrating the saved user role');
  }
}

// If opened directly via a link/new tab (like ?route=job-detail), ensure recruiter access
if (initialUrlState.route && initialUrlState.route !== 'landing' && initialUrlState.route !== 'login' && !initialAuth) {
  initialAuth = true;
  initialUser = INITIAL_USERS[2]; // Priya Sharma (Lead Recruiter)
  try {
    ApiService.setCurrentUser(INITIAL_USERS[2]);
  } catch (error) {
    reportAppError(error, 'Saving the linked user session');
  }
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
    const url = new URL(appConfig.appUrl || window.location.href);
    url.searchParams.set('route', 'job-detail');
    url.searchParams.set('id', jobId);
    return url.toString();
  }
  const params = new URLSearchParams({ route: 'job-detail', id: jobId });
  return `?${params.toString()}`;
}

// Track whether the user explicitly changed theme/mode in this session (e.g. on Landing or Login)
let hasSessionThemeSelection = false;

// Sync initial data-theme and dark class without transition flash
applyThemeToDocument(initialThemePref.themeId, initialThemePref.isDark, false);

const listeners = new Set<() => void>();

function updateState(patch: Partial<AppState>) {
  globalState = { ...globalState, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return globalState;
}

function updateRouteHistory(route: AppRoute, id?: string) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (route === 'landing') url.searchParams.delete('route');
    else url.searchParams.set('route', route);
    if (id && route !== 'landing' && route !== 'login') url.searchParams.set('id', id);
    else url.searchParams.delete('id');
    window.history.pushState({}, '', url.toString());
  } catch (error) {
    reportAppError(error, 'Updating the browser route');
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const r = (params.get('route') as AppRoute) || 'landing';
    const id = params.get('id') || undefined;
    const updates: Partial<AppState> = { currentRoute: r, selectedId: id };
    if (r !== 'login' && r !== 'landing' && !globalState.isAuthenticated) {
      updates.isAuthenticated = true;
      updates.currentUser = INITIAL_USERS[2];
    }
    applyThemeToDocument(globalState.themePalette, globalState.isDark, false);
    updateState(updates);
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
        applyThemeToDocument(synced.themeId, synced.isDark, true);
        updateState({ themePalette: synced.themeId, isDark: synced.isDark });
      }
    }
  });
}

export function useAppStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const navigate = (route: AppRoute, id?: string) => {
    updateState({ currentRoute: route, selectedId: id });
    updateRouteHistory(route, id);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const loginAs = (role: UserRole) => {
    const user = INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[2];
    try {
      writeJson('talentember_current_user', user);
      writeStorageItem('talentember_authenticated', 'true');
    } catch (error) {
      reportAppError(error, 'Saving the user session');
    }

    // Preserve the theme selected on Landing/Login (or any newer global selection) and sync it to this user
    const resolvedThemePref = hasSessionThemeSelection
      ? { themeId: globalState.themePalette, isDark: globalState.isDark }
      : getSavedThemePreference(user.id);
    applyThemeToDocument(resolvedThemePref.themeId, resolvedThemePref.isDark, false);
    saveThemePreference(resolvedThemePref, user.id);

    try {
      ApiService.setCurrentUser(user);
    } catch (error) {
      reportAppError(error, 'Synchronizing the user session with the API service');
    }
    updateState({ currentUser: user, isAuthenticated: true, currentRoute: 'dashboard', selectedId: undefined,
      themePalette: resolvedThemePref.themeId, isDark: resolvedThemePref.isDark });
    updateRouteHistory('dashboard');
  };

  const logout = () => {
    try {
      removeStorageItem('talentember_current_user');
      removeStorageItem('talentember_authenticated');
    } catch (error) {
      reportAppError(error, 'Clearing the user session');
    }
    applyThemeToDocument(globalState.themePalette, globalState.isDark, false);
    saveThemePreference({ themeId: globalState.themePalette, isDark: globalState.isDark }, null);
    updateState({ currentUser: null, isAuthenticated: false, currentRoute: 'login', selectedId: undefined });
    updateRouteHistory('login');
  };

  const setThemeMode = (isDark: boolean) => {
    if (globalState.isDark === isDark) return;
    hasSessionThemeSelection = true;
    applyThemeToDocument(globalState.themePalette, isDark, true);
    saveThemePreference(
      { themeId: globalState.themePalette, isDark },
      globalState.currentUser?.id
    );
    updateState({ isDark });
  };

  const toggleTheme = () => {
    setThemeMode(!globalState.isDark);
  };

  const setThemePalette = (palette: ThemeId) => {
    const normalized = normalizeThemeId(palette);
    hasSessionThemeSelection = true;
    applyThemeToDocument(normalized, globalState.isDark, true);
    saveThemePreference(
      { themeId: normalized, isDark: globalState.isDark },
      globalState.currentUser?.id
    );
    updateState({ themePalette: normalized });
  };

  const resetTheme = () => {
    hasSessionThemeSelection = true;
    applyThemeToDocument(DEFAULT_THEME_ID, DEFAULT_DARK_MODE, true);
    saveThemePreference(
      { themeId: DEFAULT_THEME_ID, isDark: DEFAULT_DARK_MODE },
      globalState.currentUser?.id
    );
    updateState({ themePalette: DEFAULT_THEME_ID, isDark: DEFAULT_DARK_MODE });
  };

  const setGlobalSearch = (open: boolean) => {
    updateState({ searchOpen: open });
  };

  const setQuickCreate = (open: boolean) => {
    updateState({ quickCreateOpen: open });
  };

  const setNotifications = (open: boolean) => {
    updateState({ notificationsOpen: open });
  };

  const setLoginRole = (role: UserRole) => {
    updateState({ selectedRoleForLogin: role });
  };

  return {
    ...state,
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
