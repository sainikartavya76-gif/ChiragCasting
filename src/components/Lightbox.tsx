import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Product } from '../types';

interface LightboxProps {
  product: Product | null;
  fallback?: { src: string; title: string } | null;
  onClose: () => void;
  onQuote?: (productName: string) => void;
}

export function Lightbox({ product, fallback, onClose, onQuote }: LightboxProps) {
  const isOpen = Boolean(product || fallback);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const imgSrc = product?.image_url || fallback?.src || '';
  const title = product?.name || fallback?.title || 'Chirag Casting';

  return (
    <div
      className="fixed inset-0 z-[100] bg-abyss/92 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image preview"
        className="absolute top-5 right-5 inline-flex items-center justify-center h-10 w-10 rounded-[4px] bg-white/10 border border-white/20 text-white hover:bg-cobalt hover:border-cobalt transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className="max-w-4xl w-full bg-white text-ink rounded-[6px] border border-iceborder overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={product ? 'grid md:grid-cols-12' : 'block'}>
          <div className={`${product ? 'md:col-span-7' : ''} bg-white flex items-center justify-center p-4`}>
            <img
              src={imgSrc}
              alt={title}
              className="max-h-[70vh] w-auto max-w-full object-contain rounded-[4px]"
            />
          </div>

          {product ? (
            <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6 border-t md:border-t-0 md:border-l border-iceborder bg-ice">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-cobalt font-semibold">
                  {product.category}
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-ink leading-tight">
                  {product.name}
                </h3>
                <div className="mt-3 inline-block px-2.5 py-1 rounded-[4px] bg-white border border-iceborder font-mono text-xs text-ink">
                  Material: {product.material}
                </div>
                <p className="mt-4 text-sm text-slateink leading-relaxed">{product.description}</p>
                {product.specs && (
                  <p className="mt-4 pt-3 border-t border-iceborder font-mono text-xs text-slateink">
                    Spec: {product.specs}
                  </p>
                )}
              </div>

              {onQuote && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onQuote(product.name);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[4px] bg-cobalt text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  <span>Request Quote for This Part</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="px-5 py-3 bg-ice border-t border-iceborder">
              <p className="font-mono text-xs uppercase tracking-wider text-ink">{title}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
