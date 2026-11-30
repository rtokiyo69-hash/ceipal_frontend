import React, { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, RotateCcw, Sun, X } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import {
  DEFAULT_DARK_MODE,
  DEFAULT_THEME_ID,
  THEME_PRESETS,
  ThemeId,
  ThemePreset
} from '../../theme/themes';

export type ThemeCustomizerVariant = 'standard' | 'recruiter' | 'login' | 'landing';

interface ThemeCustomizerProps {
  variant?: ThemeCustomizerVariant;
  align?: 'left' | 'right';
}

const ThemePreviewThumbnail: React.FC<{ preset: ThemePreset; isDark: boolean }> = ({
  preset,
  isDark
}) => {
  const tokens = isDark ? preset.dark : preset.light;
  const isEmerald = preset.id === 'emerald-enterprise';

  return (
    <div
      className="relative w-full h-[64px] rounded-[10px] overflow-hidden border flex shrink-0"
      style={{
        backgroundColor: tokens.background,
        borderColor: tokens.border
      }}
      aria-hidden="true"
    >
      {/* Mini Sidebar */}
      <div
        className="w-[22%] h-full p-1.5 flex flex-col justify-between shrink-0"
        style={{ backgroundColor: tokens.sidebar }}
      >
        <div
          className="w-2.5 h-2.5 rounded-[4px]"
          style={{ background: tokens.gradient }}
        />
        <div className="space-y-1">
          <div
            className="h-1.5 w-full rounded-full"
            style={{ background: tokens.gradient }}
          />
          <div className="h-1 w-3/4 rounded-full bg-white/25" />
          <div className="h-1 w-4/5 rounded-full bg-white/15" />
        </div>
      </div>

      {/* Mini Workspace Area */}
      <div className="flex-1 p-1.5 flex flex-col justify-between gap-1.5">
        {/* Mini Header Row */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1">
            <div
              className="h-1.5 w-8 rounded-full"
              style={{ backgroundColor: tokens.foreground, opacity: 0.78 }}
            />
            <div
              className="h-1.5 w-3 rounded-full"
              style={{
                backgroundColor: isEmerald ? tokens.accent : tokens.primary,
                opacity: isEmerald ? 0.95 : 0.75
              }}
            />
          </div>
          {/* Mini Primary CTA Button */}
          <div
            className="h-3 w-7 rounded-[4px] shadow-xs"
            style={{ background: tokens.gradient }}
          />
        </div>

        {/* Mini Cards Row */}
        <div className="grid grid-cols-2 gap-1.5 flex-1">
          <div
            className="rounded-[6px] p-1.5 border flex flex-col justify-between"
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border
            }}
          >
            <div
              className="h-1 w-7 rounded-full"
              style={{ backgroundColor: tokens.muted, opacity: 0.55 }}
            />
            <div className="flex items-end gap-0.5 h-2.5">
              <div
                className="w-1.5 h-[45%] rounded-t-[1.5px]"
                style={{ backgroundColor: tokens.primary, opacity: 0.45 }}
              />
              <div
                className="w-1.5 h-[75%] rounded-t-[1.5px]"
                style={{ backgroundColor: tokens.primary, opacity: 0.75 }}
              />
              <div
                className="w-1.5 h-full rounded-t-[1.5px]"
                style={{ backgroundColor: tokens.accent }}
              />
            </div>
          </div>

          <div
            className="rounded-[6px] p-1.5 border flex flex-col justify-between"
            style={{
              backgroundColor: tokens.surfaceElevated,
              borderColor: tokens.border
            }}
          >
            <div
              className="h-1.5 w-6 rounded-full"
              style={{ backgroundColor: tokens.foreground, opacity: 0.65 }}
            />
            <div
              className="h-1 w-9 rounded-full"
              style={{ backgroundColor: tokens.primary, opacity: 0.8 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  variant = 'standard',
  align = 'right'
}) => {
  const { themePalette, isDark, setThemePalette, setThemeMode, resetTheme } = useAppStore();
  const [open, setOpen] = useState(false);
  const [hoveredTheme, setHoveredTheme] = useState<ThemeId | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activePreset =
    THEME_PRESETS.find((t) => t.id === themePalette) || THEME_PRESETS[0];
  const isDefault =
    themePalette === DEFAULT_THEME_ID && isDark === DEFAULT_DARK_MODE;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const triggerClassName = (() => {
    if (variant === 'landing') {
      return 'inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[var(--landing-muted-dark)] hover:text-white bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.12] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-soft)]';
    }
    if (variant === 'login') {
      return 'inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-medium text-[#475569] dark:text-slate-200 hover:text-[#111827] dark:hover:text-white bg-white/65 hover:bg-white/90 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] border border-white/80 dark:border-white/12 backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary';
    }
    if (variant === 'recruiter') {
      return isDark
        ? 'inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-white/90 hover:text-white hover:bg-white/12 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white cursor-pointer shrink-0'
        : 'inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#475569] hover:text-[#111827] hover:bg-slate-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-primary cursor-pointer shrink-0';
    }
    return 'inline-flex items-center gap-1.5 px-2.5 py-2 text-theme-muted hover:text-theme-ink rounded-xl hover:bg-theme-surface-hover transition-colors border border-transparent hover:border-theme cursor-pointer shrink-0';
  })();

  const activeAccentColor = isDark ? activePreset.dark.primary : activePreset.light.primary;

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Customize appearance theme"
        aria-haspopup="dialog"
        aria-expanded={open}
        title={`Theme: ${activePreset.name}`}
        className={triggerClassName}
      >
        <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span
          className="w-2 h-2 rounded-full ring-1 ring-black/15 dark:ring-white/30 shrink-0"
          style={{ backgroundColor: activeAccentColor }}
          aria-hidden="true"
        />
        {(variant === 'landing' || variant === 'login') && (
          <span className="hidden sm:inline">Theme</span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Theme customization"
          className={`absolute top-full mt-2 z-[90] w-[min(92vw,372px)] rounded-2xl border border-theme bg-theme-surface text-theme-ink shadow-[var(--theme-shadow-modal)] overflow-hidden ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-theme">
            <div className="min-w-0">
              <div className="text-xs font-bold text-theme-ink tracking-tight">
                Theme Customization
              </div>
              <div className="text-[11px] text-theme-muted truncate">
                {hoveredTheme
                  ? THEME_PRESETS.find((t) => t.id === hoveredTheme)?.name
                  : activePreset.name}{' '}
                · {isDark ? 'Dark' : 'Light'} mode
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close theme customizer"
              className="p-1.5 rounded-lg text-theme-muted hover:text-theme-ink hover:bg-theme-surface-hover transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mode Toggle (Light / Dark) */}
          <div className="px-4 pt-3 pb-2.5 border-b border-theme">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold text-theme-secondary">
                Appearance Mode
              </span>
              <div
                role="group"
                aria-label="Color mode"
                className="inline-flex items-center p-0.5 rounded-xl bg-theme-bg border border-theme"
              >
                <button
                  type="button"
                  onClick={() => setThemeMode(false)}
                  aria-pressed={!isDark}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[9px] text-[11px] font-semibold transition-all cursor-pointer ${
                    !isDark
                      ? 'bg-theme-surface text-theme-ink shadow-xs border border-theme'
                      : 'text-theme-muted hover:text-theme-ink border border-transparent'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setThemeMode(true)}
                  aria-pressed={isDark}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[9px] text-[11px] font-semibold transition-all cursor-pointer ${
                    isDark
                      ? 'bg-theme-surface-elevated text-theme-ink shadow-xs border border-theme'
                      : 'text-theme-muted hover:text-theme-ink border border-transparent'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </button>
              </div>
            </div>
          </div>

          {/* Theme Preset Preview Cards */}
          <div className="p-3.5 max-h-[min(62vh,420px)] overflow-y-auto space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {THEME_PRESETS.map((preset, index) => {
                const isSelected = themePalette === preset.id;
                const tokens = isDark ? preset.dark : preset.light;
                const isLastOddCard =
                  index === THEME_PRESETS.length - 1 && THEME_PRESETS.length % 2 === 1;
                const darkCheckIcon = preset.id === 'golden-amber' && isDark;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setThemePalette(preset.id)}
                    onMouseEnter={() => setHoveredTheme(preset.id)}
                    onMouseLeave={() => setHoveredTheme(null)}
                    aria-pressed={isSelected}
                    className={`group text-left p-2 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary ${
                      isSelected
                        ? 'border-theme-primary bg-theme-primary-subtle ring-1 ring-theme-primary'
                        : 'border-theme bg-theme-surface hover:bg-theme-surface-hover hover:border-theme-border-strong'
                    } ${isLastOddCard ? 'col-span-2' : ''}`}
                  >
                    <ThemePreviewThumbnail preset={preset} isDark={isDark} />

                    <div className="flex items-start justify-between gap-2 px-0.5">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-theme-ink leading-tight truncate">
                          {preset.name}
                        </div>
                        <div className="text-[10.5px] text-theme-muted leading-snug truncate mt-0.5">
                          {preset.tagline}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 pt-0.5">
                        {isSelected ? (
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center ${
                              darkCheckIcon ? 'text-[#1C1712]' : 'text-white'
                            }`}
                            style={{ backgroundColor: tokens.primary }}
                          >
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                        ) : (
                          <span className="flex items-center -space-x-1">
                            {preset.swatches.slice(1, 4).map((hex, i) => (
                              <span
                                key={i}
                                className="w-2.5 h-2.5 rounded-full border border-white/70 dark:border-black/40"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer: Reset to Default */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-theme bg-theme-bg/70">
            <span className="text-[11px] text-theme-muted truncate">
              Applies instantly across all modules
            </span>
            <button
              type="button"
              onClick={resetTheme}
              disabled={isDefault}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-theme-secondary hover:text-theme-ink hover:bg-theme-surface-hover disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset to Default</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
