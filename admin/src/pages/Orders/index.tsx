import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Printer,
  Search,
  Filter,
  Download,
  Phone,
  MessageCircle,
  ExternalLink,
  Eye,
  CheckCircle,
  Clock,
  Sparkles,
  AlertCircle,
  Trash2,
  Share2,
  FileText,
  MapPin,
  Calendar,
  Layers,
  UserCheck,
  RotateCw
} from 'lucide-react';
import { useAdminOrdersStore } from '../../stores/useAdminOrdersStore';
import { formatINR, formatDateTime, getStatusBadgeClass, getStatusLabel } from '../../utils/formatters';
import { Order, OrderStatus, PaymentStatus } from '../../types';
import { Modal } from '../../components/common/Modal';

export const OrdersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedOrderIdFromUrl = searchParams.get('id');

  const {
    orders,
    isLoading,
    searchQuery,
    setSearchQuery,
    selectedStatus,
    setSelectedStatus,
    selectedPriority,
    setSelectedPriority,
    fetchOrdersFromBackend,
    updateOrderStatus,
    updatePaymentStatus,
    assignOperator,
    updateOrderNotes,
    deleteOrder
  } = useAdminOrdersStore();

  const [activeOrderModal, setActiveOrderModal] = useState<Order | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  // Auto-fetch orders from MongoDB on mount
  React.useEffect(() => {
    fetchOrdersFromBackend();
  }, [fetchOrdersFromBackend]);

  // Auto-open modal if URL has ?id=
  React.useEffect(() => {
    if (selectedOrderIdFromUrl) {
      const found = orders.find((o) => o.id === selectedOrderIdFromUrl);
      if (found) {
        setActiveOrderModal(found);
      }
    }
  }, [selectedOrderIdFromUrl, orders]);

  // Keep activeOrderModal in sync when status/payment/operator updates
  React.useEffect(() => {
    if (activeOrderModal) {
      const refreshed = orders.find((o) => o.id === activeOrderModal.id);
      if (refreshed) {
        setActiveOrderModal(refreshed);
      }
    }
  }, [orders]);

  // Filtered orders list
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesNumber = o.orderNumber.toLowerCase().includes(q);
        const matchesName = o.customer.name.toLowerCase().includes(q);
        const matchesPhone = o.customer.phone.toLowerCase().includes(q);
        const matchesCity = o.shippingAddress.city.toLowerCase().includes(q);
        const matchesText = o.items.some((item) =>
          item.bannerTextContent?.toLowerCase().includes(q)
        );
        if (!matchesNumber && !matchesName && !matchesPhone && !matchesCity && !matchesText) {
          return false;
        }
      }

      // Status filter
      if (selectedStatus !== 'all' && o.orderStatus !== selectedStatus) {
        return false;
      }

      // Priority filter
      if (selectedPriority !== 'all' && o.priority !== selectedPriority) {
        return false;
      }

      return true;
    });
  }, [orders, searchQuery, selectedStatus, selectedPriority]);

  const handlePrintJobSheet = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-extrabold text-navy-900">
              Orders & Workshop Print Queue
            </h1>
            <span className="text-xs bg-brand-orange/10 text-brand-orange font-bold px-2 py-0.5 rounded-full border border-brand-orange/20">
              {filteredOrders.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Prepress review of customer uploads, AI references, Hindi/English text matter, and machine allocation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchOrdersFromBackend()}
            disabled={isLoading}
            className="px-3.5 py-2 bg-white text-navy-900 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors shadow-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 text-brand-orange ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Syncing...' : 'Refresh Orders'}</span>
          </button>
          <button
            onClick={handlePrintJobSheet}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-xs flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Current Queue</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #, customer, phone, or text..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:bg-white transition-all"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Select */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
          >
            <option value="all">All Statuses ({orders.length})</option>
            <option value="placed">Placed ({orders.filter((o) => o.orderStatus === 'placed').length})</option>
            <option value="confirmed">Confirmed ({orders.filter((o) => o.orderStatus === 'confirmed').length})</option>
            <option value="printing">In Printing ({orders.filter((o) => o.orderStatus === 'printing').length})</option>
            <option value="dispatched">Dispatched ({orders.filter((o) => o.orderStatus === 'dispatched').length})</option>
            <option value="delivered">Delivered ({orders.filter((o) => o.orderStatus === 'delivered').length})</option>
            <option value="cancelled">Cancelled ({orders.filter((o) => o.orderStatus === 'cancelled').length})</option>
          </select>

          {/* Priority Select */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent Same-Day Only</option>
            <option value="normal">Normal Priority</option>
          </select>

          {(searchQuery || selectedStatus !== 'all' || selectedPriority !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedStatus('all');
                setSelectedPriority('all');
              }}
              className="text-xs text-rose-600 font-bold px-2 py-1 hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Printer className="w-12 h-12 mx-auto stroke-1 text-slate-300 mb-3" />
            <h4 className="font-heading font-bold text-slate-700 text-base">No orders match criteria</h4>
            <p className="text-xs text-slate-400 mt-1">Try clearing your search query or status filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/75 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Order / Date</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Banner Specs & Dimensions</th>
                  <th className="py-3 px-4">Uploads & AI Reference</th>
                  <th className="py-3 px-4">Grand Total</th>
                  <th className="py-3 px-4">Production Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredOrders.map((order) => {
                  const firstItem = order.items[0];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Order Number & Priority */}
                      <td className="py-4 px-4">
                        <div className="font-mono text-xs font-bold text-navy-900">
                          {order.orderNumber}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {formatDateTime(order.createdAt)}
                        </div>
                        {order.priority === 'urgent' && (
                          <span className="inline-block mt-1 text-[10px] font-extrabold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded">
                            URGENT
                          </span>
                        )}
                        {order.assignedOperator && (
                          <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                            <UserCheck className="w-3 h-3 text-emerald-600" />
                            <span>{order.assignedOperator}</span>
                          </div>
                        )}
                      </td>

                      {/* Customer Details */}
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-800">{order.customer.name}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{order.customer.phone}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <a
                            href={`https://wa.me/${order.customer.phone.replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(
                              order.customer.name
                            )},%20Aapka%20flex%20order%20${order.orderNumber}%20Kushinagar%20workshop%20par%20process%20ho%20raha%20hai.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-1.5 py-0.5 rounded transition-colors"
                          >
                            <MessageCircle className="w-2.5 h-2.5" /> WhatsApp
                          </a>
                          {order.shippingAddress.isStorePickup ? (
                            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-1.5 py-0.5 rounded border border-indigo-200">
                              Pickup
                            </span>
                          ) : (
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                              Courier
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Banner Specifications */}
                      <td className="py-4 px-4">
                        <div className="font-semibold text-xs text-slate-800">
                          {firstItem?.productTitle}
                        </div>
                        <div className="text-xs text-brand-orange font-bold mt-0.5">
                          {firstItem?.dimensions.width} × {firstItem?.dimensions.height} {firstItem?.dimensions.unit} ({firstItem?.areaInSqFt} sq.ft)
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Qty: {firstItem?.quantity} • {firstItem?.material.name.split('(')[0]}
                        </div>
                        {firstItem?.selectedFinishings && firstItem.selectedFinishings.length > 0 && (
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {firstItem.selectedFinishings.map((f) => f.name).join(', ')}
                          </div>
                        )}
                      </td>

                      {/* Uploaded Reference Image & Customer Photos */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {/* 1. Ordered Template or Product Design Artwork */}
                          {firstItem?.thumbnail ? (
                            <div
                              onClick={() => setLightboxImageUrl(firstItem.thumbnail)}
                              className="relative cursor-pointer group shrink-0"
                              title="Design / Template Artwork (Click to Zoom)"
                            >
                              <img
                                src={firstItem.thumbnail}
                                alt="Design Banner"
                                className="w-12 h-12 rounded-lg object-cover border border-slate-200 group-hover:ring-2 group-hover:ring-brand-orange transition-all bg-slate-50"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=400&q=80';
                                }}
                              />
                              <span className="absolute -top-1.5 -right-1.5 bg-navy-800 text-white text-[8px] font-bold px-1 rounded shadow-xs">
                                {firstItem.templateTitle ? 'Template' : 'Product'}
                              </span>
                            </div>
                          ) : null}

                          {/* 2. Customer Uploaded Reference / AI Image */}
                          {firstItem?.referenceImage ? (
                            <div
                              onClick={() => setLightboxImageUrl(firstItem.referenceImage!.url)}
                              className="relative cursor-pointer group shrink-0"
                              title="Customer Reference Image (Click to Zoom)"
                            >
                              <img
                                src={firstItem.referenceImage.url}
                                alt="Reference"
                                className="w-12 h-12 rounded-lg object-cover border border-amber-300 group-hover:ring-2 group-hover:ring-brand-orange transition-all bg-amber-50"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80';
                                }}
                              />
                              <span className="absolute -top-1.5 -right-1.5 bg-brand-orange text-white text-[8px] font-black px-1 rounded shadow-xs">
                                {firstItem.referenceImage.isAiGenerated ? 'AI' : 'Ref'}
                              </span>
                            </div>
                          ) : null}

                          {/* If neither image was uploaded/set, show clean fallback placeholder */}
                          {!firstItem?.thumbnail && !firstItem?.referenceImage && (
                            <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-medium">
                              Banner
                            </div>
                          )}

                          <div className="text-xs">
                            <p className="font-semibold text-slate-800 text-[11px] truncate max-w-[170px]">
                              {firstItem?.templateTitle ? `Template: ${firstItem.templateTitle}` : firstItem?.productTitle}
                            </p>
                            {firstItem?.referenceImage && (
                              <p className="text-[10px] text-brand-orange font-bold">
                                {firstItem.referenceImage.isAiGenerated ? '✨ AI Concept Attached' : '📎 Photo Reference Attached'}
                              </p>
                            )}
                            <p className="text-[11px] text-slate-500">
                              {firstItem?.customerUploadedPhotos?.length || 0} Customer Photos
                            </p>
                            {firstItem?.bannerTextContent && (
                              <p className="text-[11px] text-slate-600 italic truncate max-w-[170px] mt-0.5">
                                "{firstItem.bannerTextContent.slice(0, 25)}..."
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Grand Total & Payment */}
                      <td className="py-4 px-4">
                        <div className="font-extrabold text-navy-900 text-sm">
                          {formatINR(order.grandTotal)}
                        </div>
                        <div className="mt-1">
                          <select
                            value={order.paymentStatus}
                            onChange={(e) => updatePaymentStatus(order.id, e.target.value as PaymentStatus)}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer border ${
                              order.paymentStatus === 'paid'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            <option value="paid">PAID ({order.paymentMethod})</option>
                            <option value="pending">PENDING ({order.paymentMethod})</option>
                            <option value="refunded">REFUNDED</option>
                          </select>
                        </div>
                      </td>

                      {/* Production Status Selector */}
                      <td className="py-4 px-4">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-primary ${getStatusBadgeClass(
                            order.orderStatus
                          )}`}
                        >
                          <option value="placed">Placed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="printing">In Printing</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered / Picked Up</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setActiveOrderModal(order);
                              setSearchParams({ id: order.id });
                            }}
                            title="Open Complete Job Sheet"
                            className="px-2.5 py-1.5 bg-navy-900 text-white rounded-lg text-xs font-semibold hover:bg-navy-800 transition-colors flex items-center gap-1 shadow-xs"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Job Sheet</span>
                          </button>

                          <button
                            onClick={() => {
                              if (window.confirm(`Delete order ${order.orderNumber}?`)) {
                                deleteOrder(order.id);
                              }
                            }}
                            title="Delete Order"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FULL PRINTABLE WORK ORDER / PREPRESS JOB SHEET MODAL */}
      {activeOrderModal && (
        <Modal
          isOpen={!!activeOrderModal}
          onClose={() => {
            setActiveOrderModal(null);
            setSearchParams({});
          }}
          title={`Job Slip: ${activeOrderModal.orderNumber}`}
          maxWidth="4xl"
        >
          <div className="space-y-6 printable-area">
            {/* Header: Kushinagar Workshop Slip */}
            <div className="border-b-2 border-navy-900 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-orange bg-brand-orange/10 px-2 py-0.5 rounded">
                  Official Prepress Production Job Slip
                </span>
                <h2 className="text-xl font-heading font-extrabold text-navy-900 mt-1">
                  Purvanchal Flex & Digital Prints
                </h2>
                <p className="text-xs text-slate-500">
                  Near Buddha Post Office, Kasia Road, Kushinagar, UP 274402 • +91 98765 43210
                </p>
              </div>

              <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4">
                <p className="text-xs text-slate-500">Order Reference</p>
                <p className="font-mono text-base font-extrabold text-navy-900">
                  {activeOrderModal.orderNumber}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Placed: {formatDateTime(activeOrderModal.createdAt)}
                </p>
              </div>
            </div>

            {/* Quick Status Control Inside Modal */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-100 rounded-xl no-print border border-slate-200">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Production Status:</span>
                <select
                  value={activeOrderModal.orderStatus}
                  onChange={(e) => updateOrderStatus(activeOrderModal.id, e.target.value as OrderStatus)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border cursor-pointer ${getStatusBadgeClass(activeOrderModal.orderStatus)}`}
                >
                  <option value="placed">Placed</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="printing">In Printing</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered / Picked Up</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Payment Status:</span>
                <select
                  value={activeOrderModal.paymentStatus}
                  onChange={(e) => updatePaymentStatus(activeOrderModal.id, e.target.value as PaymentStatus)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border cursor-pointer ${
                    activeOrderModal.paymentStatus === 'paid'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  <option value="paid">PAID ({activeOrderModal.paymentMethod})</option>
                  <option value="pending">PENDING ({activeOrderModal.paymentMethod})</option>
                  <option value="refunded">REFUNDED</option>
                </select>
              </div>
            </div>

            {/* Customer & Delivery Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Customer Information
                </h4>
                <p className="font-bold text-sm text-navy-900">{activeOrderModal.customer.name}</p>
                {activeOrderModal.customer.businessName && (
                  <p className="text-xs text-slate-700 font-medium">
                    {activeOrderModal.customer.businessName}
                  </p>
                )}
                <p className="text-xs text-slate-600 mt-0.5">Phone: {activeOrderModal.customer.phone}</p>
                <p className="text-xs text-slate-600">Email: {activeOrderModal.customer.email}</p>
                {activeOrderModal.customer.gstin && (
                  <p className="text-xs text-slate-600 font-mono mt-0.5">
                    GSTIN: {activeOrderModal.customer.gstin}
                  </p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Dispatch / Pickup Destination
                </h4>
                {activeOrderModal.shippingAddress.isStorePickup ? (
                  <div className="text-xs text-indigo-900 bg-indigo-50 border border-indigo-200 p-2 rounded-lg font-medium">
                    <p className="font-bold">Kushinagar Kasia Road Workshop Self-Pickup</p>
                    <p className="text-slate-600 mt-0.5">Customer will collect banner in person.</p>
                  </div>
                ) : (
                  <div className="text-xs text-slate-700 space-y-0.5">
                    <p className="font-medium">{activeOrderModal.shippingAddress.addressLine}</p>
                    {activeOrderModal.shippingAddress.landmark && (
                      <p className="text-slate-500">Landmark: {activeOrderModal.shippingAddress.landmark}</p>
                    )}
                    <p>
                      {activeOrderModal.shippingAddress.city}, {activeOrderModal.shippingAddress.state} - {activeOrderModal.shippingAddress.pincode}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Banner Specs Breakdown */}
            {activeOrderModal.items.map((item, idx) => (
              <div key={idx} className="border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-heading font-extrabold text-base text-navy-900">
                      Item #{idx + 1}: {item.productTitle}
                    </h3>
                    {item.templateTitle && (
                      <p className="text-xs text-slate-500">Based on Template: {item.templateTitle}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-brand-orange font-mono">
                      {item.dimensions.width} × {item.dimensions.height} {item.dimensions.unit}
                    </span>
                    <span className="text-xs text-slate-500 block">
                      ({item.areaInSqFt} sq.ft per banner × {item.quantity} Qty = {item.areaInSqFt * item.quantity} sq.ft total)
                    </span>
                  </div>
                </div>

                {/* Material & Finishing Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block font-medium">Media Material:</span>
                    <span className="font-bold text-slate-800">{item.material.name}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block font-medium">Print Quality:</span>
                    <span className="font-bold text-slate-800">{item.quality.name} ({item.quality.dpi} DPI)</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block font-medium">Finishing:</span>
                    <span className="font-bold text-slate-800">
                      {item.selectedFinishings.length > 0
                        ? item.selectedFinishings.map((f) => f.name).join(' + ')
                        : 'Raw Cut Only'}
                    </span>
                  </div>
                </div>

                {/* 1. Ordered Template or Product Design Artwork */}
                {item.thumbnail && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-brand-orange" />
                        <h4 className="font-bold text-xs uppercase tracking-wider text-navy-900">
                          {item.templateTitle ? `Design Template: ${item.templateTitle}` : `Product Design Artwork: ${item.productTitle}`}
                        </h4>
                      </div>
                      <a
                        href={item.thumbnail}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-primary font-bold hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Full Size Design
                      </a>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                      <div className="relative group shrink-0">
                        <img
                          src={item.thumbnail}
                          alt={item.productTitle}
                          onClick={() => setLightboxImageUrl(item.thumbnail)}
                          className="w-44 h-28 object-cover rounded-lg border border-slate-300 shadow-xs cursor-pointer hover:opacity-95"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=400&q=80';
                          }}
                        />
                        <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                          Click to Zoom
                        </span>
                      </div>
                      <div className="flex-1 text-xs space-y-1">
                        <p className="font-bold text-slate-900 text-sm">{item.productTitle}</p>
                        <p className="text-slate-500">Category: <span className="font-semibold text-slate-700">{item.productCategory}</span></p>
                        <p className="text-slate-500">Print Size: <span className="font-semibold text-brand-orange">{item.dimensions.width} × {item.dimensions.height} {item.dimensions.unit} ({item.areaInSqFt} sq.ft)</span></p>
                        <p className="text-slate-500">Total Quantity: <span className="font-semibold text-navy-900">{item.quantity} Unit(s)</span></p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reference Image (AI / Photo) */}
                {item.referenceImage && (
                  <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-brand-orange" />
                        <h4 className="font-bold text-xs uppercase tracking-wider text-amber-900">
                          {item.referenceImage.isAiGenerated
                            ? 'Customer AI Generated Banner Reference (e.g. ChatGPT / Midjourney)'
                            : 'Customer Reference Banner Image'}
                        </h4>
                      </div>
                      <a
                        href={item.referenceImage.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-primary font-bold hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Full Size
                      </a>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                      <img
                        src={item.referenceImage.url}
                        alt="Reference"
                        onClick={() => setLightboxImageUrl(item.referenceImage!.url)}
                        className="w-44 h-28 object-cover rounded-lg border border-amber-200 shadow-xs cursor-pointer hover:opacity-95"
                      />
                      <div className="flex-1 text-xs">
                        <p className="font-bold text-slate-800">{item.referenceImage.name}</p>
                        {item.referenceImage.note && (
                          <div className="mt-2 p-2.5 bg-white rounded-lg border border-amber-200/80 text-amber-950">
                            <span className="font-bold block text-[11px] text-amber-800 mb-0.5">
                              Customer's AI Instructions:
                            </span>
                            "{item.referenceImage.note}"
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Customer Uploaded Photos for Banner */}
                {item.customerUploadedPhotos && item.customerUploadedPhotos.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                      Customer Uploaded Photos / Logos to Include on Banner ({item.customerUploadedPhotos.length})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {item.customerUploadedPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          className="group relative border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs"
                        >
                          <img
                            src={photo.url}
                            alt={photo.name}
                            onClick={() => setLightboxImageUrl(photo.url)}
                            className="w-full h-24 object-cover cursor-pointer group-hover:scale-105 transition-transform"
                          />
                          <div className="p-1.5 bg-slate-50 text-[10px] truncate text-slate-600 font-mono">
                            {photo.name}
                          </div>
                          <a
                            href={photo.url}
                            download={photo.name}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Download Photo"
                          >
                            <Download className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Banner Text Matter (Hindi / English) */}
                {item.bannerTextContent && (
                  <div className="p-4 bg-slate-100 rounded-xl space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Hindi / English Banner Content Matter (To be typed on Banner)
                    </span>
                    <pre className="font-hindi text-sm font-semibold text-navy-950 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                      {item.bannerTextContent}
                    </pre>
                  </div>
                )}

                {/* Special Instructions */}
                {item.specialInstructions && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900">
                    <span className="font-bold block mb-0.5">Special Finishing Notes:</span>
                    "{item.specialInstructions}"
                  </div>
                )}
              </div>
            ))}

            {/* Operator Assignment & Internal Notes */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 no-print">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                Workshop Operations Control
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-600 font-medium block mb-1">
                    Assign Production Machine / Operator:
                  </label>
                  <select
                    value={activeOrderModal.assignedOperator || ''}
                    onChange={(e) => assignOperator(activeOrderModal.id, e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  >
                    <option value="">Unassigned</option>
                    <option value="Ramesh Sharma (Solvent Machine 1 - 10ft)">
                      Ramesh Sharma (Solvent Machine 1 - 10ft)
                    </option>
                    <option value="Pradeep Kumar (Eco-Solvent Machine 2 - 6ft)">
                      Pradeep Kumar (Eco-Solvent Machine 2 - 6ft)
                    </option>
                    <option value="Sunil Verma (Eyelet & Hemming Finisher)">
                      Sunil Verma (Eyelet & Hemming Finisher)
                    </option>
                    <option value="Vikram (Kushinagar Delivery Rider)">
                      Vikram (Kushinagar Delivery Rider)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-600 font-medium block mb-1">
                    Internal Prepress Notes:
                  </label>
                  <input
                    type="text"
                    defaultValue={activeOrderModal.notes || ''}
                    onBlur={(e) => updateOrderNotes(activeOrderModal.id, e.target.value)}
                    placeholder="e.g. Color profile calibrated, CorelDraw file ready"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-primary"
                  />
                </div>
              </div>
            </div>

            {/* Print and Close Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 no-print">
              <button
                onClick={() => {
                  setActiveOrderModal(null);
                  setSearchParams({});
                }}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 text-xs font-bold"
              >
                Close
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Prepress Job Slip</span>
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Lightbox Modal for Full Image Inspection */}
      {lightboxImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setLightboxImageUrl(null)}
        >
          <div className="max-w-4xl max-h-[90vh] relative">
            <img
              src={lightboxImageUrl}
              alt="High Res Inspection"
              className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-elevated border border-slate-700"
            />
            <button
              onClick={() => setLightboxImageUrl(null)}
              className="absolute -top-3 -right-3 px-3 py-1 bg-white text-navy-900 rounded-full font-bold text-xs shadow-md"
            >
              Close ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
