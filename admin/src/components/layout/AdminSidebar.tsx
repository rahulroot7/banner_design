import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Printer,
  FileImage,
  Sparkles,
  Layers,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Cpu
} from 'lucide-react';
import { useAdminOrdersStore } from '../../stores/useAdminOrdersStore';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { orders } = useAdminOrdersStore();
  const { user, logout } = useAdminAuthStore();

  const pendingPrintingCount = orders.filter(
    (o) => o.orderStatus === 'placed' || o.orderStatus === 'confirmed' || o.orderStatus === 'printing'
  ).length;

  const navItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      to: '/orders',
      label: 'Orders & Print Queue',
      icon: Printer,
      badge: pendingPrintingCount > 0 ? pendingPrintingCount : null,
      badgeColor: 'bg-brand-orange text-white'
    },
    {
      to: '/templates',
      label: 'Templates Manager',
      icon: FileImage,
      badge: null
    },
    {
      to: '/gallery',
      label: 'Portfolio & AI Gallery',
      icon: Sparkles,
      badge: null
    },
    {
      to: '/products',
      label: 'Products & Sq.Ft Rates',
      icon: Layers,
      badge: null
    },
    {
      to: '/customers',
      label: 'Customers Directory',
      icon: Users,
      badge: null
    },
    {
      to: '/settings',
      label: 'Workshop Settings',
      icon: Settings,
      badge: null
    }
  ];

  return (
    <aside className="w-72 bg-navy-900 text-white flex flex-col h-screen select-none border-r border-navy-800">
      {/* Brand Header */}
      <div className="p-6 border-b border-navy-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center font-black text-xl text-white shadow-md">
            P
          </div>
          <div>
            <h1 className="font-heading font-extrabold text-base leading-tight tracking-wide text-white">
              Purvanchal Flex
            </h1>
            <p className="text-xs text-brand-orange font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Kushinagar Workshop Admin
            </p>
          </div>
        </div>
      </div>

      {/* Production Machines Live Status Indicator */}
      <div className="mx-4 my-3 px-3.5 py-2.5 bg-navy-950/60 rounded-xl border border-navy-800 text-xs text-slate-300">
        <div className="flex items-center justify-between font-semibold text-slate-200 mb-1.5">
          <span className="flex items-center gap-1.5 text-[11px] text-amber-400">
            <Cpu className="w-3.5 h-3.5" /> Machine Status
          </span>
          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded">
            Online
          </span>
        </div>
        <div className="space-y-1 text-[11px] text-slate-400">
          <div className="flex justify-between">
            <span>Solvent 10ft (Flex/Hoarding):</span>
            <span className="text-emerald-400 font-medium">Ready</span>
          </div>
          <div className="flex justify-between">
            <span>Eco-Solvent 6ft (Vinyl/Star):</span>
            <span className="text-emerald-400 font-medium">Ready</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        <p className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Management
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-primary text-white shadow-soft font-semibold'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-slate-300" />
                <span>{item.label}</span>
              </div>
              {item.badge !== null && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold shadow-sm ${
                    item.badgeColor || 'bg-navy-700 text-slate-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}

        <div className="pt-4">
          <p className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Quick Links
          </p>
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-navy-800 hover:text-white transition-colors"
          >
            <div className="flex items-center gap-3">
              <ExternalLink className="w-4 h-4" />
              <span>Customer Website</span>
            </div>
            <span className="text-[10px] bg-navy-800 text-slate-400 px-1.5 py-0.5 rounded">
              Port 5173
            </span>
          </a>
        </div>
      </nav>

      {/* Admin User Footer */}
      <div className="p-4 border-t border-navy-800 bg-navy-950/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'}
              alt={user?.name || 'Admin'}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-brand-orange"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{user?.name || 'Admin User'}</p>
              <p className="text-[11px] text-slate-400 truncate">{user?.roleLabel || 'Super Admin'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Logout"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-navy-800 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
