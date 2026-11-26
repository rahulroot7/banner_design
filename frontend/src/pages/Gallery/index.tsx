import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Filter,
  Eye,
  ArrowRight,
  Upload,
  MessageCircle,
  CheckCircle2,
  Maximize2,
  ExternalLink
} from 'lucide-react';
import { GalleryItem } from '../../types';
import { galleryService } from '../../services/gallery.service';
import { Modal } from '../../components/common/Modal';
import { getWhatsAppOrderLink } from '../../utils/config';

export const GalleryPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Lightbox Modal
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      setLoading(true);
      try {
        const data = await galleryService.getGalleryItemsByCategory(selectedCategory);
        setItems(data);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, [selectedCategory]);

  const categories = [
    { id: 'all', label: 'All Printed Banners' },
    { id: 'ai-banners', label: '✨ AI Generated Banners', highlight: true },
    { id: 'wedding', label: 'Wedding & Vivah' },
    { id: 'commercial', label: 'Shop & Commercial' },
    { id: 'standees', label: 'Roll-Up Standees' },
    { id: 'school', label: 'School & Coaching' },
    { id: 'birthday', label: 'Birthdays' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Page Title & AI Highlight Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-brand-orange/10 text-brand-orange text-xs font-bold px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Real Print Work & AI Design Portfolio</span>
        </div>
        <h1 className="font-heading font-black text-2xl sm:text-4xl text-navy-950 tracking-tight">
          Banner Inspiration & Print Showcase
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          Explore banners printed at our Kushinagar factory, including modern AI-generated concepts from Midjourney, ChatGPT, and customer references.
        </p>
      </div>

      {/* Modern AI Reference Callout Banner */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-950 rounded-3xl p-6 sm:p-8 text-white border border-navy-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 bg-brand-orange text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            <span>New Generation Banner Printing</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-heading font-black text-white">
            Created a Banner with AI or Canva? We Print It in 1440 DPI!
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Did you generate an eye-catching banner using ChatGPT, Midjourney, Ideogram, or have a reference photo? Simply upload it as your reference, and our Kushinagar designers will prepare and print it at heavy-duty factory rates.
          </p>
        </div>

        <Link
          to="/order-banner"
          className="shrink-0 inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg transition transform active:scale-95"
        >
          <Upload className="w-4 h-4" />
          <span>Order with Reference / AI Image</span>
        </Link>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 pb-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              selectedCategory === cat.id
                ? 'bg-navy-900 text-white shadow-sm'
                : cat.highlight
                ? 'bg-orange-50 text-brand-orange hover:bg-orange-100 border border-orange-200'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 bg-slate-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-soft max-w-xl mx-auto my-6 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-brand-primary flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-navy-950">
              गैलरी में जल्द ही नए प्रिंट वर्क्स जोड़े जाएंगे
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
              कुशीनगर वर्कशॉप द्वारा हाल ही में प्रिंट किए गए बैनर्स और AI कॉन्सेप्ट्स को गैलरी में अपलोड किया जा रहा है।
            </p>
          </div>
          <Link
            to="/order-banner"
            className="inline-flex items-center gap-2 px-6 py-3 bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs rounded-xl shadow-md transition"
          >
            <span>नया बैनर ऑर्डर करें</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveItem(item)}
              className="group cursor-pointer bg-white rounded-2xl border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col overflow-hidden hover:-translate-y-1"
            >
              {/* Image */}
              <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />

                {item.isAiGenerated && (
                  <span className="absolute top-3 left-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    AI Concept
                  </span>
                )}

                <span className="absolute bottom-3 right-3 bg-navy-950/80 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded">
                  {item.categoryLabel}
                </span>
              </div>

              {/* Info */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-heading font-bold text-sm text-navy-950 group-hover:text-brand-orange transition line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400 truncate max-w-[150px]">
                    📍 {item.clientOrLocation}
                  </span>
                  <span className="font-semibold text-brand-orange group-hover:underline inline-flex items-center gap-1">
                    <span>View & Order</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox / Details Modal */}
      {activeItem && (
        <Modal
          isOpen={!!activeItem}
          onClose={() => setActiveItem(null)}
          title={activeItem.title}
          maxWidth="2xl"
        >
          <div className="space-y-4">
            <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-200 aspect-[16/10] max-h-[50vh] flex items-center justify-center">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="w-full h-full object-contain"
              />
              {activeItem.isAiGenerated && (
                <div className="absolute top-3 left-3 bg-purple-700/90 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md backdrop-blur-sm flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Generated Design</span>
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {activeItem.tags.map((t, idx) => (
                  <span key={idx} className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded text-[10px]">
                    #{t}
                  </span>
                ))}
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">{activeItem.description}</p>
              <p className="text-slate-500"><strong>Printed for:</strong> {activeItem.clientOrLocation}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <a
                href={getWhatsAppOrderLink(`Hello Kushinagar Flex, I like the gallery banner "${activeItem.title}". Can you print this for me?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-500 text-emerald-700 hover:bg-emerald-50 text-xs font-bold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Ask on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  const refUrl = activeItem.image;
                  const title = activeItem.title;
                  setActiveItem(null);
                  navigate(`/order-banner?ref=${encodeURIComponent(refUrl)}&title=${encodeURIComponent(title)}`);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow transition"
              >
                <span>Order Banner in This Style</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
