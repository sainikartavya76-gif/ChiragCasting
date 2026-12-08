import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, UploadCloud, X } from 'lucide-react';
import { COMPANY } from '../data/catalog';

const NAV_LINKS = [
  { label: 'Spatial 3D', href: '/#home' },
  { label: 'Infrastructure', href: '/#capabilities' },
  { label: 'About', href: '/#about' },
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
    <header className="sticky top-0 z-50 border-b border-white/10 bg-spatialbg/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-[6px] bg-white p-0.5 border border-white/20 overflow-hidden shrink-0">
            <img
              src="/logo.png"
              alt="Chirag Casting logo"
              className="h-full w-full object-cover rounded-[50%]"
            />
          </div>
          <div className="leading-none">
            <span className="font-display font-bold tracking-[-0.02em] text-sm sm:text-base text-white block">
              CHIRAG <span className="text-mintglow">CASTING</span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-white/55 uppercase block mt-1">
              EST. {COMPANY.established} | AJITGARH
            </span>
          </div>
        </Link>

        <nav
          className="hidden lg:flex items-center gap-1 p-1 rounded-[6px] border border-white/15 bg-white/[0.05] backdrop-blur-md"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={isHome ? item.href.replace('/', '') : item.href}
              className="px-3.5 py-1.5 rounded-[4px] text-xs font-medium text-white/75 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-white/15 bg-white/[0.06] text-xs font-mono text-white/85 hover:border-mintglow hover:text-mintglow transition-colors whitespace-nowrap"
          >
            <UploadCloud className="w-3.5 h-3.5 text-mintglow" />
            <span>Upload Photo</span>
          </Link>

          <a
            href={isHome ? '#contact' : '/#contact'}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] text-xs font-semibold text-white bg-tealforge hover:bg-teal-500 transition-colors whitespace-nowrap"
          >
            <span>Get Quote</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-[6px] border border-white/15 bg-white/[0.06] text-white"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-spatialbg">
          <div className="px-4 py-5 flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={isHome ? item.href.replace('/', '') : item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 rounded-[6px] text-sm font-medium text-white/85 hover:bg-white/[0.06]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-3 rounded-[6px] text-sm font-semibold text-mintglow hover:bg-white/[0.06] inline-flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Owner Product &amp; Photo Upload</span>
            </Link>
            <a
              href={isHome ? '#contact' : '/#contact'}
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[6px] text-sm font-semibold text-white bg-tealforge"
            >
              <span>Get Quote</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
