import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  TrendingUp,
  UserCheck,
  Users
} from 'lucide-react';

type HighlightNode =
  | null
  | 'candidate'
  | 'requisition'
  | 'matching'
  | 'vendor'
  | 'interview'
  | 'placement'
  | 'pipeline';

export const HeroEcosystem3D: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredNode, setHoveredNode] = useState<HighlightNode>(null);

  // Restrained mouse-move parallax (±4.5 deg max, architectural stability)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });

  const rotateX = useTransform(smoothY, [-1, 1], [4.5, -4.5]);
  const rotateY = useTransform(smoothX, [-1, 1], [-5.5, 5.5]);
  const glowShiftX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const glowShiftY = useTransform(smoothY, [-1, 1], [-14, 14]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(Math.max(-1, Math.min(1, nx)));
    mouseY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHoveredNode(null);
  };

  const floatAnim = (offsetY: number, duration: number, delay = 0) =>
    prefersReducedMotion
      ? undefined
      : {
          y: [0, -offsetY, 0],
          transition: {
            duration,
            delay,
            repeat: Infinity,
            ease: 'easeInOut' as const
          }
        };

  const isTrailActive = (node: HighlightNode) => hoveredNode === node;

  const pipelineStages = ['Req', 'Source', 'Screen', 'Interview', 'Submit', 'Placed'];

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[580px] flex items-center justify-center select-none"
      style={{ perspective: '1400px' }}
    >
      {/* Volumetric Theme-Adaptive Ambient Lighting Pools */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { x: glowShiftX, y: glowShiftY }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="w-[460px] h-[460px] rounded-full blur-[36px]"
          style={{
            background:
              'radial-gradient(circle, var(--landing-glow-b) 0%, var(--landing-glow-a) 44%, transparent 74%)'
          }}
        />
        <div
          className="absolute w-[280px] h-[180px] translate-y-24 rounded-full blur-[44px]"
          style={{
            background: 'radial-gradient(circle, var(--landing-glow-b) 0%, transparent 75%)'
          }}
        />
      </motion.div>

      {/* Main 3D Isometric Architectural Stage */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d'
              }
        }
        className="relative w-full max-w-[640px] h-[440px] sm:h-[520px] lg:h-[560px]"
      >
        {/* Isometric Base Grid, Energy Trails & Central Plinth (SVG Layer) */}
        <svg
          viewBox="0 0 640 560"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="isoPlatformGrad" x1="320" y1="150" x2="320" y2="430" gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: 'var(--landing-accent)', stopOpacity: 0.28 }} />
              <stop offset="55%" style={{ stopColor: 'var(--landing-navy-end)', stopOpacity: 0.52 }} />
              <stop offset="100%" style={{ stopColor: 'var(--landing-bg)', stopOpacity: 0.78 }} />
            </linearGradient>
            <linearGradient id="isoEdgeGrad" x1="110" y1="280" x2="530" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: 'var(--landing-accent)', stopOpacity: 0.18 }} />
              <stop offset="50%" style={{ stopColor: 'var(--landing-accent-soft)', stopOpacity: 0.78 }} />
              <stop offset="100%" style={{ stopColor: 'var(--landing-accent)', stopOpacity: 0.18 }} />
            </linearGradient>
            <linearGradient id="corePillarGrad" x1="320" y1="204" x2="320" y2="338" gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: 'var(--landing-accent-bright)', stopOpacity: 0.88 }} />
              <stop offset="50%" style={{ stopColor: 'var(--landing-accent)', stopOpacity: 0.58 }} />
              <stop offset="100%" style={{ stopColor: 'var(--landing-navy-end)', stopOpacity: 0.35 }} />
            </linearGradient>
            <radialGradient id="coreHalo" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(320 278) rotate(90) scale(96 168)">
              <stop offset="0%" style={{ stopColor: 'var(--landing-accent-bright)', stopOpacity: 0.52 }} />
              <stop offset="55%" style={{ stopColor: 'var(--landing-accent)', stopOpacity: 0.18 }} />
              <stop offset="100%" style={{ stopColor: 'var(--landing-bg)', stopOpacity: 0 }} />
            </radialGradient>
            <filter id="softBlueGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Isometric Diamond Deck (Shadow / Lower Plinth) */}
          <path
            d="M320 144 L558 282 L320 420 L82 282 Z"
            fill="url(#isoPlatformGrad)"
            stroke="url(#isoEdgeGrad)"
            strokeWidth="1.2"
          />
          <path
            d="M82 282 L320 420 L320 434 L82 296 Z"
            style={{ fill: 'var(--landing-navy-mid)', stroke: 'var(--landing-accent-bright)' }}
            fillOpacity="0.82"
            strokeOpacity="0.28"
            strokeWidth="0.9"
          />
          <path
            d="M558 282 L320 420 L320 434 L558 296 Z"
            style={{ fill: 'var(--landing-bg)', stroke: 'var(--landing-accent)' }}
            fillOpacity="0.9"
            strokeOpacity="0.24"
            strokeWidth="0.9"
          />

          {/* Subtle Precision Isometric Grid Lines */}
          <g style={{ stroke: 'var(--landing-accent-bright)' }} strokeOpacity="0.16" strokeWidth="0.8">
            <line x1="162" y1="236" x2="398" y2="374" />
            <line x1="240" y1="190" x2="478" y2="328" />
            <line x1="478" y1="236" x2="242" y2="374" />
            <line x1="400" y1="190" x2="162" y2="328" />
          </g>

          {/* Volumetric Core Floor Halo */}
          <ellipse cx="320" cy="284" rx="166" ry="92" fill="url(#coreHalo)" />

          {/* Stacked Glass Isometric Core Platform (Unified ATS & VMS Hub) */}
          <path
            d="M320 226 L416 282 L320 338 L224 282 Z"
            style={{ fill: 'var(--landing-navy-mid)', stroke: 'var(--landing-accent-bright)' }}
            fillOpacity="0.9"
            strokeOpacity="0.58"
            strokeWidth="1.2"
          />
          <path
            d="M224 282 L320 338 L320 356 L224 300 Z"
            style={{ fill: 'var(--landing-navy-end)' }}
            fillOpacity="0.84"
          />
          <path
            d="M416 282 L320 338 L320 356 L416 300 Z"
            style={{ fill: 'var(--landing-navy-mid)' }}
            fillOpacity="0.9"
          />

          {/* Second Elevated Translucent Core Tier */}
          <motion.g
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -5, 0], transition: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' } }
            }
          >
            <path
              d="M320 202 L396 246 L320 290 L244 246 Z"
              fill="url(#corePillarGrad)"
              style={{ stroke: 'var(--landing-accent-soft)' }}
              strokeOpacity="0.72"
              strokeWidth="1.3"
              filter="url(#softBlueGlow)"
            />
            <path
              d="M320 218 L368 246 L320 274 L272 246 Z"
              style={{ fill: 'var(--landing-bg)', stroke: 'var(--landing-accent-soft)' }}
              fillOpacity="0.82"
              strokeOpacity="0.85"
              strokeWidth="1"
            />
            {/* Inner Nexus Concentric Ring */}
            <ellipse
              cx="320"
              cy="246"
              rx="22"
              ry="12.5"
              style={{ stroke: 'var(--landing-accent-soft)' }}
              strokeWidth="1.4"
              strokeOpacity="0.95"
            />
            <ellipse
              cx="320"
              cy="246"
              rx="8"
              ry="4.5"
              style={{ fill: 'var(--landing-accent-soft)' }}
            />
          </motion.g>

          {/* Connecting Theme Light Trails to Each Floating Recruitment Module */}
          <path
            d="M276 232 L182 178 L152 140"
            style={{ stroke: isTrailActive('requisition') ? 'var(--landing-accent-soft)' : 'var(--landing-accent)' }}
            strokeOpacity={isTrailActive('requisition') ? 0.95 : 0.48}
            strokeWidth={isTrailActive('requisition') ? 2.1 : 1.3}
            strokeLinecap="round"
          />
          {!prefersReducedMotion && (
            <motion.path
              d="M276 232 L182 178 L152 140"
              style={{ stroke: 'var(--landing-accent-soft)' }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="18 140"
              animate={{ strokeDashoffset: [158, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
            />
          )}

          <path
            d="M364 232 L462 176 L496 134"
            style={{ stroke: isTrailActive('matching') ? 'var(--landing-accent-soft)' : 'var(--landing-accent)' }}
            strokeOpacity={isTrailActive('matching') ? 0.95 : 0.48}
            strokeWidth={isTrailActive('matching') ? 2.1 : 1.3}
            strokeLinecap="round"
          />
          {!prefersReducedMotion && (
            <motion.path
              d="M364 232 L462 176 L496 134"
              style={{ stroke: 'var(--landing-accent-soft)' }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="18 140"
              animate={{ strokeDashoffset: [0, 158] }}
              transition={{ duration: 3.9, repeat: Infinity, ease: 'linear' }}
            />
          )}

          <path
            d="M242 268 L138 308 L108 326"
            style={{ stroke: isTrailActive('candidate') ? 'var(--landing-accent-soft)' : 'var(--landing-accent)' }}
            strokeOpacity={isTrailActive('candidate') ? 0.95 : 0.48}
            strokeWidth={isTrailActive('candidate') ? 2.1 : 1.3}
            strokeLinecap="round"
          />
          {!prefersReducedMotion && (
            <motion.path
              d="M242 268 L138 308 L108 326"
              style={{ stroke: 'var(--landing-accent-soft)' }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="16 130"
              animate={{ strokeDashoffset: [146, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'linear', delay: 0.4 }}
            />
          )}

          <path
            d="M398 268 L494 304 L526 286"
            style={{ stroke: isTrailActive('vendor') ? 'var(--landing-accent-soft)' : 'var(--landing-accent)' }}
            strokeOpacity={isTrailActive('vendor') ? 0.95 : 0.48}
            strokeWidth={isTrailActive('vendor') ? 2.1 : 1.3}
            strokeLinecap="round"
          />
          {!prefersReducedMotion && (
            <motion.path
              d="M398 268 L494 304 L526 286"
              style={{ stroke: 'var(--landing-accent-soft)' }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="16 125"
              animate={{ strokeDashoffset: [0, 141] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'linear', delay: 0.8 }}
            />
          )}

          <path
            d="M286 322 L212 390 L178 418"
            style={{ stroke: isTrailActive('interview') ? 'var(--landing-accent-soft)' : 'var(--landing-accent)' }}
            strokeOpacity={isTrailActive('interview') ? 0.95 : 0.46}
            strokeWidth={isTrailActive('interview') ? 2.1 : 1.3}
            strokeLinecap="round"
          />

          <path
            d="M356 322 L438 386 L474 408"
            style={{ stroke: isTrailActive('placement') ? 'var(--landing-accent-soft)' : 'var(--landing-accent)' }}
            strokeOpacity={isTrailActive('placement') ? 0.95 : 0.5}
            strokeWidth={isTrailActive('placement') ? 2.1 : 1.3}
            strokeLinecap="round"
          />
          {!prefersReducedMotion && (
            <motion.path
              d="M356 322 L438 386 L474 408"
              style={{ stroke: 'var(--landing-accent-soft)' }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="18 135"
              animate={{ strokeDashoffset: [153, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'linear', delay: 1.1 }}
            />
          )}

          {/* Subtle Glowing Junction Anchors */}
          {[
            [276, 232],
            [364, 232],
            [242, 268],
            [398, 268],
            [286, 322],
            [356, 322]
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="3.2" style={{ fill: 'var(--landing-accent-soft)' }} fillOpacity="0.92" />
          ))}
        </svg>

        {/* =====================================================================
         * FLOATING MODULE 1 — REQUISITION & JOB MANAGEMENT (Top Left)
         * =================================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -6, 0] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.65, delay: 0.25 },
                  y: { duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }
                }
          }
          whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.02 }}
          onHoverStart={() => setHoveredNode('requisition')}
          onHoverEnd={() => setHoveredNode(null)}
          className="absolute top-[4%] left-[1%] sm:left-[2%] w-[188px] sm:w-[218px] rounded-[16px] bg-[var(--landing-card-dark)] backdrop-blur-xl border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-soft)]/55 p-3.5 shadow-[0_18px_40px_rgba(1,1,9,0.68),inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors cursor-default"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-7 h-7 rounded-[9px] flex items-center justify-center text-[var(--landing-accent-soft)] shrink-0"
                style={{
                  background: 'color-mix(in srgb, var(--landing-accent-deep) 30%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--landing-accent-bright) 45%, transparent)'
                }}
              >
                <Briefcase className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-medium text-[var(--landing-accent-soft)] truncate">Active Requisition</span>
            </div>
            <span className="text-[10px] font-mono text-[var(--landing-muted-dark)] tabular-nums shrink-0">VMS · Beeline</span>
          </div>
          <div className="text-[12.5px] font-semibold text-white leading-snug">
            Principal Cloud AI Architect
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--landing-muted-dark)]">
            <span className="truncate">CloudScale Enterprises</span>
            <span className="font-mono text-[var(--landing-accent-soft)] tabular-nums shrink-0">$165/hr</span>
          </div>
        </motion.div>

        {/* =====================================================================
         * FLOATING MODULE 2 — AI CANDIDATE MATCHING (Top Right)
         * =================================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -7, 0] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.65, delay: 0.35 },
                  y: { duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }
                }
          }
          whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.02 }}
          onHoverStart={() => setHoveredNode('matching')}
          onHoverEnd={() => setHoveredNode(null)}
          className="absolute top-[2%] right-[1%] sm:right-[2%] w-[192px] sm:w-[222px] rounded-[16px] bg-[var(--landing-card-dark)] backdrop-blur-xl border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-soft)]/60 p-3.5 shadow-[0_18px_42px_rgba(1,1,9,0.7),inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors cursor-default"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-[9px] flex items-center justify-center text-[var(--landing-accent-soft)]"
                style={{
                  background: 'color-mix(in srgb, var(--landing-accent) 26%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--landing-accent-bright) 50%, transparent)'
                }}
              >
                <Cpu className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-medium text-[var(--landing-accent-soft)]">AI Skill Match</span>
            </div>
            <span className="font-mono text-xs font-bold text-white tabular-nums">94%</span>
          </div>
          <div className="space-y-2">
            {[
              { label: 'AWS / Kubernetes', pct: '96%' },
              { label: 'Distributed Systems', pct: '92%' },
              { label: 'Python / ML Ops', pct: '89%' }
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-[10px] text-[var(--landing-muted-dark)]">
                  <span>{bar.label}</span>
                  <span className="font-mono text-[var(--landing-accent-soft)] tabular-nums">{bar.pct}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: bar.pct, background: 'var(--landing-cta-gradient)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* =====================================================================
         * FLOATING MODULE 3 — CANDIDATE PROFILE CARD (Mid Left)
         * =================================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, x: 0, y: [0, -5, 0] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.65, delay: 0.42 },
                  x: { duration: 0.65, delay: 0.42 },
                  y: { duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }
                }
          }
          whileHover={prefersReducedMotion ? undefined : { y: -7, scale: 1.02 }}
          onHoverStart={() => setHoveredNode('candidate')}
          onHoverEnd={() => setHoveredNode(null)}
          className="absolute top-[43%] left-0 sm:left-[1%] w-[192px] sm:w-[224px] rounded-[16px] bg-[var(--landing-card-dark)] backdrop-blur-xl border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-soft)]/60 p-3.5 shadow-[0_22px_48px_rgba(1,1,9,0.75),inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors cursor-default"
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-xs font-bold text-white shrink-0"
              style={{ background: 'var(--landing-cta-gradient)' }}
            >
              AD
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-white truncate">Ananya Deshmukh</div>
              <div className="text-[10.5px] text-[var(--landing-muted-dark)] truncate">Cloud Solutions Lead · 11 yrs</div>
            </div>
          </div>
          <div className="mt-2.5 pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10.5px]">
            <span className="text-[var(--landing-muted-dark)]">Stage · Interview</span>
            <span className="font-mono font-semibold text-[var(--landing-accent-soft)] tabular-nums">Shortlisted</span>
          </div>
        </motion.div>

        {/* =====================================================================
         * FLOATING MODULE 4 — VENDOR COLLABORATION (Mid Right)
         * =================================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, x: 0, y: [0, -6, 0] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.65, delay: 0.48 },
                  x: { duration: 0.65, delay: 0.48 },
                  y: { duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }
                }
          }
          whileHover={prefersReducedMotion ? undefined : { y: -7, scale: 1.02 }}
          onHoverStart={() => setHoveredNode('vendor')}
          onHoverEnd={() => setHoveredNode(null)}
          className="hidden sm:block absolute top-[43%] right-0 sm:right-[1%] w-[204px] rounded-[16px] bg-[var(--landing-card-dark)] backdrop-blur-xl border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-soft)]/58 p-3.5 shadow-[0_20px_44px_rgba(1,1,9,0.72),inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors cursor-default"
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-7 h-7 rounded-[9px] flex items-center justify-center text-[var(--landing-accent-soft)]"
              style={{
                background: 'color-mix(in srgb, var(--landing-accent-deep) 30%, transparent)',
                border: '1px solid color-mix(in srgb, var(--landing-accent-bright) 45%, transparent)'
              }}
            >
              <Building2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-medium text-[var(--landing-accent-soft)]">Vendor Network</span>
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between text-white">
              <span className="truncate">TekStaff Global</span>
              <span className="font-mono text-[var(--landing-accent-soft)] tabular-nums">28 active</span>
            </div>
            <div className="flex items-center justify-between text-[var(--landing-muted-dark)]">
              <span className="truncate">Magna Staffing</span>
              <span className="font-mono tabular-nums">19 active</span>
            </div>
          </div>
        </motion.div>

        {/* =====================================================================
         * FLOATING MODULE 5 — INTERVIEW SCHEDULE (Bottom Left)
         * =================================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -5, 0] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.65, delay: 0.54 },
                  y: { duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }
                }
          }
          whileHover={prefersReducedMotion ? undefined : { y: -7, scale: 1.02 }}
          onHoverStart={() => setHoveredNode('interview')}
          onHoverEnd={() => setHoveredNode(null)}
          className="hidden sm:block absolute bottom-[12%] left-[4%] w-[210px] rounded-[16px] bg-[var(--landing-card-dark)] backdrop-blur-xl border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-soft)]/56 p-3 shadow-[0_18px_40px_rgba(1,1,9,0.72),inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors cursor-default"
        >
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="flex items-center gap-1.5 font-medium text-[var(--landing-accent-soft)]">
              <Calendar className="w-3.5 h-3.5" />
              Interview Panel
            </span>
            <span className="font-mono text-[10px] text-[var(--landing-muted-dark)] tabular-nums">14:00 PST</span>
          </div>
          <div className="text-[12px] font-semibold text-white truncate">
            Architecture Deep-Dive
          </div>
          <div className="mt-1 text-[10.5px] text-[var(--landing-muted-dark)] truncate">
            David Chen · Round 2 Scheduled
          </div>
        </motion.div>

        {/* =====================================================================
         * FLOATING MODULE 6 — PLACEMENT & ANALYTICS CARD (Bottom Right)
         * =================================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -6, 0] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.65, delay: 0.6 },
                  y: { duration: 6.0, repeat: Infinity, ease: 'easeInOut', delay: 1.4 }
                }
          }
          whileHover={prefersReducedMotion ? undefined : { y: -7, scale: 1.02 }}
          onHoverStart={() => setHoveredNode('placement')}
          onHoverEnd={() => setHoveredNode(null)}
          className="absolute bottom-[12%] right-[1%] sm:right-[3%] w-[198px] sm:w-[228px] rounded-[16px] bg-[var(--landing-card-dark)] backdrop-blur-xl border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-soft)]/65 p-3.5 shadow-[0_20px_48px_rgba(1,1,9,0.75),inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors cursor-default"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--landing-accent-soft)]">
              <UserCheck className="w-3.5 h-3.5" />
              Placement Confirmed
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--landing-accent-bright)]" />
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-white truncate">Tariq O&apos;Connor</div>
              <div className="text-[10.5px] text-[var(--landing-muted-dark)] font-mono tabular-nums">
                Margin 24.7% · Active
              </div>
            </div>
            {/* Mini Recruitment Analytics Spark Bars */}
            <div className="flex items-end gap-1 h-7 shrink-0" aria-hidden="true">
              {[38, 56, 48, 72, 92].map((h, i) => (
                <div
                  key={i}
                  className="w-1.5 rounded-t-[2px]"
                  style={{
                    height: `${h}%`,
                    background:
                      i === 4
                        ? 'var(--landing-accent-soft)'
                        : 'color-mix(in srgb, var(--landing-accent) 72%, transparent)'
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* =====================================================================
         * FLOATING MODULE 7 — RECRUITMENT PIPELINE BAR (Bottom Center Anchor)
         * =================================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.66 }}
          onHoverStart={() => setHoveredNode('pipeline')}
          onHoverEnd={() => setHoveredNode(null)}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[94%] sm:w-[86%] rounded-[14px] bg-[var(--landing-card-dark)] backdrop-blur-xl border border-[var(--landing-card-dark-border)] hover:border-[var(--landing-accent-bright)]/55 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(1,1,9,0.75)] transition-colors"
        >
          <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[var(--landing-accent-soft)] font-medium shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
              Pipeline Flow
            </span>
            <div className="flex-1 flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 overflow-hidden">
              {pipelineStages.map((stage, idx) => (
                <React.Fragment key={stage}>
                  <span
                    className={`font-medium whitespace-nowrap transition-colors ${
                      idx <= 3
                        ? 'text-white'
                        : idx === 4
                          ? 'text-[var(--landing-accent-soft)]'
                          : 'text-[var(--landing-muted-dark)]/70'
                    }`}
                  >
                    {stage}
                  </span>
                  {idx < pipelineStages.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`h-[1.5px] w-2.5 sm:w-4 rounded-full shrink-0 ${
                        idx < 4 ? '' : 'bg-white/15'
                      }`}
                      style={
                        idx < 4
                          ? { background: 'linear-gradient(90deg, var(--landing-accent), var(--landing-accent-soft))' }
                          : undefined
                      }
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Central Hub Floating Label */}
        <motion.div
          animate={floatAnim(4, 5.5, 0.2)}
          className="pointer-events-none absolute top-[41%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
        >
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] backdrop-blur-md"
            style={{
              background: 'color-mix(in srgb, var(--landing-navy-mid) 84%, transparent)',
              border: '1px solid color-mix(in srgb, var(--landing-accent-soft) 42%, transparent)',
              boxShadow: '0 0 24px var(--landing-glow-b)'
            }}
          >
            <Users className="w-3 h-3 text-[var(--landing-accent-soft)]" />
            <span className="text-[10px] font-semibold tracking-wide text-white whitespace-nowrap">
              ATS + VMS Core
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
