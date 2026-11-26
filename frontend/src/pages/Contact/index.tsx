import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  Building,
  Truck,
  HelpCircle
} from 'lucide-react';
import { BUSINESS_CONFIG, getWhatsAppOrderLink } from '../../utils/config';

export const ContactPage: React.FC = () => {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productType, setProductType] = useState('flex-banner');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Page Title */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
          Get In Touch
        </span>
        <h1 className="font-heading font-black text-2xl sm:text-4xl text-navy-950 tracking-tight mt-1">
          Contact Our Kushinagar Factory
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2">
          Have an urgent printing requirement or want to visit our production counter? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =========================================================================
            LEFT COLUMN: FACTORY LOCATION & CONTACT CARDS
            ========================================================================= */}
        <div className="lg:col-span-5 space-y-4">
          {/* Main Info Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-5 text-xs text-slate-600">
            <h2 className="font-heading font-bold text-base text-navy-950 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Building className="w-4 h-4 text-brand-orange" />
              <span>Plant & Sales Office</span>
            </h2>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-navy-950 text-sm">{BUSINESS_CONFIG.name}</p>
                <p className="leading-relaxed mt-0.5">{BUSINESS_CONFIG.location.addressLine1}</p>
                <p className="leading-relaxed">{BUSINESS_CONFIG.location.addressLine2}, {BUSINESS_CONFIG.location.city}</p>
                <p className="leading-relaxed">{BUSINESS_CONFIG.location.state} – {BUSINESS_CONFIG.location.pincode}</p>
                <p className="text-slate-400 mt-1">Landmark: {BUSINESS_CONFIG.location.landmarks}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
              <Phone className="w-4 h-4 text-brand-orange shrink-0" />
              <div>
                <p className="text-slate-400 text-[11px]">Primary Factory Helpline:</p>
                <a href={`tel:${BUSINESS_CONFIG.contact.phone.replace(/[^0-9+]/g, '')}`} className="font-bold text-navy-950 hover:underline">
                  {BUSINESS_CONFIG.contact.phone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-brand-orange shrink-0" />
              <div>
                <p className="text-slate-400 text-[11px]">Order Enquiries Email:</p>
                <a href={`mailto:${BUSINESS_CONFIG.contact.email}`} className="font-semibold text-slate-800 hover:underline">
                  {BUSINESS_CONFIG.contact.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2 border-t border-slate-100">
              <Clock className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-navy-950">Factory Working Hours:</p>
                <p>Monday to Saturday: {BUSINESS_CONFIG.timings.weekdays}</p>
                <p>Sunday: {BUSINESS_CONFIG.timings.sunday}</p>
              </div>
            </div>
          </div>

          {/* WhatsApp Direct Action Banner */}
          <div className="bg-emerald-500 rounded-2xl p-6 text-white shadow-lg space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm">Need Instant WhatsApp Assistance?</h3>
                <p className="text-[11px] text-emerald-100">Direct chat with our printing team.</p>
              </div>
            </div>

            <a
              href={getWhatsAppOrderLink("Hello Kushinagar Flex, I want to inquire about printing banners.")}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-white text-emerald-800 font-bold text-xs py-3 rounded-xl shadow hover:bg-emerald-50 transition"
            >
              <span>Chat on WhatsApp: {BUSINESS_CONFIG.contact.whatsappDisplay}</span>
            </a>
          </div>
        </div>

        {/* =========================================================================
            RIGHT COLUMN: CONTACT & ESTIMATE INQUIRY FORM
            ========================================================================= */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-soft space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-heading font-bold text-base text-navy-950">
                Send an Online Inquiry or Request a Custom Quote
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                For custom hoardings, roadside iron frame glow signboards, or wholesale bulk flex.
              </p>
            </div>

            {formSubmitted ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-heading font-bold text-lg text-navy-950">
                  Inquiry Received!
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Thank you, <strong>{name}</strong>. Our Kushinagar printing supervisor will call you on <strong>{phone}</strong> within 30 minutes with the best pricing.
                </p>
                <button
                  type="button"
                  onClick={() => setFormSubmitted(false)}
                  className="inline-block text-xs font-bold text-brand-orange hover:underline pt-2"
                >
                  Submit another inquiry →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">WhatsApp / Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Address (Optional)</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. name@example.com"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Required Print Category</label>
                    <select
                      value={productType}
                      onChange={(e) => setProductType(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white text-slate-800"
                    >
                      <option value="flex-banner">Flex Banner (Normal / Star Flex)</option>
                      <option value="standee">Roll-Up Standees (6x3 ft)</option>
                      <option value="signboard">Shop Glow Signboard & ACP Box</option>
                      <option value="vinyl">Waterproof Vinyl & Sunboard</option>
                      <option value="wholesale">Wholesale / Election Bulk Order</option>
                      <option value="wedding">Wedding / Shubh Vivah Banners</option>
                      <option value="other">Other Commercial Printing</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Dimensions & Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Specify dimensions (e.g. 10x4 ft, 20 pieces), delivery town (e.g. Padrauna / Kasia), or questions..."
                    className="w-full border border-slate-300 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
