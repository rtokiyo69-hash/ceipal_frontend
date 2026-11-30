export type ThemeId =
  | 'midnight-blue'
  | 'emerald-enterprise'
  | 'arctic-teal'
  | 'aurora-gradient'
  | 'crimson-noir'
  | 'obsidian-silver'
  | 'golden-amber';

// Backwards-compatible alias for any module importing ThemePalette
export type ThemePalette = ThemeId;

export interface ThemePreviewPalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  sidebar: string;
  primary: string;
  accent: string;
  foreground: string;
  muted: string;
  border: string;
  gradient: string;
}

export interface ThemePreset {
  id: ThemeId;
  name: string;
  tagline: string;
  recommendedMode: 'light' | 'dark';
  swatches: [string, string, string, string];
  light: ThemePreviewPalette;
  dark: ThemePreviewPalette;
}

export interface ThemePreference {
  themeId: ThemeId;
  isDark: boolean;
  updatedAt?: number;
}

export const DEFAULT_THEME_ID: ThemeId = 'midnight-blue';
export const DEFAULT_DARK_MODE = false;

export const STORAGE_KEYS = {
  themeId: 'talent_theme_palette',
  themeMode: 'talent_theme_mode',
  updatedAt: 'talent_theme_updated_at',
  userPrefix: 'talent_theme_user_'
} as const;

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    tagline: 'Deep navy slate & electric blue',
    recommendedMode: 'dark',
    swatches: ['#090B18', '#142A65', '#2559FB', '#A4BFF6'],
    light: {
      background: '#F6F8FC',
      surface: '#FFFFFF',
      surfaceElevated: '#F1F5FD',
      sidebar: '#090F24',
      primary: '#2559FB',
      accent: '#0A1CE9',
      foreground: '#0F172A',
      muted: '#64748B',
      border: '#DFE6F2',
      gradient: 'linear-gradient(135deg, #0A1CE9 0%, #2559FB 100%)'
    },
    dark: {
      background: '#090B18',
      surface: '#101833',
      surfaceElevated: '#142A65',
      sidebar: '#070A17',
      primary: '#2559FB',
      accent: '#4477EF',
      foreground: '#FFFFFF',
      muted: '#A3B1CE',
      border: 'rgba(164, 191, 246, 0.16)',
      gradient: 'linear-gradient(135deg, #0A1CE9 0%, #2559FB 55%, #4477EF 100%)'
    }
  },
  {
    id: 'emerald-enterprise',
    name: 'Emerald Enterprise',
    tagline: 'Warm ivory, forest green & lime',
    recommendedMode: 'light',
    swatches: ['#F7F8F4', '#064E3B', '#10B981', '#B6D95A'],
    light: {
      background: '#F7F8F4',
      surface: '#FFFFFF',
      surfaceElevated: '#F0F4EB',
      sidebar: '#052E23',
      primary: '#064E3B',
      accent: '#B6D95A',
      foreground: '#10201A',
      muted: '#52655B',
      border: '#DEE4D7',
      gradient: 'linear-gradient(135deg, #064E3B 0%, #0D7A5C 100%)'
    },
    dark: {
      background: '#071410',
      surface: '#0E221B',
      surfaceElevated: '#153228',
      sidebar: '#05110D',
      primary: '#10B981',
      accent: '#B6D95A',
      foreground: '#F4F7F5',
      muted: '#9AB3A8',
      border: 'rgba(182, 217, 90, 0.16)',
      gradient: 'linear-gradient(135deg, #064E3B 0%, #10B981 100%)'
    }
  },
  {
    id: 'arctic-teal',
    name: 'Arctic Teal',
    tagline: 'Icy canvas & calm slate teal',
    recommendedMode: 'light',
    swatches: ['#F1F8F9', '#356575', '#5AA8B8', '#CFE9EE'],
    light: {
      background: '#F1F8F9',
      surface: '#FFFFFF',
      surfaceElevated: '#E8F3F5',
      sidebar: '#132B33',
      primary: '#356575',
      accent: '#5AA8B8',
      foreground: '#0E242B',
      muted: '#4E6E78',
      border: '#D2E5E9',
      gradient: 'linear-gradient(135deg, #356575 0%, #5AA8B8 100%)'
    },
    dark: {
      background: '#071317',
      surface: '#0E2229',
      surfaceElevated: '#16343E',
      sidebar: '#061014',
      primary: '#46889C',
      accent: '#5AA8B8',
      foreground: '#F0F8FA',
      muted: '#9ABAC4',
      border: 'rgba(138, 208, 223, 0.16)',
      gradient: 'linear-gradient(135deg, #2B5968 0%, #5AA8B8 100%)'
    }
  },
  {
    id: 'aurora-gradient',
    name: 'Aurora Gradient',
    tagline: 'Soft blush, royal purple & coral',
    recommendedMode: 'light',
    swatches: ['#FFF4F0', '#9135DB', '#C856A5', '#E77772'],
    light: {
      background: '#FFF4F0',
      surface: '#FFFFFF',
      surfaceElevated: '#FDECE6',
      sidebar: '#1D102B',
      primary: '#9135DB',
      accent: '#E77772',
      foreground: '#171717',
      muted: '#615666',
      border: '#F0DDD7',
      gradient: 'linear-gradient(135deg, #9135DB 0%, #C856A5 54%, #E77772 100%)'
    },
    dark: {
      background: '#120A1B',
      surface: '#1D122A',
      surfaceElevated: '#29193B',
      sidebar: '#0E0716',
      primary: '#A14CE6',
      accent: '#E77772',
      foreground: '#FAF8FC',
      muted: '#BEB0CC',
      border: 'rgba(231, 119, 114, 0.18)',
      gradient: 'linear-gradient(135deg, #9135DB 0%, #C856A5 52%, #E77772 100%)'
    }
  },
  {
    id: 'crimson-noir',
    name: 'Crimson Noir',
    tagline: 'Obsidian charcoal & deep crimson',
    recommendedMode: 'dark',
    swatches: ['#0B0B0E', '#222126', '#C91E35', '#F18E9B'],
    light: {
      background: '#FAF8F8',
      surface: '#FFFFFF',
      surfaceElevated: '#F4EFEF',
      sidebar: '#121115',
      primary: '#C91E35',
      accent: '#1C1B20',
      foreground: '#17171C',
      muted: '#5E5C66',
      border: '#E8E1E2',
      gradient: 'linear-gradient(135deg, #A31529 0%, #C91E35 100%)'
    },
    dark: {
      background: '#0B0B0E',
      surface: '#19181D',
      surfaceElevated: '#222126',
      sidebar: '#08080A',
      primary: '#C91E35',
      accent: '#E34B60',
      foreground: '#FFFFFF',
      muted: '#A4A2AD',
      border: 'rgba(255, 255, 255, 0.11)',
      gradient: 'linear-gradient(135deg, #9B1427 0%, #C91E35 60%, #DC3A50 100%)'
    }
  },
  {
    id: 'obsidian-silver',
    name: 'Obsidian Silver',
    tagline: 'Obsidian black, metallic silver & orange',
    recommendedMode: 'dark',
    swatches: ['#09090E', '#262631', '#9295A6', '#FF5A1F'],
    light: {
      background: '#F4F5F9',
      surface: '#FFFFFF',
      surfaceElevated: '#ECEEF5',
      sidebar: '#0E0E14',
      primary: '#FF5A1F',
      accent: '#9295A6',
      foreground: '#14151D',
      muted: '#66697B',
      border: '#D8DBE6',
      gradient: 'linear-gradient(135deg, #E64810 0%, #FF5A1F 100%)'
    },
    dark: {
      background: '#09090E',
      surface: '#17171F',
      surfaceElevated: '#262631',
      sidebar: '#06060A',
      primary: '#FF5A1F',
      accent: '#9295A6',
      foreground: '#FFFFFF',
      muted: '#A5A7B5',
      border: 'rgba(233, 234, 242, 0.14)',
      gradient: 'linear-gradient(135deg, #E64810 0%, #FF5A1F 100%)'
    }
  },
  {
    id: 'golden-amber',
    name: 'Golden Amber',
    tagline: 'Warm cream, golden yellow & charcoal',
    recommendedMode: 'light',
    swatches: ['#FFF7E8', '#F6BD60', '#FF8A32', '#242424'],
    light: {
      background: '#FFF7E8',
      surface: '#FFFFFF',
      surfaceElevated: '#FFE1A6',
      sidebar: '#242424',
      primary: '#FF8A32',
      accent: '#F6BD60',
      foreground: '#242424',
      muted: '#665B4F',
      border: '#ECD9B6',
      gradient: 'linear-gradient(135deg, #F6BD60 0%, #FF8A32 100%)'
    },
    dark: {
      background: '#151311',
      surface: '#211E1A',
      surfaceElevated: '#2D2822',
      sidebar: '#100E0C',
      primary: '#F6BD60',
      accent: '#FF8A32',
      foreground: '#FFF7E8',
      muted: '#A99B87',
      border: 'rgba(246, 189, 96, 0.20)',
      gradient: 'linear-gradient(135deg, #F6BD60 0%, #FF8A32 100%)'
    }
  }
];

const LEGACY_THEME_MAP: Record<string, ThemeId> = {
  indigo: 'midnight-blue',
  emerald: 'emerald-enterprise',
  teal: 'arctic-teal',
  violet: 'aurora-gradient',
  'midnight-blue': 'midnight-blue',
  'emerald-enterprise': 'emerald-enterprise',
  'arctic-teal': 'arctic-teal',
  'aurora-gradient': 'aurora-gradient',
  'crimson-noir': 'crimson-noir',
  'obsidian-silver': 'obsidian-silver',
  'golden-amber': 'golden-amber'
};

export function normalizeThemeId(raw: string | null | undefined): ThemeId {
  if (!raw) return DEFAULT_THEME_ID;
  return LEGACY_THEME_MAP[raw] || DEFAULT_THEME_ID;
}

export function getThemePreset(themeId: ThemeId): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === themeId) || THEME_PRESETS[0];
}

export function getSavedThemePreference(userId?: string | null): ThemePreference {
  if (typeof localStorage === 'undefined') {
    return { themeId: DEFAULT_THEME_ID, isDark: DEFAULT_DARK_MODE, updatedAt: 0 };
  }

  try {
    const storedId = localStorage.getItem(STORAGE_KEYS.themeId);
    const storedMode = localStorage.getItem(STORAGE_KEYS.themeMode);
    const globalUpdatedAt = Number(localStorage.getItem(STORAGE_KEYS.updatedAt) || '0') || 0;
    const globalPref: ThemePreference = {
      themeId: normalizeThemeId(storedId),
      isDark: storedMode === 'dark',
      updatedAt: globalUpdatedAt
    };

    if (userId) {
      const userRaw = localStorage.getItem(`${STORAGE_KEYS.userPrefix}${userId}`);
      if (userRaw) {
        const parsed = JSON.parse(userRaw) as Partial<ThemePreference>;
        const userUpdatedAt = Number(parsed.updatedAt || 0) || 0;
        // Only prefer a stored per-user preference when no newer global selection exists
        if (!storedId || userUpdatedAt > globalUpdatedAt) {
          return {
            themeId: normalizeThemeId(parsed.themeId),
            isDark: Boolean(parsed.isDark),
            updatedAt: userUpdatedAt
          };
        }
      }
    }

    return globalPref;
  } catch {
    return { themeId: DEFAULT_THEME_ID, isDark: DEFAULT_DARK_MODE, updatedAt: 0 };
  }
}

export function saveThemePreference(pref: ThemePreference, userId?: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const timestamp = pref.updatedAt ?? Date.now();
    const normalizedId = normalizeThemeId(pref.themeId);
    const payload: ThemePreference = {
      themeId: normalizedId,
      isDark: Boolean(pref.isDark),
      updatedAt: timestamp
    };

    localStorage.setItem(STORAGE_KEYS.themeId, payload.themeId);
    localStorage.setItem(STORAGE_KEYS.themeMode, payload.isDark ? 'dark' : 'light');
    localStorage.setItem(STORAGE_KEYS.updatedAt, String(timestamp));
    if (userId) {
      localStorage.setItem(`${STORAGE_KEYS.userPrefix}${userId}`, JSON.stringify(payload));
    }
  } catch (error) {
    console.error('Failed to persist theme preference:', error);
  }
}

let transitionTimer: number | null = null;

export function applyThemeToDocument(themeId: ThemeId, isDark: boolean, animate = false): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (animate && typeof window !== 'undefined') {
    root.classList.add('theme-transitioning');
    if (transitionTimer !== null) {
      window.clearTimeout(transitionTimer);
    }
    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      transitionTimer = null;
    }, 240);
  }

  root.setAttribute('data-theme', themeId);
  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
