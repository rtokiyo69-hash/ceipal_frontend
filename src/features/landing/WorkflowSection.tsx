import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Briefcase,
  Calendar,
  Check,
  Filter,
  Search,
  Send,
  UserCheck
} from 'lucide-react';

interface WorkflowSectionProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Requisition',
    icon: Briefcase,
    summary: 'Intake job orders with client rate cards, VMS sync, required skills, and recruiter assignments.',
    detail: 'Requisition code generation, priority routing, and approval workflows.'
  },
  {
    step: '02',
    title: 'Sourcing',
    icon: Search,
    summary: 'Capture resumes across career portals, job boards, vendor feeds, and boolean talent search.',
    detail: 'Structured resume parsing indexes skills, location, and experience automatically.'
  },
  {
    step: '03',
    title: 'Screening',
    icon: Filter,
    summary: 'Evaluate candidate alignment against requisition criteria with AI skill-match scoring.',
    detail: 'Recruiter notes, document verification, and shortlist readiness.'
  },
  {
    step: '04',
    title: 'Interview',
    icon: Calendar,
    summary: 'Coordinate technical screens and hiring-manager panels with structured feedback logs.',
    detail: 'Calendar sync, panel tracking, and round-by-round evaluation.'
  },
  {
    step: '05',
    title: 'Submission',
    icon: Send,
    summary: 'Assemble client submission packages with manager approval and transparent bill/pay rates.',
    detail: 'Full audit trail from internal review to client hiring manager review.'
  },
  {
    step: '06',
    title: 'Placement',
    icon: UserCheck,
    summary: 'Finalize contract or permanent onboarding with live margin tracking and start-date records.',
    detail: 'Automated contract duration tracking and client account portfolio updates.'
  }
];

export const WorkflowSection: React.FC<WorkflowSectionProps> = ({ scrollContainerRef }) => {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollStage, setScrollStage] = useState(0);
  const [manualStage, setManualStage] = useState<number | null>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let rafId = 0;

    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const containerRect = container.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      const viewHeight = containerRect.height || window.innerHeight;
      // Map scroll traversal of this section cleanly to 0..1
      const start = viewHeight * 0.82;
      const end = viewHeight * 0.16;
      const raw = (start - rect.top) / (start - end + rect.height * 0.42);
      const clamped = Math.max(0, Math.min(1, raw));
      const idx = Math.min(WORKFLOW_STAGES.length - 1, Math.floor(clamped * WORKFLOW_STAGES.length));
      setScrollStage(idx);
    };

    const onScroll = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    container.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [scrollContainerRef]);

  const activeIndex = manualStage !== null ? manualStage : scrollStage;
  const lineProgressPct = (activeIndex / (WORKFLOW_STAGES.length - 1)) * 100;

  return (
    <section
      ref={sectionRef}
      id="workflow"
      className="relative py-24 sm:py-30 px-5 sm:px-8 text-white overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, var(--landing-workflow-start) 0%, var(--landing-workflow-mid) 52%, var(--landing-workflow-end) 100%)'
      }}
    >
      {/* Atmospheric Theme Glow Behind Workflow Track */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[340px] rounded-full blur-[72px]"
        style={{ background: 'radial-gradient(ellipse at center, var(--landing-glow-b) 0%, var(--landing-glow-a) 48%, transparent 75%)' }}
      />

      <div className="relative max-w-[1200px] mx-auto space-y-14">
        {/* Section Header */}
        <div className="max-w-2xl space-y-3.5">
          <p className="text-xs font-semibold tracking-wider text-[var(--landing-accent-soft)]">
            Connected Recruitment Lifecycle
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-white leading-[1.12] text-balance">
            From Open Requisition to Confirmed Placement.
          </h2>
          <p className="text-[15px] sm:text-base text-[var(--landing-muted-dark)] leading-relaxed">
            Every hiring stage stays connected in one continuous operational flow—eliminating handoff gaps between recruiters, hiring managers, and staffing vendors.
          </p>
        </div>

        {/* Desktop Animated Progress Rail */}
        <div className="hidden lg:block relative px-8">
          <div className="relative h-[2px] w-full bg-white/12 rounded-full overflow-hidden">
            <motion.div
              className="h-full"
              style={{
                background: 'var(--landing-cta-gradient)',
                boxShadow: '0 0 16px var(--landing-glow-b)'
              }}
              animate={{ width: `${lineProgressPct}%` }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          <div className="grid grid-cols-6 -mt-[11px]">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const isCompleted = idx < activeIndex;
              const isCurrent = idx === activeIndex;
              return (
                <div key={stage.step} className="flex flex-col items-start">
                  <button
                    type="button"
                    onClick={() => setManualStage(idx)}
                    aria-label={`Inspect ${stage.title} stage`}
                    style={
                      isCurrent
                        ? {
                            backgroundColor: 'var(--landing-accent)',
                            borderColor: 'var(--landing-accent-soft)',
                            boxShadow: '0 0 18px var(--landing-glow-b)'
                          }
                        : isCompleted
                          ? {
                              backgroundColor: 'var(--landing-accent-deep)',
                              borderColor: 'var(--landing-accent-bright)'
                            }
                          : undefined
                    }
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300 cursor-pointer ${
                      isCurrent
                        ? 'scale-110'
                        : isCompleted
                          ? ''
                          : 'bg-[var(--landing-workflow-start)] border-white/25 hover:border-[var(--landing-accent-soft)]'
                    }`}
                  >
                    {isCompleted && <Check className="w-3 h-3 text-white" strokeWidth={2.8} />}
                    {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Connected 6-Stage Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {WORKFLOW_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx < activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <motion.button
                key={stage.step}
                type="button"
                onClick={() => setManualStage(idx)}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : idx * 0.06 }}
                style={
                  isCurrent
                    ? {
                        backgroundColor: 'var(--landing-card-dark-hover)',
                        borderColor: 'var(--landing-accent-bright)',
                        boxShadow: '0 18px 42px rgba(1,1,9,0.5), 0 0 28px var(--landing-glow-b)'
                      }
                    : undefined
                }
                className={`group text-left p-5 rounded-[18px] border transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer backdrop-blur-md ${
                  isCurrent
                    ? '-translate-y-1'
                    : isCompleted
                      ? 'bg-[rgba(255,255,255,0.045)] border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-bright)]'
                      : 'bg-[rgba(255,255,255,0.025)] border-white/10 hover:border-white/25'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div
                      style={
                        isCurrent
                          ? {
                              backgroundColor: 'var(--landing-accent)',
                              borderColor: 'var(--landing-accent-soft)'
                            }
                          : isCompleted
                            ? {
                                backgroundColor: 'color-mix(in srgb, var(--landing-accent) 26%, transparent)',
                                borderColor: 'color-mix(in srgb, var(--landing-accent-bright) 48%, transparent)'
                              }
                            : undefined
                      }
                      className={`w-9 h-9 rounded-[11px] flex items-center justify-center border transition-colors ${
                        isCurrent
                          ? 'text-white'
                          : isCompleted
                            ? 'text-[var(--landing-accent-soft)]'
                            : 'bg-white/[0.04] border-white/12 text-[var(--landing-muted-dark)]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-[11px] text-[var(--landing-accent-soft)] tabular-nums flex items-center gap-1">
                      {isCompleted && <Check className="w-3 h-3 text-[var(--landing-accent-soft)]" />}
                      {stage.step}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-white tracking-tight">
                      {stage.title}
                    </h3>
                    <p className="text-xs text-[var(--landing-muted-dark)] leading-relaxed">
                      {stage.summary}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.08] text-[11px] text-[var(--landing-accent-soft)]/90 leading-snug">
                  {stage.detail}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
