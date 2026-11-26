import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  LayoutTemplate,
  MapPin,
  Settings,
  LogOut,
  Sparkles,
  ExternalLink,
  Plus,
  CheckCircle2,
  Clock,
  RotateCw,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { ordersService } from '../../services/orders.service';
import { Order, ShippingAddress } from '../../types';
import { formatINR } from '../../utils/pricing';
import { Modal } from '../../components/common/Modal';
import Swal from 'sweetalert2';

type AccountTab = 'orders' | 'templates' | 'addresses' | 'profile';

export const CustomerAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, login, register: registerUser, logout, updateProfile, addAddress } = useAuthStore();

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Guest Login State
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginInput, setLoginInput] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add Address Modal
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState<ShippingAddress>({
    fullName: user?.name || '',
    phoneNumber: user?.phone || '',
    addressLine: '',
    landmark: '',
    city: 'Kushinagar',
    district: 'Kushinagar',
    state: 'Uttar Pradesh',
    pincode: '274402',
    isStorePickup: false
  });

  // Profile Form State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileBusiness, setProfileBusiness] = useState(user?.businessName || '');
  const [profileGstin, setProfileGstin] = useState(user?.gstin || '');
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      setLoadingOrders(true);
      ordersService.getCustomerOrders(user.id, user.email, user.phone).then((data) => {
        setOrders(data);
        setLoadingOrders(false);
      });
    } else {
      setOrders([]);
      setLoadingOrders(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfileEmail(user.email);
      setProfilePhone(user.phone);
      setProfileBusiness(user.businessName || '');
      setProfileGstin(user.gstin || '');
    }
  }, [user]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginInput) return;
    setAuthError(null);
    setIsSubmitting(true);
    try {
      await login(loginInput);
      Swal.fire({
        icon: 'success',
        title: 'लॉगिन सफल!',
        text: 'आपका खाता सफलतापूर्वक लॉगिन हो गया है।',
        timer: 1800,
        showConfirmButton: false
      });
    } catch (err: any) {
      const msg = err.message || 'Login failed. Please verify backend is running.';
      setAuthError(msg);
      Swal.fire({
        icon: 'error',
        title: 'लॉगिन विफल',
        text: msg,
        confirmButtonColor: '#ff6b00'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone) return;
    setAuthError(null);
    setIsSubmitting(true);
    try {
      await registerUser(regName, regEmail || `${regPhone.replace(/\D/g, '')}@kushinagarflex.in`, regPhone);
      Swal.fire({
        icon: 'success',
        title: 'रजिस्ट्रेशन सफल!',
        text: `स्वागत है ${regName}! आपका अकाउंट तैयार है।`,
        timer: 2000,
        showConfirmButton: false
      });
    } catch (err: any) {
      const msg = err.message || 'Registration failed.';
      if (msg.includes('already exists') || msg.includes('Please log in') || msg.includes('पहले से')) {
        const errorText = 'यह मोबाइल नंबर पहले से रजिस्टर्ड है! कृपया Sign In करें।';
        setAuthError(errorText);
        Swal.fire({
          icon: 'info',
          title: 'खाता पहले से मौजूद है',
          text: errorText,
          showCancelButton: true,
          confirmButtonText: 'Sign In पर जाएं',
          cancelButtonText: 'रद्द करें',
          confirmButtonColor: '#ff6b00'
        }).then((res) => {
          if (res.isConfirmed) {
            setAuthMode('login');
            setLoginInput(regPhone);
          }
        });
      } else {
        setAuthError(msg);
        Swal.fire({
          icon: 'error',
          title: 'रजिस्ट्रेशन विफल',
          text: msg,
          confirmButtonColor: '#ff6b00'
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        name: profileName,
        email: profileEmail,
        phone: profilePhone,
        businessName: profileBusiness,
        gstin: profileGstin
      });
      setProfileSavedMsg(true);
      setTimeout(() => setProfileSavedMsg(false), 3000);
      Swal.fire({
        icon: 'success',
        title: 'प्रोफाइल सुरक्षित हो गई!',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'अपडेट विफल',
        text: err.message || 'Profile update failed',
        confirmButtonColor: '#ff6b00'
      });
    }
  };

  const handleAddAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.addressLine) return;
    try {
      await addAddress(newAddress);
      setAddressModalOpen(false);
      setNewAddress({
        fullName: user?.name || '',
        phoneNumber: user?.phone || '',
        addressLine: '',
        landmark: '',
        city: 'Kushinagar',
        district: 'Kushinagar',
        state: 'Uttar Pradesh',
        pincode: '274402',
        isStorePickup: false
      });
      Swal.fire({
        icon: 'success',
        title: 'नया पता सेव हो गया!',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'पता सेव नहीं हुआ',
        text: err.message || 'Address save failed',
        confirmButtonColor: '#ff6b00'
      });
    }
  };

  const handleLogout = async () => {
    const res = await Swal.fire({
      title: 'क्या आप लॉग आउट करना चाहते हैं?',
      text: 'लॉग आउट करने पर आपको दोबारा साइन इन करना होगा।',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'हाँ, लॉग आउट करें',
      cancelButtonText: 'नहीं',
      confirmButtonColor: '#ff6b00'
    });
    if (res.isConfirmed) {
      setOrders([]);
      await logout();
      Swal.fire({
        icon: 'success',
        title: 'लॉग आउट संपन्न',
        timer: 1500,
        showConfirmButton: false
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-7 shadow-card space-y-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-brand-orange/10 text-brand-orange flex items-center justify-center mx-auto mb-3">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-heading font-black text-2xl text-navy-950">
              Customer Account
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sign in to view your flex orders, track dispatches, and manage your delivery addresses.
            </p>
          </div>

          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`py-2 rounded-lg transition ${authMode === 'login' ? 'bg-white text-navy-950 shadow-sm' : 'text-slate-500'}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`py-2 rounded-lg transition ${authMode === 'register' ? 'bg-white text-navy-950 shadow-sm' : 'text-slate-500'}`}
            >
              Register New
            </button>
          </div>

          {authError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
              <span>{authError}</span>
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email or Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="e.g. 9876543210 or customer@kushinagarflex.in"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
              >
                {isSubmitting ? 'Signing In...' : 'Sign In to Account'}
              </button>

              <p className="text-[11px] text-slate-400 text-center">
                First time? Enter your phone or email to auto-create or register a new customer account.
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Suresh Kumar"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mobile Number (WhatsApp) *</label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="e.g. 98765 43210"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="e.g. suresh@example.com"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-xs shadow-md transition disabled:opacity-50"
              >
                {isSubmitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Profile Summary Card */}
      <div className="bg-navy-950 text-white rounded-3xl p-6 sm:p-8 mb-8 border border-navy-800 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-orange to-amber-500 text-white flex items-center justify-center font-heading font-black text-2xl shadow-lg shrink-0">
            {user?.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-bold text-xl sm:text-2xl text-white">
                {user?.name}
              </h1>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                Verified Customer
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {user?.email} • {user?.phone}
            </p>
            {user?.businessName && (
              <p className="text-[11px] text-brand-orange font-semibold mt-0.5">
                {user.businessName} (GSTIN: {user.gstin || 'N/A'})
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 border border-navy-700 text-slate-300 hover:text-white text-xs font-semibold transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-soft space-y-1">
            {[
              { id: 'orders', label: 'My Orders', icon: Package, badge: orders.length || undefined },
              { id: 'templates', label: 'Browse Templates', icon: LayoutTemplate },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
              { id: 'profile', label: 'Profile & Business Info', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as AccountTab)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition text-left ${
                    isActive
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-orange' : 'text-slate-400'}`} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-navy-800 text-slate-200' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Tab Content Column */}
        <main className="lg:col-span-9">
          
          {/* TAB: MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="font-heading font-bold text-base text-navy-950">
                  Order History & Dispatch Tracking
                </h2>
                <Link to="/order-banner" className="text-xs font-bold text-brand-orange hover:underline flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>+ New Banner Order</span>
                </Link>
              </div>

              {loadingOrders ? (
                <div className="py-12 text-center text-xs text-slate-400">Loading orders...</div>
              ) : orders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center space-y-3">
                  <Package className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="font-heading font-bold text-sm text-navy-950">No Orders Placed Yet</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    You haven't placed any flex banner or print orders yet.
                  </p>
                  <Link
                    to="/templates"
                    className="inline-block px-4 py-2 bg-brand-orange text-white text-xs font-bold rounded-xl"
                  >
                    Browse Templates
                  </Link>
                </div>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-soft space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sm text-navy-950">
                            {ord.orderNumber}
                          </span>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                            {new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Delivery: {ord.shippingAddress.addressLine}, {ord.shippingAddress.city}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Status: {ord.orderStatus.toUpperCase()}</span>
                        </span>
                        <span className="font-heading font-black text-base text-navy-950">
                          {formatINR(ord.grandTotal)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-xs">
                          <img
                            src={it.referenceImage?.url || it.thumbnail}
                            alt=""
                            className="w-14 h-11 object-cover rounded-lg bg-slate-900 shrink-0"
                          />
                          <div className="flex-1 truncate">
                            <p className="font-bold text-navy-950 truncate">{it.productTitle}</p>
                            <span className="text-[11px] text-slate-500">
                              Size: {it.dimensions.width}×{it.dimensions.height} {it.dimensions.unit} • {it.material.name} • Qty: {it.quantity}
                            </span>
                          </div>
                          <span className="font-semibold text-slate-800 shrink-0">
                            {formatINR(it.totalPrice)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Payment: {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus})
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('/templates')}
                        className="text-brand-orange hover:underline font-bold flex items-center gap-1"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Re-order Banner</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: BROWSE TEMPLATES QUICK LAUNCH */}
          {activeTab === 'templates' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-8 shadow-soft text-center space-y-4">
              <LayoutTemplate className="w-12 h-12 text-brand-orange mx-auto" />
              <h3 className="font-heading font-black text-lg text-navy-950">
                Explore Over 100+ Banner Designs & AI Concepts
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Visit our catalog to view wedding entrance banners, birthday party backdrops, school admission hoardings, or AI-generated concepts.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link
                  to="/templates"
                  className="px-5 py-2.5 bg-brand-orange hover:bg-brand-orangeDark text-white font-bold text-xs rounded-xl shadow"
                >
                  Browse Templates
                </Link>
                <Link
                  to="/gallery"
                  className="px-5 py-2.5 bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs rounded-xl shadow"
                >
                  Explore AI Gallery
                </Link>
              </div>
            </div>
          )}

          {/* TAB: SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="font-heading font-bold text-base text-navy-950">
                  Saved Shipping Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(true)}
                  className="text-xs font-bold text-brand-orange hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Address</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user?.savedAddresses?.map((addr, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-soft space-y-2 text-xs text-slate-600"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-navy-950">{addr.fullName}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                        Address {idx + 1}
                      </span>
                    </div>
                    <p className="leading-relaxed">
                      {addr.addressLine}
                      {addr.landmark && <span>, Near {addr.landmark}</span>}
                    </p>
                    <p>
                      {addr.city}, {addr.district}, {addr.state} – {addr.pincode}
                    </p>
                    <p className="text-slate-500 font-semibold pt-1">
                      Phone: {addr.phoneNumber}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-5">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="font-heading font-bold text-base text-navy-950">
                  Profile & Commercial Billing Details
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your contact info and GSTIN for automated commercial tax invoicing.
                </p>
              </div>

              {profileSavedMsg && (
                <div className="bg-emerald-50 text-emerald-800 text-xs p-3 rounded-xl border border-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Profile updated successfully!</span>
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Business / Agency Name</label>
                    <input
                      type="text"
                      value={profileBusiness}
                      onChange={(e) => setProfileBusiness(e.target.value)}
                      placeholder="e.g. Gupta Enterprises"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">GSTIN Number (For ITC)</label>
                    <input
                      type="text"
                      value={profileGstin}
                      onChange={(e) => setProfileGstin(e.target.value)}
                      placeholder="e.g. 09AAECP1234F1Z5"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow transition"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* Add Address Modal */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Add New Delivery Address"
      >
        <form onSubmit={handleAddAddressSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={newAddress.fullName}
              onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
            <input
              type="text"
              required
              value={newAddress.phoneNumber}
              onChange={(e) => setNewAddress({ ...newAddress, phoneNumber: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Address Line *</label>
            <input
              type="text"
              required
              value={newAddress.addressLine}
              onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
              placeholder="House/Shop no, street name"
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Landmark</label>
              <input
                type="text"
                value={newAddress.landmark}
                onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">State</label>
              <input
                type="text"
                value={newAddress.state}
                onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                value={newAddress.pincode}
                onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setAddressModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-orange hover:bg-brand-orangeDark text-white rounded-xl text-xs font-bold"
            >
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
