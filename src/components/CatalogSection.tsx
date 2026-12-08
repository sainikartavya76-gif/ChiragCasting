import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search, UploadCloud, ZoomIn } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import type { Product, ProductCategory } from '../types';
import SpotlightCard from './ui/SpotlightCard';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  onZoomProduct: (product: Product) => void;
  onSelectForQuote: (productName: string) => void;
}

export function CatalogSection({
  products,
  loading,
  onZoomProduct,
  onSelectForQuote,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [query, setQuery] = useState('');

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
    <section id="catalog" className="bg-titanium text-ink py-20 sm:py-28 border-t border-hairline">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze block">
              03 / Product Catalog
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-[1.06]">
              Engineered castings,{' '}
              <span className="font-serif italic font-normal text-alloy">ready for the line.</span>
            </h2>
            <p className="mt-4 text-ink/70 text-base sm:text-lg">
              Click any casting to inspect tolerances and finish, or add new parts and photos from the Owner Portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-[4px] border border-hairline bg-bone text-xs sm:text-sm font-semibold text-ink hover:border-ink/40 transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-bronze" />
              <span>Add / Upload Product Photo</span>
            </Link>
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-[4px] text-xs sm:text-sm font-semibold text-white bg-ink hover:bg-bronze transition-colors"
            >
              <span>Custom OEM Quote</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-hairline">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-2 rounded-[4px] text-xs font-semibold border transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-ink text-white border-ink'
                  : 'bg-bone text-ink/75 border-hairline hover:border-ink/35'
              }`}
            >
              All ({products.filter((p) => p.is_active).length})
            </button>
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-[4px] text-xs font-semibold border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-ink text-white border-ink'
                    : 'bg-bone text-ink/75 border-hairline hover:border-ink/35'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-alloy absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pulleys, thresher, CI..."
              aria-label="Search product catalog"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-[4px] bg-bone border border-hairline text-sm text-ink placeholder:text-alloy/70 outline-none focus:border-bronze transition-colors"
            />
          </div>
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-[6px] border border-hairline bg-bone h-80 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 rounded-[6px] border border-hairline bg-bone p-10 text-center">
            <p className="font-semibold text-ink">No matching products found.</p>
            <p className="mt-1 text-sm text-alloy">
              Clear your search filter or upload a new part photo via the Owner Portal.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((product, index) => (
              <SpotlightCard
                key={product.id}
                theme="light"
                spotlightColor="#b84a14"
                intensity={0.14}
                borderGlow={0.45}
                className="group flex flex-col border border-hairline bg-white transition-transform duration-300 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onZoomProduct(product)}
                  className="aspect-square bg-bone relative overflow-hidden cursor-zoom-in text-left w-full border-b border-hairline"
                  aria-label={`Inspect ${product.name}`}
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-[4px] bg-ink/85 text-white font-mono text-[10px] uppercase tracking-wider">
                    {String(index + 1).padStart(2, '0')} | {product.material}
                  </span>
                  <div className="absolute inset-0 bg-ink/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-ink text-white text-xs font-semibold">
                      <ZoomIn className="w-3.5 h-3.5 text-ember" />
                      Inspect Part
                    </span>
                  </div>
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-bronze font-semibold">
                      {product.category}
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-ink leading-snug">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-ink/70 leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-hairline flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-alloy truncate">
                      {product.specs || 'OEM Spec'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectForQuote(product.name)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] bg-ink text-white text-xs font-semibold hover:bg-bronze transition-colors"
                    >
                      <span>Quote</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
