import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { 
  ShoppingCart, 
  Sparkles, 
  Phone, 
  MapPin, 
  Menu, 
  X, 
  User, 
  LayoutTemplate,
  Layers, 
  ChevronDown,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { useCartStore } from '../../stores/useCartStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { BUSINESS_CONFIG, getWhatsAppOrderLink } from '../../utils/config';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);
  const itemCount = useCartStore((state) => state.getItemCount());
  const { user, isAuthenticated } = useAuthStore();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      isActive
        ? 'text-brand-orange font-semibold bg-navy-50'
        : 'text-slate-700 hover:text-navy-900 hover:bg-slate-50'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-soft">
      {/* Top Notification / Hotline Bar */}
      <div className="bg-navy-950 text-slate-300 text-xs py-2 px-4 border-b border-navy-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <span className="flex items-center gap-1.5 text-brand-orange font-medium">
              <span className="w-2 h-2 rounded-full bg-brand-orange animate-pulse"></span>
              Same-Day Dispatch in Kushinagar & East UP
            </span>
            <span className="hidden md:inline-block text-slate-500">|</span>
            <span className="hidden md:flex items-center gap-1 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-brand-orange" />
              Near Buddha Post Office, Kasia Road, Kushinagar
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a 
              href={`tel:${BUSINESS_CONFIG.contact.phone.replace(/[^0-9+]/g, '')}`} 
              className="flex items-center gap-1.5 hover:text-white transition"
            >
              <Phone className="w-3 h-3 text-slate-400" />
              <span>Helpline: {BUSINESS_CONFIG.contact.phone}</span>
            </a>
            <span className="text-slate-600">|</span>
            <a
              href={getWhatsAppOrderLink("Hello Kushinagar Flex, I have a printing requirement.")}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              WhatsApp Support
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Business Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-navy-900 via-navy-800 to-primary flex items-center justify-center text-white shadow-md border border-navy-700 transform group-hover:scale-105 transition">
              <Layers className="w-7 h-7 text-brand-orange" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-black text-xl sm:text-2xl text-navy-950 tracking-tight">
                  KUSHINAGAR<span className="text-brand-orange">FLEX</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] bg-navy-100 text-navy-800 font-semibold px-1.5 py-0.5 rounded">
                  FACTORY
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium tracking-wide">
                Purvanchal Digital Printing & Banner Hub
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>

            {/* Printing Products Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setProductsDropdownOpen(true)}
              onMouseLeave={() => setProductsDropdownOpen(false)}
            >
              <NavLink 
                to="/products" 
                className={navLinkClass}
              >
                <span className="flex items-center gap-1">
                  Products
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </span>
              </NavLink>

              {productsDropdownOpen && (
                <div className="absolute top-full left-0 w-64 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <Link 
                    to="/products?category=flex-banner" 
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-orange transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-brand-orange"></span>
                    Flex Banner Printing
                  </Link>
                  <Link 
                    to="/products?category=standee-printing" 
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-orange transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-navy-600"></span>
                    Roll-Up Standees
                  </Link>
                  <Link 
                    to="/products?category=vinyl-sticker" 
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-orange transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                    Vinyl Stickers & Sunboard
                  </Link>
                  <Link 
                    to="/products?category=shop-signboard" 
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-orange transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    Shop Glow Signboards
                  </Link>
                  <div className="border-t border-slate-100 my-1"></div>
                  <Link 
                    to="/products" 
                    className="block text-center text-xs font-semibold text-navy-800 hover:text-brand-orange py-1"
                  >
                    View All 10 Categories →
                  </Link>
                </div>
              )}
            </div>

            {/* Banner Templates */}
            <NavLink to="/templates" className={navLinkClass}>
              <span className="flex items-center gap-1.5">
                <LayoutTemplate className="w-4 h-4 text-brand-orange" />
                <span>Templates</span>
              </span>
            </NavLink>

            {/* Design Gallery */}
            <NavLink to="/gallery" className={navLinkClass}>
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-sky-500" />
                <span>Gallery</span>
                <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.2 rounded font-bold">
                  AI
                </span>
              </span>
            </NavLink>

            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>

            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Right Action Icons (Cart, Account, Order Banner button) */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Order Banner CTA */}
            <Link
              to="/order-banner"
              className="hidden md:inline-flex items-center gap-2 bg-gradient-to-r from-brand-orange to-brand-orangeDark text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md hover:brightness-105 transition transform active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span>Order Banner</span>
            </Link>

            {/* Cart Icon */}
            <Link
              to="/cart"
              className="relative p-2.5 text-slate-700 hover:text-navy-900 hover:bg-slate-100 rounded-xl transition"
              aria-label={`View shopping cart with ${itemCount} items`}
            >
              <ShoppingCart className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-in zoom-in-75">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Account / Login link */}
            <Link
              to="/account"
              className="flex items-center gap-2 p-2 text-slate-700 hover:text-navy-900 hover:bg-slate-100 rounded-xl transition text-sm font-medium"
            >
              <div className="w-8 h-8 rounded-full bg-navy-100 text-navy-900 flex items-center justify-center font-bold text-xs">
                {isAuthenticated && user?.name ? user.name.charAt(0) : <User className="w-4 h-4" />}
              </div>
              <span className="hidden xl:inline-block">
                {isAuthenticated && user?.name ? user.name.split(' ')[0] : 'Account'}
              </span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg focus:outline-none"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            Home
          </Link>
          <Link
            to="/templates"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-md text-base font-semibold text-brand-orange bg-orange-50"
          >
            <span className="flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5" />
              Banner Templates
            </span>
            <span className="text-xs bg-brand-orange text-white px-2 py-0.5 rounded">NEW</span>
          </Link>
          <Link
            to="/gallery"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-purple-600" />
              Design & AI Gallery
            </span>
          </Link>
          <Link
            to="/order-banner"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-brand-orange" />
              Order Banner (Upload Photos & Ref)
            </span>
          </Link>
          <Link
            to="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            Printing Products
          </Link>
          <Link
            to="/cart"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              View Cart
            </span>
            {itemCount > 0 && (
              <span className="bg-brand-orange text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {itemCount}
              </span>
            )}
          </Link>
          <Link
            to="/account"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            My Orders & Account
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            About Factory
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            Contact & Location
          </Link>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            <a
              href={`tel:${BUSINESS_CONFIG.contact.phone.replace(/[^0-9+]/g, '')}`}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold"
            >
              <Phone className="w-4 h-4 text-brand-orange" />
              Call Factory: {BUSINESS_CONFIG.contact.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
