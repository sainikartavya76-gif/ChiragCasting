import { useMemo, useState } from 'react';
import { ArrowRight, Search, ZoomIn } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import type { Product, ProductCategory } from '../types';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  onZoomImage: (src: string, title: string) => void;
  onSelectForQuote: (productName: string) => void;
}

export function CatalogSection({
  products,
  loading,
  onZoomImage,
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
    <section id="catalog" className="bg-white text-obsidian py-20 sm:py-28 border-t border-black/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-forge block">
              03 / Product Catalog
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-obsidian">
              Engineered castings, ready for the line.
            </h2>
            <p className="mt-4 text-obsidian/70 text-base sm:text-lg">
              Click any photo to inspect machining finish, or request an OEM batch quote directly.
            </p>
          </div>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] text-sm font-semibold text-white bg-gradient-to-r from-ember to-forge hover:brightness-110 transition"
          >
            <span>Request Custom Casting</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-black/10">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-2 rounded-[4px] text-xs font-semibold border transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-obsidian text-white border-obsidian'
                  : 'bg-paper text-obsidian/75 border-black/10 hover:border-black/25'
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
                    ? 'bg-obsidian text-white border-obsidian'
                    : 'bg-paper text-obsidian/75 border-black/10 hover:border-black/25'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-obsidian/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pulleys, thresher, CI..."
              aria-label="Search product catalog"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-[4px] bg-paper border border-black/15 text-sm text-obsidian placeholder:text-obsidian/45 outline-none focus:border-ember transition-colors"
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-[6px] border border-black/10 bg-paper h-80 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 rounded-[6px] border border-black/10 bg-paper p-10 text-center">
            <p className="font-semibold text-obsidian">No matching products found.</p>
            <p className="mt-1 text-sm text-obsidian/65">
              Clear the search filter or send your CAD drawing directly for custom manufacturing.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((product) => (
              <article
                key={product.id}
                className="group flex flex-col rounded-[6px] border border-black/10 bg-paper overflow-hidden hover:border-black/25 hover:shadow-lg transition-all"
              >
                <button
                  type="button"
                  onClick={() => onZoomImage(product.image_url, product.name)}
                  className="aspect-square bg-white relative overflow-hidden cursor-zoom-in text-left"
                  aria-label={`Inspect ${product.name}`}
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-[4px] bg-obsidian/85 text-white font-mono text-[10px] uppercase tracking-wider">
                    {product.material}
                  </span>
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-obsidian/90 text-white text-xs font-medium">
                      <ZoomIn className="w-3.5 h-3.5 text-ember" />
                      Inspect
                    </span>
                  </div>
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-forge font-semibold">
                      {product.category}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-obsidian leading-snug">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-obsidian/70 leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-obsidian/60 truncate">
                      {product.specs || 'OEM Spec'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectForQuote(product.name)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] bg-obsidian text-white text-xs font-semibold hover:bg-ember transition-colors"
                    >
                      <span>Quote</span>
                      <ArrowRight className="w-3 h-3" />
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
