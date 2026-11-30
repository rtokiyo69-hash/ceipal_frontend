import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Cpu,
  Menu,
  Search,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { Logo } from '../../components/common/Logo';
import { ThemeCustomizer } from '../../components/common/ThemeCustomizer';
import { HeroEcosystem3D } from './HeroEcosystem3D';
import { ProductShowcaseSection } from './ProductShowcaseSection';
import { WorkflowSection } from './WorkflowSection';
import { AnalyticsSection } from './AnalyticsSection';

const CAPABILITIES = [
  {
    number: '01',
    title: 'Applicant Tracking',
    icon: Users,
    description:
      'Centralize candidate profiles, structured resume parsing, document vaults, recruiter notes, and source attribution across your entire talent pool.'
  },
  {
    number: '02',
    title: 'Job & Requisition Management',
    icon: Briefcase,
    description:
      'Create, approve, and manage requisitions with client rate cards, requisition codes, priority routing, and VMS channel alignment.'
  },
  {
    number: '03',
    title: 'AI Candidate Matching',
    icon: Cpu,
    description:
      'Evaluate skill alignment and experience relevance between indexed candidate resumes and open job requisitions in real time.'
  },
  {
    number: '04',
    title: 'Vendor Management',
    icon: Building2,
    description:
      'Coordinate external staffing suppliers with compliance verification, candidate feed tracking, and transparent supplier performance visibility.'
  },
  {
    number: '05',
    title: 'Interview & Submission Management',
    icon: Calendar,
    description:
      'Run structured client submission approvals, coordinate multi-round technical and hiring-manager interviews, and capture panel feedback.'
  },
  {
    number: '06',
    title: 'Placement Operations',
    icon: UserCheck,
    description:
      'Manage contract and permanent placements with bill-rate and pay-rate spreads, gross margin tracking, and assignment duration records.'
  },
  {
    number: '07',
    title: 'Advanced Candidate Search',
    icon: Search,
    description:
      'Filter talent rapidly across primary skills, experience bands, locations, sources, and pipeline stages with instant recruiter lookup.'
  },
  {
    number: '08',
    title: 'Recruitment Analytics',
    icon: BarChart3,
    description:
      'Monitor funnel conversion, recruiter activity, active requisitions, interview throughput, and placement margins from one reporting hub.'
  }
];

const NAV_LINKS = [
  { label: 'Capabilities', id: 'capabilities' },
  { label: 'Platform', id: 'showcase' },
  { label: 'Workflow', id: 'workflow' },
  { label: 'Analytics', id: 'analytics' }
];

export const LandingPage: React.FC = () => {
  const { navigate, setLoginRole, isAuthenticated } = useAppStore();
  const prefersReducedMotion = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setScrolled(container.scrollTop > 20);
    };

    handleScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLoginClick = () => {
    navigate('login');
  };

  const handleStartDemo = (role: 'recruiter' | 'manager' | 'admin' = 'recruiter') => {
    setLoginRole(role);
    navigate(isAuthenticated ? 'dashboard' : 'login');
  };

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    setMobileMenuOpen(false);
    scrollContainerRef.current?.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  };

  return (
    <div
      ref={scrollContainerRef}
      className="h-dvh w-full overflow-y-auto overflow-x-hidden bg-[var(--landing-bg)] text-white selection:bg-[var(--landing-accent)] selection:text-white"
    >
      {/* =====================================================================
       * STICKY NAVIGATION BAR (3-Zone Top Bar Contract)
       * =================================================================== */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'backdrop-blur-xl border-b border-[var(--landing-card-dark-border)] shadow-[0_12px_36px_rgba(1,1,9,0.55)]'
            : 'backdrop-blur-md border-b border-white/[0.06]'
        }`}
        style={{
          backgroundColor: scrolled ? 'var(--landing-header-bg)' : 'var(--landing-header-top)'
        }}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="ATS Platform Home"
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-bright)] rounded-lg"
          >
            <Logo size="md" tone="landing" />
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--landing-muted-dark)]"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="relative py-1 hover:text-white transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[var(--landing-accent-bright)] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Theme Customizer + Existing Login / Workspace Action */}
          <div className="hidden md:flex items-center gap-3.5 shrink-0">
            <ThemeCustomizer variant="landing" />
            <button
              type="button"
              onClick={handleLoginClick}
              className="text-sm font-medium text-[var(--landing-muted-dark)] hover:text-white transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-bright)] rounded-lg px-2 py-1"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleStartDemo('recruiter')}
              style={{
                background: 'var(--landing-cta-gradient)',
                boxShadow: '0 8px 24px var(--landing-glow-b)'
              }}
              className="px-5 py-2.5 rounded-[11px] hover:brightness-110 text-white text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-soft)]"
            >
              Get Started
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeCustomizer variant="landing" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] text-[var(--landing-muted-dark)] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[var(--landing-bg)]/95 backdrop-blur-xl px-5 py-4 space-y-3">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="w-full text-left px-3 py-2.5 rounded-[10px] text-sm font-medium text-[var(--landing-muted-dark)] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center gap-3">
              <button
                type="button"
                onClick={handleLoginClick}
                className="flex-1 py-2.5 rounded-[10px] border border-white/15 text-sm font-semibold text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleStartDemo('recruiter')}
                style={{ background: 'var(--landing-cta-gradient)' }}
                className="flex-1 py-2.5 rounded-[10px] text-sm font-semibold text-white cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================================
       * SECTION 1 — CINEMATIC DARK HERO (Theme-Adaptive Atmospheric Lighting)
       * =================================================================== */}
      <section className="relative overflow-hidden bg-[var(--landing-bg)] pt-10 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28 px-5 sm:px-8">
        {/* Atmospheric Lighting & Subtle Architectural Grid */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-36 left-[12%] w-[560px] h-[420px] rounded-full blur-[72px]"
            style={{ background: 'radial-gradient(circle, var(--landing-glow-a) 0%, transparent 72%)' }}
          />
          <div
            className="absolute top-[10%] -right-24 w-[620px] h-[540px] rounded-full blur-[84px]"
            style={{ background: 'radial-gradient(circle, var(--landing-glow-b) 0%, transparent 72%)' }}
          />
          <div
            className="absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
              maskImage: 'radial-gradient(ellipse 75% 65% at 55% 40%, #000 10%, transparent 80%)',
              WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 55% 40%, #000 10%, transparent 80%)'
            }}
          />
        </div>

        <div className="relative max-w-[1200px] mx-auto grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Typography & Actions */}
          <div className="lg:col-span-6 space-y-7">
            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-[13px] font-semibold tracking-wider text-[var(--landing-accent-soft)]"
            >
              Enterprise ATS &amp; VMS Platform
            </motion.p>

            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.35rem,4.3vw,3.95rem)] font-bold tracking-tight leading-[1.06] text-white text-balance"
            >
              One{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, var(--landing-accent-bright), var(--landing-accent-soft), var(--landing-accent))'
                }}
              >
                Intelligent Platform.
              </span>{' '}
              Every{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, var(--landing-accent-soft), var(--landing-accent-bright))'
                }}
              >
                Recruitment Operation.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-[17px] text-[var(--landing-muted-dark)] leading-relaxed max-w-[52ch]"
            >
              Streamline talent acquisition, requisitions, candidate management, vendor collaboration, and placements through one connected ATS &amp; VMS platform.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pt-1 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => scrollToSection('showcase')}
                style={{
                  background: 'var(--landing-cta-gradient)',
                  boxShadow: '0 12px 34px var(--landing-glow-b)'
                }}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-[12px] hover:brightness-110 text-white text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-soft)]"
              >
                <span>Explore Platform</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => handleStartDemo('recruiter')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.09] border border-[var(--landing-card-dark-border)] hover:border-white/40 text-white text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-soft)]"
              >
                <span>Get Started</span>
              </button>
            </motion.div>

            {/* Clean Unboxed Role Workspace Shortcuts */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="pt-4 border-t border-white/[0.09] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--landing-muted-dark)]"
            >
              <span>Direct workspace access:</span>
              <button
                type="button"
                onClick={() => handleStartDemo('recruiter')}
                className="text-white hover:text-[var(--landing-accent-soft)] font-medium transition-colors cursor-pointer"
              >
                Recruiter
              </button>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <button
                type="button"
                onClick={() => handleStartDemo('manager')}
                className="text-white hover:text-[var(--landing-accent-soft)] font-medium transition-colors cursor-pointer"
              >
                Manager
              </button>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <button
                type="button"
                onClick={() => handleStartDemo('admin')}
                className="text-white hover:text-[var(--landing-accent-soft)] font-medium transition-colors cursor-pointer"
              >
                Admin
              </button>
            </motion.div>
          </div>

          {/* Right Column: Floating Isometric 3D Recruitment Ecosystem */}
          <div className="lg:col-span-6">
            <HeroEcosystem3D />
          </div>
        </div>
      </section>

      {/* =====================================================================
       * SECTION 2 — PLATFORM CAPABILITIES (Theme-Adaptive Deep Gradient)
       * =================================================================== */}
      <section
        id="capabilities"
        className="relative py-24 sm:py-28 px-5 sm:px-8 text-white overflow-hidden"
        style={{
          background:
            'linear-gradient(180deg, var(--landing-navy-start) 0%, var(--landing-navy-mid) 38%, var(--landing-navy-end) 100%)'
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent, var(--landing-accent-bright), transparent)',
            opacity: 0.38
          }}
        />

        <div className="relative max-w-[1200px] mx-auto space-y-14">
          {/* Heading */}
          <div className="max-w-2xl space-y-3.5">
            <p className="text-xs font-semibold tracking-wider text-[var(--landing-accent-soft)]">
              Platform Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-white leading-[1.12] text-balance">
              Everything Your Recruitment Team Needs. In One Place.
            </h2>
            <p className="text-[15px] sm:text-base text-[var(--landing-muted-dark)] leading-relaxed">
              Purpose-built operational modules engineered for staffing firms and enterprise talent teams running high-volume ATS and VMS workflows.
            </p>
          </div>

          {/* 8 Core Capability Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <motion.article
                  key={cap.title}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : idx * 0.04 }}
                  className="group p-6 rounded-[18px] bg-[var(--landing-card-dark)] hover:bg-[var(--landing-card-dark-hover)] border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-soft)]/50 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between gap-5 shadow-[0_14px_34px_rgba(1,1,9,0.28)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className="w-10 h-10 rounded-[12px] border flex items-center justify-center text-[var(--landing-accent-soft)] group-hover:bg-[var(--landing-accent)] group-hover:text-white transition-colors duration-200"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--landing-accent) 20%, transparent)',
                          borderColor: 'color-mix(in srgb, var(--landing-accent-bright) 42%, transparent)'
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs text-[var(--landing-accent-soft)]/75 tabular-nums">
                        {cap.number}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-[15px] font-bold text-white tracking-tight leading-snug">
                        {cap.title}
                      </h3>
                      <p className="text-[13px] text-[var(--landing-muted-dark)] leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
       * SECTION 3 — INTERACTIVE PRODUCT SHOWCASE (Light Neutral Transition)
       * =================================================================== */}
      <ProductShowcaseSection onOpenWorkspace={handleStartDemo} />

      {/* =====================================================================
       * SECTION 4 — RECRUITMENT WORKFLOW VISUALIZATION (Dark Blue)
       * =================================================================== */}
      <WorkflowSection scrollContainerRef={scrollContainerRef} />

      {/* =====================================================================
       * SECTION 5 — ANALYTICS & INTELLIGENCE (Light Professional)
       * =================================================================== */}
      <AnalyticsSection />

      {/* =====================================================================
       * SECTION 6 — FINAL CTA & FOOTER (Theme-Adaptive Atmospheric Horizon)
       * =================================================================== */}
      <section className="relative py-24 sm:py-28 px-5 sm:px-8 bg-[var(--landing-bg)] text-white overflow-hidden">
        {/* Atmospheric Horizon Glow */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[820px] h-[360px] rounded-full blur-[72px]"
            style={{ background: 'radial-gradient(ellipse at center, var(--landing-glow-b) 0%, var(--landing-glow-a) 45%, transparent 74%)' }}
          />
          <div
            className="absolute top-0 inset-x-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, var(--landing-accent), transparent)', opacity: 0.42 }}
          />
        </div>

        <div className="relative max-w-[820px] mx-auto text-center space-y-7">
          <p className="text-xs font-semibold tracking-wider text-[var(--landing-accent-soft)]">
            Unified Talent Operations
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-bold tracking-tight leading-[1.08] text-white text-balance">
            Bring Every Requisition, Candidate, and Vendor Into One Workspace.
          </h2>
          <p className="text-base text-[var(--landing-muted-dark)] leading-relaxed max-w-[54ch] mx-auto">
            Sign in to explore the live Recruiter, Manager, or Admin workspaces with integrated requisitions, candidate matching, interviews, and placement operations.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => handleStartDemo('recruiter')}
              style={{
                background: 'var(--landing-cta-gradient)',
                boxShadow: '0 12px 34px var(--landing-glow-b)'
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] hover:brightness-110 text-white text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleStartDemo('manager')}
              className="px-5 py-3.5 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.09] border border-[var(--landing-card-dark-border)] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Manager Workspace
            </button>

            <button
              type="button"
              onClick={() => handleStartDemo('admin')}
              className="px-5 py-3.5 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.09] border border-[var(--landing-card-dark-border)] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Admin Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Enterprise Footer */}
      <footer className="bg-[var(--landing-bg)] border-t border-white/[0.08] py-10 px-5 sm:px-8 text-xs text-[var(--landing-muted-dark)]">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <Logo size="md" tone="landing" />

          <div className="flex flex-wrap items-center justify-center gap-6">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleLoginClick}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          </div>

          <div className="text-white/45">
            © 2026 ATS Platform · Unified ATS &amp; VMS Operations
          </div>
        </div>
      </footer>
    </div>
  );
};
