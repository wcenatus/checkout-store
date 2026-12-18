'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { PRODUCTS, type Product } from './products';

type Line = { product: Product; quantity: number };
type CartContextValue = {
  lines: Line[];
  total: number;
  count: number;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  add: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isOpen, setOpen] = useState(false);

  const setQuantity = (id: string, quantity: number) =>
    setQuantities((q) => {
      const { [id]: _removed, ...rest } = q;
      return quantity > 0 ? { ...rest, [id]: quantity } : rest;
    });
  const add = (id: string) => {
    setQuantity(id, (quantities[id] ?? 0) + 1);
    setOpen(true);
  };

  const lines = PRODUCTS.filter((p) => quantities[p.id]).map((product) => ({
    product,
    quantity: quantities[product.id],
  }));
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <CartContext.Provider value={{ lines, total, count, isOpen, setOpen, add, setQuantity }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
