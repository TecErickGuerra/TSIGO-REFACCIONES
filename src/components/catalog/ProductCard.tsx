'use client';

import React, { useState } from 'react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { ShoppingCart, Check, MapPin, ShieldCheck, Sparkles } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, selectedBranch } = useCart();
  const [added, setAdded] = useState(false);
  const [selectedQty, setSelectedQty] = useState(1);

  const handleAdd = () => {
    addToCart(product, selectedQty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const branchStock = product.stockByBranch[selectedBranch.id] ?? 0;
  const isAvailableHere = branchStock > 0;
  const price = product.salePrice ?? product.price;
  const hasDiscount = !!product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
      {/* Imagen y Badges */}
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Badges de Estado */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm bg-tsigo-red text-white flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> {product.badge}
            </span>
          )}
          {hasDiscount && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm bg-yellow-400 text-slate-900">
              -{discountPercent}% OFF
            </span>
          )}
        </div>

        {/* SKU */}
        <span className="absolute bottom-2 right-2 text-[10px] bg-slate-900/80 backdrop-blur-sm text-slate-300 px-2 py-0.5 rounded font-mono">
          SKU: {product.sku}
        </span>
      </div>

      {/* Contenido */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Marca y Categoría */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-bold text-slate-700 uppercase tracking-wider">{product.brand}</span>
            <span className="capitalize bg-slate-100 px-2 py-0.5 rounded text-[11px]">
              {product.category}
            </span>
          </div>

          {/* Título */}
          <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-tsigo-red transition-colors">
            {product.title}
          </h3>

          {/* Compatibilidad resumida */}
          {product.compatibility && product.compatibility.length > 0 && (
            <div className="mt-2 text-[11px] bg-slate-50 text-slate-600 p-2 rounded-lg border border-slate-100 line-clamp-2">
              <strong className="text-slate-700">Aplica a:</strong> {product.compatibility.join(', ')}
            </div>
          )}

          {/* Disponibilidad por Sucursal en Mérida */}
          <div className="mt-2.5 flex items-center gap-1.5 text-xs">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-500 truncate">{selectedBranch.name}:</span>
            {isAvailableHere ? (
              <span className="font-semibold text-green-600">
                {branchStock} pzas disponibles
              </span>
            ) : (
              <span className="font-semibold text-amber-600">
                Agotado aquí (Hay {product.stockTotal} en matriz)
              </span>
            )}
          </div>
        </div>

        {/* Precio y Acción */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-slate-900">${price.toFixed(2)}</span>
              <span className="text-xs text-slate-500">MXN</span>
            </div>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedQty}
              onChange={(e) => setSelectedQty(Number(e.target.value))}
              className="text-xs border border-slate-200 rounded-lg py-1.5 px-2 bg-slate-50 outline-none focus:border-tsigo-red"
            >
              {[1, 2, 3, 4, 5].map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>

            <button
              onClick={handleAdd}
              className={`p-2.5 rounded-xl font-medium text-xs flex items-center justify-center transition-all ${
                added
                  ? 'bg-green-600 text-white shadow-md'
                  : 'bg-slate-900 hover:bg-tsigo-red text-white shadow-sm hover:shadow'
              }`}
              title="Agregar al carrito"
            >
              {added ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
