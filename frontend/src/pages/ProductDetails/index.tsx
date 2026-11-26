import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  Upload,
  ShoppingCart,
  CheckCircle2,
  Star,
  ShieldCheck,
  Truck,
  Maximize2,
  FileCheck,
  ChevronRight,
  Sliders
} from 'lucide-react';
import { 
  Product, 
  BannerDimension, 
  DimensionUnit, 
  MaterialOption, 
  QualityOption, 
  FinishingOption 
} from '../../types';
import { productsService } from '../../services/products.service';
import { calculateBannerPrice, formatINR } from '../../utils/pricing';
import { useCartStore } from '../../stores/useCartStore';
import { EstimatedPriceBadge } from '../../components/common/EstimatedPriceBadge';

export const ProductDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const addItemToCart = useCartStore((state) => state.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');

  // Sizing & Dimension State
  const [selectedPresetId, setSelectedPresetId] = useState<string>('4x6');
  const [width, setWidth] = useState<number>(4);
  const [height, setHeight] = useState<number>(6);
  const [unit, setUnit] = useState<DimensionUnit>('ft');

  // Specs Selection
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialOption | null>(null);
  const [selectedQuality, setSelectedQuality] = useState<QualityOption | null>(null);
  const [selectedFinishings, setSelectedFinishings] = useState<FinishingOption[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [customNotes, setCustomNotes] = useState<string>('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        let p = await productsService.getProductBySlug(slug || 'custom-flex-banner-printing');
        if (!p) {
          p = await productsService.getProductById('flx-001');
        }
        if (p) {
          setProduct(p);
          setSelectedImage(p.images[0]);
          setWidth(p.defaultDimension.width);
          setHeight(p.defaultDimension.height);
          setUnit(p.defaultDimension.unit);
          setSelectedMaterial(p.materialOptions[1] || p.materialOptions[0]);
          setSelectedQuality(p.qualityOptions[0]);
          setSelectedFinishings(p.finishingOptions.filter(f => f.defaultChecked));
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (!product) return;
    const found = product.dimensionPresets.find(p => p.id === presetId);
    if (found) {
      setWidth(found.width);
      setHeight(found.height);
      setUnit(found.unit);
    }
  };

  const currentDimension: BannerDimension = useMemo(() => ({
    width: Math.max(0.5, Number(width) || 1),
    height: Math.max(0.5, Number(height) || 1),
    unit,
    aspectRatio: (Number(width) || 1) / (Number(height) || 1)
  }), [width, height, unit]);

  const toggleFinishing = (finishing: FinishingOption) => {
    setSelectedFinishings(prev => {
      const exists = prev.some(f => f.id === finishing.id);
      if (exists) {
        return prev.filter(f => f.id !== finishing.id);
      } else {
        return [...prev, finishing];
      }
    });
  };

  const pricing = useMemo(() => {
    if (!selectedMaterial || !selectedQuality) return null;
    return calculateBannerPrice(
      currentDimension,
      selectedMaterial,
      selectedQuality,
      selectedFinishings,
      quantity
    );
  }, [currentDimension, selectedMaterial, selectedQuality, selectedFinishings, quantity]);

  // Proceed directly to full Order & Upload page
  const handleProceedToUploadOrder = () => {
    if (!product) return;
    navigate(`/order-banner?product=${product.id}&w=${width}&h=${height}&unit=${unit}&mat=${selectedMaterial?.id || 'star-flex'}&title=${encodeURIComponent(product.title)}`);
  };

  // Direct Add to Cart
  const handleAddToCart = () => {
    if (!product || !selectedMaterial || !selectedQuality || !pricing) return;

    addItemToCart({
      productId: product.id,
      productTitle: product.title,
      productCategory: product.categoryName,
      thumbnail: product.images[0] || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80',
      dimensions: currentDimension,
      areaInSqFt: pricing.areaSqFt,
      material: selectedMaterial,
      quality: selectedQuality,
      selectedFinishings,
      quantity,
      unitPrice: pricing.unitPrice,
      totalPrice: pricing.subtotalAfterDiscount,
      customerUploadedPhotos: [],
      specialInstructions: customNotes.trim() || undefined
    });

    Swal.fire({
      icon: 'success',
      title: 'Added to Cart! 🛒',
      text: `${product.title} has been added to your shopping cart.`,
      showCancelButton: true,
      confirmButtonText: 'Go to Cart',
      cancelButtonText: 'Continue Browsing',
      confirmButtonColor: '#ff6b00',
      cancelButtonColor: '#0f172a'
    }).then((res) => {
      if (res.isConfirmed) {
        navigate('/cart');
      }
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-10 h-10 border-4 border-brand-orange border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-sm text-slate-500">Loading printing specifications...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-navy-950">Product Not Found</h2>
        <Link to="/products" className="text-brand-orange text-sm font-semibold mt-2 inline-block">
          Return to Product Catalog →
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <nav className="flex items-center gap-2 text-xs text-slate-500 mb-6">
        <Link to="/" className="hover:text-navy-900">Home</Link>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <Link to="/products" className="hover:text-navy-900">Products</Link>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <span className="text-slate-800 font-semibold truncate max-w-xs">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Media */}
        <div className="lg:col-span-6 space-y-6">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/90 shadow-card">
            <img
              src={selectedImage}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-navy-950/85 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
              <Maximize2 className="w-3.5 h-3.5 text-brand-orange" />
              <span>{width} × {height} {unit} ({pricing?.areaSqFt} sq.ft)</span>
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    selectedImage === img ? 'border-brand-orange shadow-md' : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4">
            <h3 className="font-heading font-bold text-base text-navy-950">
              About This Commercial Print
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {product.longDescription}
            </p>

            <div className="pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider mb-2">Key Features</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                {product.features.map((feat, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Size & Custom Order */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-soft space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-navy-100 text-navy-900 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                  {product.categoryName}
                </span>
                <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{product.rating}</span>
                  <span className="text-slate-400 font-normal">({product.reviewCount} reviews)</span>
                </div>
              </div>

              <h1 className="font-heading font-black text-2xl sm:text-3xl text-navy-950 tracking-tight">
                {product.title}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {product.shortDescription}
              </p>
            </div>

            {/* Step 1: Dimensions */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-navy-950 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-brand-orange" />
                  1. Dimensions
                </label>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
                  {(['ft', 'in', 'cm'] as DimensionUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`px-2.5 py-1 rounded-md transition ${unit === u ? 'bg-white text-navy-950 font-bold shadow-sm' : 'text-slate-500'}`}
                    >
                      {u === 'ft' ? 'Feet' : u === 'in' ? 'Inches' : 'CM'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {product.dimensionPresets.map((preset) => {
                  const isSelected = selectedPresetId === preset.id && width === preset.width && height === preset.height;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetSelect(preset.id)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                        isSelected ? 'border-brand-orange bg-orange-50 text-brand-orange font-bold' : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <div>{preset.label}</div>
                    </button>
                  );
                })}
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Custom Width ({unit})</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    step="0.5"
                    value={width}
                    onChange={(e) => {
                      setWidth(Number(e.target.value));
                      setSelectedPresetId('custom');
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold text-navy-950"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Custom Height ({unit})</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    step="0.5"
                    value={height}
                    onChange={(e) => {
                      setHeight(Number(e.target.value));
                      setSelectedPresetId('custom');
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold text-navy-950"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Material */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <label className="text-xs font-bold text-navy-950 uppercase tracking-wider block">2. Select Media</label>
              <div className="space-y-1.5">
                {product.materialOptions.map((mat) => {
                  const isSelected = selectedMaterial?.id === mat.id;
                  return (
                    <div
                      key={mat.id}
                      onClick={() => setSelectedMaterial(mat)}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                        isSelected ? 'border-brand-orange bg-orange-50/50' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <span className="font-heading font-bold text-xs text-navy-950">{mat.name}</span>
                        <p className="text-[11px] text-slate-500">{mat.description}</p>
                      </div>
                      <span className="font-heading font-bold text-xs text-navy-950">₹{mat.pricePerSqFt}/sq.ft</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pricing Summary */}
            {pricing && (
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/90 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Calculated Area ({pricing.areaSqFt} sq.ft × {quantity} piece{quantity > 1 ? 's' : ''}):</span>
                  <span>{formatINR(pricing.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18%):</span>
                  <span>{formatINR(pricing.gstAmount)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
                  <div>
                    <span className="font-heading font-black text-xs text-navy-950 block">Estimated Price:</span>
                    <EstimatedPriceBadge shortText className="mt-1" />
                  </div>
                  <span className="text-2xl font-heading font-black text-navy-950">
                    {formatINR(pricing.estimatedGrandTotal)}
                  </span>
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleProceedToUploadOrder}
                className="w-full inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-sm py-4 rounded-xl shadow-elevated transition transform active:scale-98"
              >
                <Upload className="w-5 h-5" />
                <span>Upload Photos & Reference to Order</span>
              </button>

              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-navy-800 text-navy-900 bg-white hover:bg-navy-50 text-xs font-bold transition"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add Directly to Cart</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-brand-orange" />
                <span>Fast UP Delivery</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Heavy Duty Weatherproof</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
