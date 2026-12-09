import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COMPANY } from '../data/catalog';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { markIntroSeen } from '../components/IntroPreloader';

export function TermsConditions() {
  return (
    <div className="min-h-screen bg-alabaster text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => markIntroSeen()}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cobalt hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <h1 className="mt-6 font-display text-3xl sm:text-4xl font-bold text-ink">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 font-mono text-xs text-ash">
            Last updated: December 2026 | {COMPANY.name} ({COMPANY.domain})
          </p>

          <div className="mt-8 space-y-6 text-sm sm:text-base text-ink/80 leading-relaxed bg-white border border-stone rounded-[6px] p-6 sm:p-8">
            <section>
              <h2 className="font-display text-lg font-bold text-ink">1. Scope of Catalog &amp; Quotations</h2>
              <p className="mt-2">
                Product photographs and descriptions displayed on {COMPANY.domain} represent our
                standard Cast Iron (CI), Mild Steel (MS), and Grey Iron manufacturing capabilities.
                Final pricing, tooling charges, lead times, and tolerances are confirmed in writing
                through a formal quotation issued by {COMPANY.name}.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">2. Custom Drawings &amp; Tolerances</h2>
              <p className="mt-2">
                Standard machining capability reaches +/- 0.05 mm depending on part geometry, weight
                (up to 500 kg), and alloy grade. Buyers are responsible for confirming final
                engineering drawings and material requirements prior to pattern fabrication or batch
                production.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">3. Inspection, Dispatch &amp; Payments</h2>
              <p className="mt-2">
                All batches undergo in-house dimensional and hardness quality checks before
                dispatch from our facility at {COMPANY.contact.factoryAddress}. Payment, freight,
                and GST terms are governed by the confirmed purchase order and tax invoice.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">4. Intellectual Property</h2>
              <p className="mt-2">
                All branding, photographs, 3D demonstrations, and content on {COMPANY.domain}{' '}
                belong to {COMPANY.name} and may not be republished without prior written permission.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">5. Governing Jurisdiction</h2>
              <p className="mt-2">
                All commercial transactions and disputes arising out of orders placed with{' '}
                {COMPANY.name} are subject to the laws of India and the jurisdiction of courts in
                Sikar / Jaipur, Rajasthan.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
