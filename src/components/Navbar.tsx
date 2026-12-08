import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, Phone, X } from 'lucide-react';
import { COMPANY } from '../data/catalog';

const NAV_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'About', href: '/#about' },
  { label: 'Infrastructure', href: '/#capabilities' },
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
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/10 bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0 bg-white/95 px-2.5 py-1.5 rounded-[4px] border border-white/20 hover:bg-white transition-colors"
        >
          <img
            src="/logo.png"
            alt="Chirag Casting logo"
            className="h-10 w-10 object-cover shrink-0 rounded-[50%]"
          />
          <div className="leading-none">
            <span className="font-display font-bold tracking-tight text-sm sm:text-base text-obsidian block">
              CHIRAG <span className="text-forge">CASTING</span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.14em] text-obsidian/65 uppercase block mt-0.5">
              EST. {COMPANY.established}
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={isHome ? item.href.replace('/', '') : item.href}
              className="text-sm font-medium text-white/75 hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={COMPANY.contact.phones[0].href}
            className="hidden md:inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] border border-white/15 text-xs font-mono text-white/85 hover:border-white/30 hover:text-white transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-ember" />
            <span>+91 94600 60927</span>
          </a>
          <a
            href={isHome ? '#contact' : '/#contact'}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-semibold text-white bg-gradient-to-r from-ember to-forge hover:brightness-110 transition"
          >
            <span>Get a Quote</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-[4px] border border-white/15 text-white hover:bg-white/5"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-obsidian/98 backdrop-blur-xl">
          <div className="px-4 py-5 flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={isHome ? item.href.replace('/', '') : item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 rounded-[4px] text-sm font-medium text-white/85 hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
              <a
                href={COMPANY.contact.phones[0].href}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[4px] border border-white/15 text-sm font-mono text-white"
              >
                <Phone className="w-4 h-4 text-ember" />
                <span>+91 94600 60927</span>
              </a>
              <a
                href={isHome ? '#contact' : '/#contact'}
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[4px] text-sm font-semibold text-white bg-gradient-to-r from-ember to-forge"
              >
                <span>Get a Quote</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
