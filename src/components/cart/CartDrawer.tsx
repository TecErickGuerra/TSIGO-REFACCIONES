'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { MOCK_BRANCHES } from '@/lib/mockData';
import { generateWhatsAppOrderUrl } from '@/lib/whatsapp';
import { persistOrderAndCustomer } from '@/lib/orderService';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Tag,
  Store,
  Truck,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export function CartDrawer() {
  const {
    items,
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
  } = useCart();

  const { currentUser } = useAuth();
  const [deliveryType, setDeliveryType] = useState<'store_pickup' | 'home_delivery'>('store_pickup');
  const [couponCode, setCouponCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Datos del Cliente para el pedido
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const res = applyCoupon(couponCode);
    setCouponFeedback(res);
    if (res.success) setCouponCode('');
  };

  const handleCheckout = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Por favor ingresa tu Nombre y Teléfono WhatsApp para registrar tu pedido.');
      return;
    }
    if (deliveryType === 'home_delivery' && !shippingAddress.trim()) {
      setFormError('Por favor indica tu dirección de entrega en Mérida.');
      return;
    }

    setFormError('');
    setIsProcessing(true);

    const orderNumber = `TS-${Date.now().toString().slice(-4)}`;

    try {
      // Regla de Oro: persistir pedido y cliente en Firestore antes de abrir WhatsApp
      await persistOrderAndCustomer({
        orderNumber,
        customerName,
        customerPhone,
        customerEmail: currentUser?.email,
        customerUid: currentUser?.uid,
        deliveryType,
        pickupBranchId: deliveryType === 'store_pickup' ? selectedBranch.id : undefined,
        shippingAddress: deliveryType === 'home_delivery' ? shippingAddress : undefined,
        items: items.map((i) => ({
          productId: i.product.id,
          sku: i.product.sku,
          title: i.product.title,
          price: i.product.salePrice ?? i.product.price,
          quantity: i.quantity,
          subtotal: (i.product.salePrice ?? i.product.price) * i.quantity,
        })),
        couponCode: appliedCoupon?.code,
        discountAmount: discount,
        totalAmount: total,
        status: 'recibido',
        contactMethodChosen: 'whatsapp',
        createdAt: new Date().toISOString(),
      });

      const whatsappUrl = generateWhatsAppOrderUrl({
        sellerPhone: process.env.NEXT_PUBLIC_WHATSAPP_SELLER_PHONE || '529991234567',
        orderNumber,
        customerName,
        customerPhone,
        deliveryType,
        pickupBranch: deliveryType === 'store_pickup' ? selectedBranch : undefined,
        shippingAddress: deliveryType === 'home_delivery' ? shippingAddress : undefined,
        items,
        subtotal,
        discount,
        couponCode: appliedCoupon?.code,
        total,
        notes,
      });

      setIsProcessing(false);
      clearCart();
      setIsCartOpen(false);
      window.open(whatsappUrl, '_blank');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'No se pudo registrar el pedido.';
      setFormError(`Error al guardar el pedido: ${msg}`);
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base">Carrito de Compras</span>
              <span className="bg-tsigo-red text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {totalItems} piezas
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 text-slate-500 space-y-3">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <Store className="w-8 h-8" />
                </div>
                <p className="font-semibold text-slate-700">Tu carrito está vacío</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Explora nuestro catálogo de filtros, clutch, bandas y lubricantes y agrégalos aquí.
                </p>
              </div>
            ) : (
              <>
                {/* Lista de Productos */}
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                  {items.map(({ product, quantity }) => {
                    const price = product.salePrice ?? product.price;
                    return (
                      <div key={product.id} className="p-3 flex gap-3 items-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="w-14 h-14 object-cover rounded-lg bg-slate-100 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 truncate">
                            {product.title}
                          </h4>
                          <div className="text-[11px] text-slate-500 font-mono">SKU: {product.sku}</div>
                          <div className="text-xs font-bold text-slate-900 mt-1">
                            ${price.toFixed(2)} MXN
                          </div>
                        </div>

                        {/* Cantidad y Eliminar */}
                        <div className="flex flex-col items-end gap-1.5">
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="text-slate-400 hover:text-red-500 p-1"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                            <button
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              className="px-2 py-0.5 hover:bg-slate-200 text-slate-600"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold text-slate-800">{quantity}</span>
                            <button
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              className="px-2 py-0.5 hover:bg-slate-200 text-slate-600"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Selección de Tipo de Entrega */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                  <span className="text-xs font-bold text-slate-800 block">Tipo de Entrega en Mérida:</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setDeliveryType('store_pickup')}
                      className={`p-2.5 rounded-xl border text-left font-medium flex items-center gap-2 transition-all ${
                        deliveryType === 'store_pickup'
                          ? 'border-tsigo-red bg-red-50/50 text-tsigo-red font-bold'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <Store className="w-4 h-4 flex-shrink-0" />
                      <div>
                        <div>Recoger en Tienda</div>
                        <div className="text-[10px] text-green-600 font-semibold">Sin costo</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryType('home_delivery')}
                      className={`p-2.5 rounded-xl border text-left font-medium flex items-center gap-2 transition-all ${
                        deliveryType === 'home_delivery'
                          ? 'border-tsigo-red bg-red-50/50 text-tsigo-red font-bold'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <Truck className="w-4 h-4 flex-shrink-0" />
                      <div>
                        <div>A Domicilio</div>
                        <div className="text-[10px] text-slate-500">Mérida y Periférico</div>
                      </div>
                    </button>
                  </div>

                  {deliveryType === 'store_pickup' ? (
                    <div className="pt-2">
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Selecciona la sucursal de recolección:
                      </label>
                      <select
                        value={selectedBranch.id}
                        onChange={(e) => {
                          const br = MOCK_BRANCHES.find((b) => b.id === e.target.value);
                          if (br) setSelectedBranch(br);
                        }}
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none focus:border-tsigo-red"
                      >
                        {MOCK_BRANCHES.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} - {b.zone}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="pt-2">
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Dirección completa en Mérida:
                      </label>
                      <textarea
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="Ej. Calle 21 #150 x 32, Fracc. Las Américas, Mérida"
                        rows={2}
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none focus:border-tsigo-red"
                      />
                    </div>
                  )}
                </div>

                {/* Cuponera */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-tsigo-red" /> ¿Tienes un cupón?
                    </span>
                    {appliedCoupon && (
                      <button
                        onClick={removeCoupon}
                        className="text-[11px] text-red-600 hover:underline"
                      >
                        Quitar cupón
                      </button>
                    )}
                  </div>

                  {appliedCoupon ? (
                    <div className="text-xs bg-green-50 text-green-700 p-2 rounded-lg border border-green-200 flex items-center justify-between">
                      <span>
                        Cupón <strong>{appliedCoupon.code}</strong> aplicado:
                      </span>
                      <strong className="text-green-800">-${discount.toFixed(2)} MXN</strong>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Ej. TSIGO10"
                        className="flex-1 text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white uppercase outline-none focus:border-tsigo-red"
                      />
                      <button
                        type="submit"
                        className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Aplicar
                      </button>
                    </form>
                  )}

                  {couponFeedback && !appliedCoupon && (
                    <div className="text-[11px] text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {couponFeedback.message}
                    </div>
                  )}
                </div>

                {/* Datos del Cliente */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                  <span className="text-xs font-bold text-slate-800 block">Tus Datos de Contacto:</span>
                  <div className="space-y-2 text-xs">
                    <div>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Nombre completo *"
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none focus:border-tsigo-red"
                      />
                    </div>
                    <div>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Teléfono WhatsApp (10 dígitos) *"
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none focus:border-tsigo-red"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Notas para el pedido (opcional)"
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none focus:border-tsigo-red"
                      />
                    </div>
                  </div>
                </div>

                {formError && (
                  <div className="text-xs bg-red-50 text-red-700 p-2.5 rounded-lg border border-red-200 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer Totales & Checkout */}
          {items.length > 0 && (
            <div className="p-4 bg-white border-t border-slate-200 space-y-3 shadow-lg">
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-800">${subtotal.toFixed(2)} MXN</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Descuento cupón:</span>
                    <span className="font-semibold">-${discount.toFixed(2)} MXN</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t border-slate-100">
                  <span>Total a Pagar:</span>
                  <span className="text-base text-tsigo-red">${total.toFixed(2)} MXN</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isProcessing}
                className="w-full py-3.5 px-4 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
              >
                <MessageCircle className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                <span>
                  {isProcessing ? 'Guardando pedido...' : 'Confirmar y Pedir por WhatsApp'}
                </span>
              </button>

              <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                <span>Tu pedido queda registrado automáticamente en T-SIGO</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
