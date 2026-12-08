import { MessageCircle } from 'lucide-react';
import { COMPANY } from '../data/catalog';

export function WhatsAppButton() {
  return (
    <a
      href={COMPANY.contact.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Chirag Casting"
      className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[6px] bg-[#168743] hover:bg-[#126f37] text-white text-xs font-semibold shadow-lg border border-black/15 transition-colors"
    >
      <MessageCircle className="w-4 h-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
