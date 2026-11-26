import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Printer,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Award,
  Users,
  Building,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../utils/config';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
        <div className="inline-flex items-center gap-1.5 bg-brand-orange/10 text-brand-orange text-xs font-bold px-3 py-1 rounded-full mb-3">
          <Building className="w-3.5 h-3.5" />
          <span>Established in 2016 • Kushinagar, Uttar Pradesh</span>
        </div>
        <h1 className="font-heading font-black text-3xl sm:text-5xl text-navy-950 tracking-tight leading-tight">
          Powering Digital Branding & Flex Printing Across Purvanchal
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-4 leading-relaxed">
          Purvanchal Flex & Digital Prints (Kushinagar Flex) is Eastern Uttar Pradesh's direct industrial wide-format printing hub. We blend modern cloud technology with heavy-duty Japanese solvent machinery to deliver high-quality banners directly to customers and businesses.
        </p>
      </section>

      {/* Production Stats Bar */}
      <section className="bg-navy-950 text-white py-12 border-y border-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <span className="font-heading font-black text-3xl sm:text-4xl text-brand-orange block">
                25,000+
              </span>
              <span className="text-xs text-slate-300 mt-1 block">Square Feet Daily Capacity</span>
            </div>
            <div>
              <span className="font-heading font-black text-3xl sm:text-4xl text-sky-400 block">
                1440 DPI
              </span>
              <span className="text-xs text-slate-300 mt-1 block">Ultra HD Eco-Solvent Quality</span>
            </div>
            <div>
              <span className="font-heading font-black text-3xl sm:text-4xl text-amber-400 block">
                5,000+
              </span>
              <span className="text-xs text-slate-300 mt-1 block">Satisfied Commercial Clients</span>
            </div>
            <div>
              <span className="font-heading font-black text-3xl sm:text-4xl text-emerald-400 block">
                Same-Day
              </span>
              <span className="text-xs text-slate-300 mt-1 block">Local Printing & Dispatch</span>
            </div>
          </div>
        </div>
      </section>

      {/* Machinery & Factory Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
              Our Manufacturing Strength
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight">
              Direct Factory Infrastructure in Kushinagar
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Unlike online brokers who outsource their jobs to third-party printers, we operate our own 4,000 sq.ft. digital production plant located on Kasia Road, Kushinagar. 
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Our line includes high-speed Konica Minolta 512i solvent roll machines, high-resolution 1440 DPI eco-solvent plotters for indoor vinyl and standees, hydraulic visiting card die cutters, and automatic grommet punching units.
            </p>

            <div className="space-y-2 pt-2 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Heavy-duty 320 GSM Star Flex media for extreme outdoor durability</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Rust-proof nickel grommets & machine welded margins standard</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>GST Tax Invoicing with input credit for institutions and businesses</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-slate-900 aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
                alt="Digital Flex Printing Machine"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent flex items-end p-6">
                <div className="text-white text-xs">
                  <p className="font-bold text-sm">Industrial Solvent Printing Plant</p>
                  <p className="text-slate-300">Kasia Road, Kushinagar, Uttar Pradesh</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Coverage Areas across Eastern UP */}
      <section className="bg-slate-50 py-16 border-y border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
            Logistics & Delivery Network
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-navy-950 font-heading tracking-tight mt-1">
            Serving All Towns in Kushinagar & Purvanchal
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Daily bus, transport parcel, and express courier connectivity across Eastern Uttar Pradesh and the Bihar border.
          </p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs text-slate-700">
            {BUSINESS_CONFIG.businessDetails.coverageAreas.map((area, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-soft flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                <span className="font-semibold">{area}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-gradient-to-r from-navy-900 to-navy-950 rounded-3xl p-10 text-white shadow-xl space-y-4">
          <h2 className="text-2xl sm:text-3xl font-heading font-black">
            Ready to Create Your Custom Flex Banner?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            Try our Canva-like online studio with Hindi & English fonts, calculate instant prices, and get your banners delivered.
          </p>
          <div className="pt-2">
            <Link
              to="/design-studio"
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch Online Banner Studio</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
