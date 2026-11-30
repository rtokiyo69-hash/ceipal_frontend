import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type CharacterMood =
  | 'idle'
  | 'emailFocus'
  | 'emailTyping'
  | 'passwordFocus'
  | 'passwordVisible'
  | 'passwordHidden'
  | 'submitting'
  | 'success'
  | 'error';

export type ErrorReactionKind =
  | 'emailEmpty'
  | 'emailInvalid'
  | 'passwordEmpty'
  | 'authFailed';

interface AnimatedCharactersProps {
  mood: CharacterMood;
  emailLength?: number;
  pointerOffset?: { x: number; y: number };
  errorKind?: ErrorReactionKind | null;
  errorTriggerCount?: number;
  className?: string;
}

const SPRING_BODY = { type: 'spring' as const, stiffness: 220, damping: 22, mass: 0.85 };
const SPRING_FACE = { type: 'spring' as const, stiffness: 320, damping: 26 };

export const AnimatedCharacters: React.FC<AnimatedCharactersProps> = ({
  mood,
  emailLength = 0,
  pointerOffset = { x: 0, y: 0 },
  errorKind = null,
  errorTriggerCount = 0,
  className = ''
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [hasEntered, setHasEntered] = useState(Boolean(prefersReducedMotion));
  const [blinking, setBlinking] = useState({
    purple: false,
    black: false,
    orange: false,
    yellow: false
  });

  // One-shot expressive negative reaction state (fires once per validation/auth error, then returns to idle)
  const [activeError, setActiveError] = useState<{ kind: ErrorReactionKind; seq: number } | null>(null);
  const [blackReactionBlink, setBlackReactionBlink] = useState(false);

  const errorEndTimerRef = useRef<number | null>(null);
  const blackBlinkStartRef = useRef<number | null>(null);
  const blackBlinkEndRef = useRef<number | null>(null);
  const replayRafRef = useRef<number | null>(null);
  const lastTriggerRef = useRef<number>(errorTriggerCount);

  // Mark staggered entrance complete so subsequent form interactions react immediately
  useEffect(() => {
    if (prefersReducedMotion) {
      setHasEntered(true);
      return;
    }
    const timer = window.setTimeout(() => setHasEntered(true), 780);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  // Trigger a smooth one-shot "No" reaction once per validation failure or failed login attempt
  useEffect(() => {
    if (errorTriggerCount <= lastTriggerRef.current || !errorKind) {
      lastTriggerRef.current = errorTriggerCount;
      return;
    }
    lastTriggerRef.current = errorTriggerCount;

    if (errorEndTimerRef.current) window.clearTimeout(errorEndTimerRef.current);
    if (blackBlinkStartRef.current) window.clearTimeout(blackBlinkStartRef.current);
    if (blackBlinkEndRef.current) window.clearTimeout(blackBlinkEndRef.current);
    if (replayRafRef.current) window.cancelAnimationFrame(replayRafRef.current);

    setBlackReactionBlink(false);

    // Clear briefly if already reacting so rapid re-submission replays the keyframe sequence cleanly
    setActiveError(null);
    replayRafRef.current = window.requestAnimationFrame(() => {
      setActiveError({ kind: errorKind, seq: errorTriggerCount });

      if (!prefersReducedMotion) {
        // Black character blinks once near the end of its disappointment tilt before returning to normal
        blackBlinkStartRef.current = window.setTimeout(() => {
          setBlackReactionBlink(true);
          blackBlinkEndRef.current = window.setTimeout(() => {
            setBlackReactionBlink(false);
          }, 145);
        }, 620);
      }

      errorEndTimerRef.current = window.setTimeout(() => {
        setActiveError(null);
        setBlackReactionBlink(false);
      }, prefersReducedMotion ? 450 : 880);
    });

    return () => {
      if (replayRafRef.current) window.cancelAnimationFrame(replayRafRef.current);
    };
  }, [errorTriggerCount, errorKind, prefersReducedMotion]);

  // Cancel active error reaction immediately if user starts typing/focusing or submits successfully
  useEffect(() => {
    if (mood === 'success' || mood === 'submitting' || mood === 'emailTyping') {
      if (errorEndTimerRef.current) window.clearTimeout(errorEndTimerRef.current);
      if (blackBlinkStartRef.current) window.clearTimeout(blackBlinkStartRef.current);
      if (blackBlinkEndRef.current) window.clearTimeout(blackBlinkEndRef.current);
      setActiveError(null);
      setBlackReactionBlink(false);
    }
  }, [mood]);

  // Cleanup reaction timers on unmount
  useEffect(() => {
    return () => {
      if (errorEndTimerRef.current) window.clearTimeout(errorEndTimerRef.current);
      if (blackBlinkStartRef.current) window.clearTimeout(blackBlinkStartRef.current);
      if (blackBlinkEndRef.current) window.clearTimeout(blackBlinkEndRef.current);
      if (replayRafRef.current) window.cancelAnimationFrame(replayRafRef.current);
    };
  }, []);

  // Natural independent staggered blinking loop
  useEffect(() => {
    if (prefersReducedMotion) return;

    const scheduleBlink = (key: 'purple' | 'black' | 'orange' | 'yellow', minMs: number, maxMs: number) => {
      let blinkTimer: number;
      let unblinkTimer: number;

      const trigger = () => {
        const delay = minMs + Math.random() * (maxMs - minMs);
        blinkTimer = window.setTimeout(() => {
          setBlinking((prev) => ({ ...prev, [key]: true }));
          unblinkTimer = window.setTimeout(() => {
            setBlinking((prev) => ({ ...prev, [key]: false }));
            trigger();
          }, 135);
        }, delay);
      };

      trigger();
      return () => {
        window.clearTimeout(blinkTimer);
        window.clearTimeout(unblinkTimer);
      };
    };

    const cleanups = [
      scheduleBlink('purple', 2800, 4800),
      scheduleBlink('black', 2400, 4400),
      scheduleBlink('orange', 3100, 5200),
      scheduleBlink('yellow', 2900, 5000)
    ];

    return () => cleanups.forEach((fn) => fn());
  }, [prefersReducedMotion]);

  const typingProgress = Math.min(emailLength, 28) / 28;
  const px = prefersReducedMotion ? 0 : pointerOffset.x;
  const py = prefersReducedMotion ? 0 : pointerOffset.y;

  const isReactingError = activeError !== null;
  const currentErrorKind = activeError?.kind ?? null;
  const isConfusedError = isReactingError && currentErrorKind === 'emailInvalid';
  const isDisappointedError = isReactingError && currentErrorKind === 'authFailed';

  const isEmailActive = !isReactingError && (mood === 'emailFocus' || mood === 'emailTyping');
  const isPasswordCautious = !isReactingError && (mood === 'passwordFocus' || mood === 'passwordHidden');
  const isPasswordExposed = !isReactingError && mood === 'passwordVisible';
  const isSubmitting = !isReactingError && mood === 'submitting';
  const isSuccess = mood === 'success';

  // Target vertical gaze bias toward the invalid field (email is higher, password is lower)
  const errorGazeY =
    currentErrorKind === 'emailEmpty' || currentErrorKind === 'emailInvalid'
      ? -1.4
      : currentErrorKind === 'passwordEmpty'
        ? 2.2
        : 1.4;

  // ---------------------------------------------------------------------------
  // CHARACTER 1 — TALL PURPLE RECTANGLE (Back-Left Layer)
  // ---------------------------------------------------------------------------
  const purpleBody = (() => {
    if (prefersReducedMotion) return { x: 0, y: 0, rotate: 0, skewX: 0, scaleY: 1, opacity: 1 };
    if (isSuccess) {
      return {
        x: 0,
        y: [0, -22, 0, -10, 0],
        rotate: [0, -3, 2, 0],
        skewX: 0,
        scaleY: [1, 1.06, 0.96, 1],
        opacity: 1
      };
    }
    if (isReactingError) {
      if (isConfusedError) {
        return {
          x: [0, -6, 6, -4, 0],
          y: [0, 3, 2, 3, 0],
          rotate: [0, -7, 5, -5.5, 0],
          skewX: [0, 4, -3, 3, 0],
          scaleY: [1, 0.98, 0.99, 0.98, 1],
          opacity: 1
        };
      }
      if (isDisappointedError) {
        return {
          x: [0, -7, 6, -4, 2, 0],
          y: [0, 8, 10, 8, 4, 0],
          rotate: [0, -6.5, 5.5, -4.5, 2, 0],
          skewX: [0, 4, -3, 2.5, 0, 0],
          scaleY: [1, 0.96, 0.95, 0.96, 0.98, 1],
          opacity: 1
        };
      }
      return {
        x: [0, -8, 7, -5, 3, 0],
        y: [0, 2, 3, 2, 1, 0],
        rotate: [0, -6.5, 6, -4.5, 2.5, 0],
        skewX: [0, 3.5, -3.5, 2.5, -1, 0],
        scaleY: 0.98,
        opacity: 1
      };
    }
    if (isEmailActive) {
      return {
        x: 12 + (mood === 'emailTyping' ? typingProgress * 5 : 0),
        y: 0,
        rotate: 0,
        skewX: -9 - (mood === 'emailTyping' ? typingProgress * 2.5 : 0),
        scaleY: 1.03,
        opacity: 1
      };
    }
    if (isPasswordCautious) {
      return { x: -10, y: 3, rotate: -7, skewX: 8, scaleY: 0.99, opacity: 1 };
    }
    if (isPasswordExposed) {
      return { x: -3, y: 0, rotate: 0, skewX: 0, scaleY: 1.02, opacity: 1 };
    }
    if (isSubmitting) {
      return { x: 10, y: -5, rotate: 2, skewX: -6, scaleY: 1.05, opacity: 1 };
    }
    return { x: 0, y: 0, rotate: px * 1.4, skewX: -px * 1.6, scaleY: 1, opacity: 1 };
  })();

  const purpleFace = (() => {
    if (isReactingError) {
      return {
        x: prefersReducedMotion ? 10 : [8, -10, 12, -8, 8, 0],
        y: prefersReducedMotion ? 6 : [4, 7, 7, 8, 5, 0],
        pupilX: prefersReducedMotion ? 2.5 : [3.2, -3.5, 3.5, -2.8, 2.2, 0],
        pupilY: errorGazeY
      };
    }
    if (isEmailActive) {
      return {
        x: 24 + (mood === 'emailTyping' ? typingProgress * 6 : 0),
        y: 5 + (mood === 'emailTyping' ? typingProgress * 3.5 : 0),
        pupilX: 3.1,
        pupilY: 0.5 + (mood === 'emailTyping' ? typingProgress * 1.1 : 0)
      };
    }
    if (isPasswordCautious) {
      return { x: 12, y: 14, pupilX: 2.3, pupilY: 1.8 };
    }
    if (isPasswordExposed) {
      return { x: -18, y: 3, pupilX: -3.2, pupilY: -0.6 };
    }
    if (isSubmitting) {
      return { x: 20, y: 10, pupilX: 3.2, pupilY: 2.0 };
    }
    if (isSuccess) {
      return { x: 0, y: -5, pupilX: 0, pupilY: -1.2 };
    }
    return { x: px * 9, y: py * 6, pupilX: px * 2.8, pupilY: py * 2.2 };
  })();

  // ---------------------------------------------------------------------------
  // CHARACTER 2 — BLACK RECTANGLE (Mid-Right Layer)
  // ---------------------------------------------------------------------------
  const blackBody = (() => {
    if (prefersReducedMotion) return { x: 0, y: 0, rotate: 0, skewX: 0, scaleY: 1, opacity: 1 };
    if (isSuccess) {
      return {
        x: 0,
        y: [0, -26, 0, -13, 0],
        rotate: [0, 3.5, -2.5, 0],
        skewX: 0,
        scaleY: [1, 1.07, 0.95, 1],
        opacity: 1
      };
    }
    if (isReactingError) {
      if (isDisappointedError) {
        return {
          x: [0, -5, 5, -3.5, 2, 0],
          y: [0, 10, 14, 12, 6, 0],
          rotate: [0, -6, 4.5, -5, -2.5, 0],
          skewX: [0, 3, -2, 2.5, 0, 0],
          scaleY: [1, 0.94, 0.92, 0.94, 0.97, 1],
          opacity: 1
        };
      }
      return {
        x: [0, -6, 5.5, -4, 2, 0],
        y: [0, 6, 8, 7, 3, 0],
        rotate: [0, -5.5, 5, -4.5, -2, 0],
        skewX: [0, 2.5, -2.5, 2, 0, 0],
        scaleY: [1, 0.96, 0.95, 0.96, 0.98, 1],
        opacity: 1
      };
    }
    if (isEmailActive) {
      return {
        x: 13 + (mood === 'emailTyping' ? typingProgress * 4 : 0),
        y: 0,
        rotate: 0,
        skewX: -9 - (mood === 'emailTyping' ? typingProgress * 2 : 0),
        scaleY: 1.02,
        opacity: 1
      };
    }
    if (isPasswordCautious) {
      return { x: -5, y: 28, rotate: -1, skewX: 2, scaleY: 0.87, opacity: 1 };
    }
    if (isPasswordExposed) {
      return { x: 0, y: 0, rotate: 0, skewX: 0, scaleY: 1.02, opacity: 1 };
    }
    if (isSubmitting) {
      return { x: 10, y: -9, rotate: 1.5, skewX: -5, scaleY: 1.05, opacity: 1 };
    }
    return { x: 0, y: 0, rotate: px * 1.2, skewX: -px * 1.8, scaleY: 1, opacity: 1 };
  })();

  const blackEyes = (() => {
    if (isReactingError) {
      // Looks toward the invalid field, then sweeps eyes left-right as if saying "no"
      return {
        x: prefersReducedMotion ? 12 : [14, -4, 14, -2, 10, 0],
        y: prefersReducedMotion ? 10 : [errorGazeY * 3, 8, 9, 10, 6, 0],
        pupilX: prefersReducedMotion ? 3.5 : [4.2, -4.2, 4.2, -3.5, 2.8, 0],
        pupilY: errorGazeY * 1.25
      };
    }
    if (isEmailActive) {
      return {
        x: 16 + (mood === 'emailTyping' ? typingProgress * 5 : 0),
        y: 0 + (mood === 'emailTyping' ? typingProgress * 3 : 0),
        pupilX: 4.1,
        pupilY: 0.3 + (mood === 'emailTyping' ? typingProgress * 1.2 : 0)
      };
    }
    if (isPasswordCautious) {
      return { x: 7, y: 14, pupilX: 2.8, pupilY: -2.6 };
    }
    if (isPasswordExposed) {
      return { x: -14, y: 58, pupilX: -4.2, pupilY: 0.2 };
    }
    if (isSubmitting) {
      return { x: 14, y: 2, pupilX: 4.0, pupilY: 1.8 };
    }
    if (isSuccess) {
      return { x: 0, y: -5, pupilX: 0, pupilY: -1.8 };
    }
    return { x: px * 8, y: py * 6, pupilX: px * 3.8, pupilY: py * 2.8 };
  })();

  // ---------------------------------------------------------------------------
  // CHARACTER 3 — ORANGE SEMICIRCLE (Foreground Left Layer)
  // ---------------------------------------------------------------------------
  const orangeBody = (() => {
    if (prefersReducedMotion) return { x: 0, y: 0, skewX: 0, scaleX: 1, scaleY: 1, opacity: 1 };
    if (isSuccess) {
      return {
        x: 0,
        y: [0, -14, 0, -7, 0],
        skewX: 0,
        scaleX: [1, 0.94, 1.06, 1],
        scaleY: [1, 1.09, 0.94, 1],
        opacity: 1
      };
    }
    if (isReactingError) {
      return {
        x: [0, -8, 7.5, -5.5, 3, 0],
        y: 0,
        skewX: [0, 4.5, -4, 3, -1.5, 0],
        scaleX: [1, 1.04, 1.03, 1.04, 1.02, 1],
        scaleY: [1, 0.94, 0.95, 0.94, 0.97, 1],
        opacity: 1
      };
    }
    if (isEmailActive) {
      return {
        x: 9 + (mood === 'emailTyping' ? typingProgress * 3.5 : 0),
        y: 0,
        skewX: -4 - (mood === 'emailTyping' ? typingProgress * 1.5 : 0),
        scaleX: 0.99,
        scaleY: 1.02,
        opacity: 1
      };
    }
    if (isPasswordCautious) {
      return { x: -3, y: 0, skewX: 2, scaleX: 1.04, scaleY: 0.94, opacity: 1 };
    }
    if (isPasswordExposed) {
      return { x: -8, y: 0, skewX: 3, scaleX: 1.03, scaleY: 0.96, opacity: 1 };
    }
    if (isSubmitting) {
      return { x: 5, y: 0, skewX: -2, scaleX: 1.06, scaleY: 0.91, opacity: 1 };
    }
    return { x: px * 3.5, y: 0, skewX: -px * 1.4, scaleX: 1, scaleY: 1, opacity: 1 };
  })();

  const orangeFace = (() => {
    if (isReactingError) {
      // Eyes glance toward the error message on the right while shaking gently
      return {
        x: prefersReducedMotion ? 16 : [18, 4, 20, 8, 16, 0],
        y: prefersReducedMotion ? 10 : [8, 12, 10, 12, 8, 0],
        rotate: prefersReducedMotion ? 0 : [0, -4, 4, -3, 2, 0]
      };
    }
    if (isEmailActive) {
      return {
        x: 28 + (mood === 'emailTyping' ? typingProgress * 7 : 0),
        y: 7 + (mood === 'emailTyping' ? typingProgress * 2.5 : 0),
        rotate: -6
      };
    }
    if (isPasswordCautious) {
      return { x: 20, y: 14, rotate: -4 };
    }
    if (isPasswordExposed) {
      return { x: -26, y: 12, rotate: 4 };
    }
    if (isSubmitting) {
      return { x: 16, y: 5, rotate: -3 };
    }
    if (isSuccess) {
      return { x: 0, y: -5, rotate: 0 };
    }
    return { x: px * 12, y: py * 6, rotate: px * 2 };
  })();

  // ---------------------------------------------------------------------------
  // CHARACTER 4 — YELLOW ROUNDED CAPSULE (Foreground Right Layer, TWO Eyes)
  // ---------------------------------------------------------------------------
  const yellowBody = (() => {
    if (prefersReducedMotion) return { x: 0, y: 0, rotate: 0, skewX: 0, scaleY: 1, opacity: 1 };
    if (isSuccess) {
      return {
        x: 0,
        y: [0, -19, 0, -9, 0],
        rotate: [0, 4, -2.5, 0],
        skewX: 0,
        scaleY: [1, 1.06, 0.96, 1],
        opacity: 1
      };
    }
    if (isReactingError) {
      return {
        x: [0, 5, -5.5, 4, -2, 0],
        y: [0, 3, 4, 3, 2, 0],
        rotate: [0, 6.5, -6, 4.5, -2.5, 0],
        skewX: [0, -3.5, 3.5, -2.5, 1, 0],
        scaleY: [1, 0.97, 0.96, 0.97, 0.99, 1],
        opacity: 1
      };
    }
    if (isEmailActive) {
      return {
        x: 12 + (mood === 'emailTyping' ? typingProgress * 4 : 0),
        y: 0,
        rotate: 1,
        skewX: -10 - (mood === 'emailTyping' ? typingProgress * 2 : 0),
        scaleY: 1.02,
        opacity: 1
      };
    }
    if (isPasswordCautious) {
      return { x: -3, y: 5, rotate: -1, skewX: 1, scaleY: 0.96, opacity: 1 };
    }
    if (isPasswordExposed) {
      return { x: -3, y: 0, rotate: 0, skewX: 0, scaleY: 1, opacity: 1 };
    }
    if (isSubmitting) {
      return { x: 10, y: -4, rotate: 2, skewX: -7, scaleY: 1.04, opacity: 1 };
    }
    return { x: px * 2.5, y: 0, rotate: px * 1.5, skewX: -px * 1.6, scaleY: 1, opacity: 1 };
  })();

  const yellowFace = (() => {
    if (isReactingError) {
      return {
        x: prefersReducedMotion ? 4 : [6, -6, 7, -5, 4, 0],
        y: prefersReducedMotion ? 5 : [4, 6, 5, 6, 4, 0],
        pupilX: prefersReducedMotion ? 2.4 : [3.2, -3.2, 3.2, -2.6, 2.0, 0],
        pupilY: errorGazeY,
        mouthRotate: prefersReducedMotion ? 8 : [0, 8, -6, 7, -3, 0]
      };
    }
    if (isEmailActive) {
      return {
        x: 11 + (mood === 'emailTyping' ? typingProgress * 3.5 : 0),
        y: -4 + (mood === 'emailTyping' ? typingProgress * 2.5 : 0),
        pupilX: 3.1,
        pupilY: -0.4 + (mood === 'emailTyping' ? typingProgress * 1.4 : 0),
        mouthRotate: -11
      };
    }
    if (isPasswordCautious) {
      return { x: 3, y: 5, pupilX: 1.6, pupilY: 1.6, mouthRotate: 0 };
    }
    if (isPasswordExposed) {
      return { x: -8, y: 2, pupilX: -3.2, pupilY: -0.4, mouthRotate: 0 };
    }
    if (isSubmitting) {
      return { x: 10, y: -2, pupilX: 3.0, pupilY: 1.4, mouthRotate: -8 };
    }
    if (isSuccess) {
      return { x: 0, y: -5, pupilX: 0, pupilY: -1.4, mouthRotate: 0 };
    }
    return {
      x: px * 7,
      y: py * 5,
      pupilX: px * 2.9,
      pupilY: py * 2.3,
      mouthRotate: py * 3
    };
  })();

  const bodyTransition = (enterDelay: number, errorDelay: number, errorDuration: number) => {
    if (prefersReducedMotion) return { duration: 0 };
    if (isSuccess) return { duration: 0.56, ease: 'easeOut' as const };
    if (isReactingError) {
      return {
        duration: errorDuration,
        delay: errorDelay,
        ease: 'easeInOut' as const
      };
    }
    return hasEntered ? SPRING_BODY : { ...SPRING_BODY, delay: enterDelay };
  };

  const faceTransition = (errorDelay: number, errorDuration: number) => {
    if (prefersReducedMotion) return { duration: 0 };
    if (isReactingError) {
      return {
        duration: errorDuration,
        delay: errorDelay,
        ease: 'easeInOut' as const
      };
    }
    return SPRING_FACE;
  };

  const purpleEyeBlink = blinking.purple && !isSuccess && !isPasswordExposed && !isReactingError;
  const blackEyeBlink = (blinking.black && !isSuccess && !isReactingError) || blackReactionBlink;
  const orangeEyeBlink = blinking.orange && !isSuccess && !isPasswordExposed && !isReactingError;
  const yellowEyeBlink = blinking.yellow && !isSuccess && !isPasswordCautious && !isReactingError;

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 540 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[660px] max-h-[78dvh] overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Subtle ground shadow anchor */}
        <ellipse
          cx="270"
          cy="429"
          rx="224"
          ry="7.5"
          fill="currentColor"
          className="text-black/[0.06] dark:text-black/35"
        />

        {/* =====================================================================
         * CHARACTER 1 — TALL PURPLE RECTANGLE (Back-Left)
         * =================================================================== */}
        <motion.g
          style={{ transformOrigin: '223px 424px' }}
          initial={prefersReducedMotion ? false : { y: 140, rotate: -4, opacity: 0 }}
          animate={purpleBody}
          transition={bodyTransition(0.05, 0, 0.76)}
        >
          {/* Taller, more prominent purple rectangle */}
          <rect x="140" y="66" width="166" height="358" fill="#6E28FF" />

          {/* Face Group */}
          <motion.g
            animate={{ x: purpleFace.x, y: purpleFace.y }}
            transition={faceTransition(0, 0.76)}
          >
            {/* Confused raised/furrowed eyebrows on invalid email format */}
            {isConfusedError && (
              <>
                <line
                  x1="181"
                  y1="88"
                  x2="199"
                  y2="92"
                  stroke="#18181B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <line
                  x1="227"
                  y1="91"
                  x2="245"
                  y2="84"
                  stroke="#18181B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Left & Right Eyes */}
            {isSuccess ? (
              <>
                <path
                  d="M 183 105 Q 191 95 199 105"
                  stroke="#18181B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 227 105 Q 235 95 243 105"
                  stroke="#18181B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            ) : (
              <>
                {/* Left Eye */}
                <motion.g
                  style={{ transformOrigin: '191px 104px' }}
                  animate={{ scaleY: purpleEyeBlink ? 0.12 : 1 }}
                  transition={{ duration: 0.08 }}
                >
                  <circle cx="191" cy="104" r="7.4" fill="#FFFFFF" />
                  <motion.circle
                    cx="191"
                    cy="104"
                    r="3.6"
                    fill="#18181B"
                    animate={{
                      cx: Array.isArray(purpleFace.pupilX)
                        ? purpleFace.pupilX.map((v) => 191 + v)
                        : 191 + purpleFace.pupilX,
                      cy: 104 + purpleFace.pupilY
                    }}
                    transition={faceTransition(0, 0.76)}
                  />
                </motion.g>

                {/* Right Eye */}
                <motion.g
                  style={{ transformOrigin: '235px 104px' }}
                  animate={{ scaleY: purpleEyeBlink ? 0.12 : 1 }}
                  transition={{ duration: 0.08 }}
                >
                  <circle cx="235" cy="104" r="7.4" fill="#FFFFFF" />
                  <motion.circle
                    cx="235"
                    cy="104"
                    r="3.6"
                    fill="#18181B"
                    animate={{
                      cx: Array.isArray(purpleFace.pupilX)
                        ? purpleFace.pupilX.map((v) => 235 + v)
                        : 235 + purpleFace.pupilX,
                      cy: 104 + purpleFace.pupilY
                    }}
                    transition={faceTransition(0, 0.76)}
                  />
                </motion.g>
              </>
            )}

            {/* Mouth Expressions */}
            {isEmailActive ? (
              <motion.rect
                x="210"
                y="112"
                width="6.2"
                height="22"
                rx="1.5"
                fill="#18181B"
                initial={{ scaleY: 0.3, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ duration: 0.18 }}
              />
            ) : isConfusedError ? (
              /* Quizzical tilted mouth for invalid email format */
              <motion.path
                d="M 201 128 Q 212 122 225 126"
                stroke="#18181B"
                strokeWidth="4.6"
                strokeLinecap="round"
                fill="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
              />
            ) : isPasswordCautious || isPasswordExposed || isReactingError ? (
              /* Concerned / worried frown */
              <motion.path
                d="M 200 129 Q 213 116 226 129"
                stroke="#18181B"
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
              />
            ) : isSubmitting ? (
              <motion.circle
                cx="213"
                cy="125"
                r="5.6"
                fill="#18181B"
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16 }}
              />
            ) : isSuccess ? (
              <motion.path
                d="M 198 119 Q 213 136 228 119 Z"
                fill="#18181B"
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
              />
            ) : (
              /* Idle friendly smile */
              <path
                d="M 203 120 Q 213 129 223 120"
                stroke="#18181B"
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </motion.g>
        </motion.g>

        {/* =====================================================================
         * CHARACTER 2 — BLACK RECTANGLE (Mid-Right Layer)
         * =================================================================== */}
        <motion.g
          style={{ transformOrigin: '320px 424px' }}
          initial={prefersReducedMotion ? false : { y: -170, x: 20, rotate: 20, opacity: 0 }}
          animate={blackBody}
          transition={bodyTransition(0.2, 0.04, 0.78)}
        >
          {/* Proportionally enlarged black rectangle */}
          <rect x="266" y="172" width="108" height="252" fill="#1C1D21" />

          {/* Large Expressive White Eyes */}
          <motion.g
            animate={{ x: blackEyes.x, y: blackEyes.y }}
            transition={faceTransition(0.04, 0.78)}
          >
            {isSuccess ? (
              <>
                <path
                  d="M 287 204 Q 296 192 305 204"
                  stroke="#FFFFFF"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 319 204 Q 328 192 337 204"
                  stroke="#FFFFFF"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            ) : (
              <>
                {/* Left Big Eye */}
                <motion.g
                  style={{ transformOrigin: '296px 201px' }}
                  animate={{ scaleY: blackEyeBlink ? 0.1 : 1 }}
                  transition={{ duration: 0.08 }}
                >
                  <circle cx="296" cy="201" r="9.4" fill="#FFFFFF" />
                  <motion.circle
                    cx="296"
                    cy="201"
                    r="4.4"
                    fill="#18181B"
                    animate={{
                      cx: Array.isArray(blackEyes.pupilX)
                        ? blackEyes.pupilX.map((v) => 296 + v)
                        : 296 + blackEyes.pupilX,
                      cy: 201 + blackEyes.pupilY
                    }}
                    transition={faceTransition(0.04, 0.78)}
                  />
                </motion.g>

                {/* Right Big Eye */}
                <motion.g
                  style={{ transformOrigin: '328px 201px' }}
                  animate={{ scaleY: blackEyeBlink ? 0.1 : 1 }}
                  transition={{ duration: 0.08 }}
                >
                  <circle cx="328" cy="201" r="9.4" fill="#FFFFFF" />
                  <motion.circle
                    cx="328"
                    cy="201"
                    r="4.4"
                    fill="#18181B"
                    animate={{
                      cx: Array.isArray(blackEyes.pupilX)
                        ? blackEyes.pupilX.map((v) => 328 + v)
                        : 328 + blackEyes.pupilX,
                      cy: 201 + blackEyes.pupilY
                    }}
                    transition={faceTransition(0.04, 0.78)}
                  />
                </motion.g>
              </>
            )}
          </motion.g>
        </motion.g>

        {/* =====================================================================
         * CHARACTER 3 — ORANGE SEMICIRCLE (Foreground Left)
         * =================================================================== */}
        <motion.g
          style={{ transformOrigin: '180px 424px' }}
          initial={prefersReducedMotion ? false : { y: 110, scaleX: 1.12, scaleY: 0.72, opacity: 0 }}
          animate={orangeBody}
          transition={bodyTransition(0.12, 0.07, 0.74)}
        >
          {/* Larger Orange Semicircle Dome */}
          <path d="M 42 424 A 138 134 0 0 1 318 424 Z" fill="#FF7B2F" />

          {/* Expressive Face */}
          <motion.g
            style={{ transformOrigin: '176px 350px' }}
            animate={{ x: orangeFace.x, y: orangeFace.y, rotate: orangeFace.rotate }}
            transition={faceTransition(0.07, 0.74)}
          >
            {/* Subtle sad/confused brows during error */}
            {isReactingError && (
              <>
                <line
                  x1="133"
                  y1={isConfusedError ? 330 : 332}
                  x2="152"
                  y2={isConfusedError ? 327 : 326}
                  stroke="#18181B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <line
                  x1="198"
                  y1={isConfusedError ? 326 : 326}
                  x2="217"
                  y2={isConfusedError ? 332 : 332}
                  stroke="#18181B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Eyes */}
            {isPasswordExposed ? (
              <>
                <path
                  d="M 134 348 Q 144 338 154 348"
                  stroke="#18181B"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 196 348 Q 206 338 216 348"
                  stroke="#18181B"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            ) : isSuccess ? (
              <>
                <path
                  d="M 135 346 Q 145 335 155 346"
                  stroke="#18181B"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 195 346 Q 205 335 215 346"
                  stroke="#18181B"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            ) : (
              <>
                <motion.circle
                  cx="144"
                  cy="343"
                  r="6.8"
                  fill="#18181B"
                  style={{ transformOrigin: '144px 343px' }}
                  animate={{ scaleY: orangeEyeBlink ? 0.14 : 1 }}
                  transition={{ duration: 0.08 }}
                />
                <motion.circle
                  cx="206"
                  cy="343"
                  r="6.8"
                  fill="#18181B"
                  style={{ transformOrigin: '206px 343px' }}
                  animate={{ scaleY: orangeEyeBlink ? 0.14 : 1 }}
                  transition={{ duration: 0.08 }}
                />
              </>
            )}

            {/* Mouth */}
            {isEmailActive || isSubmitting ? (
              <motion.circle
                cx="175"
                cy="355"
                r="6.6"
                fill="#18181B"
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16 }}
              />
            ) : isPasswordCautious || isPasswordExposed || isReactingError ? (
              /* Sad / worried inverted arc */
              <motion.path
                d="M 163 364 Q 175 352 187 364"
                stroke="#18181B"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
              />
            ) : (
              <path
                d={isSuccess ? 'M 158 350 A 17 16 0 0 0 192 350 Z' : 'M 160 351 A 15 13 0 0 0 190 351 Z'}
                fill="#18181B"
              />
            )}
          </motion.g>
        </motion.g>

        {/* =====================================================================
         * CHARACTER 4 — YELLOW ROUNDED CAPSULE (Foreground Right, TWO EYES)
         * =================================================================== */}
        <motion.g
          style={{ transformOrigin: '432px 424px' }}
          initial={prefersReducedMotion ? false : { y: 130, rotate: 8, opacity: 0 }}
          animate={yellowBody}
          transition={bodyTransition(0.28, 0.1, 0.78)}
        >
          {/* Enlarged Rounded-Top Yellow Capsule */}
          <path
            d="M 366 424 L 366 310 A 66 66 0 0 1 498 310 L 498 424 Z"
            fill="#EACD16"
          />

          {/* Face Group with TWO clearly visible animated eyes */}
          <motion.g
            animate={{ x: yellowFace.x, y: yellowFace.y }}
            transition={faceTransition(0.1, 0.78)}
          >
            {/* TWO Aligned Expressive Eyes */}
            {isPasswordCautious ? (
              /* Nervous squinted horizontal eye dashes (both eyes) */
              <>
                <line
                  x1="404"
                  y1="292"
                  x2="418"
                  y2="292"
                  stroke="#18181B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
                <line
                  x1="446"
                  y1="292"
                  x2="460"
                  y2="292"
                  stroke="#18181B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              </>
            ) : isSuccess ? (
              /* Happy celebratory crescent arches (both eyes) */
              <>
                <path
                  d="M 404 294 Q 411 284 418 294"
                  stroke="#18181B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 446 294 Q 453 284 460 294"
                  stroke="#18181B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            ) : (
              <>
                {/* Yellow Left Eye */}
                <motion.g
                  style={{ transformOrigin: '411px 291px' }}
                  animate={{ scaleY: yellowEyeBlink ? 0.12 : 1 }}
                  transition={{ duration: 0.08 }}
                >
                  <circle cx="411" cy="291" r="7.2" fill="#FFFFFF" />
                  <motion.circle
                    cx="411"
                    cy="291"
                    r="3.6"
                    fill="#18181B"
                    animate={{
                      cx: Array.isArray(yellowFace.pupilX)
                        ? yellowFace.pupilX.map((v) => 411 + v)
                        : 411 + yellowFace.pupilX,
                      cy: 291 + yellowFace.pupilY
                    }}
                    transition={faceTransition(0.1, 0.78)}
                  />
                </motion.g>

                {/* Yellow Right Eye */}
                <motion.g
                  style={{ transformOrigin: '453px 291px' }}
                  animate={{ scaleY: yellowEyeBlink ? 0.12 : 1 }}
                  transition={{ duration: 0.08 }}
                >
                  <circle cx="453" cy="291" r="7.2" fill="#FFFFFF" />
                  <motion.circle
                    cx="453"
                    cy="291"
                    r="3.6"
                    fill="#18181B"
                    animate={{
                      cx: Array.isArray(yellowFace.pupilX)
                        ? yellowFace.pupilX.map((v) => 453 + v)
                        : 453 + yellowFace.pupilX,
                      cy: 291 + yellowFace.pupilY
                    }}
                    transition={faceTransition(0.1, 0.78)}
                  />
                </motion.g>
              </>
            )}

            {/* Mouth */}
            {isPasswordCautious ? (
              /* Nervous squiggly wave */
              <motion.path
                d="M 402 319 Q 412 311 422 319 T 442 319 T 462 316"
                stroke="#18181B"
                strokeWidth="4.4"
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0.2, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.22 }}
              />
            ) : isReactingError ? (
              /* Worried / disapproving frown curve */
              <motion.path
                d={isConfusedError ? 'M 412 320 Q 432 312 452 322' : 'M 412 325 Q 432 311 452 325'}
                stroke="#18181B"
                strokeWidth="4.6"
                strokeLinecap="round"
                fill="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
              />
            ) : isSuccess ? (
              /* Cheerful curved smile */
              <motion.path
                d="M 408 313 Q 432 331 456 313"
                stroke="#18181B"
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
              />
            ) : (
              /* Signature clean geometric bar mouth */
              <motion.line
                x1="398"
                y1="318"
                x2="466"
                y2="318"
                stroke="#18181B"
                strokeWidth="5"
                strokeLinecap="round"
                style={{ transformOrigin: '432px 318px' }}
                animate={{ rotate: yellowFace.mouthRotate }}
                transition={faceTransition(0.1, 0.78)}
              />
            )}
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};
