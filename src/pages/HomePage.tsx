import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Cog, Factory, Flame, Mail, MapPin, Phone, ShieldCheck, Star } from 'lucide-react';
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
import DecryptedText from '../components/ui/DecryptedText';

const CAP_ICONS = {
  flame: Flame,
  factory: Factory,
  cog: Cog,
  shield: ShieldCheck,
};

const PROCESS_METRICS = [
  { grade: 'Grey CI / SG Iron', pattern: 'In-House Wood & Aluminum', qc: 'Batch Traceable' },
  { grade: 'CI & Mild Steel (MS)', pattern: 'Up to 500 kg Pour', qc: 'Spectrometer & Hardness' },
  { grade: 'CNC + Conventional', pattern: '+/- 0.05 mm Tolerance', qc: 'Bore & Runout Checked' },
  { grade: 'Metallurgical Lab', pattern: '100% Lot Inspection', qc: 'Dimensional QC Sheet' },
];

export function HomePage() {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(isSupabaseConfigured);
  const [activeStage, setActiveStage] = useState(0);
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

  const currentCap = CAPABILITIES[activeStage] || CAPABILITIES[0];
  const currentMeta = PROCESS_METRICS[activeStage] || PROCESS_METRICS[0];
  const CurrentIcon = CAP_ICONS[currentCap.icon];

  return (
    <div className="min-h-screen bg-titanium text-ink">
      <Navbar />

      <main>
        {/* EDITORIAL SWISS-INDUSTRIAL HERO */}
        <section
          id="home"
          className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 border-b border-hairline blueprint-grid-light"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[4px] border border-hairline bg-bone text-[11px] font-mono uppercase tracking-[0.14em] text-ink/80">
                  <span className="h-2 w-2 bg-bronze inline-block shrink-0" />
                  <DecryptedText
                    text="EST. 2018 | RIICO INDUSTRIAL AREA, AJITGARH"
                    animateOn="view"
                    speed={35}
                    maxIterations={8}
                    sequential
                  />
                </div>

                <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-[-0.03em] text-ink leading-[1.01]">
                  <BlurText
                    text="Precision Metal Casting,"
                    animateBy="words"
                    direction="bottom"
                    delay={65}
                    trigger="load"
                    className="inline-flex flex-wrap"
                  />{' '}
                  <span className="font-serif italic font-normal text-bronze block mt-1">
                    Machined to Tolerance.
                  </span>
                </h1>

                <p className="mt-6 text-base sm:text-lg text-ink/75 max-w-xl leading-relaxed">
                  {COMPANY.about}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[4px] text-sm font-semibold text-white bg-ink hover:bg-bronze transition-colors"
                  >
                    <span>Explore {products.length} Castings</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[4px] text-sm font-semibold text-ink border border-hairline bg-bone hover:border-ink/40 transition-colors"
                  >
                    <span>Send CAD Drawing</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <Foundry3DShowcase />
              </div>
            </div>

            {/* React Bits CountUp Engineering Specs Strip */}
            <dl className="mt-14 grid grid-cols-2 lg:grid-cols-4 border border-hairline bg-bone divide-y lg:divide-y-0 lg:divide-x divide-hairline rounded-[6px]">
              <div className="px-5 py-5 sm:px-6 sm:py-6">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  <CountUp to={8} suffix="+" duration={1.1} /> Years
                </dt>
                <dd className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-alloy">
                  Established 2018
                </dd>
              </div>
              <div className="px-5 py-5 sm:px-6 sm:py-6">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  <CountUp to={4.9} decimals={1} duration={1.1} /> / 5.0
                </dt>
                <dd className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-alloy">
                  Client Rating
                </dd>
              </div>
              <div className="px-5 py-5 sm:px-6 sm:py-6">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  <CountUp to={500} duration={1.2} /> kg
                </dt>
                <dd className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-alloy">
                  Max Cast Weight
                </dd>
              </div>
              <div className="px-5 py-5 sm:px-6 sm:py-6">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  +/- <CountUp to={0.05} decimals={2} duration={1.2} /> mm
                </dt>
                <dd className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-alloy">
                  Machining Tolerance
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 01 / LEGACY & FOUNDRY BENTO */}
        <section id="about" className="bg-bone text-ink py-20 sm:py-28 border-b border-hairline">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bronze block">
                01 / Our Foundry Legacy
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-[1.06]">
                Eight years of forging{' '}
                <span className="font-serif italic font-normal text-alloy">traceable</span> parts.
              </h2>
              <p className="mt-6 text-base text-ink/75 leading-relaxed">
                Founded in <strong>{COMPANY.established}</strong> and led by{' '}
                <strong>{COMPANY.ledBy}</strong>, Chirag Casting serves OEMs across India from
                RIICO Industrial Area, Ajitgarh with repeatable CI and MS casting quality.
              </p>

              <div className="mt-7 space-y-2.5">
                <div className="flex items-center gap-3 px-4 py-3 rounded-[4px] bg-titanium border border-hairline">
                  <Star className="w-4 h-4 fill-bronze text-bronze shrink-0" />
                  <span className="text-sm font-semibold text-ink">
                    4.9 / 5.0 Verified Client Rating
                  </span>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 rounded-[4px] bg-titanium border border-hairline">
                  <MapPin className="w-4 h-4 text-bronze shrink-0" />
                  <span className="text-sm font-semibold text-ink">
                    Plot No F-45, RIICO Area, Ajitgarh, Sikar
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={COMPANY.contact.phones[0].href}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] text-sm font-semibold text-white bg-ink hover:bg-bronze transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call +91 94600 60927</span>
                </a>
                <a
                  href={`mailto:${COMPANY.contact.emails[0]}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] text-sm font-semibold border border-hairline bg-white text-ink hover:border-ink/40 transition-colors"
                >
                  <Mail className="w-4 h-4 text-bronze" />
                  <span>Email Us</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              {FACILITY_PHOTOS.map((photo, index) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setZoomPhoto({ src: photo.src, title: photo.alt })}
                  className={`group overflow-hidden rounded-[6px] border border-hairline bg-white shadow-sm cursor-zoom-in relative ${
                    index === 0 ? 'sm:row-span-2 h-52 sm:h-full' : 'h-48 sm:h-60'
                  }`}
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
        </section>

        {/* 02 / INTERACTIVE PROCESS STAGE */}
        <section
          id="capabilities"
          className="bg-ink text-white py-20 sm:py-28 blueprint-grid-dark"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ember block">
                  02 / Core Infrastructure
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.06]">
                  From sand pattern to{' '}
                  <span className="font-serif italic font-normal text-white/75">
                    finished assembly.
                  </span>
                </h2>
              </div>
              <p className="font-mono text-xs text-white/55 uppercase tracking-wider">
                Select Stage [01 - 04]
              </p>
            </div>

            <div className="mt-12 grid lg:grid-cols-12 gap-6 items-stretch">
              {/* Stage Selector List */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                {CAPABILITIES.map((cap, idx) => {
                  const active = idx === activeStage;
                  const Icon = CAP_ICONS[cap.icon];
                  return (
                    <button
                      key={cap.code}
                      type="button"
                      onClick={() => setActiveStage(idx)}
                      className={`text-left p-5 rounded-[6px] border transition-colors ${
                        active
                          ? 'bg-slatewood border-ember'
                          : 'bg-slatewood/50 border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-[4px] ${
                              active ? 'bg-bronze text-white' : 'bg-white/5 text-white/70'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div>
                            <span className="font-mono text-[10px] text-ember block">
                              STAGE {cap.code}
                            </span>
                            <h3 className="font-display text-base sm:text-lg font-bold text-white">
                              {cap.title}
                            </h3>
                          </div>
                        </div>
                        <ArrowUpRight
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-ember' : 'text-white/30'
                          }`}
                        />
                      </div>
                      <p className="mt-2.5 text-xs sm:text-sm text-white/65 leading-relaxed">
                        {cap.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active Stage Visual Showcase */}
              <div className="lg:col-span-7 rounded-[6px] border border-white/15 bg-slatewood overflow-hidden flex flex-col">
                <div className="relative h-64 sm:h-80 lg:h-[360px] bg-ink overflow-hidden">
                  <img
                    src={currentCap.image}
                    alt={currentCap.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slatewood via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] bg-ink/85 border border-white/15 font-mono text-xs text-ember">
                    <CurrentIcon className="w-3.5 h-3.5" />
                    <span>
                      {currentCap.code} / {currentCap.title}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                    {currentCap.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-white/50 block">
                        Material Grade
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-white mt-0.5 block">
                        {currentMeta.grade}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-white/50 block">
                        Capacity / Spec
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-white mt-0.5 block">
                        {currentMeta.pattern}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-white/50 block">
                        Quality Control
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-ember mt-0.5 block">
                        {currentMeta.qc}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03 / PRODUCT CATALOG */}
        <CatalogSection
          products={products}
          loading={loadingProducts}
          onZoomProduct={(prod) => setZoomProduct(prod)}
          onSelectForQuote={handleSelectForQuote}
        />

        {/* 04 / CONTACT & RFQ */}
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
