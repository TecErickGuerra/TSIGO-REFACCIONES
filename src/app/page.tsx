'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_BRANCHES, MOCK_COUPONS } from '@/lib/mockData';
import { subscribeProducts, subscribeBranches } from '@/lib/catalogService';
import { subscribeCoupons } from '@/lib/orderService';
import { Product, Branch, Coupon } from '@/types';
import { ProductCard } from '@/components/catalog/ProductCard';
import {
  Tag,
  Search,
  Sparkles,
  MapPin,
  Truck,
  Wrench,
  Clock,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Filter,
} from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [branches, setBranches] = useState<Branch[]>(MOCK_BRANCHES);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [coupons, setCoupons] = useState<Coupon[]>(MOCK_COUPONS);

  useEffect(() => {
    const unsubProducts = subscribeProducts((items) => setProducts(items));
    const unsubBranches = subscribeBranches((items) => setBranches(items));
    const unsubCoupons = subscribeCoupons((items) => setCoupons(items));
    return () => {
      unsubProducts();
      unsubBranches();
      unsubCoupons();
    };
  }, []);

  // Calculo del cupón destacado
  const today = new Date().toISOString().slice(0, 10);
  const activeCoupons = coupons.filter(
    (c) => c.isActive && (!c.validUntil || c.validUntil >= today)
  );
  const featuredCoupon =
    activeCoupons.find((c) => c.code === 'AFINACION200') ||
    activeCoupons[0] ||
    coupons[0];

  // Filtro de productos
  const filteredProducts = products.filter((prod) => {
    const matchCategory = selectedCategory === 'all' || prod.category === selectedCategory;
    const matchBrand = selectedBrand === 'all' || prod.brand.toLowerCase().includes(selectedBrand.toLowerCase());
    const matchSearch =
      searchFilter === '' ||
      prod.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      prod.sku.toLowerCase().includes(searchFilter.toLowerCase()) ||
      prod.compatibility.some((c) => c.toLowerCase().includes(searchFilter.toLowerCase()));

    return matchCategory && matchBrand && matchSearch;
  });

  const brands = Array.from(new Set(products.map((p) => p.brand.split(' ')[0])));

  return (
    <div className="space-y-10 pb-16">
      {/* Hero Banner Estilo E-commerce Moderno */}
      <section className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white relative overflow-hidden py-12 md:py-16 px-4">
        {/* Adorno visual */}
        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-tsigo-red/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-10 -top-10 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-tsigo-red/20 border border-tsigo-red/40 text-red-200 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Especialistas en Refacciones Mérida
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
              Las refacciones que tu auto necesita,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-yellow-400">
                directo a tu taller o domicilio.
              </span>
            </h1>

            <p className="text-slate-300 text-sm md:text-base max-w-xl leading-relaxed">
              Catálogo digital con existencias en tiempo real en nuestras 3 sucursales de Mérida. Pide en línea, aplica cupones y confirma tu compra por WhatsApp en segundos.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#catalogo"
                className="bg-tsigo-red hover:bg-tsigo-darkred text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
              >
                <span>Explorar Catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <Link
                href="/cuponera"
                className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-xl border border-slate-700 transition-colors flex items-center gap-2"
              >
                <Tag className="w-4 h-4 text-yellow-400" />
                <span>Ver Cuponera T-SIGO</span>
              </Link>
            </div>

            {/* Badges de servicio */}
            <div className="pt-4 flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-400" /> Stock verificado en Mérida
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-400" /> Marcas OEM y certificadas
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-400" /> Asesoría por WhatsApp
              </span>
            </div>
          </div>

          {/* Tarjeta Destacada de Promoción */}
          <div className="lg:col-span-5 bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                ⚡ Promoción del Mes en Mérida
              </span>
              <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full">
                Vigencia Activa
              </span>
            </div>

            <h3 className="text-xl font-bold text-white">{featuredCoupon.title}</h3>
            <p className="text-xs text-slate-300">
              {featuredCoupon.description}
            </p>

            <div className="p-3 bg-slate-900/90 rounded-xl border border-dashed border-yellow-500/50 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400">Código de cupón:</div>
                <div className="font-mono text-base font-black text-yellow-400">{featuredCoupon.code}</div>
              </div>
              <Link
                href="/cuponera"
                className="text-xs bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold px-3 py-1.5 rounded-lg transition-colors"
              >
                Copiar cupón
              </Link>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-blue-400" /> Entrega disponible en Centro, Altabrisa y Caucel.
            </div>
          </div>
        </div>
      </section>

      {/* Selector de Categorías (Estilo Petco) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-black text-slate-900">Categorías de Refacciones</h2>
            <p className="text-xs text-slate-500">Selecciona el sistema o refacción que buscas</p>
          </div>
          {selectedCategory !== 'all' && (
            <button
              onClick={() => setSelectedCategory('all')}
              className="text-xs text-tsigo-red font-bold hover:underline"
            >
              Ver todas ({products.length})
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MOCK_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(isSelected ? 'all' : cat.slug)}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between group ${isSelected
                  ? 'border-tsigo-red bg-red-50/50 shadow-md ring-2 ring-tsigo-red/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-colors ${isSelected
                      ? 'bg-tsigo-red text-white'
                      : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                      }`}
                  >
                    ⚙️
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">{cat.itemCount}</span>
                </div>
                <div className="mt-3">
                  <div
                    className={`text-xs font-bold leading-tight ${isSelected ? 'text-tsigo-red' : 'text-slate-900 group-hover:text-tsigo-red'
                      }`}
                  >
                    {cat.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Catálogo Principal con Filtros y Buscador */}
      <section id="catalogo" className="max-w-7xl mx-auto px-4 scroll-mt-24 space-y-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-tsigo-red flex-shrink-0" />
            <span className="text-sm font-bold text-slate-800">Filtrar por:</span>

            {/* Filtro Marca */}
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 outline-none focus:border-tsigo-red cursor-pointer"
            >
              <option value="all">Todas las marcas</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Buscador de refacciones */}
          <div className="w-full md:w-80 relative">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Buscar pieza o coche (ej. Versa)..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-2 pl-3 pr-8 outline-none focus:border-tsigo-red"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
          </div>
        </div>

        {/* Listado de Productos */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              No encontramos refacciones con esos filtros
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Intenta cambiar la categoría o usa nuestro Asesor Virtual T-SIGO (botón flotante rojo) para consultar existencias directamente.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedBrand('all');
                setSearchFilter('');
              }}
              className="text-xs font-bold text-tsigo-red hover:underline"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Sección Sucursales en Mérida */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 relative overflow-hidden">
          <div className="max-w-2xl space-y-3 relative z-10">
            <span className="text-xs font-bold text-tsigo-red uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> Cobertura en Mérida
            </span>
            <h2 className="text-2xl sm:text-3xl font-black">
              Visítanos en nuestras 3 sucursales o recoge tu pedido sin costo
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Contamos con mostrador de refacciones y almacén en Mérida Centro, Altabrisa y Ciudad Caucel para que nunca detengas el trabajo en tu auto o taller.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 relative z-10">
            {branches.map((b) => (
              <div
                key={b.id}
                className="bg-slate-800/90 border border-slate-700/80 p-5 rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-yellow-400">{b.zone}</span>
                  {b.isMainWarehouse && (
                    <span className="text-[10px] bg-tsigo-red text-white font-bold px-2 py-0.5 rounded">
                      Matriz
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-white text-sm">{b.name}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{b.address}</p>
                <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-700/60 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{b.schedule}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-400 hidden sm:inline">¿Necesitas ubicar una sucursal en Google Maps?</span>
            <Link
              href="/sucursales"
              className="text-xs bg-white hover:bg-slate-100 text-slate-900 font-bold px-4 py-2 rounded-xl transition-colors inline-flex items-center gap-1.5"
            >
              <span>Ver mapa y teléfonos</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Fase 2 Teaser: Taller Mecánico */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-tsigo-red text-white px-2.5 py-0.5 rounded-full uppercase">
                Próximamente • Fase 2
              </span>
              <span className="text-xs font-semibold text-slate-600">Servicio Integral</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">
              ¿Requieres instalación en taller mecánico T-SIGO?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
              Muy pronto podrás agendar tu cita de mantenimiento, afinación, cambio de clutch y balatas en nuestras bahías de servicio con garantía de taller y expediente digital de tu vehículo.
            </p>
          </div>

          <div className="flex-shrink-0">
            <Link
              href="/taller"
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow transition-all flex items-center gap-2 inline-flex"
            >
              <Wrench className="w-4 h-4 text-yellow-400" />
              <span>Agendar Cita en Taller →</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
