import React, { useState } from 'react';
import { Plus, UtensilsCrossed } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const ProductCard = ({ product, onAddToCart, cartQuantity = 0 }) => {
  const [imageError, setImageError] = useState(false);

  const hasValidImage = Boolean(product.image_url) && !imageError;

  return (
    <button
      onClick={() => onAddToCart(product)}
      className="relative flex flex-col justify-between rounded-2xl bg-white border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-brand-yellow active:scale-[0.98] transition-all text-left group overflow-hidden focus:outline-none focus:ring-2 focus:ring-brand-yellow select-none"
    >
      {/* Top Image Section */}
      <div className="relative w-full aspect-[4/3] bg-zinc-100 overflow-hidden shrink-0">
        {hasValidImage ? (
          <>
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {/* Subtle bottom shadow vignette on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
          </>
        ) : (
          /* Clean Fallback Placeholder */
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-amber-50/60 via-zinc-100 to-zinc-100 p-2 text-center select-none">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-100/90 text-amber-700 flex items-center justify-center shadow-inner mb-1">
              <UtensilsCrossed size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 line-clamp-1 px-1">
              {product.category_name || 'Food Item'}
            </span>
          </div>
        )}

        {/* Floating Category Badge */}
        {product.category_name && (
          <span className="absolute top-2 left-2 bg-zinc-950/75 backdrop-blur-sm text-white font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md shadow-sm z-10">
            {product.category_name}
          </span>
        )}

        {/* Active in-cart quantity indicator */}
        {cartQuantity > 0 && (
          <span className="absolute top-2 right-2 bg-brand-yellow text-zinc-950 font-black text-xs px-2.5 py-0.5 rounded-full shadow-md ring-2 ring-white/90 z-10 animate-scaleIn">
            {cartQuantity}
          </span>
        )}
      </div>

      {/* Product Details Section Below Image */}
      <div className="p-3 sm:p-3.5 flex flex-col justify-between flex-1 w-full gap-2">
        <div>
          <h3 
            className="font-bold text-zinc-900 text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-zinc-950 transition-colors"
            title={product.name}
          >
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between mt-auto pt-1 w-full">
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block leading-none mb-0.5">
              Price
            </span>
            <span className="text-sm sm:text-base font-black text-zinc-950 leading-tight">
              {formatCurrency(product.current_price)}
            </span>
          </div>

          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-zinc-100 group-hover:bg-brand-yellow text-zinc-700 group-hover:text-zinc-950 flex items-center justify-center transition-colors shadow-inner shrink-0">
            <Plus size={16} className="stroke-[2.5]" />
          </div>
        </div>
      </div>
    </button>
  );
};
