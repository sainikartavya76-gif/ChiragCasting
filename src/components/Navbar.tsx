import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Phone, UploadCloud, X } from 'lucide-react';
import { COMPANY } from '../data/catalog';

const NAV_LINKS = [
  { label: 'Overview', href: '/#home' },
  { label: 'Legacy', href: '/#about' },
  { label: 'Process', href: '/#capabilities' },
  { label: 'Catalog', href: '/#catalog' },
  { label: 'Contact', href: '/#contact' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-hairline bg-titanium/92 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <div className="h-11 w-11 rounded-[4px] bg-white border border-hairline p-0.5 flex items-center justify-center overflow-hidden shadow-sm">
            <img
              src="/logo.png"
              alt="Chirag Casting logo"
              className="h-full w-full object-cover rounded-[50%]"
            />
          </div>
          <div className="leading-none">
            <span className="font-display font-bold tracking-[-0.02em] text-base sm:text-lg text-ink block">
              CHIRAG <span className="text-bronze">CASTING</span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.14em] text-alloy uppercase block mt-1">
              RIICO AJITGARH | EST. {COMPANY.established}
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={isHome ? item.href.replace('/', '') : item.href}
              className="text-sm font-medium text-ink/70 hover:text-ink transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-hairline bg-bone text-xs font-mono text-ink/80 hover:border-ink/40 hover:text-ink transition-colors"
            title="Upload new products or photos"
          >
            <UploadCloud className="w-3.5 h-3.5 text-bronze" />
            <span>Owner Upload</span>
          </Link>

          <a
            href={isHome ? '#contact' : '/#contact'}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[4px] text-sm font-semibold text-white bg-ink hover:bg-bronze transition-colors"
          >
            <span>Get Quote</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-[4px] border border-hairline bg-bone text-ink hover:border-ink/40"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-hairline bg-bone">
          <div className="px-4 py-5 flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={isHome ? item.href.replace('/', '') : item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 rounded-[4px] text-sm font-semibold text-ink/85 hover:bg-titanium"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-3 rounded-[4px] text-sm font-semibold text-bronze hover:bg-titanium inline-flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Owner Product &amp; Photo Upload</span>
            </Link>
            <div className="pt-3 mt-2 border-t border-hairline flex flex-col gap-2">
              <a
                href={COMPANY.contact.phones[0].href}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[4px] border border-hairline bg-white text-sm font-mono text-ink"
              >
                <Phone className="w-4 h-4 text-bronze" />
                <span>+91 94600 60927</span>
              </a>
              <a
                href={isHome ? '#contact' : '/#contact'}
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[4px] text-sm font-semibold text-white bg-ink"
              >
                <span>Get Quote</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
