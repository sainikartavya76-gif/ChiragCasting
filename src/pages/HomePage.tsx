import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Cog,
  Factory,
  Flame,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { CAPABILITIES, COMPANY, DEFAULT_PRODUCTS, FACILITY_PHOTOS } from '../data/catalog';
import { fetchProducts } from '../lib/catalogStore';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Product } from '../types';
import { IntroPreloader } from '../components/IntroPreloader';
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
  const [selectedCadId, setSelectedCadId] = useState<string>(DEFAULT_PRODUCTS[0].id);
  const [inspectState, setInspectState] = useState<{
    product: Product | null;
    mode: 'photo' | '3d';
  }>({ product: null, mode: 'photo' });
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; title: string } | null>(null);
  const [selectedQuoteProduct, setSelectedQuoteProduct] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchProducts(true).then((list) => {
      if (!cancelled) {
        setProducts(list);
        if (list[0]?.id) setSelectedCadId(list[0].id);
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
    <div className="min-h-screen bg-canvas text-ink">
      <IntroPreloader />
      <Navbar />

      <main>
        {/* SECTION 1: WHITE FROSTED GLASS HERO + 3D CAD STAGE */}
        <section id="home" className="white-glass-stage pt-6 pb-16 sm:pt-10 sm:pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src="/images/A.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover opacity-[0.36] blur-sm scale-105"
            />
            <div className="absolute -top-24 -left-24 h-96 w-96 bg-cobalt/20 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-[420px] w-[420px] bg-ink/20 blur-3xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-white/25 to-slate-300/60" />
          </div>
          <div className="pointer-events-none absolute inset-0 grain-layer" />
          <div className="mx-auto max-w-7xl relative">
            <div className="grid lg:grid-cols-12 gap-8 items-end pb-8 border-b border-stone">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-[6px] white-glass-strong font-mono text-[11px] uppercase tracking-[0.16em] text-ink">
                  <span className="h-2 w-2 bg-cobalt inline-block" />
                  <span>RIICO Industrial Area, Ajitgarh | Est. 2018</span>
                </div>

                <h1 className="mt-5 font-display text-4xl sm:text-6xl lg:text-[66px] font-bold tracking-[-0.035em] text-ink leading-[0.98]">
                  <BlurText
                    text="Precision Metal Casting,"
                    animateBy="words"
                    direction="bottom"
                    delay={45}
                    trigger="load"
                    className="inline-flex flex-wrap"
                  />{' '}
                  <span className="font-serif italic font-normal text-cobalt block mt-1">
                    Machined for Indian OEMs.
                  </span>
                </h1>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <p className="text-sm sm:text-base text-ash leading-relaxed">
                  {COMPANY.about}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-[8px] text-xs sm:text-sm font-semibold text-white bg-ink hover:bg-cobalt transition-colors"
                  >
                    <span>Explore Catalog</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-[8px] white-glass-strong text-xs sm:text-sm font-semibold text-ink hover:text-cobalt transition-colors"
                  >
                    <span>Send Drawing</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Interactive 3D CAD Stage (7 cols) + White Frosted Glass Telemetry Bento (5 cols) */}
            <div className="mt-8 grid lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 min-w-0 w-full">
                <Foundry3DShowcase
                  products={products}
                  selectedProductId={selectedCadId}
                  onSelectProductId={setSelectedCadId}
                />
              </div>

              <div className="lg:col-span-5 min-w-0 w-full flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4 flex-1">
                  <div className="rounded-[12px] white-glass p-5 flex flex-col justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ash font-semibold">
                      01 / Experience
                    </span>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                        <CountUp to={8} suffix="+" duration={1.1} trigger="load" /> Years
                      </p>
                      <p className="text-xs text-ash mt-1">Established {COMPANY.established}</p>
                    </div>
                  </div>

                  <div className="rounded-[12px] white-glass-strong p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ash font-semibold">
                        02 / Rating
                      </span>
                      <Star className="w-4 h-4 fill-cobalt text-cobalt" />
                    </div>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                        <CountUp to={4.9} decimals={1} duration={1.1} trigger="load" />{' '}
                        <span className="text-sm font-normal text-ash">/ 5.0</span>
                      </p>
                      <p className="text-xs text-cobalt font-semibold mt-1">Client Rating</p>
                    </div>
                  </div>

                  <div className="rounded-[12px] white-glass p-5 flex flex-col justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ash font-semibold">
                      03 / Capacity
                    </span>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                        <CountUp to={500} duration={1.2} trigger="load" /> kg
                      </p>
                      <p className="text-xs text-ash mt-1">Max Cast Weight</p>
                    </div>
                  </div>

                  <div className="rounded-[12px] white-glass p-5 flex flex-col justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ash font-semibold">
                      04 / Precision
                    </span>
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                        +/- <CountUp to={0.05} decimals={2} duration={1.2} trigger="load" /> mm
                      </p>
                      <p className="text-xs text-ash mt-1">Machining Tolerance</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[12px] white-glass-strong p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-cobalt font-semibold">
                      Led By {COMPANY.ledBy}
                    </p>
                    <p className="text-sm font-bold text-ink mt-0.5">
                      CI &amp; MS Foundry, Ajitgarh
                    </p>
                    <p className="text-xs text-ash mt-0.5 tabular-nums">+91 94600 60927</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={COMPANY.contact.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[8px] bg-[#168743] text-white text-xs font-semibold hover:bg-[#126f37] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={COMPANY.contact.phones[0].href}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[8px] bg-ink text-white text-xs font-semibold hover:bg-cobalt transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: FULL FROSTED WHITE GLASS CAPABILITIES (A-D) & FACILITY (1-4) */}
        <section
          id="capabilities"
          className="white-glass-stage text-ink py-20 sm:py-24 relative overflow-hidden border-t border-white/60"
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src="/images/2.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover opacity-[0.30] blur-sm scale-105"
            />
            <div className="absolute top-12 right-12 h-80 w-80 bg-cobalt/15 blur-3xl" />
            <div className="absolute bottom-16 left-10 h-96 w-96 bg-ink/15 blur-3xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-white/25 to-slate-300/55" />
          </div>
          <div className="pointer-events-none absolute inset-0 grain-layer" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            <div className="white-glass-strong rounded-[14px] p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cobalt block">
                  01 / Core Capabilities
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.05]">
                  Technical infrastructure,{' '}
                  <span className="font-serif italic font-normal text-ash">
                    pattern to finished part.
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-5 flex lg:justify-end">
                <svg
                  viewBox="0 0 240 110"
                  className="w-52 h-24 text-ink/75"
                  fill="none"
                  aria-hidden="true"
                >
                  {Array.from({ length: 19 }).map((_, idx) => {
                    const angle = (Math.PI * idx) / 18;
                    const x1 = 120 + Math.cos(angle) * 22;
                    const y1 = 104 - Math.sin(angle) * 22;
                    const x2 = 120 + Math.cos(angle) * 102;
                    const y2 = 104 - Math.sin(angle) * 102;
                    return (
                      <line
                        key={idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="currentColor"
                        strokeWidth={idx % 3 === 0 ? '2' : '1'}
                      />
                    );
                  })}
                </svg>
              </div>
            </div>

            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CAPABILITIES.map((cap) => {
                const Icon = CAP_ICONS[cap.icon];
                return (
                  <article
                    key={cap.code}
                    className="group rounded-[12px] white-glass p-4 flex flex-col justify-between gap-4 transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-xs font-semibold text-ash">{cap.code}</span>
                        <Icon className="w-4 h-4 text-cobalt" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setZoomPhoto({ src: cap.image, title: cap.title })}
                        className="w-full h-44 rounded-[8px] overflow-hidden border border-white/70 bg-white/60 cursor-zoom-in block shadow-sm"
                      >
                        <img
                          src={cap.image}
                          alt={cap.title}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                      <h3 className="mt-4 font-display text-lg font-bold text-ink">{cap.title}</h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-ash leading-relaxed">
                        {cap.summary}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Legacy & All 4 Facility Photos inside Frosted Glass Frames */}
            <div id="about" className="mt-12 grid lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 white-glass-strong rounded-[14px] p-6 sm:p-8 flex flex-col justify-center space-y-5">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cobalt block">
                  02 / Our Legacy &amp; Floor
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-[1.08]">
                  Eight years of traceable industrial casting.
                </h2>
                <p className="text-sm sm:text-base text-ash leading-relaxed">
                  Founded in <strong>{COMPANY.established}</strong> and led by{' '}
                  <strong>{COMPANY.ledBy}</strong>, Chirag Casting operates an integrated foundry and
                  CNC machine shop in Rajasthan&apos;s Sikar industrial corridor.
                </p>

                <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] white-glass">
                  <MapPin className="w-4 h-4 text-cobalt shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-ink">
                    RIICO Industrial Area, Ajitgarh, Sikar
                  </span>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={COMPANY.contact.phones[0].href}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] text-xs sm:text-sm font-semibold text-white bg-ink hover:bg-cobalt transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Foundry</span>
                  </a>
                  <a
                    href={`mailto:${COMPANY.contact.emails[0]}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] text-xs sm:text-sm font-semibold white-glass text-ink hover:text-cobalt transition-colors"
                  >
                    <Mail className="w-4 h-4 text-cobalt" />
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
                    className="group overflow-hidden rounded-[12px] white-glass p-2.5 cursor-zoom-in"
                  >
                    <div className="h-44 sm:h-52 w-full overflow-hidden rounded-[8px] border border-white/70 bg-white/60">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <span className="block text-left px-1 pt-2 font-mono text-[11px] text-ink/80 font-medium truncate">
                      {photo.alt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: FROSTED WHITE GLASS CATALOG (3D CAD & PHOTO MODAL) */}
        <CatalogSection
          products={products}
          loading={loadingProducts}
          onInspectProduct={(prod, mode = 'photo') => setInspectState({ product: prod, mode })}
          onSelectForQuote={handleSelectForQuote}
        />

        {/* SECTION 4: FROSTED WHITE GLASS RFQ & CONTACT */}
        <ContactSection
          selectedProduct={selectedQuoteProduct}
          onClearSelectedProduct={() => setSelectedQuoteProduct('')}
        />
      </main>

      <Footer />
      <WhatsAppButton />
      <Lightbox
        product={inspectState.product}
        initialMode={inspectState.mode}
        fallback={zoomPhoto}
        onClose={() => {
          setInspectState({ product: null, mode: 'photo' });
          setZoomPhoto(null);
        }}
        onQuote={handleSelectForQuote}
      />
    </div>
  );
}
