import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  Upload,
  Image as ImageIcon,
  Sparkles,
  Maximize2,
  Trash2,
  CheckCircle2,
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Truck,
  Plus,
  Minus,
  Info,
  Sliders,
  ChevronRight,
  FileCheck,
  Loader2
} from 'lucide-react';
import { 
  BannerDimension, 
  DimensionUnit, 
  BannerTemplate, 
  MaterialOption, 
  QualityOption, 
  FinishingOption,
  UploadedFileItem,
  Product
} from '../../types';
import { templatesService } from '../../services/templates.service';
import { productsService, STANDARD_DIMENSION_PRESETS, STANDARD_MATERIAL_OPTIONS, STANDARD_QUALITY_OPTIONS, STANDARD_FINISHING_OPTIONS } from '../../services/products.service';
import { calculateBannerPrice, formatINR } from '../../utils/pricing';
import { useCartStore } from '../../stores/useCartStore';
import { EstimatedPriceBadge } from '../../components/common/EstimatedPriceBadge';
import { getWhatsAppOrderLink } from '../../utils/config';
import { apiClient } from '../../services/api';

export const OrderBannerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const addItemToCart = useCartStore((state) => state.addItem);

  const templateIdParam = searchParams.get('template');
  const productIdParam = searchParams.get('product');
  const refUrlParam = searchParams.get('ref');
  const refTitleParam = searchParams.get('title');
  const widthParam = searchParams.get('w');
  const heightParam = searchParams.get('h');
  const unitParam = searchParams.get('unit');
  const matParam = searchParams.get('mat');

  // Selected Template & Selected Product
  const [selectedTemplate, setSelectedTemplate] = useState<BannerTemplate | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(false);

  // Upload States
  const [uploadingRef, setUploadingRef] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // Dimensions
  const [selectedPresetId, setSelectedPresetId] = useState<string>('4x6');
  const [width, setWidth] = useState<number>(6);
  const [height, setHeight] = useState<number>(4);
  const [unit, setUnit] = useState<DimensionUnit>('ft');

  // Specs
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialOption>(STANDARD_MATERIAL_OPTIONS[1]); // Star flex default
  const [selectedQuality, setSelectedQuality] = useState<QualityOption>(STANDARD_QUALITY_OPTIONS[0]);
  const [selectedFinishings, setSelectedFinishings] = useState<FinishingOption[]>([
    STANDARD_FINISHING_OPTIONS[0] // corner eyelets default
  ]);
  const [quantity, setQuantity] = useState<number>(1);

  // 1. Reference Image (AI Generated or photo of existing banner)
  const [referenceImage, setReferenceImage] = useState<{
    name: string;
    url: string;
    isAiGenerated: boolean;
    note?: string;
  } | null>(
    refUrlParam ? {
      name: refTitleParam || 'Selected Reference Banner',
      url: refUrlParam,
      isAiGenerated: true,
      note: 'Selected from Kushinagar Flex Gallery'
    } : null
  );

  // 2. Multiple Customer Photos / Logos
  const [customerPhotos, setCustomerPhotos] = useState<UploadedFileItem[]>([]);

  // 3. Customer Banner Text & Instructions
  const [bannerTextContent, setBannerTextContent] = useState<string>('');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');

  const refInputRef = useRef<HTMLInputElement>(null);
  const photosInputRef = useRef<HTMLInputElement>(null);

  // Fetch template if query param present
  useEffect(() => {
    if (templateIdParam) {
      setLoadingTemplate(true);
      templatesService.getTemplateBySlug(templateIdParam).then((tmpl) => {
        if (tmpl) {
          setSelectedTemplate(tmpl);
          setWidth(tmpl.dimensions.width);
          setHeight(tmpl.dimensions.height);
          setUnit(tmpl.dimensions.unit);
        }
        setLoadingTemplate(false);
      });
    }
  }, [templateIdParam]);

  // Fetch product if query param present
  useEffect(() => {
    if (productIdParam) {
      setLoadingProduct(true);
      productsService.getProductById(productIdParam).then((prod) => {
        if (prod) {
          setSelectedProduct(prod);
          if (prod.defaultDimension) {
            setWidth(prod.defaultDimension.width);
            setHeight(prod.defaultDimension.height);
            setUnit(prod.defaultDimension.unit);
          }
        }
        setLoadingProduct(false);
      });
    }
  }, [productIdParam]);

  // Set URL dimension params if present
  useEffect(() => {
    if (widthParam && !isNaN(Number(widthParam))) setWidth(Number(widthParam));
    if (heightParam && !isNaN(Number(heightParam))) setHeight(Number(heightParam));
    if (unitParam && ['ft', 'in', 'cm'].includes(unitParam)) setUnit(unitParam as DimensionUnit);
    if (matParam) {
      const foundMat = STANDARD_MATERIAL_OPTIONS.find(m => m.id === matParam);
      if (foundMat) setSelectedMaterial(foundMat);
    }
  }, [widthParam, heightParam, unitParam, matParam]);

  const currentDimension: BannerDimension = useMemo(() => ({
    width: Math.max(0.5, Number(width) || 1),
    height: Math.max(0.5, Number(height) || 1),
    unit,
    aspectRatio: (Number(width) || 1) / (Number(height) || 1)
  }), [width, height, unit]);

  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = STANDARD_DIMENSION_PRESETS.find(p => p.id === presetId);
    if (found) {
      setWidth(found.width);
      setHeight(found.height);
      setUnit(found.unit);
    }
  };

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

  // Pricing calculation
  const pricing = useMemo(() => {
    return calculateBannerPrice(
      currentDimension,
      selectedMaterial,
      selectedQuality,
      selectedFinishings,
      quantity
    );
  }, [currentDimension, selectedMaterial, selectedQuality, selectedFinishings, quantity]);

  // Upload Reference Image Handler (Saves to Multer uploads/orders/)
  const handleRefUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show temporary local preview while uploading to backend
    const localPreview = URL.createObjectURL(file);
    setReferenceImage({
      name: file.name,
      url: localPreview,
      isAiGenerated: false,
    });

    setUploadingRef(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiClient.post('/upload/orders/single', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success && res.data.file?.url) {
        setReferenceImage({
          name: file.name,
          url: res.data.file.url, // Real server URL: /uploads/orders/filename.png
          isAiGenerated: false
        });
        Swal.fire({
          icon: 'success',
          title: 'Reference Uploaded!',
          text: 'Reference image saved on workshop server.',
          timer: 1400,
          showConfirmButton: false
        });
      }
    } catch (err) {
      console.error('Failed to upload reference image', err);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: 'Failed to upload reference image. Please try again.'
      });
    } finally {
      setUploadingRef(false);
    }
  };

  // Upload Multiple Photos / Logos Handler (Saves to Multer uploads/orders/)
  const handlePhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      const res = await apiClient.post('/upload/orders/multiple', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success && Array.isArray(res.data.files)) {
        const uploadedItems: UploadedFileItem[] = res.data.files.map((f: any) => ({
          id: f.id || `img-${Date.now()}-${Math.random()}`,
          name: f.name,
          size: f.size,
          url: f.url
        }));
        setCustomerPhotos((prev) => [...prev, ...uploadedItems]);
        Swal.fire({
          icon: 'success',
          title: `${uploadedItems.length} Photo(s) Attached!`,
          timer: 1400,
          showConfirmButton: false
        });
      }
    } catch (err) {
      console.error('Failed to upload customer photos', err);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: 'Failed to upload customer photos. Please try again.'
      });
    } finally {
      setUploadingPhotos(false);
    }
  };

  const removePhoto = (id: string) => {
    setCustomerPhotos((prev) => prev.filter(p => p.id !== id));
  };

  // Add to Cart
  const handleAddToCart = () => {
    const isTemplate = !!selectedTemplate;
    const isProduct = !!selectedProduct;
    const templateId = selectedTemplate ? (selectedTemplate.id || (selectedTemplate as any)._id) : undefined;
    const templateTitle = selectedTemplate?.title;
    const templateCategory = selectedTemplate?.categoryLabel || selectedTemplate?.category;

    const bannerThumb =
      referenceImage?.url ||
      selectedTemplate?.image ||
      selectedProduct?.images?.[0] ||
      'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=400&q=80';

    const pTitle = isTemplate
      ? `Template: ${templateTitle} (${width}×${height} ${unit})`
      : isProduct
      ? `${selectedProduct.title} (${width}×${height} ${unit})`
      : referenceImage
      ? `Reference Banner: ${referenceImage.name} (${width}×${height} ${unit})`
      : `Custom Flex Banner (${width}×${height} ${unit})`;

    const pCategory = isTemplate
      ? (templateCategory || 'Banner Template')
      : isProduct
      ? (selectedProduct.categoryName || 'Flex Banner')
      : 'Custom Flex Banner';

    const pId = isTemplate
      ? (templateId || 'flx-template')
      : isProduct
      ? selectedProduct.id
      : 'flx-custom';

    addItemToCart({
      productId: pId,
      productTitle: pTitle,
      productCategory: pCategory,
      thumbnail: bannerThumb,
      templateId,
      templateTitle,
      dimensions: currentDimension,
      areaInSqFt: pricing.areaSqFt,
      material: selectedMaterial,
      quality: selectedQuality,
      selectedFinishings,
      quantity,
      unitPrice: pricing.unitPrice,
      totalPrice: pricing.subtotalAfterDiscount,
      referenceImage: referenceImage || undefined,
      customerUploadedPhotos: customerPhotos,
      bannerTextContent: bannerTextContent.trim() || undefined,
      specialInstructions: specialInstructions.trim() || undefined
    });

    Swal.fire({
      icon: 'success',
      title: 'Added to Cart! 🛒',
      text: `${pTitle} has been added to your shopping cart.`,
      showCancelButton: true,
      confirmButtonText: 'Go to Cart',
      cancelButtonText: 'Customize More',
      confirmButtonColor: '#ff6b00',
      cancelButtonColor: '#0f172a'
    }).then((res) => {
      if (res.isConfirmed) {
        navigate('/cart');
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-navy-900">Home</Link>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <Link to="/templates" className="hover:text-navy-900">Templates</Link>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <span className="text-slate-800 font-semibold truncate max-w-xs">
          {selectedTemplate ? selectedTemplate.title : 'Custom Banner Order'}
        </span>
      </nav>

      {/* Page Title & Instruction */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-navy-950 tracking-tight">
          Custom Flex Banner Order & Image Upload
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Select dimensions, upload your reference image or AI banner, add your photos and text, and we'll print & deliver across Uttar Pradesh.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =========================================================================
            LEFT COLUMN: ORDER FORM & UPLOADS
            ========================================================================= */}
        <div className="lg:col-span-8 space-y-6">

          {/* 1. Selected Template, Product, or Selected Gallery Reference */}
          {(selectedTemplate || selectedProduct || referenceImage) && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-soft flex flex-col sm:flex-row items-center gap-5">
              <div className="w-32 aspect-[16/10] bg-slate-900 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                <img
                  src={referenceImage?.url || selectedTemplate?.image || selectedProduct?.images[0]}
                  alt="Selected Item or Reference"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 space-y-1 text-center sm:text-left">
                <span className="bg-navy-100 text-navy-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {selectedTemplate ? selectedTemplate.categoryLabel : selectedProduct ? selectedProduct.categoryName : 'Reference Banner Image'}
                </span>
                <h3 className="font-heading font-bold text-sm text-navy-950">
                  {selectedTemplate?.title || selectedProduct?.title || referenceImage?.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Our Kushinagar design team will format this design with your uploaded photos and text.
                </p>
              </div>

              <Link
                to={selectedProduct ? `/products/${selectedProduct.slug}` : '/templates'}
                className="text-xs font-semibold text-brand-orange hover:underline shrink-0"
              >
                {selectedProduct ? 'View Product Details →' : 'Change Design →'}
              </Link>
            </div>
          )}

          {/* 2. Banner Dimensions */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-heading font-bold text-sm text-navy-950 flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-brand-orange" />
                <span>1. Banner Dimensions & Size</span>
              </h2>

              {/* Units Switcher */}
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
                {(['ft', 'in', 'cm'] as DimensionUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`px-2.5 py-1 rounded-md transition ${
                      unit === u
                        ? 'bg-white text-navy-950 font-bold shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {u === 'ft' ? 'Feet (ft)' : u === 'in' ? 'Inches (in)' : 'Centimeters (cm)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STANDARD_DIMENSION_PRESETS.slice(0, 4).map((p) => {
                const isSelected = selectedPresetId === p.id && width === p.width && height === p.height;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePresetSelect(p.id)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition text-center ${
                      isSelected
                        ? 'border-brand-orange bg-orange-50 text-brand-orange font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>{p.label}</div>
                  </button>
                );
              })}
            </div>

            {/* Custom Inputs */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Width ({unit})
                </label>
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
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-navy-950 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Height ({unit})
                </label>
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
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-navy-950 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-500 px-1">
              <span>Calculated Total Surface:</span>
              <strong className="text-navy-950">{pricing.areaSqFt} sq. ft.</strong>
            </div>
          </div>

          {/* 3. Media & Quality */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4">
            <h2 className="font-heading font-bold text-sm text-navy-950 border-b border-slate-100 pb-3">
              2. Select Material & Printing Media
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STANDARD_MATERIAL_OPTIONS.map((m) => {
                const isSelected = selectedMaterial.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMaterial(m)}
                    className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-brand-orange bg-orange-50/50 text-navy-950 font-bold shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-heading">{m.name}</span>
                        {m.badge && (
                          <span className="text-[9px] bg-brand-orange text-white px-1.5 py-0.2 rounded font-bold">
                            {m.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 font-normal">{m.description}</p>
                    </div>
                    <span className="text-xs font-black text-navy-950 mt-2 block">
                      ₹{m.pricePerSqFt} / sq.ft
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Finishing */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-xs font-bold text-slate-700 block">Finishing Options:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STANDARD_FINISHING_OPTIONS.slice(0, 3).map((f) => {
                  const isChecked = selectedFinishings.some(x => x.id === f.id);
                  return (
                    <label
                      key={f.id}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer select-none transition ${
                        isChecked ? 'border-brand-orange bg-orange-50/30' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleFinishing(f)}
                          className="w-4 h-4 rounded text-brand-orange focus:ring-brand-orange"
                        />
                        <span className="font-semibold text-slate-800">{f.name}</span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-600">
                        {f.pricePerUnit === 0 ? 'FREE' : `+₹${f.pricePerUnit}`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. REFERENCE IMAGE UPLOAD (AI Generated or Reference Photo) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h2 className="font-heading font-bold text-sm text-navy-950 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>3. Reference Image / AI Generated Banner (Optional)</span>
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Have an image generated via Midjourney, ChatGPT, Canva, or a photo of a banner you liked? Upload it here.
                </p>
              </div>
            </div>

            {referenceImage ? (
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 truncate">
                  <img
                    src={referenceImage.url}
                    alt="Reference"
                    className="w-16 h-12 object-cover rounded-lg bg-slate-900 border shrink-0"
                  />
                  <div className="truncate text-xs">
                    <p className="font-bold text-navy-950 truncate">{referenceImage.name}</p>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-purple-700 cursor-pointer mt-0.5">
                      <input
                        type="checkbox"
                        checked={referenceImage.isAiGenerated}
                        onChange={(e) => setReferenceImage({ ...referenceImage, isAiGenerated: e.target.checked })}
                        className="rounded text-purple-600 focus:ring-purple-500 w-3.5 h-3.5"
                      />
                      <span>This is an AI Generated Design</span>
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setReferenceImage(null)}
                  className="text-red-500 hover:text-red-700 text-xs font-bold shrink-0 p-1"
                >
                  Remove
                </button>
              </div>
            ) : uploadingRef ? (
              <div className="border-2 border-dashed border-purple-300 bg-purple-50/50 rounded-2xl p-6 text-center flex flex-col items-center justify-center space-y-2">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                <p className="text-xs font-bold text-navy-950">Uploading Reference Image to Server...</p>
                <p className="text-[11px] text-slate-500">Saving into uploads/orders/</p>
              </div>
            ) : (
              <div
                onClick={() => refInputRef.current?.click()}
                className="border-2 border-dashed border-purple-200 bg-purple-50/20 hover:bg-purple-50/50 hover:border-purple-400 rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-2"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy-950">
                    Click to Upload 1 Reference or AI Image
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Supports JPG, PNG, WebP (from ChatGPT, Midjourney, phone camera, etc.)
                  </p>
                </div>
                <input
                  ref={refInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleRefUpload}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* 5. MULTIPLE CUSTOMER PHOTOS & LOGOS UPLOAD */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h2 className="font-heading font-bold text-sm text-navy-950 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-brand-orange" />
                  <span>4. Upload Customer Photos & Logos (Multiple Allowed)</span>
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Upload photos of yourself, groom/bride, shop owner, chief guests, or business logos to include on the banner.
                </p>
              </div>

              <span className="text-xs font-bold bg-navy-100 text-navy-900 px-2 py-0.5 rounded-full">
                {customerPhotos.length} Photo{customerPhotos.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Upload Box */}
            {uploadingPhotos ? (
              <div className="border-2 border-dashed border-brand-orange bg-orange-50/40 rounded-2xl p-5 text-center flex items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 text-brand-orange animate-spin" />
                <div className="text-left">
                  <p className="text-xs font-bold text-navy-950">Uploading Photos to Server...</p>
                  <p className="text-[11px] text-slate-500">Saving files into uploads/orders/</p>
                </div>
              </div>
            ) : (
              <div
                onClick={() => photosInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-brand-orange bg-slate-50 hover:bg-orange-50/20 rounded-2xl p-5 text-center cursor-pointer transition flex items-center justify-center gap-3"
              >
                <div className="w-9 h-9 rounded-full bg-navy-100 text-brand-orange flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-navy-950">
                    Select and Upload Multiple Photos
                  </p>
                  <p className="text-[11px] text-slate-400">
                    You can select several files at once (JPG, PNG, WebP)
                  </p>
                </div>
                <input
                  ref={photosInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotosUpload}
                  className="hidden"
                />
              </div>
            )}

            {/* Uploaded Photos Gallery Preview */}
            {customerPhotos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {customerPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-square"
                  >
                    <img src={photo.url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center p-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePhoto(photo.id);
                        }}
                        className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 shadow"
                        title="Delete photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="absolute bottom-1 left-1 right-1 bg-black/75 text-[9px] text-white px-1 py-0.5 rounded truncate font-mono">
                      {photo.name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6. BANNER TEXT & INSTRUCTIONS */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4">
            <h2 className="font-heading font-bold text-sm text-navy-950 border-b border-slate-100 pb-3">
              5. Banner Text Details & Printer Instructions
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Text to be Printed on Banner *
                </label>
                <textarea
                  rows={4}
                  required
                  value={bannerTextContent}
                  onChange={(e) => setBannerTextContent(e.target.value)}
                  placeholder="Type the text in Hindi or English:
- Shop/Event Name:
- Subtitle/Headline:
- Date, Time & Venue:
- Names to highlight:
- Contact Numbers & Address:"
                  className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                ></textarea>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Special Notes for Kushinagar Designer / Printer (Optional)
                </label>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="e.g. Please put groom photo on left, add 4 eyelets on top and bottom..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>
            </div>
          </div>

        </div>

        {/* =========================================================================
            RIGHT COLUMN: DYNAMIC PRICING & ORDER SUMMARY
            ========================================================================= */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-5 sticky top-28">
            <h2 className="font-heading font-bold text-base text-navy-950 border-b border-slate-100 pb-3">
              Order Summary & Price
            </h2>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Dimensions:</span>
                <span className="font-bold text-navy-950">{width} × {height} {unit} ({pricing.areaSqFt} sq.ft)</span>
              </div>
              <div className="flex justify-between">
                <span>Selected Media:</span>
                <span className="font-semibold text-slate-800">{selectedMaterial.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Finishing:</span>
                <span className="font-semibold text-slate-800">{selectedFinishings.map(f => f.name).join(', ') || 'None'}</span>
              </div>
              <div className="flex justify-between">
                <span>Reference Image:</span>
                <span className="font-semibold text-purple-700">
                  {referenceImage ? 'Attached' : 'None'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Uploaded Photos:</span>
                <span className="font-semibold text-slate-800">{customerPhotos.length} photo(s)</span>
              </div>

              {/* Quantity */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-700">Quantity:</span>
                <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 px-2.5 text-slate-600 hover:bg-slate-100"
                  >
                    -
                  </button>
                  <span className="px-2 font-bold text-navy-950">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 px-2.5 text-slate-600 hover:bg-slate-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price Calculation */}
              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <div className="flex justify-between">
                  <span>Unit Price:</span>
                  <span>{formatINR(pricing.unitPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatINR(pricing.subtotal)}</span>
                </div>
                {pricing.volumeDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Bulk Discount ({pricing.volumeDiscountPercent}%):</span>
                    <span>- {formatINR(pricing.volumeDiscountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST (18%):</span>
                  <span>{formatINR(pricing.gstAmount)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                  <div>
                    <span className="font-heading font-black text-xs text-navy-950 uppercase block">
                      Estimated Total:
                    </span>
                    <EstimatedPriceBadge shortText className="mt-1" />
                  </div>
                  <span className="text-2xl font-heading font-black text-navy-950">
                    {formatINR(pricing.estimatedGrandTotal)}
                  </span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-sm py-4 rounded-xl shadow-elevated transition transform active:scale-98"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart & Checkout</span>
              </button>

              <a
                href={getWhatsAppOrderLink(
                  `Hello Kushinagar Flex, I want to order a banner:\n- Size: ${width}x${height} ${unit} (${pricing.areaSqFt} sq.ft)\n- Media: ${selectedMaterial.name}\n- Qty: ${quantity}\n- Est. Price: ${formatINR(pricing.estimatedGrandTotal)}\n- Text: ${bannerTextContent || 'Will send on chat'}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-3 rounded-xl shadow transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp Directly</span>
              </a>
            </div>

            {/* Features */}
            <div className="pt-2 text-[11px] text-slate-500 space-y-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Designer prepares layout before printing</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                <span>Same-day dispatch across Kushinagar & UP</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
