import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, UploadCloud, X } from 'lucide-react';
import { COMPANY } from '../data/catalog';

const NAV_LINKS = [
  { label: 'Gallery', href: '/#home' },
  { label: 'Manifesto', href: '/#about' },
  { label: '3D CAD', href: '/#capabilities' },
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
    <header className="fixed top-0 inset-x-0 z-50 border-b border-chromeline/80 bg-abyss/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 grid grid-cols-2 lg:grid-cols-3 items-center gap-4">
        {/* Left: Brand */}
        <Link to="/" className="flex items-center gap-3 shrink-0 justify-self-start">
          <div className="h-10 w-10 rounded-[4px] bg-white p-0.5 border border-white/20 overflow-hidden shrink-0">
            <img
              src="/logo.png"
              alt="Chirag Casting logo"
              className="h-full w-full object-cover rounded-[50%]"
            />
          </div>
          <div className="leading-none">
            <span className="font-display font-bold tracking-[-0.02em] text-sm sm:text-base text-white block">
              CHIRAG <span className="text-laser">CASTING</span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase block mt-1">
              EST. {COMPANY.established} | SIKAR
            </span>
          </div>
        </Link>

        {/* Center: Liquid-metal architectural nav */}
        <nav
          className="hidden lg:flex items-center gap-1.5 justify-self-center p-1 rounded-[4px] border border-chromeline bg-steelpanel/90"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={isHome ? item.href.replace('/', '') : item.href}
              className="px-3.5 py-1.5 rounded-[4px] text-xs font-medium text-white/75 hover:text-white hover:bg-white/[0.08] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5 justify-self-end">
          <Link
            to="/admin"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-chromeline bg-steelpanel text-xs font-mono text-white/85 hover:border-laser hover:text-laser transition-colors whitespace-nowrap"
          >
            <UploadCloud className="w-3.5 h-3.5 text-laser" />
            <span>Upload Photo</span>
          </Link>

          <a
            href={isHome ? '#contact' : '/#contact'}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] text-xs font-semibold text-white bg-cobalt hover:bg-blue-500 transition-colors whitespace-nowrap"
          >
            <span>Get Quote</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-[4px] border border-chromeline bg-steelpanel text-white"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-chromeline bg-abyss">
          <div className="px-4 py-5 flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={isHome ? item.href.replace('/', '') : item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 rounded-[4px] text-sm font-medium text-white/85 hover:bg-steelpanel"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-3 rounded-[4px] text-sm font-semibold text-laser hover:bg-steelpanel inline-flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Owner Product &amp; Photo Upload</span>
            </Link>
            <a
              href={isHome ? '#contact' : '/#contact'}
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[4px] text-sm font-semibold text-white bg-cobalt"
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
