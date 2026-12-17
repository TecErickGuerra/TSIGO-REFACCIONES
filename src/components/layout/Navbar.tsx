'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { MOCK_BRANCHES } from '@/lib/mockData';
import {
  Wrench,
  ShoppingCart,
  MapPin,
  Tag,
  Search,
  User,
  ShieldCheck,
  Menu,
  X,
  Phone,
  Truck,
  Sparkles,
  ChevronDown,
  Calendar,
} from 'lucide-react';

export function Navbar({ onSearch }: { onSearch?: (query: string) => void }) {
  const { totalItems, setIsCartOpen, selectedBranch, setSelectedBranch } = useCart();
  const { currentRole, setRole, currentUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery);
  };

  const roleLabels: { [key: string]: { label: string; color: string } } = {
    cliente: { label: 'Cliente', color: 'bg-slate-100 text-slate-800' },
    cajero_vendedor: { label: 'Cajero / POS', color: 'bg-blue-100 text-blue-800' },
    encargado_almacen: { label: 'Almacén / Stock', color: 'bg-amber-100 text-amber-800' },
    repartidor: { label: 'Repartidor Mérida', color: 'bg-emerald-100 text-emerald-800' },
    jefe_taller: { label: 'Jefe de Taller', color: 'bg-orange-100 text-orange-800' },
    mecanico: { label: 'Mecánico', color: 'bg-cyan-100 text-cyan-800' },
    supervisor: { label: 'Supervisor Sucursal', color: 'bg-purple-100 text-purple-800' },
    admin_general: { label: 'Admin General', color: 'bg-red-100 text-red-800' },
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Barra superior de anuncios */}
      <div className="bg-slate-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-yellow-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Cupón TSIGO10: 10% OFF en tu primer pedido
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:flex items-center gap-1 text-slate-300">
              <Truck className="w-3.5 h-3.5" /> Envíos locales el mismo día en Mérida
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Selector Rápido de Sucursal en Mérida */}
            <div className="flex items-center gap-1 text-slate-300 text-[11px]">
              <MapPin className="w-3.5 h-3.5 text-tsigo-red" />
              <span className="hidden sm:inline">Tu sucursal:</span>
              <select
                value={selectedBranch.id}
                onChange={(e) => {
                  const b = MOCK_BRANCHES.find((item) => item.id === e.target.value);
                  if (b) setSelectedBranch(b);
                }}
                className="bg-slate-800 text-white border-none rounded px-2 py-0.5 outline-none cursor-pointer hover:bg-slate-700"
              >
                {MOCK_BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Simulador de Rol RBAC */}
            {currentRole === 'admin_general' && (
              <div className="relative">
                <button
                  onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                  className="flex items-center gap-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded transition-colors"
                  title="Cambiar rol para probar permisos"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                  <span className="hidden sm:inline">Rol:</span>
                  <span className="font-bold text-white">{roleLabels[currentRole]?.label}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {showRoleDropdown && (
                  <div className="absolute right-0 mt-1 w-56 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 py-1.5 z-50 animate-in fade-in">
                    <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400">
                      Simular rol operativo (Fase 1 & 2):
                    </div>
                    {Object.entries(roleLabels).map(([roleKey, { label, color }]) => (
                      <button
                        key={roleKey}
                        onClick={() => {
                          setRole(roleKey as any);
                          setShowRoleDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 flex items-center justify-between ${currentRole === roleKey ? 'font-bold bg-slate-50' : ''
                          }`}
                      >
                        <span>{label}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${color}`}>
                          {roleKey === currentRole ? 'Activo' : ''}
                        </span>
                      </button>
                    ))}
                    <div className="border-t border-slate-100 mt-1 pt-1 px-3 py-1 text-[11px]">
                      <Link
                        href="/panel"
                        onClick={() => setShowRoleDropdown(false)}
                        className="text-tsigo-red font-bold hover:underline block"
                      >
                        Ir al Panel Operativo →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Barra principal */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-tsigo-red to-tsigo-darkred text-white flex items-center justify-center font-black text-xl shadow-md group-hover:scale-105 transition-transform">
            T
          </div>
          <div>
            <span className="font-black text-2xl tracking-tight text-slate-900 flex items-center">
              T-SIGO<span className="text-tsigo-red">.</span>
            </span>
            <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest -mt-1">
              Refacciones & Taller Mérida
            </span>
          </div>
        </Link>

        {/* Buscador Central */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 max-w-xl hidden md:flex items-center relative"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (onSearch) onSearch(e.target.value);
            }}
            placeholder="Buscar por refacción (filtro, clutch, banda), vehículo (Versa, Aveo) o SKU..."
            className="w-full text-sm bg-slate-100 border border-slate-200 rounded-full py-2.5 pl-4 pr-11 outline-none focus:border-tsigo-red focus:bg-white transition-all shadow-inner"
          />
          <button
            type="submit"
            className="absolute right-1.5 p-2 bg-tsigo-red hover:bg-tsigo-darkred text-white rounded-full transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Accesos rápidos */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/taller"
            className="hidden xl:flex items-center gap-1.5 text-xs font-bold text-white bg-tsigo-red hover:bg-tsigo-darkred px-3 py-2 rounded-xl transition-all shadow-sm"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Citas & Taller</span>
          </Link>

          <Link
            href="/cuponera"
            className="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-tsigo-red px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Tag className="w-4 h-4 text-tsigo-red" />
            <span>Cuponera</span>
          </Link>

          <Link
            href="/sucursales"
            className="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-tsigo-red px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Sucursales Mérida</span>
          </Link>

          <Link
            href="/pedidos"
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-tsigo-red px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Truck className="w-4 h-4 text-slate-600" />
            <span>Rastrear Pedido</span>
          </Link>

          {/* Botón Carrito */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2 bg-slate-900 hover:bg-tsigo-red text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow-md transition-all group"
          >
            <ShoppingCart className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Carrito</span>
            {totalItems > 0 && (
              <span className="bg-tsigo-red group-hover:bg-white group-hover:text-tsigo-red text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center -mr-1 shadow">
                {totalItems}
              </span>
            )}
          </button>

          {/* Menú Móvil */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-700 hover:text-slate-900 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Menú Desplegable Móvil */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white p-4 space-y-3 animate-in slide-in-from-top-2">
          <Link
            href="/taller"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-bold text-tsigo-red flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" /> Agendar Cita en Taller
          </Link>
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-slate-800 hover:text-tsigo-red"
          >
            Catálogo de Refacciones
          </Link>
          <Link
            href="/cuponera"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-slate-800 hover:text-tsigo-red"
          >
            Cuponera T-SIGO y Promociones
          </Link>
          <Link
            href="/sucursales"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-slate-800 hover:text-tsigo-red"
          >
            Sucursales en Mérida y Horarios
          </Link>
          <Link
            href="/pedidos"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-slate-800 hover:text-tsigo-red"
          >
            Rastrear Pedido
          </Link>
          <Link
            href="/panel"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-bold text-slate-900 border-t pt-2"
          >
            Panel Operativo ({roleLabels[currentRole]?.label}) →
          </Link>
        </div>
      )}
    </header>
  );
}
