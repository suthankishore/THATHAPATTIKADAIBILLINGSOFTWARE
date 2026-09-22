import React from 'react';

export const CategoryTabs = ({ categories = [], activeCategoryId, onSelectCategory }) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar">
      <button
        onClick={() => onSelectCategory(null)}
        className={`px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-all active:scale-95 shadow-sm ${
          activeCategoryId === null
            ? 'bg-brand-yellow text-zinc-950 shadow-brand'
            : 'bg-white text-zinc-700 hover:bg-zinc-200 border border-zinc-200'
        }`}
      >
        All Items
      </button>

      {categories.map((cat) => {
        const isActive = activeCategoryId === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-all active:scale-95 shadow-sm ${
              isActive
                ? 'bg-brand-yellow text-zinc-950 shadow-brand'
                : 'bg-white text-zinc-700 hover:bg-zinc-200 border border-zinc-200'
            }`}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
};
