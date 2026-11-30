import { useSyncExternalStore } from 'react';
import { User, UserRole } from '../types';
import { ApiService } from '../services/api';
import { INITIAL_USERS } from '../services/mockData';
import { appConfig } from '../config/env';
import { reportAppError } from '../services/errorReporting';
import { readJson, readStorageItem, removeStorageItem, writeJson, writeStorageItem } from '../services/storage';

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
  | 'settings';

export type ThemePalette = 'indigo' | 'emerald' | 'teal' | 'violet';

interface AppState {
  currentRoute: AppRoute;
  selectedId?: string;
  currentUser: User | null;
  isAuthenticated: boolean;
  isDark: boolean;
  themePalette: ThemePalette;
  searchOpen: boolean;
  quickCreateOpen: boolean;
  notificationsOpen: boolean;
  selectedRoleForLogin: UserRole;
}

const savedPalette = readStorageItem('talent_theme_palette');
const initialPalette: ThemePalette =
  savedPalette === 'indigo' || savedPalette === 'emerald' || savedPalette === 'teal' || savedPalette === 'violet'
    ? savedPalette
    : 'indigo';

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
if (initialUrlState.route && initialUrlState.route !== 'landing' && !initialAuth) {
  initialAuth = true;
  initialUser = INITIAL_USERS[2]; // Priya Sharma (Lead Recruiter)
  try {
    ApiService.setCurrentUser(INITIAL_USERS[2]);
  } catch (error) {
    reportAppError(error, 'Saving the linked user session');
  }
}

let globalState: AppState = {
  currentRoute: initialUrlState.route === 'landing' ? 'login' : initialUrlState.route || 'login',
  selectedId: initialUrlState.id,
  currentUser: initialUser,
  isAuthenticated: initialAuth,
  isDark: false,
  themePalette: initialPalette,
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

// Sync initial data-theme
if (typeof document !== 'undefined') {
  document.documentElement.setAttribute('data-theme', initialPalette);
}

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function updateState(patch: Partial<AppState>) {
  globalState = { ...globalState, ...patch };
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return globalState;
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const requestedRoute = (params.get('route') as AppRoute) || 'login';
    const r = requestedRoute === 'landing' ? 'login' : requestedRoute;
    const id = params.get('id') || undefined;
    const updates: Partial<AppState> = { currentRoute: r, selectedId: id };
    if (r !== 'login' && !globalState.isAuthenticated) {
      updates.isAuthenticated = true;
      updates.currentUser = INITIAL_USERS[2];
    }
    updateState(updates);
  });
}

export function useAppStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const navigate = (route: AppRoute, id?: string) => {
    const nextRoute = route === 'landing' ? 'login' : route;
    updateState({ currentRoute: nextRoute, selectedId: id });
    if (typeof window !== 'undefined') {
      try {
        const newUrl = new URL(window.location.href);
        if (nextRoute === 'login') {
          newUrl.searchParams.set('route', 'login');
          newUrl.searchParams.delete('id');
        } else {
          newUrl.searchParams.set('route', nextRoute);
          if (id) {
            newUrl.searchParams.set('id', id);
          } else {
            newUrl.searchParams.delete('id');
          }
        }
        window.history.pushState({}, '', newUrl.toString());
      } catch (e) {
        reportAppError(e, 'Updating the browser route');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const loginAs = (role: UserRole) => {
    const user = INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[2];
    updateState({ currentUser: user, isAuthenticated: true, currentRoute: 'dashboard' });
    try {
      writeJson('talentember_current_user', user);
      writeStorageItem('talentember_authenticated', 'true');
    } catch (error) {
      reportAppError(error, 'Saving the user session');
    }
    try {
      ApiService.setCurrentUser(user);
    } catch (error) {
      reportAppError(error, 'Synchronizing the user session with the API service');
    }
    if (typeof window !== 'undefined') {
      try {
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set('route', 'dashboard');
        newUrl.searchParams.delete('id');
        window.history.pushState({}, '', newUrl.toString());
      } catch (error) {
        reportAppError(error, 'Updating the browser route after login');
      }
    }
  };

  const logout = () => {
    updateState({ currentUser: null, isAuthenticated: false, currentRoute: 'login' });
    try {
      removeStorageItem('talentember_current_user');
      removeStorageItem('talentember_authenticated');
    } catch (error) {
      reportAppError(error, 'Clearing the user session');
    }
    if (typeof window !== 'undefined') {
      try {
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set('route', 'login');
        newUrl.searchParams.delete('id');
        window.history.pushState({}, '', newUrl.toString());
      } catch (error) {
        reportAppError(error, 'Updating the browser route after logout');
      }
    }
  };

  const toggleTheme = () => {
    const isDark = !globalState.isDark;
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', isDark);
    }
    updateState({ isDark });
  };

  const setThemePalette = (palette: ThemePalette) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', palette);
    }
    try {
      writeStorageItem('talent_theme_palette', palette);
    } catch (error) {
      reportAppError(error, 'Saving the selected theme');
    }
    updateState({ themePalette: palette });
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
    setThemePalette,
    setGlobalSearch,
    setQuickCreate,
    setNotifications,
    setLoginRole
  };
}
