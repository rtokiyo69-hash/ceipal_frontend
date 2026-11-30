import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BarChart3, Briefcase, Calendar, Cpu, TrendingUp } from 'lucide-react';
import {
  INITIAL_APPLICANTS,
  INITIAL_INTERVIEWS,
  INITIAL_JOBS,
  INITIAL_PLACEMENTS,
  INITIAL_SUBMISSIONS
} from '../../services/mockData';

export const AnalyticsSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const analytics = useMemo(() => {
    const cleanApplicants = INITIAL_APPLICANTS.filter(
      (a) => !a.name.toLowerCase().includes('dummy') && a.name.toLowerCase() !== 'demo user'
    );
    const cleanJobs = INITIAL_JOBS.filter(
      (j) => !j.title.toLowerCase().includes('demo job test')
    );

    const stageOrder = ['New', 'Screening', 'Submitted', 'Interview', 'Selected'];
    const pipelineDistribution = stageOrder.map((stage) => {
      const count = cleanApplicants.filter((a) => a.status === stage).length;
      const pct = cleanApplicants.length ? Math.round((count / cleanApplicants.length) * 100) : 0;
      return { stage, count, pct };
    });

    const avgMatchScore = cleanApplicants.length
      ? Math.round(
          cleanApplicants.reduce((sum, item) => sum + (item.matchScore || 0), 0) /
            cleanApplicants.length
        )
      : 0;

    const highMatchCount = cleanApplicants.filter((a) => (a.matchScore || 0) >= 90).length;

    const vmsCounts = cleanJobs.reduce<Record<string, number>>((acc, job) => {
      const channel = job.vmsName || 'Direct Requisition';
      acc[channel] = (acc[channel] || 0) + 1;
      return acc;
    }, {});

    const scheduledInterviews = INITIAL_INTERVIEWS.filter((i) => i.status === 'Scheduled').length;
    const completedInterviews = INITIAL_INTERVIEWS.filter((i) => i.status === 'Completed').length;

    const avgMargin = INITIAL_PLACEMENTS.length
      ? (
          INITIAL_PLACEMENTS.reduce((sum, p) => sum + p.margin, 0) / INITIAL_PLACEMENTS.length
        ).toFixed(1)
      : '0.0';

    return {
      cleanApplicants,
      cleanJobs,
      pipelineDistribution,
      avgMatchScore,
      highMatchCount,
      vmsChannels: Object.entries(vmsCounts),
      scheduledInterviews,
      completedInterviews,
      avgMargin,
      submissionsCount: INITIAL_SUBMISSIONS.filter((s) => s.applicantName.toLowerCase() !== 'demo user').length
    };
  }, []);

  return (
    <section
      id="analytics"
      className="relative py-24 sm:py-28 px-5 sm:px-8 bg-[var(--landing-light-alt)] text-[var(--landing-light-ink)] overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[var(--landing-accent-deep)]">
              Analytics &amp; Intelligence
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[var(--landing-light-ink)] leading-[1.12] text-balance">
              Operational Visibility Across Every Pipeline Stage.
            </h2>
            <p className="text-[15px] sm:text-base text-[#475569] leading-relaxed">
              Track candidate funnel progression, AI skill alignment, requisition intake channels, interview activity, and active placement margins directly from your workspace data.
            </p>
          </div>
          <div className="text-xs text-[#64748B] font-medium">
            Sample workspace dataset · Live views update with your team activity
          </div>
        </div>

        {/* Asymmetric Enterprise Analytics Bento Grid */}
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Card 1: Recruitment Pipeline Distribution (7 Cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 p-6 sm:p-7 rounded-[20px] bg-[#FFFFFF] border border-[var(--landing-light-border)] shadow-[0_14px_34px_-18px_rgba(7,11,25,0.12)] flex flex-col justify-between gap-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[var(--landing-light-ink)]">
                  Recruitment Pipeline Distribution
                </h3>
                <p className="text-xs text-[#64748B]">
                  Active candidate distribution across standardized hiring stages
                </p>
              </div>
              <div className="w-9 h-9 rounded-[11px] bg-[var(--landing-light-muted)] text-[var(--landing-accent-deep)] flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-4">
              {analytics.pipelineDistribution.map((row) => (
                <div key={row.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E293B]">{row.stage}</span>
                    <span className="font-mono text-[#475569] tabular-nums">
                      {row.count} {row.count === 1 ? 'candidate' : 'candidates'} · {row.pct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--landing-light-muted)] overflow-hidden">
                    <motion.div
                      initial={prefersReducedMotion ? { width: `${Math.max(row.pct, 6)}%` } : { width: 0 }}
                      whileInView={{ width: `${Math.max(row.pct, 6)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full"
                      style={{ background: 'var(--landing-cta-gradient)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 2: Candidate Matching Overview (5 Cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : 0.08 }}
            className="lg:col-span-5 p-6 sm:p-7 rounded-[20px] bg-[var(--landing-frame-bg)] text-white border border-[var(--landing-card-dark-border)] shadow-[0_18px_40px_-16px_rgba(7,11,25,0.45)] flex flex-col justify-between gap-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Candidate Matching Overview</h3>
                <p className="text-xs text-[var(--landing-muted-dark)]">
                  AI skill-vector relevance across indexed candidate profiles
                </p>
              </div>
              <div
                className="w-9 h-9 rounded-[11px] border text-[var(--landing-accent-soft)] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--landing-accent) 24%, transparent)',
                  borderColor: 'color-mix(in srgb, var(--landing-accent-bright) 45%, transparent)'
                }}
              >
                <Cpu className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 py-2 border-y border-white/10">
              <div>
                <div className="text-[11px] text-[var(--landing-muted-dark)]">Average Match Index</div>
                <div className="mt-1 font-mono text-3xl font-bold text-white tabular-nums">
                  {analytics.avgMatchScore}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--landing-muted-dark)]">Top-Tier Matches (90%+)</div>
                <div className="mt-1 font-mono text-3xl font-bold text-[var(--landing-accent-soft)] tabular-nums">
                  {analytics.highMatchCount}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {analytics.cleanApplicants.slice(0, 3).map((candidate) => (
                <div
                  key={candidate.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{candidate.name}</div>
                    <div className="text-[11px] text-[var(--landing-muted-dark)] truncate">
                      {candidate.currentDesignation}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[var(--landing-accent-soft)] tabular-nums shrink-0">
                    {candidate.matchScore}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 3: Requisition Status & VMS Channels (4 Cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : 0.1 }}
            className="lg:col-span-4 p-6 rounded-[20px] bg-[#FFFFFF] border border-[var(--landing-light-border)] shadow-[0_14px_34px_-18px_rgba(7,11,25,0.1)] space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--landing-light-ink)]">Requisition Status</h3>
                <p className="text-xs text-[#64748B] mt-0.5">Open job orders by intake source</p>
              </div>
              <div className="w-8 h-8 rounded-[10px] bg-[var(--landing-light-muted)] text-[var(--landing-accent-deep)] flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>

            <div className="divide-y divide-[var(--landing-light-border)]/70">
              {analytics.vmsChannels.map(([channel, count]) => (
                <div key={channel} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1E293B]">{channel}</span>
                  <span className="font-mono font-semibold text-[var(--landing-accent-deep)] tabular-nums">
                    {count} active
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 4: Interview Activity (4 Cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : 0.14 }}
            className="lg:col-span-4 p-6 rounded-[20px] bg-[#FFFFFF] border border-[var(--landing-light-border)] shadow-[0_14px_34px_-18px_rgba(7,11,25,0.1)] space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--landing-light-ink)]">Interview Activity</h3>
                <p className="text-xs text-[#64748B] mt-0.5">Panel coordination &amp; submissions</p>
              </div>
              <div className="w-8 h-8 rounded-[10px] bg-[var(--landing-light-muted)] text-[var(--landing-accent-deep)] flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-[12px] bg-[var(--landing-light-bg)] border border-[var(--landing-light-border)]">
                <div className="font-mono text-xl font-bold text-[var(--landing-light-ink)] tabular-nums">
                  {analytics.scheduledInterviews}
                </div>
                <div className="text-[11px] text-[#475569] mt-0.5">Scheduled</div>
              </div>
              <div className="p-3 rounded-[12px] bg-[var(--landing-light-bg)] border border-[var(--landing-light-border)]">
                <div className="font-mono text-xl font-bold text-[var(--landing-light-ink)] tabular-nums">
                  {analytics.completedInterviews}
                </div>
                <div className="text-[11px] text-[#475569] mt-0.5">Completed</div>
              </div>
              <div className="p-3 rounded-[12px] bg-[var(--landing-light-bg)] border border-[var(--landing-light-border)]">
                <div className="font-mono text-xl font-bold text-[var(--landing-accent-deep)] tabular-nums">
                  {analytics.submissionsCount}
                </div>
                <div className="text-[11px] text-[#475569] mt-0.5">Submitted</div>
              </div>
            </div>
          </motion.div>

          {/* Card 5: Placement Performance (4 Cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : 0.18 }}
            className="lg:col-span-4 p-6 rounded-[20px] bg-[#FFFFFF] border border-[var(--landing-light-border)] shadow-[0_14px_34px_-18px_rgba(7,11,25,0.1)] space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--landing-light-ink)]">Placement Performance</h3>
                <p className="text-xs text-[#64748B] mt-0.5">Active bill-to-pay spread tracking</p>
              </div>
              <div className="w-8 h-8 rounded-[10px] bg-[var(--landing-light-muted)] text-[var(--landing-accent-deep)] flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[11px] text-[#64748B]">Average Gross Margin</div>
                <div className="font-mono text-2xl font-bold text-[var(--landing-accent-deep)] tabular-nums">
                  {analytics.avgMargin}%
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#64748B]">Tracked Placements</div>
                <div className="font-mono text-lg font-bold text-[var(--landing-light-ink)] tabular-nums">
                  {INITIAL_PLACEMENTS.length} active
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--landing-light-border)]/70 space-y-1.5 text-[11px] text-[#475569]">
              {INITIAL_PLACEMENTS.slice(0, 2).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-[#1E293B]">{p.client}</span>
                  <span className="font-mono tabular-nums text-[var(--landing-accent-deep)] shrink-0">
                    ${p.billRate}/hr · {p.margin}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
