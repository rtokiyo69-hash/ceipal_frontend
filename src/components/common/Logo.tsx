import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  collapsed?: boolean;
  tone?: 'auto' | 'light' | 'landing';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  collapsed = false,
  tone = 'auto'
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl'
  };

  const isLightOnDark = tone !== 'auto';

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Brand Emblem */}
      <div
        className={`relative ${iconSizes[size]} rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 ${
          isLightOnDark
            ? 'border border-white/25'
            : 'border border-black/10 dark:border-white/25'
        }`}
        style={{
          background: tone === 'landing' ? 'var(--landing-cta-gradient)' : isLightOnDark ? 'var(--theme-gradient-brand)' : 'var(--theme-logo-bg)',
          boxShadow: tone === 'landing' ? '0 0 20px var(--landing-glow-b)' : isLightOnDark
            ? '0 4px 14px color-mix(in srgb, var(--theme-primary) 28%, transparent), inset 0 1px 0 rgba(255, 255, 255, 0.24)'
            : 'var(--theme-logo-shadow)'
        }}
        aria-hidden="true"
      >
        <svg className="w-4 h-4 text-white" viewBox="0 0 20 20" fill="none">
          <path
            d="M4 15.5L10 4.5L16 15.5M6.7 11.2H13.3"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex items-baseline tracking-tight">
          <span
            className={`font-display font-bold ${
              isLightOnDark ? 'text-white' : 'text-[var(--theme-brand-wordmark-text)]'
            } ${textSizes[size]}`}
          >
            ATS
          </span>
        </div>
      )}
    </div>
  );
};
