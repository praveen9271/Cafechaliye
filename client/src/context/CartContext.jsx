/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useMenu } from "./MenuContext.jsx";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { menuItems } = useMenu();
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cafe-chaliye-cart")) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("cafe-chaliye-cart", JSON.stringify(cart));
  }, [cart]);

  const updateQuantity = (id, change) => {
    setCart((current) => {
      const quantity = Math.max((current[id] || 0) + change, 0);
      const next = { ...current };
      if (quantity) next[id] = quantity;
      else delete next[id];
      return next;
    });
  };

  const items = useMemo(
    () => Object.entries(cart).map(([id, quantity]) => {
      const item = menuItems.find((entry) => entry.id === id);
      return item ? { ...item, quantity } : null;
    }).filter(Boolean),
    [cart, menuItems],
  );
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, count, subtotal, updateQuantity, clearCart: () => setCart({}) }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
