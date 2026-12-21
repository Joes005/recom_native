import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { shoppingService } from "../services/shoppingService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], item_count: 0, subtotal: "0.00" });

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [], item_count: 0, subtotal: "0.00" });
      return;
    }
    try {
      const data = await shoppingService.getCart();
      setCart(data);
    } catch {
      // Ignore if unauthenticated
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId, quantity = 1) => {
    const data = await shoppingService.addToCart(productId, quantity);
    setCart(data);
    return data;
  };

  const removeItem = async (itemId) => {
    const data = await shoppingService.removeCartItem(itemId);
    setCart(data);
  };

  return (
    <CartContext.Provider value={{ cart, refreshCart, addToCart, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
