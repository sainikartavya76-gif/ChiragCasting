import { useEffect, useState } from 'react';
import { ArrowUpRight, Box, Image as ImageIcon, X } from 'lucide-react';
import type { Product } from '../types';
import { Foundry3DShowcase } from './Foundry3DShowcase';

interface LightboxProps {
  product: Product | null;
  initialMode?: 'photo' | '3d';
  fallback?: { src: string; title: string } | null;
  onClose: () => void;
  onQuote?: (productName: string) => void;
}

export function Lightbox({
  product,
  initialMode = 'photo',
  fallback,
  onClose,
  onQuote,
}: LightboxProps) {
  const isOpen = Boolean(product || fallback);
  const [mode, setMode] = useState<'photo' | '3d'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, product]);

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
      className="fixed inset-0 z-[100] bg-ink/55 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image preview"
        className="absolute top-5 right-5 inline-flex items-center justify-center h-10 w-10 rounded-[8px] white-glass-strong text-ink hover:text-cobalt transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className="max-w-4xl w-full white-glass-strong text-ink rounded-[14px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={product ? 'grid md:grid-cols-12' : 'block'}>
          <div className={`${product ? 'md:col-span-7' : 'w-full'} p-4 bg-white/40`}>
            {product && (
              <div className="flex items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setMode('photo')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-semibold border transition-colors ${
                    mode === 'photo'
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white/80 text-ash border-stone hover:text-ink'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Real Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-semibold border transition-colors ${
                    mode === '3d'
                      ? 'bg-cobalt text-white border-cobalt'
                      : 'bg-white/80 text-ash border-stone hover:text-ink'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>3D CAD Model</span>
                </button>
              </div>
            )}

            {mode === '3d' && product ? (
              <Foundry3DShowcase
                products={[product]}
                selectedProductId={product.id}
                compact
              />
            ) : (
              <div className="bg-white rounded-[8px] border border-stone flex items-center justify-center p-4 min-h-[280px] sm:min-h-[380px]">
                <img
                  src={imgSrc}
                  alt={title}
                  loading="eager"
                  className="w-full h-[260px] sm:h-[380px] object-contain rounded-[6px] bg-white"
                />
              </div>
            )}
          </div>

          {product ? (
            <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6 border-t md:border-t-0 md:border-l border-stone/70 bg-white/45">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-cobalt font-semibold">
                  {product.category}
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-ink leading-tight">
                  {product.name}
                </h3>
                <div className="mt-3 inline-block px-2.5 py-1 rounded-[6px] bg-white border border-stone font-mono text-xs text-ink">
                  Material: {product.material}
                </div>
                <p className="mt-4 text-sm text-ash leading-relaxed">{product.description}</p>
                {product.specs && (
                  <p className="mt-4 pt-3 border-t border-stone font-mono text-xs text-ash">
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
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-ink text-white text-sm font-semibold hover:bg-cobalt transition-colors"
                >
                  <span>Request Quote for This Part</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="px-5 py-3.5 border-t border-stone bg-white/60">
              <p className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
                {title}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
