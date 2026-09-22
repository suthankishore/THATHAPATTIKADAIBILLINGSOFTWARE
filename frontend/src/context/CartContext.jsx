import React, { createContext, useState, useMemo } from 'react';

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState(0);

  const addItem = (product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product_id === product.id
            ? { ...i, quantity: i.quantity + 1, line_total: (i.quantity + 1) * i.unit_price }
            : i
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          unit_price: Number(product.current_price),
          quantity: 1,
          line_total: Number(product.current_price),
        },
      ];
    });
  };

  const increaseQty = (productId) => {
    setItems((prev) =>
      prev.map((i) =>
        i.product_id === productId
          ? { ...i, quantity: i.quantity + 1, line_total: (i.quantity + 1) * i.unit_price }
          : i
      )
    );
  };

  const decreaseQty = (productId) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.product_id === productId) {
            const nextQty = i.quantity - 1;
            return nextQty > 0
              ? { ...i, quantity: nextQty, line_total: nextQty * i.unit_price }
              : null;
          }
          return i;
        })
        .filter(Boolean)
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
  };

  const clearCart = () => {
    setItems([]);
    setDiscount(0);
  };

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.line_total, 0);
  }, [items]);

  const total = useMemo(() => {
    const discounted = subtotal - (Number(discount) || 0);
    return Math.max(0, discounted);
  }, [subtotal, discount]);

  const itemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        discount,
        setDiscount,
        subtotal,
        total,
        itemCount,
        addItem,
        increaseQty,
        decreaseQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
