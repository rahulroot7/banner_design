import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Layers, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  ShieldCheck, 
  Truck, 
  Sparkles, 
  CheckCircle2,
  ExternalLink,
  Upload,
  LayoutTemplate,
  Image as ImageIcon
} from 'lucide-react';
import { BUSINESS_CONFIG, getWhatsAppOrderLink } from '../../utils/config';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-950 text-slate-300 pt-16 pb-8 border-t border-navy-900 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Feature Highlights Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-navy-900/80">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-navy-900 text-brand-orange shrink-0 border border-navy-800">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Direct Factory Rates</h4>
              <p className="text-xs text-slate-400 mt-0.5">Heavy duty flex printing starting from just ₹9 / sq.ft.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-navy-900 text-brand-orange shrink-0 border border-navy-800">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Same-Day Dispatch</h4>
              <p className="text-xs text-slate-400 mt-0.5">Urgent printing with daily bus & courier dispatch across UP.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-navy-900 text-brand-orange shrink-0 border border-navy-800">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Weatherproof Quality</h4>
              <p className="text-xs text-slate-400 mt-0.5">UV-resistant solvent inks that withstand harsh Indian rain & sun.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-navy-900 text-brand-orange shrink-0 border border-navy-800">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">AI Banner Friendly</h4>
              <p className="text-xs text-slate-400 mt-0.5">Upload Midjourney / ChatGPT images or templates with photos.</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links & Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 py-12 border-b border-navy-900/80">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center text-white shadow-md">
                <Layers className="w-6 h-6" />
              </div>
              <span className="font-heading font-black text-2xl text-white tracking-tight">
                KUSHINAGAR<span className="text-brand-orange">FLEX</span>
              </span>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Eastern Uttar Pradesh's leading high-speed commercial digital printing factory on Kasia Road, Kushinagar. Equipped with Konica Minolta 512i & 1440 DPI solvent machinery, producing over 25,000 sq.ft. of flex banners, standees, and vinyl daily.
            </p>

            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <p><strong className="text-slate-300">GSTIN:</strong> {BUSINESS_CONFIG.businessDetails.gstin}</p>
              <p><strong className="text-slate-300">MSME Udyam:</strong> {BUSINESS_CONFIG.businessDetails.msmeRegistration}</p>
              <p><strong className="text-slate-300">Established:</strong> {BUSINESS_CONFIG.businessDetails.establishedYear}</p>
            </div>
          </div>

          {/* Product Categories */}
          <div>
            <h5 className="text-white font-heading font-semibold text-sm tracking-wide uppercase mb-4 text-brand-orange">
              Print Products
            </h5>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/products?category=flex-banner" className="hover:text-white transition">Flex Banner (Normal/Star)</Link>
              </li>
              <li>
                <Link to="/products?category=standee-printing" className="hover:text-white transition">Luxury Roll-Up Standees</Link>
              </li>
              <li>
                <Link to="/products?category=vinyl-sticker" className="hover:text-white transition">Waterproof Vinyl & Sunboard</Link>
              </li>
              <li>
                <Link to="/products?category=shop-signboard" className="hover:text-white transition">Glow Signboards & ACP Box</Link>
              </li>
              <li>
                <Link to="/products?category=visiting-cards" className="hover:text-white transition">350 GSM Velvet Visiting Cards</Link>
              </li>
              <li>
                <Link to="/products?category=wedding-banners" className="hover:text-white transition">Shubh Vivah Entry Banners</Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-white font-heading font-semibold text-sm tracking-wide uppercase mb-4 text-brand-orange">
              Templates & Orders
            </h5>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/templates" className="hover:text-white transition flex items-center gap-1">
                  <LayoutTemplate className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Banner Templates</span>
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-white transition flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
                  <span>AI & Work Gallery</span>
                </Link>
              </li>
              <li>
                <Link to="/order-banner" className="hover:text-white transition font-medium text-white flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Order with Photos / AI Ref</span>
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-white transition">Track Your Order</Link>
              </li>
              <li>
                <a 
                  href={getWhatsAppOrderLink("Hello, I need assistance with banner printing in Kushinagar.")}
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-emerald-400 transition"
                >
                  WhatsApp Fast Helpline
                </a>
              </li>
            </ul>
          </div>

          {/* Kushinagar Factory Location & Contact */}
          <div>
            <h5 className="text-white font-heading font-semibold text-sm tracking-wide uppercase mb-4 text-brand-orange">
              Factory & Dispatch
            </h5>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  {BUSINESS_CONFIG.location.addressLine1}, {BUSINESS_CONFIG.location.addressLine2}, {BUSINESS_CONFIG.location.city}, {BUSINESS_CONFIG.location.state} – {BUSINESS_CONFIG.location.pincode}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-orange shrink-0" />
                <a href={`tel:${BUSINESS_CONFIG.contact.phone.replace(/[^0-9+]/g, '')}`} className="text-xs hover:text-white transition">
                  {BUSINESS_CONFIG.contact.phone}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-orange shrink-0" />
                <a href={`mailto:${BUSINESS_CONFIG.contact.email}`} className="text-xs hover:text-white transition">
                  {BUSINESS_CONFIG.contact.email}
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p>Mon - Sat: {BUSINESS_CONFIG.timings.weekdays}</p>
                  <p>Sunday: {BUSINESS_CONFIG.timings.sunday}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coverage Areas */}
        <div className="py-6 border-b border-navy-900/80 text-xs text-slate-400">
          <p className="font-semibold text-slate-300 mb-1.5">Dispatch & Local Delivery Coverage:</p>
          <p className="leading-relaxed">
            Kushinagar District (Kasia, Padrauna, Hata, Tamkuhi Raj, Fazilnagar, Seorahi), Deoria, Gorakhpur, Gopalganj, and Express Courier across all 75 Districts of Uttar Pradesh.
          </p>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {BUSINESS_CONFIG.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Online Flex Printing</span>
            <span>•</span>
            <span>Template & AI Banner Hub</span>
            <span>•</span>
            <span>Kushinagar, UP, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
