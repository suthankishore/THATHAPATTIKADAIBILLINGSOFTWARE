import React, { useState, useEffect } from 'react';
import { Menu, ShoppingBag, Download } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatters';

export const Header = ({ 
  onOpenMenu, 
  title = "POS / Billing", 
  onToggleMobileCart,
  isStandalone = false,
  onInstallApp
}) => {
  const { total, itemCount } = useCart();
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      const dateStr = now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
      setCurrentTime(`${dateStr} • ${timeStr}`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-zinc-900 border-b border-zinc-800 text-white px-4 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMenu}
          className="lg:hidden p-2 -ml-1 text-zinc-300 hover:text-white rounded-lg hover:bg-zinc-800 focus:outline-none"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="flex items-center gap-2.5">
          <img 
            src="/logo.png" 
            alt="Logo" 
            className="w-8 h-8 rounded-full ring-1 ring-brand-yellow lg:hidden object-cover"
          />
          <div>
            <h2 className="font-bold text-base md:text-lg tracking-tight text-white leading-tight">
              {title}
            </h2>
            <p className="text-[11px] text-zinc-400 hidden sm:block">
              தாத்தா பாட்டி கடை — Counter Billing
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden md:block text-xs font-medium text-zinc-400 bg-zinc-800/80 px-3 py-1.5 rounded-full border border-zinc-700">
          {currentTime}
        </div>

        {/* Desktop-Only PWA Install Button */}
        {!isStandalone && onInstallApp && (
          <button
            id="desktop-pwa-install-btn"
            type="button"
            onClick={onInstallApp}
            className="hidden lg:flex items-center gap-1.5 bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 px-3 py-1.5 rounded-xl font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
            title="Install TPK POS App"
          >
            <Download size={14} className="stroke-[2.5]" />
            <span>Install App</span>
          </button>
        )}

        {/* Mobile Cart Button on POS screen */}
        {onToggleMobileCart && (
          <button
            onClick={onToggleMobileCart}
            className="lg:hidden flex items-center gap-2 bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 px-3 py-1.5 rounded-xl font-bold text-sm shadow-md active:scale-95 transition-transform"
          >
            <ShoppingBag size={18} />
            <span>{itemCount}</span>
            <span className="text-xs bg-black/10 px-1.5 py-0.5 rounded font-extrabold">
              {formatCurrency(total)}
            </span>
          </button>
        )}
      </div>
    </header>
  );
};
