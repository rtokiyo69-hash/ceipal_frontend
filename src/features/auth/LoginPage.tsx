import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Moon,
  Sun,
  X
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { UserRole } from '../../types';
import { AnimatedCharacters, CharacterMood, ErrorReactionKind } from './AnimatedCharacters';
import { Logo } from '../../components/common/Logo';
import { ThemeCustomizer } from '../../components/common/ThemeCustomizer';

interface RoleProfile {
  role: UserRole;
  label: string;
  userName: string;
  userTitle: string;
  businessUnit: string;
  email: string;
  demoPassword: string;
}

const ROLE_PROFILES: Record<UserRole, RoleProfile> = {
  recruiter: {
    role: 'recruiter',
    label: 'Recruiter',
    userName: 'Priya Sharma',
    userTitle: 'Lead Technical Recruiter',
    businessUnit: 'Cloud & AI Practice',
    email: 'priya.sharma@talentember.io',
    demoPassword: 'DemoRecruiter@2025'
  },
  manager: {
    role: 'manager',
    label: 'Manager',
    userName: 'Rajesh Ramanathan',
    userTitle: 'Senior Recruitment Practice Director',
    businessUnit: 'Cloud & AI Practice',
    email: 'rajesh.r@talentember.io',
    demoPassword: 'DemoManager@2025'
  },
  admin: {
    role: 'admin',
    label: 'Admin',
    userName: 'Elena Rostova',
    userTitle: 'Chief Talent Operations Officer',
    businessUnit: 'Global Operations',
    email: 'elena.rostova@talentember.io',
    demoPassword: 'DemoAdmin@2025'
  }
};

const ROLE_ORDER: UserRole[] = ['recruiter', 'manager', 'admin'];

export const LoginPage: React.FC = () => {
  const { loginAs, navigate, selectedRoleForLogin, setLoginRole, isDark, toggleTheme } = useAppStore();

  const initialRole: UserRole =
    selectedRoleForLogin && ROLE_PROFILES[selectedRoleForLogin]
      ? selectedRoleForLogin
      : 'recruiter';

  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<ErrorReactionKind | null>(null);
  const [errorTriggerCount, setErrorTriggerCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [demoFilled, setDemoFilled] = useState(false);

  // Interactive character tracking state
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [isTypingEmail, setIsTypingEmail] = useState(false);
  const [lastPasswordVisibilityAction, setLastPasswordVisibilityAction] = useState<'visible' | 'hidden' | null>(null);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const typingTimeoutRef = useRef<number | null>(null);
  const authTimerRef = useRef<number | null>(null);
  const successTimerRef = useRef<number | null>(null);
  const demoFillTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Password recovery modal state (preserved)
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState(ROLE_PROFILES[initialRole].email);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const activeProfile = ROLE_PROFILES[role];

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      if (authTimerRef.current) window.clearTimeout(authTimerRef.current);
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      if (demoFillTimerRef.current) window.clearTimeout(demoFillTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!forgotModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setForgotModalOpen(false);
        setForgotSubmitted(false);
        setRecoveryError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [forgotModalOpen]);

  // Derive the character animation state from real form interactions.
  // Validation/auth errors fire as smooth one-shot reactions via errorTriggerCount + errorKind
  // so characters never shake continuously while an error message stays visible.
  const characterMood: CharacterMood = (() => {
    if (isSuccess) return 'success';
    if (isLoading) return 'submitting';
    if (showPassword) return 'passwordVisible';
    if (lastPasswordVisibilityAction === 'hidden' && focusedField !== 'email') {
      return 'idle';
    }
    if (focusedField === 'password') {
      return 'passwordFocus';
    }
    if (focusedField === 'email') {
      return isTypingEmail ? 'emailTyping' : 'emailFocus';
    }
    return 'idle';
  })();

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || focusedField !== null || showPassword || isLoading || isSuccess) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    setPointerOffset({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny))
    });
  };

  const handleStagePointerLeave = () => {
    setPointerOffset({ x: 0, y: 0 });
  };

  const triggerErrorReaction = (kind: ErrorReactionKind, message: string) => {
    setFormError(message);
    setErrorKind(kind);
    setErrorTriggerCount((prev) => prev + 1);
  };

  const handleRoleSelect = (nextRole: UserRole) => {
    setRole(nextRole);
    setLoginRole(nextRole);
    const wasUsingDemoEmail = ROLE_ORDER.some((r) => ROLE_PROFILES[r].email === email.trim());
    if (wasUsingDemoEmail) {
      setEmail(ROLE_PROFILES[nextRole].email);
      setPassword(ROLE_PROFILES[nextRole].demoPassword);
    }
    setRecoveryEmail(ROLE_PROFILES[nextRole].email);
    setFormError(null);
    setErrorKind(null);
    setDemoFilled(false);
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (demoFilled) setDemoFilled(false);
    if (formError) {
      setFormError(null);
      setErrorKind(null);
    }
    setIsTypingEmail(true);
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      setIsTypingEmail(false);
    }, 650);
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword((prev) => {
      const next = !prev;
      setLastPasswordVisibilityAction(next ? 'visible' : 'hidden');
      return next;
    });
  };

  const completeLoginWithCelebration = (targetRole: UserRole) => {
    setIsSuccess(true);
    successTimerRef.current = window.setTimeout(() => {
      try {
        loginAs(targetRole);
      } catch {
        setIsSuccess(false);
        setIsLoading(false);
        triggerErrorReaction('authFailed', 'Authentication failed. Please check your credentials and try again.');
        return;
      }
      setIsLoading(false);
    }, 360);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      triggerErrorReaction('emailEmpty', 'Enter a valid work email address to continue.');
      return;
    }
    if (!trimmedEmail.includes('@')) {
      triggerErrorReaction('emailInvalid', 'Enter a valid work email address to continue.');
      return;
    }
    if (!password.trim()) {
      triggerErrorReaction('passwordEmpty', 'Enter your password to sign in.');
      return;
    }
    setFormError(null);
    setErrorKind(null);
    setIsLoading(true);
    authTimerRef.current = window.setTimeout(() => {
      completeLoginWithCelebration(role);
    }, 220);
  };

  const handleFillDemoCredentials = () => {
    if (isLoading || isSuccess) return;
    setEmail(activeProfile.email);
    setPassword(activeProfile.demoPassword);
    setFormError(null);
    setErrorKind(null);
    setDemoFilled(true);
    if (demoFillTimerRef.current) window.clearTimeout(demoFillTimerRef.current);
    demoFillTimerRef.current = window.setTimeout(() => {
      setDemoFilled(false);
    }, 1800);
  };

  const openForgotModal = () => {
    setRecoveryEmail(email || activeProfile.email);
    setRecoveryError(null);
    setForgotSubmitted(false);
    setForgotModalOpen(true);
  };

  const handleRecoverySubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = recoveryEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setRecoveryError('Enter a valid work email address.');
      return;
    }
    setRecoveryError(null);
    setForgotSubmitted(true);
  };

  const isPasswordHighlighted = focusedField === 'password' || showPassword;

  return (
    <div
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      className="w-screen min-h-dvh h-dvh lg:overflow-hidden overflow-y-auto overflow-x-hidden flex flex-col lg:flex-row bg-[var(--login-stage-bg)]"
    >
      {/* LEFT PANEL (~55%) — Full-Height Stage with Large Interactive Characters */}
      <section
        aria-label="Interactive welcome illustration"
        className="relative w-full lg:w-[55%] lg:h-dvh flex flex-col justify-between bg-[var(--login-stage-bg)] px-[clamp(16px,3vw,44px)] pt-[clamp(14px,2.5vh,30px)] pb-[clamp(12px,2.5vh,28px)] overflow-hidden shrink-0"
      >
        {/* Top Utility Row — Go Back to Landing Page + Workspace Context */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-theme-secondary hover:text-theme-ink bg-white/75 hover:bg-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] border border-black/[0.08] dark:border-white/12 shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" aria-hidden="true" />
              <span>Go Back</span>
            </button>

            <div className="lg:hidden">
              <Logo size="md" />
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-theme-muted truncate">
              <span className="font-medium text-theme-ink">{activeProfile.label} Workspace</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeProfile.businessUnit}</span>
            </div>
          </div>

          <div className="lg:hidden flex items-center gap-1.5 shrink-0">
            <ThemeCustomizer variant="login" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-theme-secondary hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Enlarged Animated Characters Stage (Visually Centered in Left Panel) */}
        <div className="flex-1 flex items-center justify-center min-h-0 py-1 lg:py-4">
          <div className="w-[clamp(260px,74vw,380px)] h-[clamp(210px,32dvh,300px)] lg:w-[min(88%,650px)] lg:h-[min(76dvh,590px)] flex items-center justify-center">
            <AnimatedCharacters
              mood={characterMood}
              emailLength={email.length}
              pointerOffset={pointerOffset}
              errorKind={errorKind}
              errorTriggerCount={errorTriggerCount}
            />
          </div>
        </div>
      </section>

      {/* RIGHT PANEL (~45%) — Full-Height Backdrop with Centered Glassmorphism Login Card */}
      <main className="relative w-full lg:w-[45%] lg:h-dvh bg-[var(--login-panel-bg)] flex flex-col justify-between items-center px-[clamp(18px,3.2vw,44px)] py-[clamp(14px,2vh,26px)] lg:overflow-hidden">
        {/* Ambient Glow Layer Behind the Glass Card (Dynamically adapts to active theme) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute -top-16 -right-14 w-[320px] h-[320px] rounded-full blur-[84px]"
            style={{ backgroundColor: 'var(--login-glow-1)' }}
          />
          <div
            className="absolute -bottom-20 -left-16 w-[340px] h-[340px] rounded-full blur-[90px]"
            style={{ backgroundColor: 'var(--login-glow-2)' }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full blur-[96px]"
            style={{ backgroundColor: 'var(--login-glow-3)' }}
          />
        </div>

        {/* Subtle Appearance Controls (Top-Right on Desktop) */}
        <div className="hidden lg:flex items-center gap-2 absolute top-5 right-5 z-20">
          <ThemeCustomizer variant="login" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-theme-secondary hover:text-theme-ink bg-white/65 hover:bg-white/90 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] border border-white/80 dark:border-white/12 backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Centered Premium Glassmorphism Card */}
        <div
          className="relative z-10 w-full max-w-[468px] my-auto rounded-[24px] backdrop-blur-[24px] border px-[clamp(22px,2.8vw,38px)] py-[clamp(18px,2.5vh,30px)]"
          style={{
            backgroundColor: 'var(--login-card-bg)',
            borderColor: 'var(--login-card-border)',
            boxShadow: 'var(--login-card-shadow)'
          }}
        >
          <div className="w-full flex flex-col gap-[clamp(10px,1.65vh,18px)]">
            {/* Top Brand Emblem & Welcome Heading */}
            <div className="flex flex-col items-center text-center gap-[clamp(3px,0.8vh,8px)]">
              <div className="hidden lg:block mb-0.5">
                <Logo size="md" />
              </div>
              <h1 className="font-display text-[clamp(1.45rem,2.4vh,1.9rem)] font-bold tracking-tight text-theme-ink leading-tight text-balance">
                Welcome back!
              </h1>
              <p className="text-[13px] text-theme-muted">
                Please enter your details
              </p>
            </div>

            {/* Existing ATS Role Selector (Compact Segmented Control) */}
            <div className="space-y-1">
              <div
                role="tablist"
                aria-label="Workspace role"
                className="grid grid-cols-3 gap-1 p-1 rounded-full bg-black/[0.045] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.10]"
              >
                {ROLE_ORDER.map((r) => {
                  const item = ROLE_PROFILES[r];
                  const isActive = role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleRoleSelect(r)}
                      style={
                        isActive
                          ? {
                              backgroundColor: 'var(--theme-tab-active-bg)',
                              backgroundImage: 'var(--theme-tab-active-gradient)',
                              color: 'var(--theme-tab-active-text)',
                              boxShadow: 'var(--theme-tab-active-shadow)'
                            }
                          : undefined
                      }
                      className={`min-h-[32px] px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary ${
                        isActive
                          ? ''
                          : 'text-theme-secondary hover:text-theme-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-center text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                <span className="font-medium text-[#111827] dark:text-slate-200">{activeProfile.userName}</span>
                {' · '}
                <span>{activeProfile.userTitle}</span>
              </p>
            </div>

            {/* Inline Validation / Auth Error */}
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 px-3 py-2 rounded-xl bg-red-50/90 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            {/* Minimalist Underline Form */}
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[clamp(10px,1.55vh,16px)]">
              {/* Email Input */}
              <div className="space-y-0.5">
                <label
                  htmlFor="login-email"
                  className={`block text-[11px] font-medium transition-colors duration-150 ${
                    focusedField === 'email'
                      ? 'text-[#111827] dark:text-white'
                      : 'text-[#475569] dark:text-slate-400'
                  }`}
                >
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onFocus={() => {
                    setFocusedField('email');
                    setLastPasswordVisibilityAction(null);
                  }}
                  onBlur={() => {
                    setFocusedField((prev) => (prev === 'email' ? null : prev));
                    setIsTypingEmail(false);
                  }}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="w-full h-[clamp(35px,4.5vh,40px)] bg-transparent border-0 border-b border-slate-300/90 dark:border-slate-600/80 focus:border-[#111827] dark:focus:border-[#6D56FF] text-[14px] text-[#111827] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-slate-500 focus:outline-none transition-colors duration-150"
                />
              </div>

              {/* Password Input with Visibility Toggle */}
              <div className="space-y-0.5">
                <label
                  htmlFor="login-password"
                  className={`block text-[11px] font-medium transition-colors duration-150 ${
                    isPasswordHighlighted
                      ? 'text-[#E8662A] dark:text-orange-400'
                      : 'text-[#475569] dark:text-slate-400'
                  }`}
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onFocus={() => {
                      setFocusedField('password');
                      setLastPasswordVisibilityAction(null);
                    }}
                    onBlur={() => setFocusedField((prev) => (prev === 'password' ? null : prev))}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (formError) {
                        setFormError(null);
                        setErrorKind(null);
                      }
                    }}
                    placeholder="Enter your password"
                    required
                    className={`w-full h-[clamp(35px,4.5vh,40px)] pr-10 bg-transparent border-0 border-b text-[14px] text-[#111827] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-slate-500 focus:outline-none transition-colors duration-150 ${
                      isPasswordHighlighted
                        ? 'border-[#E8662A] dark:border-orange-400'
                        : 'border-slate-300/90 dark:border-slate-600/80 focus:border-[#E8662A]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleTogglePasswordVisibility}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#111827] dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary"
                  >
                    {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password Row */}
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-[11.5px] text-[#334155] dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-600 accent-theme-primary focus:ring-theme-primary cursor-pointer"
                  />
                  <span>Remember for 30 days</span>
                </label>

                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-[11.5px] font-medium text-[#64748B] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary rounded"
                >
                  Forgot password?
                </button>
              </div>

              {/* Primary Log In Button (Follows active theme primary gradient & shadow) */}
              <div className="pt-0.5">
                <button
                  type="submit"
                  disabled={isLoading || isSuccess}
                  className="btn-theme-action w-full h-[clamp(40px,5.2vh,44px)] px-5 rounded-full active:scale-[0.99] disabled:opacity-65 text-[var(--theme-action-text)] text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  {isSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                      <span>Welcome back!</span>
                    </>
                  ) : isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Log In</span>
                  )}
                </button>
              </div>
            </form>

            {/* Demo Credentials Autofill Option */}
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                disabled={isLoading || isSuccess}
                onClick={handleFillDemoCredentials}
                className="w-full h-[clamp(37px,4.8vh,42px)] px-4 rounded-full bg-white/70 hover:bg-white/95 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-theme disabled:opacity-60 text-[13px] font-semibold text-theme-ink transition-colors duration-150 flex items-center justify-center gap-2 shadow-[0_1px_3px_rgba(15,23,42,0.04)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary whitespace-nowrap"
              >
                {demoFilled ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    <span>Demo Credentials Filled</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 text-theme-primary shrink-0" aria-hidden="true" />
                    <span>Fill Demo Credentials ({activeProfile.label})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Footer Below Glass Card */}
        <footer className="relative z-10 pt-2 text-center text-[11px] text-[#64748B] dark:text-slate-400 shrink-0">
          Need access? Contact your Talent Operations administrator.
        </footer>
      </main>

      {/* Preserved Password Recovery Modal */}
      {forgotModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-password-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setForgotModalOpen(false);
              setForgotSubmitted(false);
              setRecoveryError(null);
            }
          }}
        >
          <div className="w-full max-w-md bg-theme-surface border border-theme rounded-[20px] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3
                id="reset-password-title"
                className="font-display text-base font-semibold text-[#111827] dark:text-white"
              >
                Reset password
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setForgotModalOpen(false);
                  setForgotSubmitted(false);
                  setRecoveryError(null);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {forgotSubmitted ? (
              <div className="py-2 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[#111827] dark:text-white">
                      Recovery link sent
                    </p>
                    <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                      Password reset instructions have been dispatched to{' '}
                      <span className="font-medium text-[#111827] dark:text-slate-200">
                        {recoveryEmail}
                      </span>
                      .
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForgotModalOpen(false);
                    setForgotSubmitted(false);
                  }}
                  className="btn-theme-action w-full h-10 px-4 rounded-full text-xs font-semibold cursor-pointer"
                >
                  Return to sign in
                </button>
              </div>
            ) : (
              <form onSubmit={handleRecoverySubmit} noValidate className="space-y-4">
                <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                  Enter the work email associated with your workspace account and we will send a recovery link.
                </p>

                {recoveryError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{recoveryError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="recovery-email"
                    className="block text-xs font-medium text-[#111827] dark:text-slate-300"
                  >
                    Work email
                  </label>
                  <input
                    id="recovery-email"
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => {
                      setRecoveryEmail(e.target.value);
                      if (recoveryError) setRecoveryError(null);
                    }}
                    placeholder="name@company.com"
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-sm text-[#111827] dark:text-white focus:outline-none focus:border-theme-primary focus:ring-2 focus:ring-[var(--theme-primary-ring)]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotModalOpen(false);
                      setRecoveryError(null);
                    }}
                    className="h-10 px-4 rounded-full border border-[#E2E8F0] dark:border-slate-700 text-xs font-medium text-[#475569] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-theme-action h-10 px-4 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    Send recovery link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
