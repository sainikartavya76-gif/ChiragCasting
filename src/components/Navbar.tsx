import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, UploadCloud, X } from 'lucide-react';
import { COMPANY } from '../data/catalog';

const NAV_LINKS = [
  { label: '3D Stage', href: '/#home' },
  { label: 'Infrastructure', href: '/#capabilities' },
  { label: 'Legacy', href: '/#about' },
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
    <header className="sticky top-0 z-50 px-3 sm:px-6 lg:px-8 pt-3 pb-2 pointer-events-none">
      <div className="mx-auto max-w-7xl h-16 px-4 sm:px-5 rounded-[12px] white-glass-strong flex items-center justify-between gap-4 pointer-events-auto">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-[8px] bg-white p-0.5 overflow-hidden border border-stone shrink-0">
            <img
              src="/logo.png"
              alt="Chirag Casting logo"
              className="h-full w-full object-cover rounded-[50%]"
            />
          </div>
          <div className="leading-none">
            <span className="font-display font-bold tracking-[-0.02em] text-sm sm:text-base text-ink block">
              CHIRAG <span className="text-cobalt">CASTING</span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-ash uppercase block mt-1">
              EST. {COMPANY.established} | SIKAR
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={isHome ? item.href.replace('/', '') : item.href}
              className="px-3.5 py-2 rounded-[6px] text-xs font-semibold text-ash hover:text-ink hover:bg-white/75 transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-stone bg-white/75 text-xs font-mono text-ink hover:border-cobalt hover:text-cobalt transition-colors whitespace-nowrap"
          >
            <UploadCloud className="w-3.5 h-3.5 text-cobalt" />
            <span>Upload Photo</span>
          </Link>

          <a
            href={isHome ? '#contact' : '/#contact'}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] text-xs font-semibold text-white bg-ink hover:bg-cobalt transition-colors whitespace-nowrap"
          >
            <span>Request Quote</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-[6px] border border-stone bg-white/75 text-ink"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden mt-2 mx-auto max-w-7xl rounded-[12px] white-glass-strong overflow-hidden pointer-events-auto">
          <div className="px-4 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={isHome ? item.href.replace('/', '') : item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 rounded-[6px] text-sm font-semibold text-ink hover:bg-white/75"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-3 rounded-[6px] text-sm font-semibold text-cobalt hover:bg-white/75 inline-flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Owner Product &amp; Photo Upload</span>
            </Link>
            <a
              href={isHome ? '#contact' : '/#contact'}
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[6px] text-sm font-semibold text-white bg-ink"
            >
              <span>Request Quote</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
