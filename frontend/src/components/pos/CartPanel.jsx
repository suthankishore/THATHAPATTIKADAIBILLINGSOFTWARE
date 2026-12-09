import React from 'react';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatters';

export const CartPanel = ({ onProceedToPayment, isOpen = true, onClose }) => {
  const {
    items,
    subtotal,
    discount,
    setDiscount,
    total,
    itemCount,
    increaseQty,
    decreaseQty,
    removeItem,
    clearCart,
  } = useCart();

  return (
    <div className="flex flex-col h-full bg-white border border-zinc-200/90 rounded-2xl shadow-sm overflow-hidden">
      {/* Panel Header */}
      <div className="px-4 py-3 bg-zinc-900 text-white flex items-center justify-between border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2">
          <ShoppingBag size={19} className="text-brand-yellow" />
          <h2 className="font-bold text-sm sm:text-base tracking-tight text-white">
            Current Bill
          </h2>
          {itemCount > 0 && (
            <span className="bg-brand-yellow text-zinc-950 font-extrabold text-xs px-2 py-0.5 rounded-full">
              {itemCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              onClick={clearCart}
              title="Clear Cart"
              className="text-zinc-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden text-zinc-400 hover:text-white px-2 py-1 text-xs font-semibold bg-zinc-800 rounded-lg"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-2.5">
        {items.length === 0 ? (
          <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center p-6 text-zinc-400">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 flex items-center justify-center mb-3 text-zinc-300">
              <ShoppingBag size={28} />
            </div>
            <p className="font-semibold text-zinc-700 text-sm">Your cart is empty</p>
            <p className="text-xs text-zinc-400 mt-1 max-w-[200px]">
              Tap any food item on the left to add it to the bill.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.product_id}
              className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between gap-2 hover:bg-zinc-100/80 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-sm text-zinc-900 truncate">
                  {item.name}
                </h4>
                <p className="text-xs text-zinc-500 font-medium">
                  {formatCurrency(item.unit_price)} each
                </p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-1.5 bg-white border border-zinc-200 rounded-lg p-0.5 shadow-sm">
                <button
                  onClick={() => decreaseQty(item.product_id)}
                  className="w-7 h-7 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded active:scale-95 transition-transform"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="w-6 text-center font-bold text-sm text-zinc-900 select-none">
                  {item.quantity}
                </span>
                <button
                  onClick={() => increaseQty(item.product_id)}
                  className="w-7 h-7 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded active:scale-95 transition-transform"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Line Total & Remove */}
              <div className="text-right pl-1">
                <div className="font-black text-sm text-zinc-900">
                  {formatCurrency(item.line_total)}
                </div>
                <button
                  onClick={() => removeItem(item.product_id)}
                  className="text-[11px] text-red-500 hover:text-red-700 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Cart Summary & Checkout */}
      <div className="p-3.5 sm:p-4 bg-zinc-50/80 border-t border-zinc-200 space-y-2.5 shrink-0">
        {/* Subtotal */}
        <div className="flex justify-between text-xs text-zinc-600 font-medium">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>

        {/* Discount Input */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-600 font-medium">Discount (₹)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={discount === 0 ? '' : discount}
            onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
            placeholder="0"
            className="w-20 px-2 py-1 text-right text-xs font-semibold bg-white border border-zinc-300 rounded-lg focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
          />
        </div>

        {/* Grand Total */}
        <div className="pt-2 border-t border-dashed border-zinc-300 flex items-baseline justify-between">
          <span className="font-bold text-sm text-zinc-900">TOTAL</span>
          <span className="font-black text-2xl text-zinc-950 tracking-tight">
            {formatCurrency(total)}
          </span>
        </div>

        {/* Complete Bill Action */}
        <button
          onClick={onProceedToPayment}
          disabled={items.length === 0}
          className={`w-full py-3.5 px-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-md transition-all select-none active:scale-[0.98] ${
            items.length === 0
              ? 'bg-zinc-300 text-zinc-500 cursor-not-allowed shadow-none'
              : 'bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 shadow-brand ring-1 ring-yellow-400'
          }`}
        >
          <span>Complete Bill</span>
          <ArrowRight size={18} className="stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
