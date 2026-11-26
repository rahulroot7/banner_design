import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import confetti from 'canvas-confetti';
import Swal from 'sweetalert2';
import {
  ShieldCheck,
  Truck,
  MapPin,
  Phone,
  Store,
  CreditCard,
  QrCode,
  Banknote,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  MessageCircle,
  Lock,
  UserCheck,
  AlertCircle,
  LogIn,
  UserPlus,
  LogOut
} from 'lucide-react';
import { useCartStore } from '../../stores/useCartStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { ordersService } from '../../services/orders.service';
import { formatINR } from '../../utils/pricing';
import { BUSINESS_CONFIG, getWhatsAppOrderLink } from '../../utils/config';
import { Modal } from '../../components/common/Modal';
import { Order } from '../../types';

const checkoutSchema = z.object({
  fullName: z.string().min(3, 'Full name is required (at least 3 characters)'),
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number'),
  email: z.string().email('Please enter a valid email address'),
  isStorePickup: z.boolean(),
  addressLine: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  paymentMethod: z.enum(['cod', 'upi_qr', 'netbanking', 'pay_at_store']),
  notes: z.string().optional(),
}).refine((data) => {
  if (!data.isStorePickup) {
    return !!data.addressLine && data.addressLine.length > 5;
  }
  return true;
}, {
  message: 'Delivery address line is required for courier dispatch',
  path: ['addressLine']
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, login, register: registerUser, logout } = useAuthStore();
  const {
    items,
    getSubtotal,
    getGstAmount,
    getShippingFee,
    getGrandTotal,
    clearCart
  } = useCartStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  // Inline Quick Auth state for unauthenticated users
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [authLoginInput, setAuthLoginInput] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const subtotal = getSubtotal();
  const gst = getGstAmount();
  const shipping = getShippingFee();
  const grandTotal = getGrandTotal();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      phoneNumber: user?.phone ? user.phone.replace(/[^0-9]/g, '').slice(-10) : '',
      email: user?.email || '',
      isStorePickup: false,
      addressLine: user?.savedAddresses?.[0]?.addressLine || '',
      landmark: user?.savedAddresses?.[0]?.landmark || '',
      city: user?.savedAddresses?.[0]?.city || 'Kushinagar',
      state: user?.savedAddresses?.[0]?.state || 'Uttar Pradesh',
      pincode: user?.savedAddresses?.[0]?.pincode || '274402',
      paymentMethod: 'upi_qr',
      notes: ''
    }
  });

  // Keep form fields synced whenever user logs in or registers
  useEffect(() => {
    if (user) {
      setValue('fullName', user.name || '');
      setValue('phoneNumber', user.phone ? user.phone.replace(/[^0-9]/g, '').slice(-10) : '');
      setValue('email', user.email || '');
      if (user.savedAddresses && user.savedAddresses.length > 0) {
        const addr = user.savedAddresses[0];
        setValue('addressLine', addr.addressLine || '');
        setValue('landmark', addr.landmark || '');
        setValue('city', addr.city || 'Kushinagar');
        setValue('state', addr.state || 'Uttar Pradesh');
        setValue('pincode', addr.pincode || '274402');
      }
    }
  }, [user, setValue]);

  const isStorePickup = watch('isStorePickup');
  const paymentMethod = watch('paymentMethod');

  if (items.length === 0 && !confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-navy-950 mb-2">No items to checkout</h2>
        <p className="text-xs text-slate-500 mb-4">Please add products or design a banner before proceeding.</p>
        <Link to="/products" className="text-brand-orange font-bold text-xs hover:underline">
          Browse Products →
        </Link>
      </div>
    );
  }

  // Handle Quick Login
  const handleQuickLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authLoginInput.trim()) {
      setAuthError('कृपया मोबाइल नंबर या ईमेल दर्ज करें।');
      return;
    }
    setAuthError(null);
    setIsAuthenticating(true);
    try {
      await login(authLoginInput.trim());
    } catch (err: any) {
      setAuthError(err.message || 'लॉगिन असफल रहा। कृपया सही जानकारी दर्ज करें।');
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Handle Quick Register
  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName.trim()) {
      setAuthError('कृपया अपना पूरा नाम दर्ज करें।');
      return;
    }
    const cleanPhone = authPhone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      setAuthError('कृपया 10 अंकों का मान्य भारतीय मोबाइल नंबर दर्ज करें।');
      return;
    }
    setAuthError(null);
    setIsAuthenticating(true);
    try {
      const email = authEmail.trim() || `${cleanPhone}@kushinagarflex.in`;
      await registerUser(authName.trim(), email, cleanPhone);
    } catch (err: any) {
      const msg = err.message || 'रजिस्ट्रेशन असफल रहा।';
      if (msg.includes('already exists') || msg.includes('पहले से')) {
        setAuthError('यह मोबाइल नंबर पहले से रजिस्टर्ड है! कृपया बगल में "Existing Customer Login" पर क्लिक करके लॉगिन करें।');
      } else {
        setAuthError(msg);
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (!isAuthenticated || !user) {
      Swal.fire({
        icon: 'warning',
        title: 'लॉगिन / रजिस्ट्रेशन आवश्यक है',
        text: 'बैनर ऑर्डर करने के लिए पहले अकाउंट रजिस्टर या लॉगिन करना अनिवार्य है।',
        confirmButtonColor: '#ff6b00',
        confirmButtonText: 'Register / Sign In'
      }).then(() => {
        const el = document.getElementById('checkout-auth-gate');
        el?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await ordersService.createOrder({
        customer: {
          name: data.fullName || user.name,
          email: data.email || user.email,
          phone: `+91 ${data.phoneNumber || user.phone}`
        },
        items,
        shippingAddress: {
          fullName: data.fullName,
          phoneNumber: `+91 ${data.phoneNumber}`,
          addressLine: data.isStorePickup ? 'Kasia Factory Counter Pickup' : data.addressLine || '',
          landmark: data.landmark,
          city: data.city || 'Kushinagar',
          district: 'Kushinagar',
          state: data.state || 'Uttar Pradesh',
          pincode: data.pincode || '274402',
          isStorePickup: data.isStorePickup
        },
        subtotal,
        gstAmount: gst,
        shippingFee: data.isStorePickup ? 0 : shipping,
        discount: 0,
        grandTotal: data.isStorePickup ? grandTotal - shipping : grandTotal,
        paymentMethod: data.paymentMethod,
        notes: data.notes
      });

      setConfirmedOrder(order);
      setSuccessModalOpen(true);
      clearCart();

      // Launch Confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }

      Swal.fire({
        icon: 'success',
        title: '🎉 Order Placed Successfully!',
        text: `Order #${order.orderNumber} has been received at Kushinagar flex printing workshop.`,
        confirmButtonColor: '#ff6b00',
        confirmButtonText: 'View Details'
      });
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Order Placement Failed',
        text: e.message || 'Failed to place order. Please try again.',
        confirmButtonColor: '#ff6b00'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8 border-b border-slate-200 pb-4">
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-navy-950 tracking-tight">
          Checkout & Order Confirmation
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Complete your delivery details and choose your preferred payment option.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* =========================================================================
              LEFT COLUMN: CUSTOMER, ADDRESS & PAYMENT OPTIONS
              ========================================================================= */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Customer Details / Auth Gate */}
            {!isAuthenticated || !user ? (
              <div id="checkout-auth-gate" className="bg-white rounded-2xl border-2 border-brand-orange/60 p-5 sm:p-6 shadow-soft space-y-5 animate-in fade-in duration-200">
                <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-brand-orange flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-heading font-bold text-sm text-navy-950 flex items-center gap-2">
                      <span>1. Customer Account Required</span>
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        रजिस्ट्रेशन अनिवार्य
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      ऑर्डर प्लेस करने के लिए अकाउंट बनाएं या लॉगिन करें। इससे आप बैनर प्रूफ, बिल और डिलीवरी स्टेटस लाइव देख सकेंगे।
                    </p>
                  </div>
                </div>

                {/* Tabs: Register vs Login */}
                <div className="flex p-1 bg-slate-100 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => { setAuthTab('register'); setAuthError(null); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                      authTab === 'register'
                        ? 'bg-white text-navy-950 shadow-sm'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5 text-brand-orange" />
                    <span>New Customer (Register)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthTab('login'); setAuthError(null); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                      authTab === 'login'
                        ? 'bg-white text-navy-950 shadow-sm'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5 text-navy-700" />
                    <span>Existing Customer (Login)</span>
                  </button>
                </div>

                {authError && (
                  <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-xl border border-red-200 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{authError}</span>
                  </div>
                )}

                {/* Register Sub-form */}
                {authTab === 'register' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                        <input
                          type="text"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">WhatsApp / Mobile Number *</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">+91</span>
                          <input
                            type="tel"
                            maxLength={10}
                            value={authPhone}
                            onChange={(e) => setAuthPhone(e.target.value)}
                            placeholder="9876543210"
                            className="w-full border border-slate-300 rounded-xl pl-11 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange font-mono"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-slate-700 mb-1">Email Address (Optional)</label>
                        <input
                          type="email"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="your.email@example.com"
                          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickRegister}
                      disabled={isAuthenticating}
                      className="w-full py-3 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isAuthenticating ? (
                        <span>Creating Account...</span>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Register & Unlock Order Checkout</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  /* Login Sub-form */
                  <div className="space-y-4">
                    <div className="text-xs">
                      <label className="block font-semibold text-slate-700 mb-1">Registered Mobile Number or Email *</label>
                      <input
                        type="text"
                        value={authLoginInput}
                        onChange={(e) => setAuthLoginInput(e.target.value)}
                        placeholder="e.g. 9876543210 or yourname@gmail.com"
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickLogin}
                      disabled={isAuthenticating}
                      className="w-full py-3 bg-navy-900 hover:bg-navy-950 text-white font-heading font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isAuthenticating ? (
                        <span>Signing In...</span>
                      ) : (
                        <>
                          <LogIn className="w-4 h-4" />
                          <span>Sign In & Continue Checkout</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Verified Customer Badge */
              <div className="bg-white rounded-2xl border border-emerald-200 p-5 sm:p-6 shadow-soft space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-heading font-bold text-sm text-navy-950">
                        1. Verified Customer Information
                      </h2>
                      <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-0.5">
                        ✓ Registered Account
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="text-[11px] text-slate-400 hover:text-red-600 flex items-center gap-1 transition"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Change Account</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Customer Name</label>
                    <input
                      type="text"
                      {...register('fullName')}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange bg-slate-50 font-medium text-slate-800"
                    />
                    {errors.fullName && <p className="text-[11px] text-red-500 mt-1">{errors.fullName.message}</p>}
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">WhatsApp / Phone Number</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">+91</span>
                      <input
                        type="tel"
                        maxLength={10}
                        {...register('phoneNumber')}
                        className="w-full border border-slate-300 rounded-xl pl-11 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange font-mono bg-slate-50 font-medium text-slate-800"
                      />
                    </div>
                    {errors.phoneNumber && <p className="text-[11px] text-red-500 mt-1">{errors.phoneNumber.message}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Email Address (For Invoice Copy)</label>
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange bg-slate-50 font-medium text-slate-800"
                    />
                    {errors.email && <p className="text-[11px] text-red-500 mt-1">{errors.email.message}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Delivery or Store Pickup Choice */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-soft space-y-4">
              <h2 className="font-heading font-bold text-sm text-navy-950 border-b border-slate-100 pb-2">
                2. Delivery or Store Pickup
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue('isStorePickup', false)}
                  className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
                    !isStorePickup
                      ? 'border-brand-orange bg-orange-50/40 text-navy-950 font-bold'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Truck className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-heading font-bold block">Doorstep Delivery</span>
                    <span className="text-[11px] text-slate-500 font-normal">
                      Courier / transport delivery across Kushinagar & Uttar Pradesh
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setValue('isStorePickup', true)}
                  className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
                    isStorePickup
                      ? 'border-brand-orange bg-orange-50/40 text-navy-950 font-bold'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Store className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-heading font-bold block">Kushinagar Factory Pickup</span>
                    <span className="text-[11px] text-slate-500 font-normal">
                      Collect in person at Kasia Road store (FREE & Fastest)
                    </span>
                  </div>
                </button>
              </div>

              {/* Delivery Address Fields (Shown if not store pickup) */}
              {!isStorePickup ? (
                <div className="space-y-3 pt-2 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Street Address / Shop No. / Building *
                    </label>
                    <input
                      type="text"
                      {...register('addressLine')}
                      placeholder="e.g. Shop 14, Main Market, Padrauna Road"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    />
                    {errors.addressLine && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.addressLine.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Landmark</label>
                      <input
                        type="text"
                        {...register('landmark')}
                        placeholder="e.g. Near Buddha Chowk"
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">City / Town</label>
                      <input
                        type="text"
                        {...register('city')}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">State</label>
                      <input
                        type="text"
                        {...register('state')}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">PIN Code</label>
                      <input
                        type="text"
                        maxLength={6}
                        {...register('pincode')}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-navy-950">Pickup Counter Location:</p>
                  <p>{BUSINESS_CONFIG.location.addressLine1}, {BUSINESS_CONFIG.location.addressLine2}, {BUSINESS_CONFIG.location.city} ({BUSINESS_CONFIG.location.pincode})</p>
                  <p className="text-slate-400">Timings: {BUSINESS_CONFIG.timings.weekdays}</p>
                </div>
              )}
            </div>

            {/* Payment Method Selection */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-soft space-y-4">
              <h2 className="font-heading font-bold text-sm text-navy-950 border-b border-slate-100 pb-2">
                3. Payment Method
              </h2>

              <div className="space-y-2">
                {[
                  {
                    id: 'upi_qr',
                    title: 'UPI / QR Code Scan (Recommended)',
                    desc: 'Pay instantly using Google Pay, PhonePe, Paytm, or BHIM UPI',
                    icon: QrCode
                  },
                  {
                    id: 'cod',
                    title: isStorePickup ? 'Pay at Factory Counter' : 'Cash on Delivery (COD)',
                    desc: 'Pay in cash upon collecting or receiving your banners',
                    icon: Banknote
                  },
                  {
                    id: 'netbanking',
                    title: 'Net Banking & Debit/Credit Cards',
                    desc: 'All major Indian banks and RuPay/Visa/MasterCard accepted',
                    icon: CreditCard
                  }
                ].map((m) => {
                  const Icon = m.icon;
                  const isChecked = paymentMethod === m.id;
                  return (
                    <label
                      key={m.id}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition select-none ${
                        isChecked ? 'border-brand-orange bg-orange-50/40' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        value={m.id}
                        {...register('paymentMethod')}
                        className="mt-1 text-brand-orange focus:ring-brand-orange"
                      />
                      <div>
                        <span className="font-heading font-bold text-xs text-navy-950 flex items-center gap-1.5">
                          <Icon className="w-4 h-4 text-brand-orange" />
                          {m.title}
                        </span>
                        <p className="text-[11px] text-slate-500 mt-0.5">{m.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block font-semibold text-xs text-slate-700 mb-1">
                  Additional Printing or Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  {...register('notes')}
                  placeholder="e.g. Leave eyelet punch marks every 1.5 ft..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                ></textarea>
              </div>
            </div>

          </div>

          {/* =========================================================================
              RIGHT COLUMN: ORDER SUMMARY & SUBMISSION
              ========================================================================= */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-soft space-y-4 sticky top-28">
              <h2 className="font-heading font-bold text-base text-navy-950 border-b border-slate-100 pb-3">
                Order Review ({items.length} items)
              </h2>

              {/* Items List Mini */}
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {items.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 text-xs border-b border-slate-50 pb-2">
                    <img src={it.thumbnail} alt="" className="w-12 h-10 object-cover rounded bg-slate-900 shrink-0" />
                    <div className="flex-1 truncate">
                      <p className="font-bold text-navy-950 truncate">{it.productTitle}</p>
                      <span className="text-[10px] text-slate-500">
                        {it.dimensions.width}×{it.dimensions.height} {it.dimensions.unit} • Qty {it.quantity}
                      </span>
                    </div>
                    <span className="font-heading font-bold text-navy-950 shrink-0">
                      {formatINR(it.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Calculation */}
              <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-800">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (18%):</span>
                  <span className="font-semibold text-slate-800">{formatINR(gst)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span className="font-semibold">
                    {isStorePickup || shipping === 0 ? (
                      <span className="text-emerald-600 font-bold">FREE</span>
                    ) : (
                      formatINR(shipping)
                    )}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="font-heading font-black text-sm text-navy-950">Grand Total:</span>
                  <span className="text-2xl font-heading font-black text-navy-950">
                    {formatINR(isStorePickup ? grandTotal - shipping : grandTotal)}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              {isAuthenticated ? (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-heading font-bold text-sm py-4 rounded-xl shadow-elevated transition transform active:scale-98 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Placing Order in MongoDB...</span>
                  ) : (
                    <>
                      <span>Confirm & Place Order</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('checkout-auth-gate');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-950 text-white font-heading font-bold text-sm py-4 rounded-xl shadow-elevated transition transform active:scale-98"
                >
                  <Lock className="w-4 h-4 text-brand-orange" />
                  <span>Register / Login to Place Order</span>
                </button>
              )}

              <div className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified Workshop Order • Kasia Road, Kushinagar</span>
              </div>
            </div>
          </div>

        </div>
      </form>

      {/* =========================================================================
          ORDER SUCCESS MODAL (MOCK CONFIRMATION)
          ========================================================================= */}
      {confirmedOrder && (
        <Modal
          isOpen={successModalOpen}
          onClose={() => {
            setSuccessModalOpen(false);
            navigate('/account');
          }}
          title="Order Placed Successfully!"
          maxWidth="lg"
          showCloseButton={false}
        >
          <div className="text-center space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-slate-400 block uppercase">
                Order Tracking ID
              </span>
              <span className="text-2xl font-heading font-black text-navy-950">
                {confirmedOrder.orderNumber}
              </span>
              <p className="text-xs text-slate-500 mt-1">
                Thank you, <strong>{confirmedOrder.customer.name}</strong>! Your printing order has been queued for our Japanese Konica Minolta solvent machines.
              </p>
            </div>

            {/* Quick Summary Box */}
            <div className="bg-slate-50 rounded-xl p-4 text-xs text-left border border-slate-200/80 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Items:</span>
                <span className="font-semibold text-slate-800">{confirmedOrder.items.length} print item(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Amount:</span>
                <span className="font-heading font-bold text-navy-950">{formatINR(confirmedOrder.grandTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Confirmed / In Queue
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Est. Dispatch:</span>
                <span className="font-semibold text-slate-800">{confirmedOrder.estimatedDeliveryDate}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <a
                href={getWhatsAppOrderLink(
                  `Hello Kushinagar Flex, I have placed order ${confirmedOrder.orderNumber} for ${formatINR(confirmedOrder.grandTotal)}. Please check and confirm printing.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-3 rounded-xl shadow transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Notify Factory on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setSuccessModalOpen(false);
                  navigate('/account');
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
              >
                <span>View Order in My Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
