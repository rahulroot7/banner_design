import React from 'react';
import { MessageCircle } from 'lucide-react';
import { BUSINESS_CONFIG, getWhatsAppOrderLink } from '../../utils/config';

export const WhatsAppButton: React.FC = () => {
  const whatsappUrl = getWhatsAppOrderLink(
    `Hello Kushinagar Flex Team, I am browsing your online banner store and want to inquire about banner printing / urgent order delivery.`
  );

  return (
    <aside aria-label="Quick WhatsApp contact" className="fixed bottom-6 right-6 z-40 flex items-center group">
      <div className="hidden md:flex items-center mr-3 bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg border border-slate-200 transition-all duration-300 transform translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 pointer-events-none">
        <span>Chat on WhatsApp ({BUSINESS_CONFIG.contact.whatsappDisplay})</span>
      </div>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-elevated transition-transform transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-emerald-300"
        aria-label="Contact Kushinagar Flex on WhatsApp"
      >
        <MessageCircle className="w-7 h-7 fill-white/20 stroke-[2.2]" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-600 border-2 border-white"></span>
        </span>
      </a>
    </aside>
  );
};
