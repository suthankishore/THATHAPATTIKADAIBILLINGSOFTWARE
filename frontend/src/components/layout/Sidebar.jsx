import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  LayoutDashboard, 
  History, 
  UtensilsCrossed, 
  BarChart3, 
  Settings, 
  LogOut,
  X,
  Download,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const navItems = [
  { path: '/', label: 'POS / Billing', icon: ShoppingBag },
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/history', label: 'Billing History', icon: History },
  { path: '/products', label: 'Products', icon: UtensilsCrossed },
  { path: '/reports', label: 'Sales Reports', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar = ({ 
  isOpen, 
  onClose, 
  isStandalone = false, 
  onInstallApp 
}) => {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-64 bg-zinc-950 text-zinc-100 z-50 flex flex-col border-r border-zinc-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between bg-black/40">
          <div className="flex items-center gap-3">
            <img 
              src="/icons/icon-192x192.png" 
              alt="Thatha Patti Kadai Logo" 
              className="w-11 h-11 rounded-full object-cover ring-2 ring-brand-yellow shadow-md"
            />
            <div>
              <h1 className="font-bold text-sm tracking-tight text-white leading-tight">
                தாத்தா பாட்டி கடை
              </h1>
              <p className="text-xs text-brand-yellow font-medium">
                Thatha Patti Kadai
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="lg:hidden p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-brand-yellow text-zinc-950 shadow-md font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                  }`
                }
              >
                <Icon size={19} className="stroke-[2.2] shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User / Logout Footer */}
        <div className="p-3.5 border-t border-zinc-800/80 bg-black/30">
          {/* Mobile-Only PWA Install Action */}
          {!isStandalone && onInstallApp && (
            <button
              id="mobile-pwa-install-btn"
              type="button"
              onClick={() => {
                onClose();
                onInstallApp();
              }}
              className="lg:hidden w-full mb-3 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-zinc-950 bg-brand-yellow hover:bg-brand-yellowHover shadow-brand ring-1 ring-yellow-400 transition-all active:scale-95 cursor-pointer"
            >
              <Download size={15} className="stroke-[2.5]" />
              <span>Install App</span>
            </button>
          )}

          {isStandalone && (
            <div className="mb-3 px-2.5 py-1.5 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center gap-2 text-[11px] text-zinc-400">
              <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
              <span className="truncate">Standalone POS Mode</span>
            </div>
          )}

          <div className="flex items-center justify-between mb-3 px-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-zinc-400">Admin: <span className="text-zinc-200 font-medium">{admin?.username || 'admin'}</span></span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-300 hover:text-white bg-zinc-900 hover:bg-red-900/40 border border-zinc-800 hover:border-red-800 transition-colors"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
