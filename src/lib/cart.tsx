import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { type FeeTable } from "@contracts/types";
import {
  formatCartWhatsAppMessage,
  formatCommercialSku,
  type CartItem,
  type CartPaymentMethod,
} from "./commercialFormatting";

export type { CartItem };

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  totalPix: number;
  totalItems: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  buildWhatsAppMessage: (options?: {
    fees?: FeeTable;
    installmentsMax?: number;
    unitName?: string;
    storeName?: string;
    paymentMethod?: CartPaymentMethod;
    selectedInstallments?: number;
  }) => string;
}

const STORAGE_KEY = "lojinha_cart_items_v1";

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignora erro no localStorage
    }
    return [];
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignora erro de cota no localStorage
    }
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (newItem: Omit<CartItem, "quantity">, qty = 1) => {
      const sanitizedItem: Omit<CartItem, "quantity"> = {
        ...newItem,
        name: newItem.name.trim(),
        sku: formatCommercialSku(newItem.sku),
      };
      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.id === sanitizedItem.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + qty,
          };
          return updated;
        }
        return [...prev, { ...sanitizedItem, quantity: Math.max(1, qty) }];
      });
      setIsOpen(true);
    },
    [],
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalPix = useMemo(() => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [items]);

  const totalItems = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const buildWhatsAppMessage = useCallback(
    (options?: {
      fees?: FeeTable;
      installmentsMax?: number;
      unitName?: string;
      storeName?: string;
      paymentMethod?: CartPaymentMethod;
      selectedInstallments?: number;
    }) =>
      formatCartWhatsAppMessage({
        items,
        totalPix,
        fees: options?.fees,
        installmentsMax: options?.installmentsMax,
        unitName: options?.unitName,
        storeName: options?.storeName,
        paymentMethod: options?.paymentMethod,
        selectedInstallments: options?.selectedInstallments,
      }),
    [items, totalPix],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalPix,
        totalItems,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        openCart,
        closeCart,
        buildWhatsAppMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart deve ser usado dentro de um CartProvider");
  }
  return context;
}
