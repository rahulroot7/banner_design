import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Printer,
  Upload,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Star,
  Layers,
  Phone,
  MessageCircle,
  Sliders,
  Award,
  ChevronRight,
  Image as ImageIcon,
  LayoutTemplate
} from 'lucide-react';
import { Product, BannerTemplate, GalleryItem } from '../../types';
import { productsService } from '../../services/products.service';
import { templatesService } from '../../services/templates.service';
import { galleryService } from '../../services/gallery.service';
import { ProductCard } from '../../components/product/ProductCard';
import { BUSINESS_CONFIG, getWhatsAppOrderLink } from '../../utils/config';
import { formatINR } from '../../utils/pricing';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [templates, setTemplates] = useState<BannerTemplate[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Dimension Estimator State in Hero
  const [heroWidth, setHeroWidth] = useState<number>(6);
  const [heroHeight, setHeroHeight] = useState<number>(4);
  const [heroMaterial, setHeroMaterial] = useState<'normal' | 'star'>('star');

  const heroSqFt = heroWidth * heroHeight;
  const heroRate = heroMaterial === 'star' ? 15 : 9;
  const heroEstimatedPrice = Math.max(50, heroSqFt * heroRate);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prods, tmpls, gal] = await Promise.all([
          productsService.getFeaturedProducts(),
          templatesService.getFeaturedTemplates(),
          galleryService.getGalleryItems()
        ]);
        setFeaturedProducts(prods);
        let templateList = tmpls;
        if (!templateList || templateList.length === 0) {
          templateList = await templatesService.getTemplates();
        }
        setTemplates(templateList.slice(0, 6));
        setGalleryItems(gal.slice(0, 4));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* =========================================================================
          HERO SECTION
          ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-white pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-navy-800/80 border border-navy-700/80 text-brand-orange text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-inner">
                <span className="flex h-2 w-2 rounded-full bg-brand-orange animate-ping"></span>
                <span>Kushinagar’s Premier Digital Printing Factory</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.15]">
                Create Your Banner.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange via-amber-400 to-brand-orange">
                  Print It.
                </span>{' '}
                Get It Delivered.
              </h1>

              {/* Subheading */}
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Choose from ready-made banner templates or upload your own reference image (including AI generated banners). Upload your photos and text, and get high-speed 1440 DPI printing delivered across Uttar Pradesh.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/templates"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-base px-8 py-4 rounded-xl shadow-elevated hover:shadow-2xl transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <LayoutTemplate className="w-5 h-5" />
                  <span>Choose Template & Order</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <Link
                  to="/order-banner"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-700 text-slate-200 border border-navy-600 font-medium text-base px-7 py-4 rounded-xl transition shadow-sm"
                >
                  <Upload className="w-5 h-5 text-brand-orange" />
                  <span>Upload AI / Reference Image</span>
                </Link>
              </div>

              {/* Highlights pills */}
              <div className="pt-6 border-t border-navy-800/80 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs text-slate-300 max-w-lg mx-auto lg:mx-0">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>From ₹9 / sq.ft</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Same-Day Dispatch</span>
                </div>
                <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>AI Reference Supported</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Quick Dimension & Calculator */}
            <div className="lg:col-span-5">
              <div className="bg-navy-900/90 rounded-2xl border border-navy-700 p-6 sm:p-7 shadow-2xl backdrop-blur-sm relative">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-navy-800 pb-4 mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-brand-orange/20 text-brand-orange">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-white font-heading font-bold text-sm">Instant Price Estimator</h2>
                      <p className="text-[11px] text-slate-400">Flex Banner Printing</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2 py-0.5 rounded-full">
                    Factory Rates
                  </span>
                </div>

                {/* Banner Simulation Mockup */}
                <div className="mb-6 relative rounded-xl overflow-hidden border-2 border-navy-700 aspect-[16/10] bg-slate-950 shadow-inner flex flex-col items-center justify-center p-4 text-center group">
                  <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-slate-400 border border-slate-600 shadow-sm"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-slate-400 border border-slate-600 shadow-sm"></div>
                  <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-slate-400 border border-slate-600 shadow-sm"></div>
                  <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-slate-400 border border-slate-600 shadow-sm"></div>

                  <span className="text-brand-orange text-xs font-black tracking-widest uppercase mb-1">
                    ★ KUSHINAGAR FLEX PRINT ★
                  </span>
                  <p className="text-white font-heading font-bold text-lg sm:text-xl">
                    YOUR BANNER SIZE PREVIEW
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Dimensions: {heroWidth} ft (Width) × {heroHeight} ft (Height) = {heroSqFt} sq.ft.
                  </p>
                  <span className="mt-2 text-[10px] bg-navy-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-navy-600">
                    Media: {heroMaterial === 'star' ? 'Heavy 320 GSM Star Flex' : 'Normal 240 GSM Flex'}
                  </span>
                </div>

                {/* Dimension Sliders */}
                <div className="space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Width: <strong className="text-white text-sm">{heroWidth} feet</strong></span>
                      <span className="text-slate-400">Min 2 ft - Max 20 ft</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="20"
                      value={heroWidth}
                      onChange={(e) => setHeroWidth(Number(e.target.value))}
                      className="w-full h-1.5 bg-navy-700 rounded-lg appearance-none cursor-pointer accent-brand-orange"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Height: <strong className="text-white text-sm">{heroHeight} feet</strong></span>
                      <span className="text-slate-400">Min 2 ft - Max 10 ft</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="10"
                      value={heroHeight}
                      onChange={(e) => setHeroHeight(Number(e.target.value))}
                      className="w-full h-1.5 bg-navy-700 rounded-lg appearance-none cursor-pointer accent-brand-orange"
                    />
                  </div>

                  {/* Material Toggle */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setHeroMaterial('star')}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold transition text-left flex flex-col ${
                        heroMaterial === 'star'
                          ? 'border-brand-orange bg-brand-orange/10 text-brand-orange'
                          : 'border-navy-700 bg-navy-800/50 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>Star Flex (320 GSM)</span>
                      <span className="text-[10px] opacity-75 font-normal">₹15 / sq.ft (Weatherproof)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setHeroMaterial('normal')}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold transition text-left flex flex-col ${
                        heroMaterial === 'normal'
                          ? 'border-brand-orange bg-brand-orange/10 text-brand-orange'
                          : 'border-navy-700 bg-navy-800/50 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>Normal Flex (240 GSM)</span>
                      <span className="text-[10px] opacity-75 font-normal">₹9 / sq.ft (Economy)</span>
                    </button>
                  </div>
                </div>

                {/* Price Output & Direct Order Redirect */}
                <div className="mt-5 pt-4 border-t border-navy-800 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Est. Print Cost</span>
                    <span className="text-2xl font-heading font-black text-white">
                      {formatINR(heroEstimatedPrice)}
                    </span>
                  </div>

                  <Link
                    to={`/order-banner?w=${heroWidth}&h=${heroHeight}&unit=ft&mat=${heroMaterial}`}
                    className="inline-flex items-center gap-1.5 bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-md transition transform active:scale-95"
                  >
                    <span>Order This Size</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 1: POPULAR PRINTING PRODUCTS
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange uppercase tracking-wider mb-2">
              <Printer className="w-3.5 h-3.5" />
              <span>Commercial Print Range</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight">
              Popular Printing Products
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-xl">
              High resolution commercial digital printing solutions tailored for shops, schools, hospitals, political events, and weddings in Uttar Pradesh.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-orange hover:text-brand-orangeDark transition self-start sm:self-auto"
          >
            <span>Browse All Products</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200/90 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4 shadow-soft">
            <div className="w-14 h-14 rounded-2xl bg-brand-orange/10 text-brand-orange flex items-center justify-center mx-auto">
              <Printer className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-heading font-black text-lg text-navy-950">
                No Printing Products Published Yet
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Products added from the Admin Dashboard will appear dynamically right here in the Popular Products section.
              </p>
            </div>
            <Link
              to="/order-banner"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-bold rounded-xl shadow transition"
            >
              Order Custom Banner Directly
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 2: AI BANNERS & REFERENCE IMAGE SPOTLIGHT
          ========================================================================= */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-950 to-navy-900 text-white py-16 sm:py-20 my-10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Visual Showcase */}
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="relative rounded-2xl overflow-hidden border border-navy-700 bg-navy-950 shadow-2xl p-4">
                <div className="aspect-[16/10] rounded-xl overflow-hidden relative bg-slate-900">
                  <img
                    src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80"
                    alt="AI Reference Banner"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-purple-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                    <Sparkles className="w-3 h-3" />
                    AI Reference Image
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 bg-navy-950/85 backdrop-blur-sm p-3 rounded-xl border border-navy-700 text-xs text-slate-200">
                    <p className="font-bold text-white">"Upload your AI image + Customer Photos + Text"</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Our Kushinagar factory formats, color-profiles, and prints it in 1440 DPI HD flex.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3 text-center text-[11px] text-slate-300">
                  <div className="bg-navy-900 py-1.5 rounded border border-navy-800">Midjourney / ChatGPT</div>
                  <div className="bg-navy-900 py-1.5 rounded border border-navy-800">Canva / Phone Photos</div>
                  <div className="bg-navy-900 py-1.5 rounded border border-navy-800">Multi-Photo Upload</div>
                </div>
              </div>
            </div>

            {/* Content & Benefits */}
            <div className="lg:col-span-6 space-y-5 order-1 lg:order-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 bg-brand-orange/20 text-brand-orange text-xs font-bold px-3 py-1 rounded-full border border-brand-orange/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen AI Printing Hub</span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-black font-heading tracking-tight leading-tight">
                Bring Your AI Banner <br />
                <span className="text-brand-orange">We Format & Print It</span>
              </h2>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Today's generation uses ChatGPT, Midjourney, and Canva to imagine stunning banner concepts. You don't need complex editing software—simply upload your AI image as a reference, upload your photos, and give us your text instructions.
              </p>

              <div className="space-y-2.5 text-sm text-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    ✓
                  </div>
                  <span>Upload 1 Reference Image (AI generated or banner photo)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    ✓
                  </div>
                  <span>Upload Multiple Customer Photos, Logos, and Candidate Pictures</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    ✓
                  </div>
                  <span>Full Hindi (Devanagari) & English typesetting included free</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/order-banner"
                  className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-base px-8 py-4 rounded-xl shadow-elevated transition transform hover:scale-105 active:scale-95"
                >
                  <Upload className="w-5 h-5" />
                  <span>Order with Your Reference Banner</span>
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: HOW IT WORKS
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
            Simple 4-Step Process
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight mt-1">
            How It Works
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            No design hassle. Select a template or upload your AI reference, and we handle the rest.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft relative flex flex-col justify-between hover:shadow-card transition">
            <div className="w-12 h-12 rounded-xl bg-navy-100 text-navy-900 font-black font-heading text-xl flex items-center justify-center mb-5">
              01
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                Choose Design or AI Ref
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pick a ready banner template from our catalog or upload your AI-generated reference image.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-brand-orange">
              100+ Ready Templates
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft relative flex flex-col justify-between hover:shadow-card transition">
            <div className="w-12 h-12 rounded-xl bg-orange-100 text-brand-orange font-black font-heading text-xl flex items-center justify-center mb-5">
              02
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                Upload Photos & Details
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Upload your photos/logos, select physical dimensions (ft/in/cm), and write your text instructions.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-brand-orange">
              Multiple Images Allowed
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft relative flex flex-col justify-between hover:shadow-card transition">
            <div className="w-12 h-12 rounded-xl bg-navy-100 text-navy-900 font-black font-heading text-xl flex items-center justify-center mb-5">
              03
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                1440 DPI Solvent Print
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Printed on Japanese Konica Minolta solvent heads with heavy Star Flex media and metal eyelets.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-brand-orange">
              Weatherproof Quality
            </div>
          </div>

          {/* Step 4 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft relative flex flex-col justify-between hover:shadow-card transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 font-black font-heading text-xl flex items-center justify-center mb-5">
              04
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                Fast Doorstep Delivery
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Packed and dispatched same-day. Pickup at our Kasia Road store or get delivery across Uttar Pradesh.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-emerald-600">
              Same-Day Dispatch
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: POPULAR READY-MADE TEMPLATES
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange uppercase tracking-wider mb-2">
              <LayoutTemplate className="w-3.5 h-3.5" />
              <span>Ready Designs</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight">
              Popular Banner Templates
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-xl">
              Choose a design below and click "Order This Design" to customize with your photos and text.
            </p>
          </div>

          <Link
            to="/templates"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-orange hover:text-brand-orangeDark transition self-start sm:self-auto"
          >
            <span>View All Templates</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {templates.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-soft max-w-xl mx-auto space-y-3">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-bold text-base text-navy-950">
              Templates Coming Soon from Workshop Admin
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Ready-made designs are being updated by our Kushinagar studio. You can place a custom order anytime with your own reference or AI-generated design.
            </p>
            <Link
              to="/order-banner"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-bold rounded-lg shadow-sm transition"
            >
              <span>Order Custom / AI Reference Banner</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((tmpl) => (
              <div
                key={tmpl.id}
                className="group bg-white rounded-2xl border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                  <img
                    src={tmpl.image}
                    alt={tmpl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-navy-950/80 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    {tmpl.categoryLabel}
                  </span>
                  {tmpl.isAiGenerated && (
                    <span className="absolute top-3 right-3 bg-purple-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      AI Concept
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-sm text-amber-400 text-[10px] font-mono px-2 py-0.5 rounded">
                    {tmpl.dimensions.width}×{tmpl.dimensions.height} ft standard
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-heading font-bold text-base text-navy-950 group-hover:text-brand-orange transition line-clamp-1">
                      {tmpl.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">
                      {tmpl.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {tmpl.tags.slice(0, 2).map((t, idx) => (
                        <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          #{t}
                        </span>
                      ))}
                    </div>

                    <Link
                      to={`/order-banner?template=${tmpl.id}`}
                      className="inline-flex items-center gap-1 bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition"
                    >
                      <span>Order Design</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 5: GALLERY & AI CONCEPTS PREVIEW
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange uppercase tracking-wider mb-2">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Customer Work & AI Gallery</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight">
              Design & Print Gallery
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-xl">
              Inspect real printed banners and high-resolution AI designs created for customers in Kushinagar.
            </p>
          </div>

          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-orange hover:text-brand-orangeDark transition self-start sm:self-auto"
          >
            <span>Explore Full Gallery</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {galleryItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-soft max-w-xl mx-auto space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-brand-primary flex items-center justify-center mx-auto">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-bold text-base text-navy-950">
              Gallery Works Coming Soon
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              We are updating our latest printed banners and AI concepts from our Kushinagar factory. You can still order any custom banner today.
            </p>
            <Link
              to="/order-banner"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
            >
              <span>Order Custom Banner Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {galleryItems.map((item) => (
              <Link
                key={item.id}
                to={`/order-banner?ref=${encodeURIComponent(item.image)}&title=${encodeURIComponent(item.title)}`}
                className="group bg-white rounded-2xl border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col overflow-hidden hover:-translate-y-1"
              >
                <div className="aspect-[4/3] bg-slate-900 overflow-hidden relative">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  {item.isAiGenerated && (
                    <span className="absolute top-2 left-2 bg-purple-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                      <Sparkles className="w-2.5 h-2.5" />
                      AI Concept
                    </span>
                  )}
                </div>
                <div className="p-3.5 space-y-1">
                  <h4 className="font-heading font-bold text-xs text-navy-950 group-hover:text-brand-orange transition line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {item.clientOrLocation}
                  </p>
                  <div className="pt-2 text-[11px] font-semibold text-brand-orange flex items-center gap-1">
                    <span>Order in this style</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 6: WHOLESALE PRINTING
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-navy-900 to-navy-950 rounded-3xl p-8 sm:p-12 text-white border border-navy-800 shadow-xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-8 space-y-4">
              <span className="bg-brand-orange text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                Bulk Printing Deals
              </span>
              <h2 className="text-2xl sm:text-4xl font-heading font-black text-white tracking-tight">
                Wholesale Flex Printing for Agencies, Elections & Bulk Orders
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                Are you an advertising agency, political worker, event manager, or coaching network? Get factory wholesale rates starting as low as <strong className="text-brand-orange">₹8 / sq.ft</strong> for orders above 500 sq.ft.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-slate-200">
                <div className="bg-navy-800/80 p-3 rounded-xl border border-navy-700">
                  <span className="text-brand-orange font-bold text-lg block">20% OFF</span>
                  <span>On orders 50+ banners</span>
                </div>
                <div className="bg-navy-800/80 p-3 rounded-xl border border-navy-700">
                  <span className="text-emerald-400 font-bold text-lg block">24-Hr Rush</span>
                  <span>Priority production slots</span>
                </div>
                <div className="bg-navy-800/80 p-3 rounded-xl border border-navy-700">
                  <span className="text-amber-400 font-bold text-lg block">GST Invoice</span>
                  <span>Full input tax credit billing</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <a
                href={getWhatsAppOrderLink("Hello Kushinagar Flex, I need a bulk printing wholesale quotation for 500+ sq.ft.")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg transition"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Get Bulk WhatsApp Quote</span>
              </a>

              <a
                href={`tel:${BUSINESS_CONFIG.contact.phone.replace(/[^0-9+]/g, '')}`}
                className="w-full inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-700 text-slate-200 border border-navy-600 font-semibold text-sm px-6 py-3.5 rounded-xl transition"
              >
                <Phone className="w-4 h-4 text-brand-orange" />
                <span>Call Factory Sales Desk</span>
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: BUSINESS BRANDING SERVICES
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
            Full-Service Digital Solutions
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight mt-1">
            Complete Business Branding Services
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Everything your shop, clinic, or business needs to stand out across Kushinagar and Purvanchal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-orange-100 text-brand-orange flex items-center justify-center mb-4">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-1.5">
                Shop Signboards & Glow Boxes
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                450 GSM backlit glow sign boards with heavy iron angle frame & waterproof LED illumination.
              </p>
            </div>
            <Link to="/products?category=shop-signboard" className="mt-4 text-xs font-bold text-brand-orange hover:text-brand-orangeDark inline-flex items-center gap-1">
              <span>Explore Glow Boards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-1.5">
                Roll-Up Standees for Expos
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                6x2.5 ft & 6x3 ft luxury aluminium pull-up stands with imported non-tear matte greyback media.
              </p>
            </div>
            <Link to="/products?category=standee-printing" className="mt-4 text-xs font-bold text-brand-orange hover:text-brand-orangeDark inline-flex items-center gap-1">
              <span>View Standees</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <Printer className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-1.5">
                Velvet Visiting Cards
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Thick 350 GSM European imported board with velvet touch lamination and optional gold metallic foil.
              </p>
            </div>
            <Link to="/products?category=visiting-cards" className="mt-4 text-xs font-bold text-brand-orange hover:text-brand-orangeDark inline-flex items-center gap-1">
              <span>View Cards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft hover:shadow-card transition flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-1.5">
                Waterproof Vinyl & Sunboard
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Self adhesive vinyl stickers and 3mm/5mm sunboard displays for walls, glass partitions & products.
              </p>
            </div>
            <Link to="/products?category=vinyl-sticker" className="mt-4 text-xs font-bold text-brand-orange hover:text-brand-orangeDark inline-flex items-center gap-1">
              <span>View Vinyl Sheets</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: WHY CHOOSE US
          ========================================================================= */}
      <section className="bg-slate-100/80 py-16 sm:py-20 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
              Trusted by 5,000+ Businesses
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight mt-1">
              Why Choose Kushinagar Flex?
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              We operate our own manufacturing unit with direct Japanese industrial machinery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft">
              <div className="p-3 w-12 h-12 rounded-xl bg-navy-100 text-navy-900 flex items-center justify-center mb-4">
                <Printer className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                1440 DPI Japanese Tech
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Equipped with Konica Minolta 512i & Starfire industrial print heads ensuring sharp Hindi & English fonts.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft">
              <div className="p-3 w-12 h-12 rounded-xl bg-orange-100 text-brand-orange flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                Weatherproof Star Flex
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                UV-stabilized outdoor media that resists rain, dust, summer heat, and windy storms for up to 2 full years.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft">
              <div className="p-3 w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                Same-Day Dispatch
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Orders placed before 2:00 PM are printed and dispatched the same evening via local transport or courier.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft">
              <div className="p-3 w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-navy-950 mb-2">
                Nickel Eyelets & Hemming
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Every banner includes rust-proof metal grommets and machine folded edges for effortless rope mounting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 9: CUSTOMER TESTIMONIALS
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
            Real Customer Reviews
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-navy-950 font-heading tracking-tight mt-1">
            What Our Customers Say
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Feedback from verified businesses, doctors, and institutions across Kushinagar, Deoria & Gorakhpur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
                "We generated a futuristic jewelry banner on Midjourney and uploaded it as reference with our shop photo. The Kushinagar Flex team typeset the Hindi text perfectly and printed it in 1440 DPI. Looked incredible!"
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-navy-900 text-white font-bold text-xs flex items-center justify-center">
                AK
              </div>
              <div>
                <h3 className="text-xs font-bold text-navy-950">Anil Kumar Mishra</h3>
                <p className="text-[11px] text-slate-400">Jewellery Store Owner, Kasia</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
                "The Star Flex quality and nickel eyelets are extremely sturdy. Our coaching hoardings on the Deoria bypass road haven't faded even after a full monsoon season. Outstanding rates compared to Gorakhpur agencies."
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-brand-orange text-white font-bold text-xs flex items-center justify-center">
                RS
              </div>
              <div>
                <h3 className="text-xs font-bold text-navy-950">Ramesh Singh</h3>
                <p className="text-[11px] text-slate-400">Director, Target Classes, Hata</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
                "Ordered a Shubh Vivah royal wedding gate flex with our family photos. Selected the template from their website, uploaded our 4 family pictures, and received it the same evening in Tamkuhi Raj!"
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                VP
              </div>
              <div>
                <h3 className="text-xs font-bold text-navy-950">Vijay Prakash Pandey</h3>
                <p className="text-[11px] text-slate-400">Customer, Tamkuhi Raj</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 10: CONTACT & WHATSAPP CTA
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-navy-900 rounded-3xl p-8 sm:p-12 text-white border border-navy-800 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                Visit Us or Order Direct
              </span>
              <h2 className="text-2xl sm:text-4xl font-black font-heading tracking-tight text-white">
                Have a Custom Print Requirement? <br />
                <span className="text-brand-orange">Chat With Our Printing Experts</span>
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                Need specialized dimensions, urgent 2-hour printing, or signboard iron fabrication? Message us on WhatsApp or call our Kasia Road Kushinagar factory desk.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <a
                  href={getWhatsAppOrderLink("Hello Kushinagar Flex team, I want to discuss a printing order.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>WhatsApp: {BUSINESS_CONFIG.contact.whatsappDisplay}</span>
                </a>

                <a
                  href={`tel:${BUSINESS_CONFIG.contact.phone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-700 text-white border border-navy-600 font-semibold text-sm px-6 py-3.5 rounded-xl transition"
                >
                  <Phone className="w-4 h-4 text-brand-orange" />
                  <span>Call: {BUSINESS_CONFIG.contact.phone}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 bg-navy-950 p-6 rounded-2xl border border-navy-800 space-y-3 text-xs text-slate-300">
              <h3 className="font-heading font-bold text-sm text-white mb-2">
                Factory & Walk-in Counter:
              </h3>
              <p className="leading-relaxed">
                <strong className="text-slate-100">{BUSINESS_CONFIG.name}</strong><br />
                {BUSINESS_CONFIG.location.addressLine1}<br />
                {BUSINESS_CONFIG.location.addressLine2}, {BUSINESS_CONFIG.location.city}, {BUSINESS_CONFIG.location.state} – {BUSINESS_CONFIG.location.pincode}
              </p>
              <p className="text-slate-400">
                Landmark: {BUSINESS_CONFIG.location.landmarks}
              </p>
              <div className="pt-2 border-t border-navy-800/80 flex justify-between items-center text-[11px] text-slate-400">
                <span>Working: {BUSINESS_CONFIG.timings.weekdays}</span>
                <span className="text-emerald-400 font-semibold">Store Open</span>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
