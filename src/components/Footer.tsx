import { Link } from 'react-router-dom';
import { COMPANY } from '../data/catalog';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="white-glass-stage text-ink border-t border-white/60 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grain-layer" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 relative">
        <div className="white-glass-strong rounded-[14px] p-6 sm:p-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="sm:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3 w-fit">
              <div className="h-11 w-11 rounded-[8px] bg-white p-0.5 overflow-hidden border border-stone">
                <img
                  src="/logo.png"
                  alt="Chirag Casting logo"
                  className="h-full w-full object-cover rounded-[50%]"
                />
              </div>
              <span className="font-display font-bold tracking-tight text-lg text-ink">
                CHIRAG <span className="text-cobalt">CASTING</span>
              </span>
            </Link>
            <p className="mt-4 text-sm max-w-md leading-relaxed text-ash">
              {COMPANY.tagline}. Precision CI and MS casting and CNC machined machinery parts manufactured for OEMs across India since {COMPANY.established}.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-ink font-semibold mb-3">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-ash">
              <li><a href="/#home" className="hover:text-cobalt transition-colors">3D Stage</a></li>
              <li><a href="/#capabilities" className="hover:text-cobalt transition-colors">Infrastructure</a></li>
              <li><a href="/#about" className="hover:text-cobalt transition-colors">Legacy</a></li>
              <li><a href="/#catalog" className="hover:text-cobalt transition-colors">Catalog</a></li>
              <li><a href="/#contact" className="hover:text-cobalt transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-ink font-semibold mb-3">
              Legal &amp; Portal
            </p>
            <ul className="space-y-2 text-sm text-ash">
              <li>
                <Link to="/privacy-policy" className="hover:text-cobalt transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-cobalt transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-cobalt font-semibold text-ink transition-colors">
                  Owner Product Upload Portal
                </Link>
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-stone text-xs text-ash space-y-1">
              <p>Factory: Ajitgarh, Sikar 332701</p>
              <p>Office: Jhotwara, Jaipur 302012</p>
            </div>
          </div>
        </div>

        <div className="pt-6 text-center text-xs text-ash">
          &copy; {year} {COMPANY.name}. All rights reserved. Led by {COMPANY.ledBy}.
        </div>
      </div>
    </footer>
  );
}
