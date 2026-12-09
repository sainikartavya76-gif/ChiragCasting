import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowUpRight, Check, Clock, FileUp, Mail, MapPin, Phone, X } from 'lucide-react';
import { COMPANY } from '../data/catalog';
import { loadLocalEnquiries, saveLocalEnquiries } from '../lib/catalogStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface ContactSectionProps {
  selectedProduct: string;
  onClearSelectedProduct: () => void;
}

const WEB3FORMS_KEY =
  (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined) ||
  'd2220c14-0020-4923-bbee-9dd140b98438';

export function ContactSection({
  selectedProduct,
  onClearSelectedProduct,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [drawingFile, setDrawingFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      setMessage((prev) =>
        prev.includes(selectedProduct)
          ? prev
          : `Requesting quotation for: ${selectedProduct}\nMaterial / Quantity: `
      );
    }
  }, [selectedProduct]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > 10 * 1024 * 1024) {
      setErrorMsg('Drawing file must be under 10 MB.');
      e.target.value = '';
      return;
    }
    setErrorMsg('');
    setDrawingFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    let drawingUrl = '';

    try {
      if (drawingFile && isSupabaseConfigured && supabase) {
        const ext = drawingFile.name.split('.').pop() || 'bin';
        const fileName = `drawing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('enquiry-drawings')
          .upload(fileName, drawingFile, { upsert: false });

        if (!uploadErr) {
          const { data: pub } = supabase.storage
            .from('enquiry-drawings')
            .getPublicUrl(fileName);
          drawingUrl = pub.publicUrl;
        }
      }

      let dbOk = false;
      if (isSupabaseConfigured && supabase) {
        const { error: dbErr } = await supabase.from('enquiries').insert({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          product_interest: selectedProduct || null,
          message: message.trim(),
          drawing_url: drawingUrl || null,
          status: 'new',
        });
        dbOk = !dbErr;
      } else {
        const existing = loadLocalEnquiries();
        saveLocalEnquiries([
          {
            id: `enq-${Date.now()}`,
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            product_interest: selectedProduct || undefined,
            message: message.trim(),
            drawing_url: drawingUrl || undefined,
            status: 'new',
            created_at: new Date().toISOString(),
          },
          ...existing,
        ]);
        dbOk = true;
      }

      const formData = new FormData();
      formData.append('access_key', WEB3FORMS_KEY);
      formData.append('subject', `New Casting Enquiry from ${name.trim()} - Chirag Casting`);
      formData.append('name', name.trim());
      formData.append('phone', phone.trim());
      formData.append('email', email.trim());
      if (selectedProduct) formData.append('product', selectedProduct);
      if (drawingUrl) formData.append('drawing_url', drawingUrl);
      formData.append(
        'message',
        drawingUrl ? `${message.trim()}\n\nAttached Drawing: ${drawingUrl}` : message.trim()
      );

      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if ((res.ok && data.success) || dbOk) {
        setSubmitted(true);
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
        setDrawingFile(null);
        onClearSelectedProduct();
      } else {
        setErrorMsg('Could not submit enquiry. Please call +91 94600 60927 or try again.');
      }
    } catch {
      setErrorMsg('Network error. Please call +91 94600 60927 or message on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="white-glass-stage text-ink py-20 sm:py-24 relative overflow-hidden border-t border-white/60">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/images/4.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-[0.30] blur-lg scale-105"
        />
        <div className="absolute -top-24 left-12 h-80 w-80 bg-cobalt/15 blur-3xl" />
        <div className="absolute bottom-0 right-12 h-96 w-96 bg-ink/15 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/25 to-slate-300/60" />
      </div>
      <div className="pointer-events-none absolute inset-0 grain-layer" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <div className="white-glass-strong rounded-[14px] p-6 sm:p-8 max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cobalt block">
            04 / Request For Quotation
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.06]">
            {COMPANY.contact.enquiryHeading}
          </h2>
          <p className="mt-3 text-ash text-sm sm:text-base">
            Share your part dimensions, grade (CI or MS), and batch quantity. Attach a CAD drawing or sample photo if available.
          </p>
        </div>

        <div className="mt-8 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-[14px] white-glass-strong p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-cobalt shrink-0 mt-0.5" />
                <div className="space-y-3">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-cobalt uppercase tracking-wider">
                      Factory (Foundry &amp; Machining)
                    </p>
                    <a
                      href={COMPANY.contact.mapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-ink hover:text-cobalt transition-colors leading-relaxed block mt-0.5"
                    >
                      {COMPANY.contact.factoryAddress}
                    </a>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-ash uppercase tracking-wider">
                      Jaipur Office
                    </p>
                    <p className="text-sm text-ink/90 leading-relaxed mt-0.5">
                      {COMPANY.contact.officeAddress}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-stone">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-cobalt shrink-0 mt-1" />
                  <div>
                    <p className="font-mono text-[11px] text-ash uppercase tracking-wider">
                      Phone
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                      {COMPANY.contact.phones.map((ph) => (
                        <a
                          key={ph.display}
                          href={ph.href}
                          className="text-sm font-semibold text-ink hover:text-cobalt transition-colors tabular-nums"
                        >
                          {ph.display}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-cobalt shrink-0 mt-1" />
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-ash uppercase tracking-wider">
                      Email
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                      {COMPANY.contact.emails.map((em) => (
                        <a
                          key={em}
                          href={`mailto:${em}`}
                          className="text-sm font-medium text-ink hover:text-cobalt transition-colors whitespace-nowrap"
                        >
                          {em}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-stone">
                <Clock className="w-4 h-4 text-cobalt shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-[11px] text-ash uppercase tracking-wider">
                    Working Hours
                  </p>
                  <p className="text-sm text-ink mt-0.5">{COMPANY.contact.hours}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[14px] overflow-hidden white-glass p-2 min-h-[260px] flex-1 relative">
              <div className="relative h-full w-full rounded-[10px] overflow-hidden border border-white/70">
                <iframe
                  title="Chirag Casting Factory Location - Ajitgarh, Sikar"
                  src={COMPANY.contact.mapsEmbed}
                  className="w-full h-full min-h-[250px] block"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  href={COMPANY.contact.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-[6px] white-glass-strong text-xs font-semibold text-ink hover:text-cobalt transition-colors"
                >
                  Open Google Maps
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[14px] white-glass-strong p-6 sm:p-8">
            {submitted ? (
              <div className="flex flex-col items-center justify-center text-center py-16">
                <div className="h-14 w-14 rounded-[8px] bg-cobalt flex items-center justify-center">
                  <Check className="w-7 h-7 text-white" />
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold text-ink">
                  Enquiry Received
                </h3>
                <p className="mt-3 text-sm text-ash max-w-sm leading-relaxed">
                  Thank you. Our engineering team at Ajitgarh will review your specification and respond within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 px-4 py-2.5 rounded-[6px] border border-stone bg-alabaster text-xs font-semibold text-ink hover:border-cobalt"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {selectedProduct && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[6px] bg-cobalt/10 border border-cobalt/30 text-xs text-ink">
                    <span>
                      Selected Product:{' '}
                      <strong className="text-cobalt">{selectedProduct}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={onClearSelectedProduct}
                      aria-label="Clear selected product"
                      className="text-ash hover:text-ink"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enq-name" className="block text-xs font-semibold text-ink/80 mb-2">
                      Full Name *
                    </label>
                    <input
                      id="enq-name"
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-[8px] bg-white/75 backdrop-blur-md border border-white/80 px-3.5 py-3 text-sm text-ink placeholder:text-ash/60 outline-none focus:border-cobalt transition-colors shadow-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-phone" className="block text-xs font-semibold text-ink/80 mb-2">
                      Phone Number *
                    </label>
                    <input
                      id="enq-phone"
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9XXXX XXXXX"
                      className="w-full rounded-[8px] bg-white/75 backdrop-blur-md border border-white/80 px-3.5 py-3 text-sm text-ink placeholder:text-ash/60 outline-none focus:border-cobalt transition-colors shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="enq-email" className="block text-xs font-semibold text-ink/80 mb-2">
                    Email Address *
                  </label>
                  <input
                    id="enq-email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-[8px] bg-white/75 backdrop-blur-md border border-white/80 px-3.5 py-3 text-sm text-ink placeholder:text-ash/60 outline-none focus:border-cobalt transition-colors shadow-sm"
                  />
                </div>

                <div>
                  <label htmlFor="enq-message" className="block text-xs font-semibold text-ink/80 mb-2">
                    Requirement / Part Specification *
                  </label>
                  <textarea
                    id="enq-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Part name, cast grade (CI / MS), weight, batch quantity..."
                    className="w-full rounded-[8px] bg-white/75 backdrop-blur-md border border-white/80 px-3.5 py-3 text-sm text-ink placeholder:text-ash/60 outline-none focus:border-cobalt resize-none transition-colors shadow-sm"
                  />
                </div>

                <div>
                  <label htmlFor="enq-drawing" className="block text-xs font-semibold text-ink/80 mb-2">
                    Attach Drawing / Sample Photo (Optional, max 10 MB)
                  </label>
                  <label
                    htmlFor="enq-drawing"
                    className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-[8px] border border-dashed border-ink/25 bg-white/65 backdrop-blur-md text-xs text-ash hover:border-cobalt cursor-pointer transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <FileUp className="w-4 h-4 text-cobalt shrink-0" />
                      <span className="truncate">
                        {drawingFile ? drawingFile.name : 'Upload PDF, JPG, PNG, DWG, or STEP file'}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] uppercase text-cobalt font-semibold shrink-0">
                      Browse
                    </span>
                  </label>
                  <input
                    id="enq-drawing"
                    type="file"
                    accept="image/*,.pdf,.dwg,.dxf,.step,.stp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </div>

                {errorMsg && (
                  <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[8px] text-sm font-semibold text-white bg-ink hover:bg-cobalt disabled:opacity-60 transition-colors"
                >
                  <span>{submitting ? 'Sending...' : 'Send Enquiry'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
