import React, { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Printer,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Sparkles,
  ArrowRight,
  Maximize2,
  Phone,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useAdminOrdersStore } from '../../stores/useAdminOrdersStore';
import { useAdminTemplatesStore } from '../../stores/useAdminTemplatesStore';
import { useAdminCustomersStore } from '../../stores/useAdminCustomersStore';
import { formatINR, formatDateTime, getStatusBadgeClass, getStatusLabel } from '../../utils/formatters';
import { OrderStatus } from '../../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { orders, updateOrderStatus, fetchOrdersFromBackend } = useAdminOrdersStore();
  const { templates } = useAdminTemplatesStore();
  const { customers, fetchCustomersFromBackend } = useAdminCustomersStore();

  useEffect(() => {
    fetchOrdersFromBackend();
    fetchCustomersFromBackend();
  }, [fetchOrdersFromBackend, fetchCustomersFromBackend]);

  // Calculate Metrics dynamically
  const metrics = useMemo(() => {
    const totalRev = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.grandTotal, 0);

    const pendingOrders = orders.filter(
      (o) => o.orderStatus === 'placed' || o.orderStatus === 'confirmed' || o.orderStatus === 'printing'
    );

    const printingNow = orders.filter((o) => o.orderStatus === 'printing').length;
    const completedOrders = orders.filter((o) => o.orderStatus === 'delivered').length;

    const totalSqFt = orders.reduce((sum, o) => {
      const orderSqFt = o.items.reduce((s, item) => s + (item.areaInSqFt * item.quantity), 0);
      return sum + orderSqFt;
    }, 0);

    return {
      totalRevenue: totalRev,
      pendingCount: pendingOrders.length,
      printingNow,
      completedCount: completedOrders,
      totalSqFt,
      totalCustomers: customers.length,
      activeTemplatesCount: templates.filter((t) => t.isActive !== false).length
    };
  }, [orders, templates, customers]);

  // Urgent Orders (placed or printing with urgent flag)
  const urgentOrders = useMemo(() => {
    return orders.filter(
      (o) => o.priority === 'urgent' && o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled'
    );
  }, [orders]);

  // Recent 5 orders
  const recentOrders = useMemo(() => {
    return [...orders].slice(0, 5);
  }, [orders]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-brand-primary rounded-2xl p-6 sm:p-8 text-white shadow-elevated relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-brand-orange/15 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-orange text-xs font-bold mb-3 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-brand-orange animate-ping" />
              Kushinagar Flex Workshop Operational
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
              Purvanchal Production Dashboard
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Real-time monitoring of flex print queues, AI reference banner submissions, customer photos, and dispatch tracking for Kasia & Eastern UP.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/orders')}
              className="px-4 py-2.5 bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>View Print Queue ({metrics.pendingCount})</span>
            </button>
            <button
              onClick={() => navigate('/templates')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm rounded-xl transition-all border border-white/20 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Manage Templates</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Revenue (Paid)
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-heading font-extrabold text-navy-900">
              {formatINR(metrics.totalRevenue)}
            </h3>
            <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <span>+18% from last week</span>
            </p>
          </div>
        </div>

        {/* Active Print Queue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Print Queue
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Printer className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-heading font-extrabold text-navy-900">
              {metrics.pendingCount} Orders
            </h3>
            <p className="text-xs text-amber-700 font-semibold mt-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{metrics.printingNow} currently on machines</span>
            </p>
          </div>
        </div>

        {/* Total Area Printed */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Media Output
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-heading font-extrabold text-navy-900">
              {metrics.totalSqFt.toFixed(0)} sq.ft
            </h3>
            <p className="text-xs text-blue-600 font-semibold mt-1">
              Star Flex & Normal Media
            </p>
          </div>
        </div>

        {/* Registered Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Templates
            </span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-heading font-extrabold text-navy-900">
              {metrics.activeTemplatesCount} Designs
            </h3>
            <p className="text-xs text-purple-600 font-semibold mt-1">
              Wedding, Opening & AI Concepts
            </p>
          </div>
        </div>
      </div>

      {/* Urgent Jobs Alert Banner (If Any) */}
      {urgentOrders.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-500 text-white rounded-xl shrink-0 mt-0.5">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="font-heading font-bold text-amber-900 text-base">
                  Urgent Priority Print Jobs ({urgentOrders.length} Pending)
                </h4>
                <button
                  onClick={() => navigate('/orders')}
                  className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1"
                >
                  View All Urgent Orders <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-amber-700 mt-0.5">
                These banners are marked for immediate same-day printing or counter pickup at Kasia road factory.
              </p>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                {urgentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    onClick={() => navigate(`/orders?id=${ord.id}`)}
                    className="bg-white p-3.5 rounded-xl border border-amber-200/80 hover:border-amber-400 cursor-pointer shadow-xs transition-all flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                        <img
                          src={ord.items[0]?.thumbnail || ord.items[0]?.referenceImage?.url}
                          alt="Banner"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-navy-900">
                            {ord.orderNumber}
                          </span>
                          <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 py-0.2 rounded">
                            URGENT
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-700 mt-0.5">
                          {ord.customer.name} • {ord.items[0]?.dimensions.width}×{ord.items[0]?.dimensions.height} ft
                        </p>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs">
                          {ord.items[0]?.specialInstructions || ord.items[0]?.bannerTextContent?.slice(0, 40)}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-navy-900 shrink-0 ml-2">
                      {formatINR(ord.grandTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Print Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h3 className="font-heading font-extrabold text-base text-navy-900">
              Live Workshop Print Queue
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customer uploaded reference images (AI/Canva) & photo sets ready for prepress
            </p>
          </div>
          <button
            onClick={() => navigate('/orders')}
            className="text-xs font-bold text-brand-primary hover:text-brand-orange flex items-center gap-1 transition-colors"
          >
            Manage All Orders & Print Sheets <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/75 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Order / Time</th>
                <th className="py-3 px-4">Customer & Contact</th>
                <th className="py-3 px-4">Banner Specs & Dimensions</th>
                <th className="py-3 px-4">Uploads & AI Reference</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status & Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentOrders.map((order) => {
                const firstItem = order.items[0];
                return (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Order & Time */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-xs font-bold text-navy-900">
                        {order.orderNumber}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {formatDateTime(order.createdAt)}
                      </div>
                      {order.priority === 'urgent' && (
                        <span className="inline-block mt-1 text-[10px] font-extrabold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded">
                          Urgent
                        </span>
                      )}
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{order.customer.name}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{order.customer.phone}</span>
                      </div>
                      {order.shippingAddress.isStorePickup ? (
                        <span className="inline-block text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.2 rounded mt-1">
                          Pickup: Kasia Workshop
                        </span>
                      ) : (
                        <span className="inline-block text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded mt-1">
                          Delivery: {order.shippingAddress.city}
                        </span>
                      )}
                    </td>

                    {/* Banner Specs */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800 text-xs">
                        {firstItem?.productTitle}
                      </div>
                      <div className="text-xs text-brand-orange font-bold mt-0.5">
                        {firstItem?.dimensions.width} × {firstItem?.dimensions.height} {firstItem?.dimensions.unit} ({firstItem?.areaInSqFt} sq.ft)
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Qty: {firstItem?.quantity} • {firstItem?.material.name.split('(')[0]}
                      </div>
                    </td>

                    {/* Uploads & AI Reference */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        {firstItem?.referenceImage ? (
                          <div className="relative group">
                            <img
                              src={firstItem.referenceImage.url}
                              alt="Reference"
                              className="w-10 h-10 object-cover rounded-lg border border-slate-200 shadow-xs"
                            />
                            {firstItem.referenceImage.isAiGenerated && (
                              <span className="absolute -top-1.5 -right-1.5 bg-brand-orange text-white text-[9px] font-bold px-1 rounded-full shadow-xs">
                                AI
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] text-slate-400">
                            Template
                          </div>
                        )}

                        <div className="text-xs">
                          {firstItem?.referenceImage && (
                            <p className="font-semibold text-slate-700 text-[11px]">
                              {firstItem.referenceImage.isAiGenerated ? 'AI Reference' : 'Photo Reference'}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-500">
                            {firstItem?.customerUploadedPhotos?.length || 0} Customer Photos
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-900 text-sm">
                        {formatINR(order.grandTotal)}
                      </div>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentStatus.toUpperCase()} ({order.paymentMethod})
                      </span>
                    </td>

                    {/* Status Changer */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-primary ${getStatusBadgeClass(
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

                        <button
                          onClick={() => navigate(`/orders?id=${order.id}`)}
                          title="Open Full Job Sheet"
                          className="p-1.5 bg-slate-100 hover:bg-navy-900 hover:text-white text-slate-600 rounded-lg transition-colors border border-slate-200"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workshop Hardware & Machine Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="font-heading font-bold text-sm text-navy-900 flex items-center gap-2">
              <Printer className="w-4 h-4 text-brand-orange" />
              <span>Solvent Flex 10ft Machine</span>
            </h4>
            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
              Ready
            </span>
          </div>
          <div className="mt-3 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Max Width:</span>
              <span className="font-bold text-slate-800">10 Feet Seamless</span>
            </div>
            <div className="flex justify-between">
              <span>Current Print Head:</span>
              <span className="font-bold text-slate-800">Konica 512i (4 Heads)</span>
            </div>
            <div className="flex justify-between">
              <span>Daily Capacity:</span>
              <span className="font-bold text-slate-800">10,000+ sq.ft / day</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="font-heading font-bold text-sm text-navy-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Eco-Solvent 6ft Machine</span>
            </h4>
            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
              Ready
            </span>
          </div>
          <div className="mt-3 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Max Resolution:</span>
              <span className="font-bold text-slate-800">1440 DPI Ultra HD</span>
            </div>
            <div className="flex justify-between">
              <span>Media Used:</span>
              <span className="font-bold text-slate-800">Star Flex, Vinyl, Greyback</span>
            </div>
            <div className="flex justify-between">
              <span>Speed:</span>
              <span className="font-bold text-slate-800">300 sq.ft / hr</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="font-heading font-bold text-sm text-navy-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Finishing & Eyelets Station</span>
            </h4>
            <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
              Active
            </span>
          </div>
          <div className="mt-3 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Grommet Press:</span>
              <span className="font-bold text-slate-800">Pneumatic Nickel Eyelet</span>
            </div>
            <div className="flex justify-between">
              <span>Hot Air Welder:</span>
              <span className="font-bold text-slate-800">Reinforced Border Hemming</span>
            </div>
            <div className="flex justify-between">
              <span>Location:</span>
              <span className="font-bold text-slate-800">Kasia Road Factory, Kushinagar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
