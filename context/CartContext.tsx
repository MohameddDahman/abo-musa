// context/CartContext.tsx
"use client";

import { createContext, useState, ReactNode } from "react";
import { Id } from "@/convex/_generated/dataModel";

export type CartItem = {
  productId: Id<"products">;
  name: string;
  price: number;
  image: string;
  size?: string;
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: Id<"products">, size?: string) => void;
  updateQuantity: (productId: Id<"products">, size: string | undefined, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  giftWrap: boolean;
  setGiftWrap: (value: boolean) => void;
  GIFT_WRAP_PRICE: number;
};

export const CartContext = createContext<CartContextType | undefined>(undefined);

const GIFT_WRAP_PRICE = 15;

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [giftWrap, setGiftWrap] = useState(false);

  function addItem(item: Omit<CartItem, "quantity">, quantity: number = 1) {
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.productId === item.productId && i.size === item.size
      );
      if (existing) {
        return prev.map((i) =>
          i.productId === item.productId && i.size === item.size
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }

  function removeItem(productId: Id<"products">, size?: string) {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.size === size))
    );
  }

  function updateQuantity(productId: Id<"products">, size: string | undefined, quantity: number) {
    if (quantity <= 0) {
      removeItem(productId, size);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size ? { ...i, quantity } : i
      )
    );
  }

  function clearCart() {
    setCart([]);
    setGiftWrap(false);
  }

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        giftWrap,
        setGiftWrap,
        GIFT_WRAP_PRICE,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}