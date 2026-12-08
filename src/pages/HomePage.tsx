import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Cog, Factory, Flame, Mail, MapPin, Phone, ShieldCheck, Star } from 'lucide-react';
import { CAPABILITIES, COMPANY, DEFAULT_PRODUCTS, FACILITY_PHOTOS } from '../data/catalog';
import { fetchProducts } from '../lib/catalogStore';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Product } from '../types';
import { Navbar } from '../components/Navbar';
import { ProductWaveHero3D } from '../components/ProductWaveHero3D';
import { ScrollManifesto } from '../components/ScrollManifesto';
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
    <div className="min-h-screen bg-abyss text-white">
      <Navbar />

      <main>
        {/* BAND 1: MONUMENTAL 3D WAVE GALLERY HERO (folio-books-hero + agent-wave inspired) */}
        <section
          id="home"
          className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 bg-abyss cad-grid-dark overflow-hidden"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[4px] border border-chromeline bg-steelpanel text-[11px] font-mono uppercase tracking-[0.16em] text-laser">
              <span className="h-2 w-2 bg-laser inline-block shrink-0" />
              <DecryptedText
                text="RIICO AJITGARH, SIKAR | PRECISION FOUNDRY & CNC"
                animateOn="view"
                speed={32}
                maxIterations={8}
                sequential
              />
            </div>

            <h1 className="mt-6 font-display text-4xl sm:text-6xl lg:text-[74px] font-bold tracking-[-0.035em] text-white leading-[0.98] max-w-5xl mx-auto">
              <BlurText
                text="Industrial Metal Casting,"
                animateBy="words"
                direction="bottom"
                delay={60}
                trigger="load"
                className="inline-flex flex-wrap justify-center"
              />{' '}
              <span className="font-serif italic font-normal text-laser block mt-1">
                Machined to Tolerance.
              </span>
            </h1>

            <p className="mt-5 text-sm sm:text-base text-white/65 max-w-2xl mx-auto leading-relaxed">
              {COMPANY.about}
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] text-sm font-semibold text-white bg-cobalt hover:bg-blue-500 transition-colors"
              >
                <span>Explore {products.length} Castings</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] text-sm font-semibold text-white border border-chromeline bg-steelpanel hover:border-laser transition-colors"
              >
                <span>Inspect 3D CAD Stage</span>
              </a>
            </div>
          </div>

          {/* Interactive 3D Diagonal Wave of All 14 Real Products */}
          <div className="mt-6 mx-auto max-w-[1400px] px-2 sm:px-6">
            <ProductWaveHero3D
              products={products}
              onSelectProduct={(prod) => setZoomProduct(prod)}
            />
          </div>

          {/* 4-Stat Precision Hairline Bar */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10">
            <dl className="grid grid-cols-2 lg:grid-cols-4 border border-chromeline bg-steelpanel/80 divide-y lg:divide-y-0 lg:divide-x divide-chromeline rounded-[6px]">
              <div className="px-5 py-4 sm:px-6 sm:py-5">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  <CountUp to={8} suffix="+" duration={1.1} trigger="load" /> Years
                </dt>
                <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                  Established 2018
                </dd>
              </div>
              <div className="px-5 py-4 sm:px-6 sm:py-5">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  <CountUp to={4.9} decimals={1} duration={1.1} trigger="load" /> / 5.0
                </dt>
                <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                  Client Rating
                </dd>
              </div>
              <div className="px-5 py-4 sm:px-6 sm:py-5">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  <CountUp to={500} duration={1.2} trigger="load" /> kg
                </dt>
                <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                  Max Cast Weight
                </dd>
              </div>
              <div className="px-5 py-4 sm:px-6 sm:py-5">
                <dt className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  +/- <CountUp to={0.05} decimals={2} duration={1.2} trigger="load" /> mm
                </dt>
                <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                  Machining Tolerance
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* BAND 2: ARCHITECTURAL ICE SHEET + SCROLL-FILL MANIFESTO (orvante-agency inspired) */}
        <section
          id="about"
          className="relative z-10 -mt-5 rounded-t-[24px] sm:rounded-t-[36px] bg-ice text-ink py-20 sm:py-28 border-t border-iceborder cad-grid-light"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cobalt block mb-5">
                01 / Engineering Manifesto
              </span>
              <ScrollManifesto
                text="Founded in 2018 and led by Manoj Kumar Saini, Chirag Casting manufactures traceable Cast Iron and Mild Steel machinery parts in Rajasthan's Sikar industrial corridor with machining tolerances down to +/- 0.05 mm."
              />
            </div>

            <div className="mt-12 grid lg:grid-cols-12 gap-8 items-start pt-10 border-t border-iceborder">
              <div className="lg:col-span-5 space-y-5">
                <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  <div className="flex items-center gap-3 px-4 py-3.5 rounded-[4px] bg-white border border-iceborder">
                    <Star className="w-4 h-4 fill-cobalt text-cobalt shrink-0" />
                    <span className="text-sm font-semibold text-ink">
                      4.9 / 5.0 Client Rating
                    </span>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-3.5 rounded-[4px] bg-white border border-iceborder">
                    <MapPin className="w-4 h-4 text-cobalt shrink-0" />
                    <span className="text-sm font-semibold text-ink">
                      Plot No F-45, RIICO Area, Ajitgarh, Sikar
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slateink leading-relaxed">
                  From single-piece OEM prototypes up to 500 kg cast weight to repeatable batch production runs, every pulley, flywheel, and agricultural assembly is metallurgically inspected before dispatch.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={COMPANY.contact.phones[0].href}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] text-sm font-semibold text-white bg-ink hover:bg-cobalt transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>+91 94600 60927</span>
                  </a>
                  <a
                    href={`mailto:${COMPANY.contact.emails[0]}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] text-sm font-semibold border border-iceborder bg-white text-ink hover:border-cobalt transition-colors"
                  >
                    <Mail className="w-4 h-4 text-cobalt" />
                    <span>Email Engineering</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 gap-4">
                {FACILITY_PHOTOS.map((photo, index) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setZoomPhoto({ src: photo.src, title: photo.alt })}
                    className={`group overflow-hidden rounded-[6px] border border-iceborder bg-white shadow-sm cursor-zoom-in relative ${
                      index === 0 ? 'sm:row-span-2 h-52 sm:h-full' : 'h-48 sm:h-56'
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
          </div>
        </section>

        {/* BAND 3: BLUEPRINT 3D CAD WORKBENCH & 4-STAGE PROCESS MATRIX */}
        <section
          id="capabilities"
          className="bg-abyss text-white py-20 sm:py-28 border-t border-chromeline cad-grid-dark"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-laser block">
                02 / 3D CAD &amp; Infrastructure
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.06]">
                Inspect our machining geometry &amp;{' '}
                <span className="font-serif italic font-normal text-laser">foundry line.</span>
              </h2>
            </div>

            <div className="mt-12 grid lg:grid-cols-12 gap-8 items-start">
              {/* Left: Interactive 3D CAD Pulley/Flywheel/Hub Workbench */}
              <div className="lg:col-span-6">
                <Foundry3DShowcase />
              </div>

              {/* Right: 4-Stage Process Selector + Active Facility Photo */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CAPABILITIES.map((cap, idx) => {
                    const active = idx === activeStage;
                    const Icon = CAP_ICONS[cap.icon];
                    return (
                      <button
                        key={cap.code}
                        type="button"
                        onClick={() => setActiveStage(idx)}
                        className={`p-3 rounded-[4px] border text-left transition-colors ${
                          active
                            ? 'bg-cobalt/20 border-laser text-white'
                            : 'bg-steelpanel border-chromeline text-white/65 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-laser">{cap.code}</span>
                          <Icon className="w-3.5 h-3.5 text-laser" />
                        </div>
                        <p className="text-xs font-semibold mt-1.5 leading-tight">{cap.title}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-[6px] border border-chromeline bg-steelpanel overflow-hidden flex-1 flex flex-col">
                  <div className="relative h-64 sm:h-72 bg-abyss overflow-hidden">
                    <img
                      src={currentCap.image}
                      alt={currentCap.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-steelpanel via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] bg-abyss/85 border border-chromeline font-mono text-xs text-laser">
                      <CurrentIcon className="w-3.5 h-3.5" />
                      <span>
                        {currentCap.code} / {currentCap.title}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                      {currentCap.summary}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-chromeline">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-white/50 block">
                          Material Grade
                        </span>
                        <span className="text-xs font-semibold text-white mt-0.5 block">
                          {currentMeta.grade}
                        </span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-white/50 block">
                          Capacity / Spec
                        </span>
                        <span className="text-xs font-semibold text-white mt-0.5 block">
                          {currentMeta.pattern}
                        </span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-white/50 block">
                          Quality Control
                        </span>
                        <span className="text-xs font-semibold text-laser mt-0.5 block">
                          {currentMeta.qc}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 4: PRODUCT CATALOG */}
        <CatalogSection
          products={products}
          loading={loadingProducts}
          onZoomProduct={(prod) => setZoomProduct(prod)}
          onSelectForQuote={handleSelectForQuote}
        />

        {/* BAND 5: CONTACT & RFQ */}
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
