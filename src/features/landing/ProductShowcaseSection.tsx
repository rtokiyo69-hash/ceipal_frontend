import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Calendar,
  CheckCircle2,
  Cpu,
  Kanban,
  LayoutDashboard,
  Users
} from 'lucide-react';
import {
  INITIAL_APPLICANTS,
  INITIAL_INTERVIEWS,
  INITIAL_JOBS,
  INITIAL_PLACEMENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_VENDORS
} from '../../services/mockData';

type ShowcaseTab =
  | 'dashboard'
  | 'candidates'
  | 'requisitions'
  | 'pipeline'
  | 'matching'
  | 'reports';

interface ProductShowcaseSectionProps {
  onOpenWorkspace: (role?: 'recruiter' | 'manager' | 'admin') => void;
}

const SHOWCASE_TABS: Array<{
  id: ShowcaseTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  summary: string;
}> = [
  {
    id: 'dashboard',
    label: 'Recruiter Dashboard',
    shortLabel: 'Dashboard',
    icon: LayoutDashboard,
    summary: 'Unified workspace view of active requisitions, candidate submissions, interviews, and placements.'
  },
  {
    id: 'candidates',
    label: 'Candidate Management',
    shortLabel: 'Candidates',
    icon: Users,
    summary: 'Structured applicant profiles with parsed skills, experience history, source tracking, and match scores.'
  },
  {
    id: 'requisitions',
    label: 'Requisition Workflow',
    shortLabel: 'Requisitions',
    icon: Briefcase,
    summary: 'End-to-end job order tracking with VMS channel sync, bill/pay rate cards, and recruiter ownership.'
  },
  {
    id: 'pipeline',
    label: 'Recruitment Pipeline',
    shortLabel: 'Pipeline',
    icon: Kanban,
    summary: 'Stage-by-stage progression across New, Screening, Submitted, Interview, and Selected milestones.'
  },
  {
    id: 'matching',
    label: 'AI Matching Interface',
    shortLabel: 'AI Matching',
    icon: Cpu,
    summary: 'Skill-level relevance scoring aligning candidate competencies directly against open job orders.'
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    shortLabel: 'Analytics',
    icon: BarChart3,
    summary: 'Real-time visibility into vendor output, interview throughput, and active placement spreads.'
  }
];

export const ProductShowcaseSection: React.FC<ProductShowcaseSectionProps> = ({ onOpenWorkspace }) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('dashboard');

  // Use authentic records from the real application dataset (filtering internal test rows)
  const cleanApplicants = useMemo(
    () =>
      INITIAL_APPLICANTS.filter(
        (a) =>
          !a.name.toLowerCase().includes('dummy') &&
          a.name.toLowerCase() !== 'demo user'
      ),
    []
  );

  const cleanJobs = useMemo(
    () =>
      INITIAL_JOBS.filter(
        (j) => !j.title.toLowerCase().includes('demo job test')
      ),
    []
  );

  const cleanSubmissions = useMemo(
    () => INITIAL_SUBMISSIONS.filter((s) => s.applicantName.toLowerCase() !== 'demo user'),
    []
  );

  const activeTabMeta = SHOWCASE_TABS.find((t) => t.id === activeTab) || SHOWCASE_TABS[0];

  const pipelineColumns = useMemo(() => {
    const stages = ['New', 'Screening', 'Submitted', 'Interview', 'Selected'];
    return stages.map((stage) => ({
      stage,
      items: cleanApplicants.filter((a) => a.status === stage).slice(0, 3)
    }));
  }, [cleanApplicants]);

  return (
    <section
      id="showcase"
      className="relative py-24 sm:py-28 px-5 sm:px-8 bg-[var(--landing-light-bg)] text-[var(--landing-light-ink)] overflow-hidden"
    >
      {/* Subtle architectural top transition line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, var(--landing-accent), transparent)', opacity: 0.28 }}
      />

      <div className="max-w-[1200px] mx-auto space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[var(--landing-accent-deep)]">
              Interactive Product Preview
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[var(--landing-light-ink)] leading-[1.12] text-balance">
              Explore Every Core Module Before You Sign In.
            </h2>
            <p className="text-[15px] sm:text-base text-[#475569] leading-relaxed">
              {activeTabMeta.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenWorkspace('recruiter')}
            style={{ background: 'var(--landing-cta-gradient)' }}
            className="self-start lg:self-end inline-flex items-center gap-2 px-5 py-2.5 rounded-[12px] hover:brightness-110 text-white text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Open Live Workspace</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Module Switcher Tabs */}
        <div
          role="tablist"
          aria-label="ATS and VMS product screens"
          className="flex items-center gap-1.5 p-1.5 rounded-[14px] bg-[var(--landing-light-muted)] border border-[var(--landing-light-border)] overflow-x-auto"
        >
          {SHOWCASE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-[10px] text-xs sm:text-[13px] font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[var(--landing-frame-bg)] text-white shadow-[0_4px_14px_rgba(7,11,25,0.18)]'
                    : 'text-[#334155] hover:text-[var(--landing-light-ink)] hover:bg-white/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Polished Desktop Product Frame with Subtle Architectural Depth */}
        <div className="relative">
          {/* Subtle underside aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -bottom-6 h-24 rounded-full blur-2xl"
            style={{ background: 'radial-gradient(ellipse at center, var(--landing-glow-b) 0%, transparent 72%)', opacity: 0.65 }}
          />

          <div className="relative rounded-[22px] bg-[var(--landing-frame-bg)] p-2 sm:p-2.5 shadow-[0_32px_80px_-20px_rgba(7,11,25,0.34)] border border-white/12">
            {/* Desktop Frame Window Chrome */}
            <div className="flex items-center justify-between px-4 py-2.5 text-xs text-[var(--landing-muted-dark)] border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="ml-2 font-medium text-white/90 whitespace-nowrap">
                  ATS Enterprise Workspace · {activeTabMeta.label}
                </span>
              </div>
              <span className="hidden sm:inline text-[11px] font-mono text-[var(--landing-accent-soft)]">
                Workspace Dataset View
              </span>
            </div>

            {/* Inner Workspace Canvas */}
            <div className="rounded-[15px] bg-[var(--landing-light-alt)] text-[var(--landing-light-ink)] overflow-hidden grid lg:grid-cols-12 min-h-[430px]">
              {/* Left Mini Sidebar Mirror */}
              <aside className="hidden lg:flex lg:col-span-3 flex-col justify-between bg-[var(--landing-frame-sidebar)] text-[var(--landing-muted-dark)] p-4 border-r border-white/[0.08]">
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 px-2">
                    <span
                      className="w-7 h-7 rounded-[8px] flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: 'var(--landing-cta-gradient)' }}
                    >
                      A
                    </span>
                    <span className="text-sm font-bold text-white tracking-tight">ATS Platform</span>
                  </div>

                  <div className="space-y-1">
                    {SHOWCASE_TABS.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          style={isActive ? { background: 'var(--landing-cta-gradient)' } : undefined}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'text-white'
                              : 'text-[var(--landing-muted-dark)] hover:text-white hover:bg-white/[0.06]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.08] px-2 space-y-1 text-[11px]">
                  <div className="font-medium text-white">Priya Sharma</div>
                  <div className="text-[var(--landing-muted-dark)]">Lead Technical Recruiter</div>
                </div>
              </aside>

              {/* Right Active Screen Preview */}
              <div className="lg:col-span-9 p-5 sm:p-6 bg-[var(--landing-light-alt)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    {/* TAB 1: RECRUITER DASHBOARD */}
                    {activeTab === 'dashboard' && (
                      <>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                          {[
                            { label: 'Active Requisitions', value: cleanJobs.length, sub: 'Open job orders' },
                            { label: 'Indexed Candidates', value: cleanApplicants.length, sub: 'In talent pool' },
                            { label: 'Active Interviews', value: INITIAL_INTERVIEWS.length, sub: 'Scheduled & logged' },
                            { label: 'Active Placements', value: INITIAL_PLACEMENTS.length, sub: 'Live contractors' }
                          ].map((kpi) => (
                            <div
                              key={kpi.label}
                              className="p-3.5 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0]"
                            >
                              <div className="text-[11px] font-medium text-[#64748B]">{kpi.label}</div>
                              <div className="mt-1 font-mono text-2xl font-bold text-[#070B19] tabular-nums">
                                {kpi.value}
                              </div>
                              <div className="text-[11px] text-[#475569] mt-0.5">{kpi.sub}</div>
                            </div>
                          ))}
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-bold text-[#070B19]">Priority Requisitions</h3>
                              <span className="text-[11px] text-[#64748B]">VMS Connected</span>
                            </div>
                            <div className="divide-y divide-[#EEF2F8]">
                              {cleanJobs.slice(0, 4).map((job) => (
                                <div key={job.id} className="py-2.5 flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-[#0B1226] truncate">
                                      {job.title}
                                    </div>
                                    <div className="text-[11px] text-[#64748B] truncate">
                                      {job.client} · {job.vmsName || 'Direct'}
                                    </div>
                                  </div>
                                  <span className="font-mono text-xs font-semibold text-[var(--landing-accent-deep)] tabular-nums shrink-0">
                                    ${job.billRate}/hr
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-bold text-[#070B19]">Upcoming Interviews</h3>
                              <Calendar className="w-3.5 h-3.5 text-[var(--landing-accent)]" />
                            </div>
                            <div className="divide-y divide-[#EEF2F8]">
                              {INITIAL_INTERVIEWS.map((interview) => (
                                <div key={interview.id} className="py-2.5 space-y-0.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-[#0B1226] truncate">
                                      {interview.applicantName}
                                    </span>
                                    <span className="font-mono text-[11px] text-[var(--landing-accent-deep)] tabular-nums shrink-0">
                                      {interview.date}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-[#64748B] truncate">
                                    {interview.type} · {interview.client}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* TAB 2: CANDIDATE MANAGEMENT */}
                    {activeTab === 'candidates' && (
                      <div className="rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                              <th className="py-3 px-4 font-semibold">Candidate</th>
                              <th className="py-3 px-4 font-semibold">Role &amp; Location</th>
                              <th className="py-3 px-4 font-semibold">Stage</th>
                              <th className="py-3 px-4 font-semibold">Source</th>
                              <th className="py-3 px-4 font-semibold text-right">Match</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EEF2F8]">
                            {cleanApplicants.slice(0, 6).map((applicant) => (
                              <tr key={applicant.id} className="hover:bg-[#F8FAFF] transition-colors">
                                <td className="py-3 px-4 font-semibold text-[#070B19] whitespace-nowrap">
                                  {applicant.name}
                                </td>
                                <td className="py-3 px-4 text-[#475569]">
                                  <div className="font-medium text-[#1E293B] truncate max-w-[220px]">
                                    {applicant.currentDesignation}
                                  </div>
                                  <div className="text-[11px] text-[#64748B] truncate max-w-[220px]">
                                    {applicant.location}
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-[#334155] font-medium whitespace-nowrap">
                                  {applicant.status}
                                </td>
                                <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                                  {applicant.source}
                                </td>
                                <td className="py-3 px-4 text-right font-mono font-bold text-[var(--landing-accent-deep)] tabular-nums">
                                  {applicant.matchScore}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* TAB 3: REQUISITION WORKFLOW */}
                    {activeTab === 'requisitions' && (
                      <div className="grid md:grid-cols-2 gap-3.5">
                        {cleanJobs.slice(0, 4).map((job) => (
                          <div
                            key={job.id}
                            className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] space-y-2.5"
                          >
                            <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                              <span className="font-mono font-semibold text-[var(--landing-accent-deep)]">{job.code}</span>
                              <span>{job.vmsName || 'Direct Client'} · {job.type}</span>
                            </div>
                            <div className="text-sm font-bold text-[#070B19] leading-snug">
                              {job.title}
                            </div>
                            <div className="text-xs text-[#475569]">
                              {job.client} · {job.assignedRecruiter}
                            </div>
                            <div className="pt-2 border-t border-[#EEF2F8] flex items-center justify-between text-xs">
                              <span className="text-[#64748B]">
                                Skills: {(job.primarySkills || job.skills).slice(0, 2).join(', ')}
                              </span>
                              <span className="font-mono font-semibold text-[#070B19] tabular-nums">
                                Bill ${job.billRate} / Pay ${job.payRate}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* TAB 4: RECRUITMENT PIPELINE */}
                    {activeTab === 'pipeline' && (
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {pipelineColumns.map((col) => (
                          <div
                            key={col.stage}
                            className="p-3 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] space-y-2.5"
                          >
                            <div className="flex items-center justify-between border-b border-[#EEF2F8] pb-2">
                              <span className="text-xs font-bold text-[#070B19]">{col.stage}</span>
                              <span className="font-mono text-[11px] text-[var(--landing-accent-deep)] tabular-nums">
                                {col.items.length}
                              </span>
                            </div>
                            <div className="space-y-2">
                              {col.items.length > 0 ? (
                                col.items.map((cand) => (
                                  <div
                                    key={cand.id}
                                    className="p-2.5 rounded-[8px] bg-[#F8FAFF] border border-[#E5ECF6] space-y-1"
                                  >
                                    <div className="text-[11.5px] font-semibold text-[#070B19] truncate">
                                      {cand.name}
                                    </div>
                                    <div className="text-[10.5px] text-[#64748B] truncate">
                                      {cand.currentDesignation}
                                    </div>
                                    <div className="font-mono text-[10.5px] font-semibold text-[var(--landing-accent)] tabular-nums">
                                      {cand.matchScore}% match
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="text-[11px] text-[#94A3B8] py-3">Ready for candidates</div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* TAB 5: AI MATCHING INTERFACE */}
                    {activeTab === 'matching' && (
                      <div className="space-y-3.5">
                        {cleanApplicants.slice(0, 4).map((applicant) => (
                          <div
                            key={applicant.id}
                            className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="text-sm font-bold text-[#070B19]">{applicant.name}</div>
                              <div className="text-xs text-[#475569]">
                                {applicant.currentDesignation} · {applicant.experienceYears} yrs experience
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                Matched skills: {applicant.skills.slice(0, 4).join(' · ')}
                              </div>
                            </div>
                            <div className="sm:w-44 shrink-0 space-y-1.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-[#475569] font-medium">Skill Alignment</span>
                                <span className="font-mono font-bold text-[var(--landing-accent-deep)] tabular-nums">
                                  {applicant.matchScore}%
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[var(--landing-light-muted)] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${applicant.matchScore}%`, background: 'var(--landing-cta-gradient)' }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* TAB 6: REPORTS & ANALYTICS */}
                    {activeTab === 'reports' && (
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] space-y-3">
                          <h3 className="text-xs font-bold text-[#070B19]">Active Placement Margins</h3>
                          <div className="space-y-3">
                            {INITIAL_PLACEMENTS.map((p) => (
                              <div key={p.id} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-semibold text-[#0B1226] truncate">{p.applicantName}</span>
                                  <span className="font-mono text-[var(--landing-accent-deep)] font-semibold tabular-nums">
                                    {p.margin}% · ${p.billRate}/hr
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[var(--landing-light-muted)] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[var(--landing-accent)]"
                                    style={{ width: `${Math.min(100, p.margin * 3.2)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E2E8F0] space-y-3">
                          <h3 className="text-xs font-bold text-[#070B19]">Vendor &amp; Submission Throughput</h3>
                          <div className="divide-y divide-[#EEF2F8]">
                            {INITIAL_VENDORS.map((vendor) => (
                              <div key={vendor.id} className="py-2 flex items-center justify-between text-xs">
                                <div className="min-w-0">
                                  <div className="font-semibold text-[#0B1226] truncate">{vendor.name}</div>
                                  <div className="text-[11px] text-[#64748B]">{vendor.complianceStatus}</div>
                                </div>
                                <div className="flex items-center gap-1.5 font-mono text-[var(--landing-accent-deep)] font-semibold tabular-nums shrink-0">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{vendor.activeCandidates} candidates</span>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="pt-2 text-[11px] text-[#64748B]">
                            {cleanSubmissions.length} active client submissions tracked in current cycle.
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
