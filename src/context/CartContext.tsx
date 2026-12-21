'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Coupon, Branch } from '@/types';
import { MOCK_COUPONS, MOCK_BRANCHES } from '@/lib/mockData';
import { subscribeCoupons } from '@/lib/orderService';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  discount: number;
  total: number;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  selectedBranch: Branch;
  setSelectedBranch: (branch: Branch) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(MOCK_COUPONS);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<Branch>(MOCK_BRANCHES[0]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    return subscribeCoupons((list) => setCoupons(list));
  }, []);

  // Cargar carrito de localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('tsigo_cart');
      if (saved) setItems(JSON.parse(saved));
      const savedCoupon = localStorage.getItem('tsigo_coupon');
      if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));
    } catch {
      // Ignorar en SSR
    }
  }, []);

  // Guardar en localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tsigo_cart', JSON.stringify(items));
    } catch {
      // Ignorar en SSR
    }
  }, [items]);

  const getBranchStock = (product: Product) => {
    const branchStock = product.stockByBranch?.[selectedBranch.id];
    return Math.max(0, typeof branchStock === 'number' ? branchStock : product.stockTotal);
  };

  const addToCart = (product: Product, quantity = 1) => {
    const maxStock = getBranchStock(product);
    if (maxStock === 0) return;

    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(maxStock, quantity) }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;
        const maxStock = Math.max(1, getBranchStock(item.product));
        return { ...item, quantity: Math.min(maxStock, quantity) };
      })
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    localStorage.removeItem('tsigo_cart');
    localStorage.removeItem('tsigo_coupon');
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce((sum, item) => {
    const price = item.product.salePrice ?? item.product.price;
    return sum + price * item.quantity;
  }, 0);

  let discount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minOrderAmount) {
    if (appliedCoupon.discountType === 'percentage') {
      discount = (subtotal * appliedCoupon.discountValue) / 100;
    } else {
      discount = appliedCoupon.discountValue;
    }
  }

  const total = Math.max(0, subtotal - discount);

  const applyCoupon = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    const today = new Date().toISOString().slice(0, 10);
    try {
      const used: string[] = JSON.parse(localStorage.getItem('tsigo_used_coupons') || '[]');
      if (used.includes(cleanCode)) {
        return { success: false, message: 'Este cupón ya fue utilizado en un pedido anterior.' };
      }
    } catch {
      // Ignorar
    }
    const found = coupons.find(
      (c) =>
        c.code.toUpperCase() === cleanCode &&
        c.isActive &&
        (!c.validUntil || c.validUntil > today)
    );

    if (!found) {
      return { success: false, message: 'Este cupón ya expiró' };
    }
    if (subtotal < found.minOrderAmount) {
      return {
        success: false,
        message: `El pedido mínimo para este cupón es de $${found.minOrderAmount} MXN`,
      };
    }
    setAppliedCoupon(found);
    localStorage.setItem('tsigo_coupon', JSON.stringify(found));
    // return { success: true, message: `¡Cupón ${found.code} aplicado con éxito!` };
    return { success: false, message: 'Este cupón ya fue utilizado en un pedido anterior.' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem('tsigo_coupon');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        discount,
        total,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        selectedBranch,
        setSelectedBranch,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe ser usado dentro de CartProvider');
  return context;
}
