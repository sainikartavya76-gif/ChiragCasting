import { useEffect, useRef, useState } from 'react';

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

export function isIntroAlreadySeen() {
  return introPlayedInSpa;
}

export function IntroPreloader({ onComplete }: IntroPreloaderProps) {
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(() => introPlayedInSpa);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (introPlayedInSpa) {
      setDone(true);
      onCompleteRef.current?.();
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      introPlayedInSpa = true;
      setDone(true);
      onCompleteRef.current?.();
      return;
    }

    // Never cancel on parent re-renders (e.g., Supabase fetchProducts completion at ~450ms)
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 4200);

    const doneTimer = window.setTimeout(() => {
      introPlayedInSpa = true;
      setDone(true);
      onCompleteRef.current?.();
    }, 4850);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (done) return null;

  return (
    <div
      role="status"
      aria-label="Chirag Casting"
      className={`fixed inset-0 z-[9999] white-glass-stage text-ink overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? 'opacity-0 -translate-y-full pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-200/70 via-white/40 to-blue-100/60" />

      {/* Discreet Skip Action */}
      <div className="absolute top-6 right-6 sm:top-9 sm:right-10 z-20">
        <button
          type="button"
          onClick={() => {
            introPlayedInSpa = true;
            setExiting(true);
            window.setTimeout(() => {
              setDone(true);
              onCompleteRef.current?.();
            }, 350);
          }}
          className="px-4 py-2 rounded-[8px] white-glass-tile text-[11px] font-mono uppercase tracking-[0.18em] text-ink/80 hover:text-cobalt transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Pure 60fps GPU-Composited Letter Reveal */}
      <div className="absolute inset-0 flex items-center justify-center px-5 pointer-events-none">
        <div
          className="white-glass-tile rounded-[22px] px-7 py-12 sm:px-16 sm:py-16 max-w-3xl w-full text-center relative"
          style={{ animation: 'blurRise 0.6s cubic-bezier(0.16,1,0.3,1) both' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/65 to-transparent will-change-transform"
            style={{ animation: 'sheenSweep 2.4s 1.2s ease-in-out infinite' }}
          />

          <p
            className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.3em] text-cobalt font-semibold relative"
            style={{ animation: 'blurRise 0.6s 0.1s cubic-bezier(0.16,1,0.3,1) both' }}
          >
            Est. 2018 &nbsp;|&nbsp; Ajitgarh, Sikar
          </p>

          <h2 className="mt-5 flex flex-wrap items-baseline justify-center gap-x-4 sm:gap-x-6 text-5xl sm:text-7xl lg:text-[92px] leading-[0.98] relative">
            <span className="font-serif italic text-ink inline-flex">
              {FIRST_WORD.map((char, idx) => (
                <span
                  key={`f-${idx}`}
                  className="inline-block will-change-transform"
                  style={{
                    animation: `charLift 0.52s ${(0.22 + idx * 0.08).toFixed(2)}s cubic-bezier(0.16,1,0.3,1) both`,
                  }}
                >
                  {char}
                </span>
              ))}
            </span>

            <span className="font-display font-bold tracking-[-0.04em] text-cobalt inline-flex">
              {SECOND_WORD.map((char, idx) => (
                <span
                  key={`s-${idx}`}
                  className="inline-block will-change-transform"
                  style={{
                    animation: `charLift 0.52s ${(0.78 + idx * 0.08).toFixed(2)}s cubic-bezier(0.16,1,0.3,1) both`,
                  }}
                >
                  {char}
                </span>
              ))}
            </span>
          </h2>

          <div
            className="mx-auto mt-6 h-[1.5px] w-28 bg-cobalt/45 origin-center relative will-change-transform"
            style={{ animation: 'lineExpand 0.7s 1.45s cubic-bezier(0.16,1,0.3,1) both' }}
          />

          <p
            className="mt-6 font-sans text-sm sm:text-base font-medium text-ink/80 tracking-[0.04em] relative"
            style={{ animation: 'blurRise 0.65s 1.75s cubic-bezier(0.16,1,0.3,1) both' }}
          >
            Precision Metal Casting &amp; Machined Machinery Parts
          </p>
        </div>
      </div>

      {/* Smooth 60fps CSS-composited progress line */}
      <div className="absolute left-0 right-0 bottom-0 h-[3px] bg-ink/10">
        <div
          className="h-full origin-left bg-cobalt will-change-transform"
          style={{ animation: 'progressFill 4.2s linear forwards' }}
        />
      </div>
    </div>
  );
}
