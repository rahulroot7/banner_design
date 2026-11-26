import React, { useState, useEffect, useRef } from 'react';
import {
  Layers,
  Save,
  CheckCircle2,
  Calculator,
  IndianRupee,
  Sparkles,
  Plus,
  Trash2,
  Eye,
  Star,
  Printer,
  AlertCircle,
  Upload,
  Loader2
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAdminProductsStore } from '../../stores/useAdminProductsStore';
import { useAdminSettingsStore } from '../../stores/useAdminSettingsStore';
import { formatINR } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { adminApiClient } from '../../services/api';

const CATEGORY_OPTIONS = [
  { id: 'flex-banner-printing', name: 'Flex Banner Printing' },
  { id: 'standee-printing', name: 'Standee Printing' },
  { id: 'vinyl-sticker-printing', name: 'Vinyl Sticker Printing' },
  { id: 'shop-signboard', name: 'Shop Signboard & ACP Box' },
  { id: 'visiting-cards', name: 'Visiting Cards' },
  { id: 'pamphlets', name: 'Pamphlets & Handbills' },
  { id: 'wedding-banners', name: 'Wedding Banners' },
  { id: 'birthday-banners', name: 'Birthday Banners' },
  { id: 'business-promotion', name: 'Business Promotion Banners' },
  { id: 'brochures', name: 'Brochures & Catalogs' }
];

export const ProductsPage: React.FC = () => {
  const {
    products,
    isLoading,
    fetchProducts,
    createProduct,
    deleteProduct,
    updateMaterialRate,
    updateFinishingRate,
    toggleProductActive
  } = useAdminProductsStore();
  const { settings, updatePricing } = useAdminSettingsStore();

  const [savedAlert, setSavedAlert] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Product Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState(CATEGORY_OPTIONS[0]);
  const [newStartingPrice, setNewStartingPrice] = useState(18);
  const [newPriceUnit, setNewPriceUnit] = useState('per sq.ft');
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80');
  const [newShortDesc, setNewShortDesc] = useState('');
  const [newIsPopular, setNewIsPopular] = useState(true);

  // File Upload State
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await adminApiClient.post('/upload/products/single', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success && res.data.file?.url) {
        setNewImage(res.data.file.url);
        Swal.fire({
          icon: 'success',
          title: 'Image Uploaded!',
          text: 'Product banner image saved in uploads/products/',
          timer: 1400,
          showConfirmButton: false
        });
      }
    } catch (err: any) {
      console.error('Failed to upload product image', err);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: err.response?.data?.message || 'Failed to upload product image. Please try again.'
      });
    } finally {
      setUploadingImage(false);
    }
  };

  // Default materials for newly created product
  const [newMaterials, setNewMaterials] = useState([
    { id: 'normal-240', name: 'Normal Flex (240 GSM)', gsm: '240 GSM', pricePerSqFt: 18, description: 'Standard commercial flex', outdoorLifespan: '6 to 12 months' },
    { id: 'star-320', name: 'Star Flex Banner (320 GSM)', gsm: '320 GSM', pricePerSqFt: 28, description: 'High gloss heavy vinyl', badge: 'Most Popular', outdoorLifespan: '1 to 2 years' },
    { id: 'backlit-450', name: 'Backlit Translucent Flex (450 GSM)', gsm: '450 GSM', pricePerSqFt: 55, description: 'For glow signboard boxes', outdoorLifespan: '2 to 3 years' }
  ]);

  // Test Calculator State for Admin
  const [calcWidth, setCalcWidth] = useState(8);
  const [calcHeight, setCalcHeight] = useState(4);
  const [selectedMaterialRate, setSelectedMaterialRate] = useState(settings.pricing.starFlexRatePerSqFt);
  const [includeEyelets, setIncludeEyelets] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const testSqFt = calcWidth * calcHeight;
  const testBasePrice = testSqFt * selectedMaterialRate;
  const testFinishing = includeEyelets ? 20 : 0;
  const testGst = (testBasePrice + testFinishing) * 0.18;
  const testTotal = testBasePrice + testFinishing + testGst;

  const handleGlobalRateChange = (field: keyof typeof settings.pricing, val: number) => {
    updatePricing({ [field]: val });
    setSavedAlert(true);
    setTimeout(() => setSavedAlert(false), 2500);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await createProduct({
        title: newTitle.trim(),
        categoryId: newCategory.id,
        categoryName: newCategory.name,
        startingPrice: Number(newStartingPrice),
        startingPriceUnit: newPriceUnit,
        images: [newImage.trim()],
        shortDescription: newShortDesc.trim() || 'Custom commercial digital printing solution.',
        longDescription: `${newTitle.trim()} manufactured with premium weatherproof media and UV resistant inks.`,
        isPopular: newIsPopular,
        isActive: true,
        materialOptions: newMaterials,
        finishingOptions: [
          { id: 'corner-eyelets', name: 'Nickel Eyelets (Grommets)', pricePerUnit: 20, description: 'Rust-proof nickel grommets on all 4 corners', defaultChecked: true },
          { id: 'edge-hemming', name: 'Reinforced Edge Hemming', pricePerUnit: 30, description: 'Thermal double-fold borders' },
          { id: 'pole-pockets', name: 'Top & Bottom Pole Pockets', pricePerUnit: 40, description: 'Loops for mounting' }
        ]
      });

      setModalOpen(false);
      setNewTitle('');
      setNewShortDesc('');
      Swal.fire({
        icon: 'success',
        title: 'Product Created!',
        text: `"${newTitle}" added to Kushinagar catalog.`,
        confirmButtonColor: '#ff6b00'
      });
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Creation Failed',
        text: err.message || 'Failed to create product'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const res = await Swal.fire({
      title: 'Delete Product?',
      text: `Are you sure you want to remove "${title}" from catalog?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete'
    });
    if (res.isConfirmed) {
      try {
        await deleteProduct(id);
        Swal.fire({
          icon: 'success',
          title: 'Product Deleted',
          timer: 1200,
          showConfirmButton: false
        });
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete product', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-extrabold text-navy-900">
              Products & Printing Rates Catalog
            </h1>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
              MongoDB Live Sync
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Add printing products to show on the customer homepage "Popular Printing Products" and update media rates in real time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-bold rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add New Product</span>
          </button>
        </div>
      </div>

      {savedAlert && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Product Catalog & Rates synced with MongoDB successfully! Customer frontend is updated.</span>
        </div>
      )}

      {/* Global Base Rates Quick Card */}
      <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-6 text-white shadow-soft">
        <h3 className="font-heading font-bold text-base text-white mb-1 flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-brand-orange" />
          <span>Global Base Rate Settings (Applied to All New Quotes)</span>
        </h3>
        <p className="text-xs text-slate-300 mb-4">
          Changes here update the dynamic frontend customer price calculator instantly.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/10 p-3.5 rounded-xl border border-white/15">
            <label className="text-[11px] font-bold text-slate-300 block mb-1">
              Normal Flex (240 GSM):
            </label>
            <div className="flex items-center gap-2">
              <span className="text-brand-orange font-bold text-sm">₹</span>
              <input
                type="number"
                value={settings.pricing.baseRatePerSqFt}
                onChange={(e) => handleGlobalRateChange('baseRatePerSqFt', Number(e.target.value))}
                className="w-full bg-white/20 border border-white/20 rounded-lg px-2.5 py-1 text-white font-bold text-sm focus:outline-none focus:bg-white/30"
              />
              <span className="text-xs text-slate-300 whitespace-nowrap">/ sq.ft</span>
            </div>
          </div>

          <div className="bg-white/10 p-3.5 rounded-xl border border-white/15">
            <label className="text-[11px] font-bold text-amber-300 block mb-1">
              Heavy Star Flex (320 GSM):
            </label>
            <div className="flex items-center gap-2">
              <span className="text-brand-orange font-bold text-sm">₹</span>
              <input
                type="number"
                value={settings.pricing.starFlexRatePerSqFt}
                onChange={(e) => handleGlobalRateChange('starFlexRatePerSqFt', Number(e.target.value))}
                className="w-full bg-white/20 border border-white/20 rounded-lg px-2.5 py-1 text-white font-bold text-sm focus:outline-none focus:bg-white/30"
              />
              <span className="text-xs text-slate-300 whitespace-nowrap">/ sq.ft</span>
            </div>
          </div>

          <div className="bg-white/10 p-3.5 rounded-xl border border-white/15">
            <label className="text-[11px] font-bold text-blue-300 block mb-1">
              Backlit Flex (450 GSM):
            </label>
            <div className="flex items-center gap-2">
              <span className="text-brand-orange font-bold text-sm">₹</span>
              <input
                type="number"
                value={settings.pricing.backlitRatePerSqFt}
                onChange={(e) => handleGlobalRateChange('backlitRatePerSqFt', Number(e.target.value))}
                className="w-full bg-white/20 border border-white/20 rounded-lg px-2.5 py-1 text-white font-bold text-sm focus:outline-none focus:bg-white/30"
              />
              <span className="text-xs text-slate-300 whitespace-nowrap">/ sq.ft</span>
            </div>
          </div>

          <div className="bg-white/10 p-3.5 rounded-xl border border-white/15">
            <label className="text-[11px] font-bold text-emerald-300 block mb-1">
              Vinyl / Greyback Standee:
            </label>
            <div className="flex items-center gap-2">
              <span className="text-brand-orange font-bold text-sm">₹</span>
              <input
                type="number"
                value={settings.pricing.vinylRatePerSqFt}
                onChange={(e) => handleGlobalRateChange('vinylRatePerSqFt', Number(e.target.value))}
                className="w-full bg-white/20 border border-white/20 rounded-lg px-2.5 py-1 text-white font-bold text-sm focus:outline-none focus:bg-white/30"
              />
              <span className="text-xs text-slate-300 whitespace-nowrap">/ sq.ft</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Products List & Live Price Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-extrabold text-base text-navy-900">
              Live Printing Products ({products.length})
            </h3>
            <span className="text-xs text-slate-500">
              {products.filter(p => p.isPopular).length} marked as Popular on Homepage
            </span>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading catalog from MongoDB...</div>
          ) : products.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
              <Printer className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-heading font-bold text-base text-navy-900">No Products in Catalog</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                All mock products have been cleared. Click below to add your real flex printing products!
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="px-4 py-2 bg-brand-orange text-white text-xs font-bold rounded-xl shadow"
              >
                + Add First Product
              </button>
            </div>
          ) : (
            products.map((product) => (
              <div
                key={product.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4 transition hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                      <img
                        src={product.images?.[0] || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=400&q=80'}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-heading font-bold text-sm text-navy-900">
                          {product.title}
                        </h4>
                        {product.isPopular && (
                          <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            Homepage Popular
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500">{product.categoryName}</span>
                      <p className="text-xs text-brand-orange font-bold mt-0.5">
                        Starting: ₹{product.startingPrice} {product.startingPriceUnit || 'per sq.ft'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleProductActive(product.id)}
                      title="Toggle Product Status"
                      className={`text-xs font-bold px-3 py-1 rounded-full border transition-colors ${
                        product.isActive !== false
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {product.isActive !== false ? 'Active' : 'Disabled'}
                    </button>
                    <button
                      onClick={() => handleDelete(product.id, product.title)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                      title="Delete Product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Material Options Sub-Table */}
                {product.materialOptions && product.materialOptions.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2">
                      Media GSM Options & Rates (Auto-saved to MongoDB)
                    </h5>
                    <div className="space-y-2">
                      {product.materialOptions.map((mat) => (
                        <div
                          key={mat.id}
                          className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-slate-200 text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-800">{mat.name}</span>
                            {mat.description && (
                              <span className="text-slate-400 block text-[11px]">{mat.description}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-bold text-slate-700">₹</span>
                            <input
                              type="number"
                              value={mat.pricePerSqFt}
                              onChange={(e) =>
                                updateMaterialRate(product.id, mat.id, Number(e.target.value))
                              }
                              className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded font-bold text-center text-navy-900 focus:bg-white"
                            />
                            <span className="text-[11px] text-slate-500">/ sq.ft</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Finishing Rates */}
                {product.finishingOptions && product.finishingOptions.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2">
                      Finishing Options & Charges
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {product.finishingOptions.map((fin) => (
                        <div
                          key={fin.id}
                          className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200 text-xs"
                        >
                          <span className="font-medium text-slate-700">{fin.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="font-bold">₹</span>
                            <input
                              type="number"
                              value={fin.pricePerUnit}
                              onChange={(e) =>
                                updateFinishingRate(product.id, fin.id, Number(e.target.value))
                              }
                              className="w-14 px-1.5 py-0.5 bg-slate-50 border border-slate-200 rounded font-bold text-center text-navy-900"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Live Admin Rate Calculator & Test Simulator */}
        <div className="space-y-4">
          <h3 className="font-heading font-extrabold text-base text-navy-900">
            Live Rate Simulator
          </h3>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4 sticky top-20">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Calculator className="w-5 h-5 text-brand-orange" />
              <h4 className="font-heading font-bold text-sm text-navy-900">
                Test Banner Price Quote
              </h4>
            </div>

            {/* Width and Height */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Width (Feet)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={calcWidth}
                  onChange={(e) => setCalcWidth(Number(e.target.value))}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-navy-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Height (Feet)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(Number(e.target.value))}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-navy-900"
                />
              </div>
            </div>

            {/* Material Rate Select */}
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Media Rate / Sq.Ft
              </label>
              <select
                value={selectedMaterialRate}
                onChange={(e) => setSelectedMaterialRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
              >
                <option value={settings.pricing.baseRatePerSqFt}>
                  Normal Flex (240 GSM) - ₹{settings.pricing.baseRatePerSqFt}/sq.ft
                </option>
                <option value={settings.pricing.starFlexRatePerSqFt}>
                  Star Flex (320 GSM) - ₹{settings.pricing.starFlexRatePerSqFt}/sq.ft
                </option>
                <option value={settings.pricing.backlitRatePerSqFt}>
                  Backlit Flex (450 GSM) - ₹{settings.pricing.backlitRatePerSqFt}/sq.ft
                </option>
                <option value={settings.pricing.vinylRatePerSqFt}>
                  Vinyl / Standee (380 GSM) - ₹{settings.pricing.vinylRatePerSqFt}/sq.ft
                </option>
              </select>
            </div>

            {/* Finishing check */}
            <div className="pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeEyelets}
                  onChange={(e) => setIncludeEyelets(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-orange"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Include 4-Corner Nickel Eyelets (+₹20)
                </span>
              </label>
            </div>

            {/* Breakdown Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Calculated Area:</span>
                <span className="font-bold text-slate-800">{testSqFt} sq.ft</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Print Cost ({testSqFt} × ₹{selectedMaterialRate}):</span>
                <span className="font-bold text-slate-800">{formatINR(testBasePrice)}</span>
              </div>
              {includeEyelets && (
                <div className="flex justify-between text-slate-600">
                  <span>Finishing:</span>
                  <span className="font-bold text-slate-800">₹20</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>GST (18%):</span>
                <span className="font-bold text-slate-800">{formatINR(testGst)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-extrabold text-navy-900">
                <span>Estimated Quote:</span>
                <span className="text-brand-orange text-base">{formatINR(testTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add New Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Printing Product to Catalog"
        maxWidth="xl"
      >
        <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Product Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Wedding Entrance Flex Banner, Shop Vinyl Sticker..."
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category *</label>
              <select
                value={newCategory.id}
                onChange={(e) => {
                  const sel = CATEGORY_OPTIONS.find(c => c.id === e.target.value);
                  if (sel) setNewCategory(sel);
                }}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Starting Price (₹) *</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  required
                  min="1"
                  value={newStartingPrice}
                  onChange={(e) => setNewStartingPrice(Number(e.target.value))}
                  className="w-24 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold"
                />
                <input
                  type="text"
                  value={newPriceUnit}
                  onChange={(e) => setNewPriceUnit(e.target.value)}
                  placeholder="per sq.ft"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Product Image: Upload or URL */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Product Banner Image *</label>
            <div className="space-y-3">
              <div className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="w-20 h-16 rounded-lg bg-slate-200 overflow-hidden shrink-0 border border-slate-300">
                  <img src={newImage} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-bold rounded-lg shadow-sm transition disabled:opacity-50"
                  >
                    {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{uploadingImage ? 'Uploading to Server...' : 'Upload Image from Computer'}</span>
                  </button>
                  <p className="text-[10px] text-slate-400">Supports JPG, PNG, WebP (saves directly to uploads/products/)</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProductImageUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-500 block mb-1">Or paste Image URL:</span>
                <input
                  type="text"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="https://... or /uploads/products/..."
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">Quick Image Presets:</span>
                <button
                  type="button"
                  onClick={() => setNewImage('https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80')}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-navy-900 font-semibold"
                >
                  Flex Banner
                </button>
                <button
                  type="button"
                  onClick={() => setNewImage('https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80')}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-navy-900 font-semibold"
                >
                  Standee
                </button>
                <button
                  type="button"
                  onClick={() => setNewImage('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80')}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-navy-900 font-semibold"
                >
                  Wedding Banner
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Short Description</label>
            <textarea
              rows={2}
              value={newShortDesc}
              onChange={(e) => setNewShortDesc(e.target.value)}
              placeholder="Brief summary shown on customer product cards..."
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">
              Material GSM Rates for this Product
            </span>
            {newMaterials.map((m, idx) => (
              <div key={m.id} className="flex items-center justify-between text-xs">
                <span>{m.name}</span>
                <div className="flex items-center gap-1">
                  <span>₹</span>
                  <input
                    type="number"
                    value={m.pricePerSqFt}
                    onChange={(e) => {
                      const updated = [...newMaterials];
                      updated[idx].pricePerSqFt = Number(e.target.value);
                      setNewMaterials(updated);
                    }}
                    className="w-16 px-2 py-1 border border-slate-300 rounded font-bold text-center bg-white"
                  />
                  <span className="text-[11px] text-slate-500">/sq.ft</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newIsPopular}
                onChange={(e) => setNewIsPopular(e.target.checked)}
                className="w-4 h-4 rounded text-brand-orange"
              />
              <span className="text-xs font-bold text-navy-900">
                Mark as "Popular Printing Product" (Show in Homepage Featured Section)
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-bold rounded-xl text-xs shadow disabled:opacity-50"
            >
              {isSubmitting ? 'Saving to Database...' : 'Save Product to Catalog'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
