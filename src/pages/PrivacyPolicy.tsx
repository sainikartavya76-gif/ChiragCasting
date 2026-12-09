import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COMPANY } from '../data/catalog';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { markIntroSeen } from '../components/IntroPreloader';

export function PrivacyPolicy() {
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
            Privacy Policy
          </h1>
          <p className="mt-2 font-mono text-xs text-ash">
            Last updated: December 2026 | {COMPANY.name} ({COMPANY.domain})
          </p>

          <div className="mt-8 space-y-6 text-sm sm:text-base text-ink/80 leading-relaxed bg-white border border-stone rounded-[6px] p-6 sm:p-8">
            <section>
              <h2 className="font-display text-lg font-bold text-ink">1. Information We Collect</h2>
              <p className="mt-2">
                When you submit an enquiry or quotation request on {COMPANY.domain}, we collect the
                contact and technical information you voluntarily provide: your name, phone number,
                email address, part specifications, and any CAD drawing or reference photo you attach.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">2. How We Use Your Data</h2>
              <p className="mt-2">
                We use your enquiry details strictly to prepare manufacturing quotations, verify cast
                material and machining tolerances, and communicate with you regarding orders or
                technical queries. We do not sell, rent, or trade customer contact details or OEM
                drawings to third parties.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">3. Drawing &amp; Specification Confidentiality</h2>
              <p className="mt-2">
                Engineering drawings, sample photos, and tooling dimensions submitted for quotation
                are treated as confidential OEM specifications and are accessed only by authorized
                engineering and sales personnel at {COMPANY.name}.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">4. Data Storage &amp; Third-Party Services</h2>
              <p className="mt-2">
                Enquiry submissions may be processed through Web3Forms for email delivery and stored
                in our secure database for order follow-up. Embedded maps on our Contact section are
                provided by Google Maps under Google&apos;s privacy terms.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-ink">5. Contact for Data Requests</h2>
              <p className="mt-2">
                To request deletion or correction of your submitted enquiry records, contact us at{' '}
                <a href={`mailto:${COMPANY.contact.emails[0]}`} className="text-cobalt font-semibold hover:underline">
                  {COMPANY.contact.emails[0]}
                </a>{' '}
                or call {COMPANY.contact.phones[0].display}.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
