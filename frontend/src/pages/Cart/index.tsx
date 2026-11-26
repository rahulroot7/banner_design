import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  Maximize2,
  Sparkles,
  ShieldCheck,
  Plus,
  Minus,
  Truck,
  ArrowLeft,
  FileCheck,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { useCartStore } from '../../stores/useCartStore';
import { formatINR } from '../../utils/pricing';
import { EstimatedPriceBadge } from '../../components/common/EstimatedPriceBadge';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    getSubtotal,
    getGstAmount,
    getShippingFee,
    getGrandTotal,
    getItemCount
  } = useCartStore();

  const subtotal = getSubtotal();
  const gst = getGstAmount();
  const shipping = getShippingFee();
  const grandTotal = getGrandTotal();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 sm:py-24 text-center">
        <div className="w-20 h-20 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-5">
          <ShoppingCart className="w-10 h-10" />
        </div>
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-navy-950 mb-2">
          Your Shopping Cart is Empty
        </h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-8">
          Browse our ready-made banner templates, explore the AI design gallery, or place a custom banner order with your reference image.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/templates"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-navy-800 text-navy-900 font-bold text-xs hover:bg-slate-50 transition"
          >
            Browse Banner Templates
          </Link>
          <Link
            to="/order-banner"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-xs shadow-md transition"
          >
            <Upload className="w-4 h-4" />
            <span>Order with Reference / Photos</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 mb-8 gap-4">
        <div>
          <h1 className="font-heading font-black text-2xl sm:text-3xl text-navy-950 tracking-tight">
            Shopping Cart ({getItemCount()} item{getItemCount() > 1 ? 's' : ''})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review your banner specifications, attached reference image, and uploaded photos before checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="text-xs text-slate-500 hover:text-red-500 font-semibold self-start sm:self-auto flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-soft flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 justify-between transition hover:border-slate-300"
            >
              {/* Thumbnail / Reference Banner Image */}
              <div className="w-24 sm:w-32 aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shrink-0 relative">
                <img
                  src={item.referenceImage?.url || item.thumbnail}
                  alt={item.productTitle}
                  className="w-full h-full object-cover"
                />
                {item.referenceImage && (
                  <span className="absolute bottom-1 right-1 bg-purple-700 text-white text-[8px] font-bold px-1.5 py-0.5 rounded shadow">
                    {item.referenceImage.isAiGenerated ? 'AI Reference' : 'Reference Image'}
                  </span>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 space-y-1.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="bg-navy-100 text-navy-900 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    {item.productCategory}
                  </span>
                  {item.customerUploadedPhotos?.length > 0 && (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
                      <FileCheck className="w-3 h-3 text-emerald-600" />
                      {item.customerUploadedPhotos.length} Customer Photo(s)
                    </span>
                  )}
                </div>

                <h3 className="font-heading font-bold text-sm text-navy-950">
                  {item.productTitle}
                </h3>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-[11px]">
                  <span className="flex items-center gap-1">
                    <Maximize2 className="w-3 h-3 text-brand-orange" />
                    <strong>{item.dimensions.width} × {item.dimensions.height} {item.dimensions.unit}</strong>
                    <span>({item.areaInSqFt} sq.ft)</span>
                  </span>
                  <span>•</span>
                  <span>{item.material.name}</span>
                </div>

                {item.bannerTextContent && (
                  <p className="text-[11px] text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-200 line-clamp-2">
                    <strong className="text-slate-900">Text to print: </strong>
                    {item.bannerTextContent}
                  </p>
                )}

                {item.specialInstructions && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 p-1.5 rounded-lg border border-amber-200/60 italic">
                    Note: "{item.specialInstructions}"
                  </p>
                )}
              </div>

              {/* Quantity Controls & Price */}
              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-1.5 hover:bg-slate-200 text-slate-600"
                    title="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-bold text-navy-950">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1.5 hover:bg-slate-200 text-slate-600"
                    title="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-sm font-heading font-black text-navy-950 block">
                    {formatINR(item.totalPrice)}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {formatINR(item.unitPrice)} / piece
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 transition"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link
              to="/templates"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-orange hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Browse More Templates & Add Banners</span>
            </Link>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4 sticky top-28">
            <h2 className="font-heading font-bold text-base text-navy-950 border-b border-slate-100 pb-3">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-slate-800">{formatINR(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Estimated GST (18%):</span>
                <span className="font-semibold text-slate-800">{formatINR(gst)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1">
                  <span>Shipping & Delivery:</span>
                  <Truck className="w-3 h-3 text-slate-400" />
                </span>
                <span className="font-semibold">
                  {shipping === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE (Orders above ₹999)</span>
                  ) : (
                    formatINR(shipping)
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
                <div>
                  <span className="font-heading font-black text-sm text-navy-950 block">
                    Estimated Total:
                  </span>
                  <span className="text-[10px] text-slate-400">Includes all taxes & finishing</span>
                </div>
                <span className="text-2xl font-heading font-black text-navy-950">
                  {formatINR(grandTotal)}
                </span>
              </div>
            </div>

            <EstimatedPriceBadge />

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-sm py-4 rounded-xl shadow-elevated transition transform active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 text-[11px] text-slate-500 space-y-1.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Designer prepares & verifies layout before printing</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-orange shrink-0" />
                <span>Local Kushinagar pickup or express UP courier</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
