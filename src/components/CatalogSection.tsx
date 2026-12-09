import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Box, Search, UploadCloud, ZoomIn } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import type { Product } from '../types';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  onInspectProduct: (product: Product, mode?: 'photo' | '3d') => void;
  onSelectForQuote: (productName: string) => void;
}

export function CatalogSection({
  products,
  loading,
  onInspectProduct,
  onSelectForQuote,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(PRODUCT_CATEGORIES);
    products.forEach((p) => {
      if (p.is_active && p.category?.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.is_active) return false;
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, selectedCategory, query]);

  return (
    <section id="catalog" className="white-glass-stage text-ink py-20 sm:py-28 relative overflow-hidden border-t border-stone">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/images/C.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-[0.34] blur-sm scale-105"
        />
        <div className="absolute -top-24 right-10 h-96 w-96 bg-cobalt/20 blur-3xl" />
        <div className="absolute bottom-10 left-0 h-80 w-80 bg-ink/20 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/25 to-slate-300/65" />
      </div>
      <div className="pointer-events-none absolute inset-0 grain-layer" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <div className="white-glass-strong rounded-[14px] p-6 sm:p-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cobalt block">
              03 / Frosted White Glass Catalog
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.06]">
              Engineered casting catalog,{' '}
              <span className="font-serif italic font-normal text-ash">
                inspectable in 3D &amp; photo.
              </span>
            </h2>
            <p className="mt-3 text-ash text-sm sm:text-base">
              Click any card to zoom the real part photo, switch into its 3D CAD model, or upload new products from the Owner Portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-[8px] white-glass text-xs sm:text-sm font-semibold text-ink hover:text-cobalt transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-cobalt" />
              <span>Add / Upload New Photo</span>
            </Link>
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-[8px] text-xs sm:text-sm font-semibold text-white bg-ink hover:bg-cobalt transition-colors"
            >
              <span>Request Custom Batch</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-6 white-glass rounded-[12px] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-2 rounded-[6px] text-xs font-semibold border transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-cobalt text-white border-cobalt shadow-sm'
                  : 'bg-white/75 text-ink border-stone hover:border-cobalt hover:text-cobalt'
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-[6px] text-xs font-semibold border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-cobalt text-white border-cobalt shadow-sm'
                    : 'bg-white/75 text-ink border-stone hover:border-cobalt hover:text-cobalt'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pulleys, thresher, CI..."
              aria-label="Search product catalog"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-[6px] bg-white/85 border border-stone text-sm text-ink placeholder:text-ash/60 outline-none focus:border-cobalt transition-colors"
            />
          </div>
        </div>

        {/* White Frosted Glass Cards */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="rounded-[12px] white-glass h-80 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-[12px] white-glass p-10 text-center">
            <p className="font-semibold text-ink">No matching products found.</p>
            <p className="mt-1 text-sm text-ash">
              Clear your search filter or upload a new part photo via the Owner Portal.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((product, index) => (
              <article
                key={product.id}
                className="group flex flex-col rounded-[12px] white-glass transition-transform duration-300 hover:-translate-y-1"
              >
                <button
                  type="button"
                  onClick={() => onInspectProduct(product, 'photo')}
                  className="aspect-square bg-white relative overflow-hidden cursor-zoom-in text-left w-full"
                  aria-label={`Inspect ${product.name}`}
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-[5px] bg-white/90 backdrop-blur-md text-ink border border-white font-mono text-[10px] uppercase tracking-wider shadow-sm">
                    {String(index + 1).padStart(2, '0')} | {product.material}
                  </span>
                  <div className="absolute inset-0 bg-ink/15 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white/95 text-ink text-xs font-semibold shadow-sm">
                      <ZoomIn className="w-3.5 h-3.5 text-cobalt" />
                      Inspect Photo
                    </span>
                  </div>
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-cobalt font-semibold">
                      {product.category}
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-ink leading-snug">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-ash leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product, '3d')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-stone bg-white/80 text-xs font-mono text-cobalt hover:border-cobalt hover:bg-cobalt hover:text-white transition-colors"
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>3D CAD</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectForQuote(product.name)}
                      className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-ink text-white text-xs font-semibold hover:bg-cobalt transition-colors"
                    >
                      <span>Quote</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
