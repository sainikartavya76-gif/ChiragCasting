import { Link } from 'react-router-dom';
import { COMPANY } from '../data/catalog';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#070C10] text-white/75 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="sm:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3 w-fit">
            <div className="h-11 w-11 rounded-[6px] bg-white p-0.5 border border-white/20 overflow-hidden">
              <img
                src="/logo.png"
                alt="Chirag Casting logo"
                className="h-full w-full object-cover rounded-[50%]"
              />
            </div>
            <span className="font-display font-bold tracking-tight text-lg text-white">
              CHIRAG <span className="text-mintglow">CASTING</span>
            </span>
          </Link>
          <p className="mt-4 text-sm max-w-md leading-relaxed text-white/60">
            {COMPANY.tagline}. Precision CI and MS casting and CNC machined machinery parts manufactured for OEMs across India since {COMPANY.established}.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-white font-semibold mb-3">
            Navigation
          </p>
          <ul className="space-y-2 text-sm">
            <li><a href="/#home" className="hover:text-mintglow transition-colors">Spatial 3D</a></li>
            <li><a href="/#capabilities" className="hover:text-mintglow transition-colors">Infrastructure</a></li>
            <li><a href="/#about" className="hover:text-mintglow transition-colors">About</a></li>
            <li><a href="/#catalog" className="hover:text-mintglow transition-colors">Catalog</a></li>
            <li><a href="/#contact" className="hover:text-mintglow transition-colors">Contact</a></li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-white font-semibold mb-3">
            Legal &amp; Portal
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/privacy-policy" className="hover:text-mintglow transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms-and-conditions" className="hover:text-mintglow transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-mintglow font-semibold text-white transition-colors">
                Owner Product Upload Portal
              </Link>
            </li>
          </ul>
          <div className="mt-4 pt-4 border-t border-white/10 text-xs text-white/50 space-y-1">
            <p>Factory: Ajitgarh, Sikar 332701</p>
            <p>Office: Jhotwara, Jaipur 302012</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-white/45">
        &copy; {year} {COMPANY.name}. All rights reserved. Led by {COMPANY.ledBy}.
      </div>
    </footer>
  );
}
