'use client';

import React, { useEffect, useState } from 'react';
import { MOCK_COUPONS } from '@/lib/mockData';
import { subscribeCoupons } from '@/lib/orderService';
import { Coupon } from '@/types';
import { useCart } from '@/context/CartContext';
import { Tag, Sparkles, Copy, Check, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

function CuponeraPage() {
  const { applyCoupon, appliedCoupon, setIsCartOpen } = useCart();
  const [coupons, setCoupons] = useState<Coupon[]>(MOCK_COUPONS);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    return subscribeCoupons((items) => setCoupons(items));
  }, []);

  const handleCopyAndApply = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    applyCoupon(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-red-100 text-tsigo-red px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Ahorra en tus Refacciones
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
          Cuponera T-SIGO Mérida
        </h1>
        <p className="text-slate-600 text-sm">
          Aprovecha los descuentos vigentes en refacciones automotrices, kits de afinación y envíos gratis en Mérida y su zona metropolitana.
        </p>
      </div>

      {/* Grid de Cupones */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {coupons.map((coupon) => {
          const isApplied = appliedCoupon?.code === coupon.code;
          return (
            <div
              key={coupon.id}
              className={`rounded-2xl p-6 border transition-all flex flex-col justify-between relative overflow-hidden bg-white ${
                isApplied
                  ? 'border-green-500 shadow-lg ring-2 ring-green-500/20'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              {/* Círculos decorativos estilo ticket */}
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-50 rounded-full border border-slate-200" />
              <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-50 rounded-full border border-slate-200" />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-tsigo-red" /> Cupón Oficial
                  </span>
                  <span className="text-[11px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">
                    Activo
                  </span>
                </div>

                <div className="text-2xl font-black text-slate-900">
                  {coupon.discountType === 'percentage'
                    ? `${coupon.discountValue}% DE DESCUENTO`
                    : `$${coupon.discountValue} MXN MENOS`}
                </div>

                <h3 className="font-bold text-slate-800 text-sm">{coupon.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{coupon.description}</p>

                <div className="pt-2 text-[11px] text-slate-500 space-y-1 border-t border-slate-100">
                  <div>
                    Compra mínima: <strong>${coupon.minOrderAmount} MXN</strong>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3" /> Válido hasta: {coupon.validUntil}
                  </div>
                </div>
              </div>

              {/* Botón de Código */}
              <div className="mt-6 pt-4 border-t border-dashed border-slate-200 flex items-center justify-between gap-3">
                <div className="bg-slate-100 border border-slate-300 px-3 py-2 rounded-xl font-mono text-sm font-black text-slate-800 tracking-wider">
                  {coupon.code}
                </div>

                <button
                  onClick={() => handleCopyAndApply(coupon.code)}
                  className={`text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 ${
                    isApplied
                      ? 'bg-green-600 text-white shadow'
                      : copiedCode === coupon.code
                      ? 'bg-slate-900 text-white'
                      : 'bg-tsigo-red hover:bg-tsigo-darkred text-white shadow-sm'
                  }`}
                >
                  {isApplied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Aplicado en Carrito
                    </>
                  ) : copiedCode === coupon.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> ¡Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Aplicar Cupón
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Banner de Ayuda */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">¿Tienes dudas sobre cómo validar tu cupón?</h3>
          <p className="text-xs text-slate-400">
            Al aplicar tu cupón, se descontará automáticamente en el total del carrito y en tu resumen de WhatsApp.
          </p>
        </div>
        <Link
          href="/"
          className="bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs px-5 py-3 rounded-xl transition-colors flex items-center gap-2 flex-shrink-0"
        >
          <span>Ir a Comprar Refacciones</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export default CuponeraPage;
