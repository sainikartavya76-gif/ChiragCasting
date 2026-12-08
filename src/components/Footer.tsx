import { Link } from 'react-router-dom';
import { COMPANY } from '../data/catalog';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-titanium text-ink border-t border-hairline">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="sm:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3 w-fit">
            <div className="h-11 w-11 rounded-[4px] bg-white border border-hairline p-0.5 overflow-hidden">
              <img
                src="/logo.png"
                alt="Chirag Casting logo"
                className="h-full w-full object-cover rounded-[50%]"
              />
            </div>
            <span className="font-display font-bold tracking-tight text-lg text-ink">
              CHIRAG <span className="text-bronze">CASTING</span>
            </span>
          </Link>
          <p className="mt-4 text-sm max-w-md leading-relaxed text-ink/70">
            {COMPANY.tagline}. Precision CI and MS casting and CNC machined machinery parts manufactured for OEMs across India since {COMPANY.established}.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink font-semibold mb-3">
            Navigation
          </p>
          <ul className="space-y-2 text-sm text-ink/75">
            <li><a href="/#home" className="hover:text-bronze transition-colors">Overview</a></li>
            <li><a href="/#about" className="hover:text-bronze transition-colors">Legacy</a></li>
            <li><a href="/#capabilities" className="hover:text-bronze transition-colors">Process</a></li>
            <li><a href="/#catalog" className="hover:text-bronze transition-colors">Catalog</a></li>
            <li><a href="/#contact" className="hover:text-bronze transition-colors">Contact</a></li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink font-semibold mb-3">
            Legal &amp; Portal
          </p>
          <ul className="space-y-2 text-sm text-ink/75">
            <li>
              <Link to="/privacy-policy" className="hover:text-bronze transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms-and-conditions" className="hover:text-bronze transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-bronze font-semibold text-ink transition-colors">
                Owner Product Upload Portal
              </Link>
            </li>
          </ul>
          <div className="mt-4 pt-4 border-t border-hairline text-xs text-alloy space-y-1">
            <p>Factory: Ajitgarh, Sikar 332701</p>
            <p>Office: Jhotwara, Jaipur 302012</p>
          </div>
        </div>
      </div>

      <div className="border-t border-hairline py-5 px-4 text-center text-xs text-alloy">
        &copy; {year} {COMPANY.name}. All rights reserved. Led by {COMPANY.ledBy}.
      </div>
    </footer>
  );
}
