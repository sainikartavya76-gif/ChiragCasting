import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface IntroPreloaderProps {
  onComplete?: () => void;
}

const FIRST_WORD = 'Chirag'.split('');
const SECOND_WORD = 'Casting'.split('');

// Stays true for SPA back-navigation; resets naturally on full browser refresh (F5)
let introPlayedInSpa = false;

export function markIntroSeen() {
  introPlayedInSpa = true;
}

export function IntroPreloader({ onComplete }: IntroPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(() => introPlayedInSpa);

  useEffect(() => {
    if (introPlayedInSpa) {
      setDone(true);
      onComplete?.();
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      introPlayedInSpa = true;
      setDone(true);
      onComplete?.();
      return;
    }

    introPlayedInSpa = true;

    // 4.8s comfortable choreographed timeline so visitors watch the name write in & breathe
    const duration = 4800;
    const t0 = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      setProgress(p);

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setExiting(true);
          window.setTimeout(() => {
            setDone(true);
            onComplete?.();
          }, 750);
        }, 280);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  if (done) return null;

  return (
    <div
      role="status"
      aria-label="Chirag Casting"
      className={`fixed inset-0 z-[9999] white-glass-stage text-ink overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? 'opacity-0 -translate-y-full pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Slowly drifting blurred industrial backdrop so the white glass stays alive */}
      <motion.div
        initial={{ scale: 1.16, opacity: 0.25 }}
        animate={{ scale: 1.06, opacity: 0.36 }}
        transition={{ duration: 4.8, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src="/images/A.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover blur-xl"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/15 to-white/60" />
      </motion.div>

      {/* Discreet Skip Action */}
      <div className="absolute top-6 right-6 sm:top-9 sm:right-10 z-20">
        <button
          type="button"
          onClick={() => {
            setExiting(true);
            window.setTimeout(() => {
              setDone(true);
              onComplete?.();
            }, 400);
          }}
          className="px-4 py-2 rounded-[8px] white-glass text-[11px] font-mono uppercase tracking-[0.18em] text-ink/75 hover:text-cobalt transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Choreographed Centerpiece: Chirag Casting writes in letter-by-letter + shimmering glass sheen */}
      <div className="absolute inset-0 flex items-center justify-center px-5 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="white-glass-strong rounded-[22px] px-7 py-12 sm:px-16 sm:py-16 max-w-3xl w-full text-center relative"
        >
          {/* Continuous subtle diagonal glass specular light sweep */}
          <motion.div
            aria-hidden="true"
            initial={{ x: '-120%' }}
            animate={{ x: '220%' }}
            transition={{
              duration: 2.6,
              delay: 1.4,
              repeat: Infinity,
              repeatDelay: 0.6,
              ease: [0.4, 0, 0.2, 1],
            }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
          />

          <motion.p
            initial={{ opacity: 0, letterSpacing: '0.45em' }}
            animate={{ opacity: 1, letterSpacing: '0.32em' }}
            transition={{ duration: 1.1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-[11px] sm:text-xs uppercase text-cobalt font-semibold relative"
          >
            Est. 2018 &nbsp;|&nbsp; Ajitgarh, Sikar
          </motion.p>

          <h2 className="mt-5 flex flex-wrap items-baseline justify-center gap-x-4 sm:gap-x-6 text-5xl sm:text-7xl lg:text-[92px] leading-[0.98] relative">
            <span className="font-serif italic text-ink inline-flex">
              {FIRST_WORD.map((char, idx) => (
                <motion.span
                  key={`f-${idx}`}
                  initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.55,
                    delay: 0.28 + idx * 0.085,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </span>

            <span className="font-display font-bold tracking-[-0.04em] text-cobalt inline-flex">
              {SECOND_WORD.map((char, idx) => (
                <motion.span
                  key={`s-${idx}`}
                  initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.55,
                    delay: 0.85 + idx * 0.085,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </span>
          </h2>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1.0, delay: 1.65, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 h-[1.5px] w-28 bg-cobalt/45 origin-center relative"
          />

          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: 2.0, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 font-sans text-sm sm:text-base font-medium text-ink/80 tracking-[0.04em] relative"
          >
            Precision Metal Casting &amp; Machined Machinery Parts
          </motion.p>
        </motion.div>
      </div>

      {/* Subtle Ultra-Thin Bottom Progress Line */}
      <div className="absolute left-0 right-0 bottom-0 h-[3px] bg-ink/10">
        <div
          className="h-full origin-left transition-transform duration-75 bg-cobalt"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}
