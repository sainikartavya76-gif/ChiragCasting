import { MessageCircle } from 'lucide-react';
import { COMPANY } from '../data/catalog';

export function WhatsAppButton() {
  return (
    <a
      href={COMPANY.contact.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Chirag Casting"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-[4px] bg-[#168743] hover:bg-[#126f37] text-white text-xs font-semibold shadow-lg border border-black/15 transition-colors"
    >
      <MessageCircle className="w-4 h-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
