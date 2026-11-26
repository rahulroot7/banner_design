import React from 'react';
import { Menu, Bell, Printer, Search, PlusCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAdminOrdersStore } from '../../stores/useAdminOrdersStore';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';

interface TopbarProps {
  onOpenMobileSidebar: () => void;
}

export const AdminTopbar: React.FC<TopbarProps> = ({ onOpenMobileSidebar }) => {
  const navigate = useNavigate();
  const { orders } = useAdminOrdersStore();
  const { user } = useAdminAuthStore();

  const recentOrdersCount = orders.filter((o) => o.orderStatus === 'placed').length;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left: Mobile Toggle & Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg"
          aria-label="Open Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="relative w-full hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search order #, customer name, mobile number, or banner text..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:bg-white transition-all"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                navigate('/orders');
              }
            }}
          />
        </div>
      </div>

      {/* Right: Quick Actions & Notifications */}
      <div className="flex items-center gap-3">
        {/* Quick Add Template Button */}
        <button
          onClick={() => navigate('/templates?action=new')}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors border border-slate-200"
        >
          <PlusCircle className="w-3.5 h-3.5 text-brand-orange" />
          <span>Add Template</span>
        </button>

        {/* Quick Add Gallery Item Button */}
        <button
          onClick={() => navigate('/gallery?action=new')}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors border border-slate-200"
        >
          <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
          <span>Add Work to Gallery</span>
        </button>

        {/* Print Queue Notification */}
        <button
          onClick={() => navigate('/orders')}
          title="Print Queue"
          className="relative p-2 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Printer className="w-5 h-5" />
          {recentOrdersCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-brand-orange rounded-full ring-2 ring-white" />
          )}
        </button>

        {/* Bell Alerts */}
        <div className="relative">
          <button
            title="Notifications"
            className="p-2 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5" />
          </button>
        </div>

        {/* Admin profile pill */}
        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center font-bold text-xs ring-2 ring-brand-orange">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-navy-900 leading-tight">{user?.name || 'Admin'}</p>
            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
              <CheckCircle2 className="w-2.5 h-2.5" /> Kushinagar Station
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
