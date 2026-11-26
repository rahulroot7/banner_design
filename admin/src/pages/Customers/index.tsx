import React, { useMemo, useEffect } from 'react';
import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
  IndianRupee,
  ShieldCheck,
  ShieldAlert,
  MessageCircle,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { useAdminCustomersStore } from '../../stores/useAdminCustomersStore';
import { formatINR, formatDate } from '../../utils/formatters';

export const CustomersPage: React.FC = () => {
  const { customers, isLoading, searchQuery, setSearchQuery, toggleCustomerStatus, fetchCustomersFromBackend } =
    useAdminCustomersStore();

  useEffect(() => {
    fetchCustomersFromBackend();
  }, [fetchCustomersFromBackend]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(q);
        const matchesPhone = c.phone.toLowerCase().includes(q);
        const matchesBusiness = c.businessName?.toLowerCase().includes(q) || false;
        const matchesGstin = c.gstin?.toLowerCase().includes(q) || false;
        if (!matchesName && !matchesPhone && !matchesBusiness && !matchesGstin) {
          return false;
        }
      }
      return true;
    });
  }, [customers, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-extrabold text-navy-900">
              Customer Directory
            </h1>
            <span className="text-xs bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
              {filteredCustomers.length} Registered
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse registered clients, hospitals, retail shops, order history, and GSTIN details in Kushinagar district.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fetchCustomersFromBackend()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 shadow-sm transition disabled:opacity-50"
            title="Refresh customer list from database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-brand-primary' : 'text-slate-500'}`} />
            <span>{isLoading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft flex items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone, shop/firm, or GSTIN..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:bg-white"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/75 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Customer Name & Business</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">Location / Address</th>
                <th className="py-3 px-4">GSTIN (B2B)</th>
                <th className="py-3 px-4">Orders & Spend</th>
                <th className="py-3 px-4">Status & Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading && customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-brand-primary mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-500">Loading customers from MongoDB...</p>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <Users className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-navy-900">
                      {searchQuery ? `No customers matching "${searchQuery}"` : 'No registered customers found'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      {searchQuery
                        ? 'Try searching with a different name, mobile number, or business name.'
                        : 'New clients registering or placing orders on the Kushinagar Flex website will appear here in real-time.'}
                    </p>
                  </td>
                </tr>
              ) : filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Name & Business */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-navy-900 text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {cust.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-navy-900 text-sm">{cust.name}</div>
                        {cust.businessName ? (
                          <div className="text-xs text-brand-orange font-semibold">
                            {cust.businessName}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-400">Individual Customer</div>
                        )}
                        <span className="text-[10px] text-slate-400">
                          Joined: {formatDate(cust.registeredAt)}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="py-4 px-4">
                    <div className="text-xs text-slate-800 font-medium flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{cust.phone}</span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{cust.email}</span>
                    </div>
                    <a
                      href={`https://wa.me/${cust.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-1.5 py-0.5 rounded mt-1.5"
                    >
                      <MessageCircle className="w-2.5 h-2.5" /> WhatsApp Direct
                    </a>
                  </td>

                  {/* Location */}
                  <td className="py-4 px-4 text-xs text-slate-600">
                    {cust.savedAddresses[0] ? (
                      <div>
                        <p className="font-medium text-slate-800">
                          {cust.savedAddresses[0].addressLine}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {cust.savedAddresses[0].city}, {cust.savedAddresses[0].pincode}
                        </p>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">No saved address</span>
                    )}
                  </td>

                  {/* GSTIN */}
                  <td className="py-4 px-4 text-xs font-mono">
                    {cust.gstin ? (
                      <span className="bg-slate-100 px-2 py-1 rounded text-slate-800 font-bold">
                        {cust.gstin}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  {/* Orders & Total Spend */}
                  <td className="py-4 px-4">
                    <div className="font-bold text-navy-900 text-xs">
                      {cust.totalOrders} Completed Orders
                    </div>
                    <div className="text-xs font-extrabold text-emerald-700 mt-0.5">
                      {formatINR(cust.totalSpent)} Lifetime
                    </div>
                  </td>

                  {/* Status & Action */}
                  <td className="py-4 px-4">
                    <button
                      onClick={() => toggleCustomerStatus(cust.id)}
                      className={`text-xs font-bold px-3 py-1 rounded-lg border transition-colors flex items-center gap-1.5 ${
                        cust.status === 'active'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                      }`}
                    >
                      {cust.status === 'active' ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" /> Active
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5" /> Blocked
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
