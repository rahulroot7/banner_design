import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
  Maximize2,
  Upload
} from 'lucide-react';
import { BannerTemplate } from '../../types';
import { templatesService } from '../../services/templates.service';

export const TemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<BannerTemplate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      try {
        const data = await templatesService.getTemplatesByCategory(selectedCategory);
        setTemplates(data);
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates();
  }, [selectedCategory]);

  const categories = [
    { id: 'all', label: 'All Templates' },
    { id: 'ai-generated', label: '✨ AI Generated Banners', highlight: true },
    { id: 'wedding', label: 'Wedding (शुभ विवाह)' },
    { id: 'birthday', label: 'Birthday Celebrations' },
    { id: 'shop-opening', label: 'Shop Opening & Sale' },
    { id: 'school-admission', label: 'School Admissions' },
    { id: 'coaching', label: 'Coaching & Classes' },
    { id: 'political', label: 'Political Abhinandan' },
    { id: 'religious', label: 'Religious & Jagran' },
    { id: 'festival', label: 'Festivals' },
    { id: 'standee', label: 'Standees' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Page Title */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-brand-orange/10 text-brand-orange text-xs font-bold px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ready-Made Banner Designs</span>
        </div>
        <h1 className="font-heading font-black text-2xl sm:text-4xl text-navy-950 tracking-tight">
          Select a Banner Template & Order
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          Choose a design below, upload your photos/logos and text instructions, or upload your own reference image (including AI generated banners).
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 pb-4">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              selectedCategory === c.id
                ? 'bg-navy-900 text-white shadow-sm'
                : c.highlight
                ? 'bg-orange-50 text-brand-orange hover:bg-orange-100 border border-orange-200'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 bg-slate-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-soft max-w-xl mx-auto my-6 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-brand-orange flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-navy-950">
              अभी कोई रेडीमेड टेम्पलेट उपलब्ध नहीं है
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
              दुकान संचालक (Admin) द्वारा जल्द ही नए टेम्पलेट्स जोड़े जा रहे हैं। आप अपनी पसंद का AI रेफ़्रेंस या फोटो अपलोड करके सीधा कस्टम ऑर्डर दे सकते हैं।
            </p>
          </div>
          <Link
            to="/order-banner"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-xs rounded-xl shadow-md transition"
          >
            <Upload className="w-4 h-4" />
            <span>कस्टम बैनर ऑर्डर करें (AI / Reference Image)</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {templates.map((tmpl) => (
            <div
              key={tmpl.id}
              className="group bg-white rounded-2xl border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col overflow-hidden hover:-translate-y-1"
            >
              {/* Image Preview */}
              <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                <img
                  src={tmpl.image}
                  alt={tmpl.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />

                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                  <span className="bg-navy-950/80 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    {tmpl.categoryLabel}
                  </span>
                  {tmpl.isAiGenerated && (
                    <span className="bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                      <Sparkles className="w-3 h-3" />
                      AI Banner
                    </span>
                  )}
                </div>

                <span className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-sm text-amber-400 font-mono text-[10px] px-2 py-0.5 rounded">
                  {tmpl.dimensions.width}×{tmpl.dimensions.height} ft standard
                </span>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-heading font-bold text-base text-navy-950 group-hover:text-brand-orange transition line-clamp-1">
                    {tmpl.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {tmpl.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Supports custom sizes
                  </span>

                  <button
                    type="button"
                    onClick={() => navigate(`/order-banner?template=${tmpl.id || (tmpl as any)._id || tmpl.slug}`)}
                    className="inline-flex items-center gap-1.5 bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-bold px-4 py-2 rounded-xl shadow transition"
                  >
                    <span>Order This Design</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Custom / AI Banner CTA Box */}
      <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200 text-center max-w-3xl mx-auto space-y-3">
        <h3 className="font-heading font-black text-lg text-navy-950">
          Have Your Own Banner Image or AI Design?
        </h3>
        <p className="text-xs text-slate-500 max-w-lg mx-auto">
          You don't have to select a template. Upload your own image directly (including images made with ChatGPT, Midjourney, Canva) on our custom order form.
        </p>
        <div className="pt-2">
          <Link
            to="/order-banner"
            className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs px-6 py-3 rounded-xl shadow transition"
          >
            <Upload className="w-4 h-4 text-brand-orange" />
            <span>Upload My Image & Order</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
