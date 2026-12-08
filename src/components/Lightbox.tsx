import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LightboxProps {
  src: string | null;
  title?: string;
  onClose: () => void;
}

export function Lightbox({ src, title, onClose }: LightboxProps) {
  useEffect(() => {
    if (!src) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Product image preview'}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image preview"
        className="absolute top-5 right-5 inline-flex items-center justify-center h-10 w-10 rounded-[4px] bg-white/10 border border-white/20 text-white hover:bg-ember hover:border-ember transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      <div className="max-w-4xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <img
          src={src}
          alt={title || 'Chirag Casting component'}
          className="max-h-[82vh] w-auto max-w-full object-contain rounded-[4px] border border-white/15 bg-white"
        />
        {title && (
          <p className="mt-3 font-mono text-xs uppercase tracking-wider text-white/80">
            {title}
          </p>
        )}
      </div>
    </div>
  );
}
