import { useEffect, useRef, useState } from 'react';

interface ScrollManifestoProps {
  text: string;
}

export function ScrollManifesto({ text }: ScrollManifestoProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const [progress, setProgress] = useState(0.25);

  const words = text.split(' ');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(1);
      return;
    }

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.88;
      const end = vh * 0.25;
      const raw = (start - rect.top) / (start - end);
      setProgress(Math.max(0.12, Math.min(1, raw)));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <p
      ref={containerRef}
      className="font-display text-2xl sm:text-3xl lg:text-[42px] font-medium leading-[1.22] tracking-[-0.025em]"
    >
      {words.map((word, index) => {
        const threshold = index / words.length;
        const lit = progress >= threshold;
        return (
          <span
            key={`${word}-${index}`}
            className={`inline-block mr-[0.26em] transition-colors duration-300 ${
              lit ? 'text-ink' : 'text-slateink/35'
            }`}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}
