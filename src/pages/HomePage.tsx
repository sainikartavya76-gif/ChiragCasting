import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Cog, Factory, Flame, Mail, MapPin, Phone, ShieldCheck, Star } from 'lucide-react';
import { CAPABILITIES, COMPANY, DEFAULT_PRODUCTS, FACILITY_PHOTOS } from '../data/catalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Product } from '../types';
import { Navbar } from '../components/Navbar';
import { Foundry3DShowcase } from '../components/Foundry3DShowcase';
import { CatalogSection } from '../components/CatalogSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { Lightbox } from '../components/Lightbox';
import { WhatsAppButton } from '../components/WhatsAppButton';

const CAP_ICONS = {
  flame: Flame,
  factory: Factory,
  cog: Cog,
  shield: ShieldCheck,
};

export function HomePage() {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(isSupabaseConfigured);
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);
  const [selectedQuoteProduct, setSelectedQuoteProduct] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoadingProducts(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });

        if (!cancelled && !error && data && data.length > 0) {
          setProducts(data as Product[]);
        }
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectForQuote = useCallback((productName: string) => {
    setSelectedQuoteProduct(productName);
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-obsidian text-white">
      <Navbar />

      <main>
        {/* HERO */}
        <section
          id="home"
          className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 border-b border-white/10 foundry-grid"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[4px] border border-white/15 bg-graphite text-[11px] font-mono uppercase tracking-[0.16em] text-white/80">
                  <span className="h-2 w-2 bg-ember inline-block" />
                  <span>Established 2018 | RIICO Industrial Area, Ajitgarh</span>
                </div>

                <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-tight text-white leading-[1.03]">
                  Precision Metal Casting &amp; Machined OEM Parts.
                </h1>

                <p className="mt-6 text-base sm:text-lg text-white/70 max-w-xl leading-relaxed">
                  {COMPANY.about}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[4px] text-sm font-semibold text-white bg-gradient-to-r from-ember to-forge hover:brightness-110 transition"
                  >
                    <span>Explore 14+ Castings</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[4px] text-sm font-semibold text-white border border-white/20 bg-graphite hover:border-white/40 transition-colors"
                  >
                    <span>Send Drawing for Quote</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <Foundry3DShowcase />
              </div>
            </div>

            {/* Key Specs Strip */}
            <dl className="mt-14 grid grid-cols-2 lg:grid-cols-4 border border-white/10 bg-graphite/70 divide-y lg:divide-y-0 lg:divide-x divide-white/10 rounded-[6px]">
              {COMPANY.stats.map((stat) => (
                <div key={stat.label} className="px-5 py-5 sm:px-6 sm:py-6">
                  <dt className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {stat.value}
                  </dt>
                  <dd className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/55">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ABOUT & FACILITY */}
        <section id="about" className="bg-paper text-obsidian py-20 sm:py-28 foundry-grid-light">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-forge block">
                01 / Our Foundry Legacy
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-obsidian leading-[1.08]">
                Built on repeatable tolerances in Rajasthan&apos;s industrial corridor.
              </h2>
              <p className="mt-6 text-base sm:text-lg text-obsidian/80 leading-relaxed">
                Founded in <strong>{COMPANY.established}</strong> and led by{' '}
                <strong>{COMPANY.ledBy}</strong>, Chirag Casting serves agricultural, food-processing,
                and industrial OEMs across India with inspected Cast Iron (CI) and Mild Steel (MS)
                components.
              </p>

              <div className="mt-7 grid sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 px-4 py-3 rounded-[4px] bg-white border border-black/10">
                  <Star className="w-4 h-4 fill-ember text-ember shrink-0" />
                  <span className="text-sm font-semibold text-obsidian">
                    4.9 / 5.0 Client Rating
                  </span>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 rounded-[4px] bg-white border border-black/10">
                  <MapPin className="w-4 h-4 text-forge shrink-0" />
                  <span className="text-sm font-semibold text-obsidian">
                    RIICO Area, Ajitgarh, Sikar
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={COMPANY.contact.phones[0].href}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] text-sm font-semibold text-white bg-gradient-to-r from-ember to-forge hover:brightness-110 transition"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call +91 94600 60927</span>
                </a>
                <a
                  href={`mailto:${COMPANY.contact.emails[0]}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] text-sm font-semibold border border-black/20 bg-white text-obsidian hover:bg-black/5 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Us</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              {FACILITY_PHOTOS.map((photo, index) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setLightbox({ src: photo.src, title: photo.alt })}
                  className={`group overflow-hidden rounded-[6px] border border-black/10 bg-white shadow-sm cursor-zoom-in ${
                    index % 2 === 1 ? 'sm:mt-6' : ''
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="w-full h-44 sm:h-56 object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* INFRASTRUCTURE & CAPABILITIES */}
        <section
          id="capabilities"
          className="bg-obsidian text-white py-20 sm:py-28 border-t border-white/10 foundry-grid"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ember block">
                02 / Core Capabilities
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                Infrastructure built from pattern to finished part.
              </h2>
              <p className="mt-4 text-white/70 text-base sm:text-lg">
                Sand mold casting, grey iron and mild steel pouring, CNC machining, and metallurgical QC under one roof.
              </p>
            </div>

            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CAPABILITIES.map((cap) => {
                const Icon = CAP_ICONS[cap.icon];
                return (
                  <article
                    key={cap.code}
                    className="group rounded-[6px] bg-graphite border border-white/10 overflow-hidden flex flex-col hover:border-ember/50 transition-colors"
                  >
                    <div className="relative h-44 overflow-hidden bg-obsidian">
                      <img
                        src={cap.image}
                        alt={cap.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 px-2 py-1 rounded-[4px] bg-obsidian/85 border border-white/15 font-mono text-[11px] text-ember">
                        {cap.code}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] bg-gradient-to-r from-ember to-forge mb-4">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">{cap.title}</h3>
                      <p className="mt-2 text-sm text-white/65 leading-relaxed">{cap.summary}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* CATALOG */}
        <CatalogSection
          products={products}
          loading={loadingProducts}
          onZoomImage={(src, title) => setLightbox({ src, title })}
          onSelectForQuote={handleSelectForQuote}
        />

        {/* CONTACT */}
        <ContactSection
          selectedProduct={selectedQuoteProduct}
          onClearSelectedProduct={() => setSelectedQuoteProduct('')}
        />
      </main>

      <Footer />
      <WhatsAppButton />
      <Lightbox
        src={lightbox?.src || null}
        title={lightbox?.title}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
