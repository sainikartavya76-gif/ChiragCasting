import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Cog,
  Factory,
  Flame,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { CAPABILITIES, COMPANY, DEFAULT_PRODUCTS, FACILITY_PHOTOS } from '../data/catalog';
import { fetchProducts } from '../lib/catalogStore';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Product } from '../types';
import { Navbar } from '../components/Navbar';
import { Foundry3DShowcase } from '../components/Foundry3DShowcase';
import { CatalogSection } from '../components/CatalogSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { Lightbox } from '../components/Lightbox';
import { WhatsAppButton } from '../components/WhatsAppButton';
import BlurText from '../components/ui/BlurText';
import CountUp from '../components/ui/CountUp';

const CAP_ICONS = {
  flame: Flame,
  factory: Factory,
  cog: Cog,
  shield: ShieldCheck,
};

export function HomePage() {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(isSupabaseConfigured);
  const [zoomProduct, setZoomProduct] = useState<Product | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; title: string } | null>(null);
  const [selectedQuoteProduct, setSelectedQuoteProduct] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchProducts(true).then((list) => {
      if (!cancelled) {
        setProducts(list);
        setLoadingProducts(false);
      }
    });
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
    <div className="min-h-screen bg-spatialbg text-white">
      <Navbar />

      <main>
        {/* SECTION 1: SPATIAL UI COCKPIT (inspired by Spatial UI reference) */}
        <section id="home" className="spatial-backdrop py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1360px] rounded-[14px] spatial-glass shadow-[0_32px_90px_rgba(0,0,0,0.55)] overflow-hidden">
            {/* Spatial Window Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-black/20">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-mintglow inline-block" />
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/80">
                  Chirag Casting // Spatial Engineering Console
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-white/65">
                <span>RIICO Ajitgarh, Sikar</span>
                <span className="text-white/25">|</span>
                <span className="text-mintglow">CI &amp; MS Foundry</span>
              </div>
            </div>

            {/* Spatial Window Body: Left Dock + Center 3D + Right Telemetry Bento */}
            <div className="p-4 sm:p-6 lg:p-8 grid lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Slim Spatial Icon Rail (Desktop) */}
              <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-between py-3 px-2 rounded-[10px] bg-white/[0.04] border border-white/10">
                <div className="flex flex-col gap-3">
                  <a
                    href="#home"
                    title="3D Overview"
                    className="h-10 w-10 rounded-[6px] bg-tealforge text-white flex items-center justify-center"
                  >
                    <Box className="w-4 h-4" />
                  </a>
                  <a
                    href="#capabilities"
                    title="Infrastructure"
                    className="h-10 w-10 rounded-[6px] bg-white/[0.05] text-white/70 hover:text-white flex items-center justify-center border border-white/10"
                  >
                    <Factory className="w-4 h-4" />
                  </a>
                  <a
                    href="#catalog"
                    title="Product Catalog"
                    className="h-10 w-10 rounded-[6px] bg-white/[0.05] text-white/70 hover:text-white flex items-center justify-center border border-white/10"
                  >
                    <Layers className="w-4 h-4" />
                  </a>
                  <a
                    href="#contact"
                    title="Contact & Quote"
                    className="h-10 w-10 rounded-[6px] bg-white/[0.05] text-white/70 hover:text-white flex items-center justify-center border border-white/10"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
                <span className="font-mono text-[10px] text-white/40 tracking-widest [writing-mode:vertical-rl] rotate-180">
                  2018-2026
                </span>
              </div>

              {/* Center Stage: Title + 3D CAD Object with Spatial Hotspots */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-5">
                <div>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.04]">
                    <BlurText
                      text="Precision Metal Casting,"
                      animateBy="words"
                      direction="bottom"
                      delay={55}
                      trigger="load"
                      className="inline-flex flex-wrap"
                    />{' '}
                    <span className="font-serif italic font-normal text-mintglow block mt-0.5">
                      Machined to +/- 0.05 mm.
                    </span>
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-white/70 leading-relaxed max-w-xl">
                    {COMPANY.about}
                  </p>
                </div>

                <Foundry3DShowcase />
              </div>

              {/* Right Column: 2x2 Spatial Glass Telemetry Bento + Actions */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                <div className="grid grid-cols-2 gap-3.5">
                  {/* Card 1: Years */}
                  <div className="rounded-[10px] bg-white/[0.05] border border-white/12 p-4 flex flex-col justify-between min-h-[142px]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/60">
                      <span>EXPERIENCE</span>
                      <span className="text-mintglow">EST. 2018</span>
                    </div>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                        <CountUp to={8} suffix="+" duration={1.1} trigger="load" /> Years
                      </p>
                      <svg viewBox="0 0 120 22" className="w-full h-5 mt-2" aria-hidden="true">
                        {[12, 22, 32, 42, 52, 62, 72, 82, 92, 102].map((x, idx) => (
                          <rect
                            key={x}
                            x={x}
                            y={18 - (idx + 2) * 1.4}
                            width="4"
                            height={(idx + 2) * 1.4}
                            fill={idx >= 7 ? '#2DD4BF' : 'rgba(255,255,255,0.28)'}
                            rx="1"
                          />
                        ))}
                      </svg>
                    </div>
                  </div>

                  {/* Card 2: Rating */}
                  <div className="rounded-[10px] bg-tealforge/25 border border-mintglow/40 p-4 flex flex-col justify-between min-h-[142px]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/80">
                      <span>CLIENT RATING</span>
                      <Star className="w-3.5 h-3.5 fill-mintglow text-mintglow" />
                    </div>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                        <CountUp to={4.9} decimals={1} duration={1.1} trigger="load" />{' '}
                        <span className="text-sm font-normal text-white/75">/ 5.0</span>
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-mintglow">
                        OEM REPEATABLE QUALITY
                      </p>
                    </div>
                  </div>

                  {/* Card 3: Cast Weight */}
                  <div className="rounded-[10px] bg-white/[0.05] border border-white/12 p-4 flex flex-col justify-between min-h-[142px]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/60">
                      <span>MAX CAST</span>
                      <span className="text-white/50">CI / MS</span>
                    </div>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                        <CountUp to={500} duration={1.2} trigger="load" /> kg
                      </p>
                      <svg viewBox="0 0 120 26" className="w-full h-6 mt-2" aria-hidden="true">
                        <polyline
                          fill="none"
                          stroke="#2DD4BF"
                          strokeWidth="1.8"
                          points="4,20 22,17 40,19 58,11 76,13 96,6 116,4"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Card 4: Tolerance */}
                  <div className="rounded-[10px] bg-white/[0.05] border border-white/12 p-4 flex flex-col justify-between min-h-[142px]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/60">
                      <span>TOLERANCE</span>
                      <span className="text-mintglow">CNC QC</span>
                    </div>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                        +/- <CountUp to={0.05} decimals={2} duration={1.2} trigger="load" />
                        <span className="text-sm font-normal text-white/75 ml-1">mm</span>
                      </p>
                      <svg viewBox="0 0 120 26" className="w-full h-6 mt-2" aria-hidden="true">
                        <polyline
                          fill="none"
                          stroke="rgba(255,255,255,0.45)"
                          strokeWidth="1.5"
                          points="4,13 24,13 36,5 48,21 60,13 84,13 96,8 108,16 116,13"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Spatial CTA Card */}
                <div className="rounded-[10px] bg-white/[0.05] border border-white/12 p-4 sm:p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-mintglow">
                        Direct Foundry Desk
                      </p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        Led by {COMPANY.ledBy}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-white/70 tabular-nums">
                      {products.filter((p) => p.is_active).length} Parts Ready
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href="#catalog"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[6px] bg-tealforge hover:bg-teal-500 text-xs font-semibold text-white transition-colors"
                    >
                      <span>View Catalog</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="#contact"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[6px] border border-white/20 bg-white/[0.04] hover:border-mintglow text-xs font-semibold text-white transition-colors"
                    >
                      <span>24h Quote</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Spatial Bottom Product Dock: ALL 14 Products Visible Here Too */}
            <div className="border-t border-white/10 bg-black/25 px-4 sm:px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
                  All {products.filter((p) => p.is_active).length} Manufactured Castings (Click to Inspect)
                </span>
                <a
                  href="#catalog"
                  className="font-mono text-[11px] text-mintglow hover:underline inline-flex items-center gap-1"
                >
                  <span>Full Catalog</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {products
                  .filter((p) => p.is_active)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setZoomProduct(item)}
                      className="shrink-0 w-28 sm:w-32 rounded-[8px] bg-white/[0.05] border border-white/12 hover:border-mintglow overflow-hidden text-left transition-colors group"
                    >
                      <div className="h-20 bg-white overflow-hidden">
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <p className="px-2 py-1.5 text-[11px] font-medium text-white/90 truncate">
                        {item.name}
                      </p>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: ARCHITECTURAL MINIMALISM (inspired by Minimalism / Mitrex reference) */}
        <section id="capabilities" className="bg-limestone text-ink py-20 sm:py-28 border-t border-stoneborder">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 items-end pb-12 border-b border-stoneborder">
              <div className="lg:col-span-7">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-tealforge block">
                  01 / Infrastructure &amp; Capabilities
                </span>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.025em] text-ink leading-[1.04]">
                  Technical infrastructure,{' '}
                  <span className="font-serif italic font-normal text-mutedink">
                    built under one roof.
                  </span>
                </h2>
                <p className="mt-4 text-base text-mutedink max-w-2xl leading-relaxed">
                  Integrated sand mold foundry, grey iron and mild steel pouring, CNC machining (+/- 0.05 mm), and in-house metallurgical inspection.
                </p>
              </div>

              {/* Mitrex-style Geometric Radial Linework Motif */}
              <div className="lg:col-span-5 flex lg:justify-end items-center">
                <svg
                  viewBox="0 0 240 120"
                  className="w-56 h-28 text-ink/85"
                  fill="none"
                  aria-hidden="true"
                >
                  {Array.from({ length: 19 }).map((_, idx) => {
                    const angle = (Math.PI * idx) / 18;
                    const x1 = 120 + Math.cos(angle) * 24;
                    const y1 = 112 - Math.sin(angle) * 24;
                    const x2 = 120 + Math.cos(angle) * 108;
                    const y2 = 112 - Math.sin(angle) * 108;
                    return (
                      <line
                        key={idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="currentColor"
                        strokeWidth={idx % 3 === 0 ? '2' : '1.1'}
                      />
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* ALL 4 Capability Photos (A.png, B.png, C.png, D.png) Visible Together */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-x border-b border-stoneborder divide-y sm:divide-y-0 sm:divide-x divide-stoneborder bg-white/45">
              {CAPABILITIES.map((cap) => {
                const Icon = CAP_ICONS[cap.icon];
                return (
                  <article
                    key={cap.code}
                    className="group p-5 flex flex-col justify-between gap-4 hover:bg-white transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-xs text-mutedink">{cap.code}</span>
                        <Icon className="w-4 h-4 text-tealforge" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setZoomPhoto({ src: cap.image, title: cap.title })}
                        className="w-full h-44 rounded-[6px] overflow-hidden border border-stoneborder bg-white cursor-zoom-in block"
                      >
                        <img
                          src={cap.image}
                          alt={cap.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                      <h3 className="mt-4 font-display text-lg font-bold text-ink">{cap.title}</h3>
                      <p className="mt-2 text-xs sm:text-sm text-mutedink leading-relaxed">
                        {cap.summary}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-stoneborder flex items-center justify-between text-[11px] font-mono text-ink/70">
                      <span>RIICO AJITGARH</span>
                      <span className="text-tealforge font-semibold">VERIFIED QC</span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* ABOUT & ALL 4 FACILITY PHOTOS (1.jpg, 2.jpg, 3.jpg, 4.jpg) */}
            <div id="about" className="mt-16 grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-tealforge block">
                  02 / Foundry Legacy
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-[1.08]">
                  Eight years of precision in Rajasthan&apos;s Sikar corridor.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-mutedink leading-relaxed">
                  Founded in <strong>{COMPANY.established}</strong> and led by{' '}
                  <strong>{COMPANY.ledBy}</strong>, Chirag Casting manufactures single-piece
                  prototypes and repeatable OEM runs up to 500 kg cast weight with +/- 0.05 mm
                  machining tolerance.
                </p>

                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center gap-3 px-4 py-3 rounded-[6px] bg-white border border-stoneborder">
                    <Star className="w-4 h-4 fill-tealforge text-tealforge shrink-0" />
                    <span className="text-sm font-semibold text-ink">
                      4.9 / 5.0 Client Rating
                    </span>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-3 rounded-[6px] bg-white border border-stoneborder">
                    <MapPin className="w-4 h-4 text-tealforge shrink-0" />
                    <span className="text-sm font-semibold text-ink">
                      RIICO Industrial Area, Ajitgarh, Sikar
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={COMPANY.contact.phones[0].href}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-[6px] text-sm font-semibold text-white bg-ink hover:bg-tealforge transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call +91 94600 60927</span>
                  </a>
                  <a
                    href={`mailto:${COMPANY.contact.emails[0]}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-[6px] text-sm font-semibold border border-stoneborder bg-white text-ink hover:border-ink transition-colors"
                  >
                    <Mail className="w-4 h-4 text-tealforge" />
                    <span>Email Us</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 gap-4">
                {FACILITY_PHOTOS.map((photo) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setZoomPhoto({ src: photo.src, title: photo.alt })}
                    className="group overflow-hidden rounded-[8px] border border-stoneborder bg-white cursor-zoom-in relative h-48 sm:h-56"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-[4px] bg-ink/85 text-white font-mono text-[10px]">
                      {photo.alt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: GLASSMORPHISM CATALOG (inspired by Glassmorphism reference) */}
        <CatalogSection
          products={products}
          loading={loadingProducts}
          onZoomProduct={(prod) => setZoomProduct(prod)}
          onSelectForQuote={handleSelectForQuote}
        />

        {/* SECTION 4: CONTACT & RFQ */}
        <ContactSection
          selectedProduct={selectedQuoteProduct}
          onClearSelectedProduct={() => setSelectedQuoteProduct('')}
        />
      </main>

      <Footer />
      <WhatsAppButton />
      <Lightbox
        product={zoomProduct}
        fallback={zoomPhoto}
        onClose={() => {
          setZoomProduct(null);
          setZoomPhoto(null);
        }}
        onQuote={handleSelectForQuote}
      />
    </div>
  );
}
