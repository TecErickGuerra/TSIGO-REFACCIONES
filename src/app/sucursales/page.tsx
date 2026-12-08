'use client';

import React, { useEffect, useState } from 'react';
import { MOCK_BRANCHES } from '@/lib/mockData';
import { subscribeBranches } from '@/lib/catalogService';
import { Branch } from '@/types';
import { useCart } from '@/context/CartContext';
import { MapPin, Phone, MessageSquare, Clock, ShieldCheck, Check, Navigation, Store } from 'lucide-react';
import Link from 'next/link';

function SucursalesPage() {
  const { selectedBranch, setSelectedBranch } = useCart();
  const [branches, setBranches] = useState<Branch[]>(MOCK_BRANCHES);

  useEffect(() => {
    return subscribeBranches((items) => setBranches(items));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          <MapPin className="w-3.5 h-3.5" /> Presencia en Mérida
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
          Nuestras Sucursales en Mérida
        </h1>
        <p className="text-slate-600 text-sm">
          Visita cualquiera de nuestros 3 centros de refacciones o selecciona tu sucursal favorita para recolección express sin costo de envío.
        </p>
      </div>

      {/* Grid de Sucursales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {branches.map((branch) => {
          const isSelected = selectedBranch.id === branch.id;
          const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${branch.name} ${branch.address}`
          )}`;
          const waBranchUrl = `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(
            `Hola ${branch.name}, tengo dudas sobre existencias de refacciones.`
          )}`;

          return (
            <div
              key={branch.id}
              className={`bg-white rounded-2xl border p-6 flex flex-col justify-between transition-all space-y-5 ${
                isSelected
                  ? 'border-tsigo-red ring-2 ring-tsigo-red/20 shadow-xl'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-tsigo-red bg-red-50 px-2.5 py-1 rounded-full uppercase">
                    Zona {branch.zone}
                  </span>
                  {branch.isMainWarehouse ? (
                    <span className="text-[11px] bg-slate-900 text-white font-bold px-2 py-0.5 rounded">
                      Matriz & Almacén
                    </span>
                  ) : (
                    <span className="text-[11px] bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded">
                      Sucursal
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900">{branch.name}</h3>
                  <p className="text-xs text-slate-600 mt-1 flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span>{branch.address}</span>
                  </p>
                </div>

                {/* Horarios */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1">
                  <div className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" /> Horario de Atención:
                  </div>
                  <div className="text-slate-600">{branch.schedule}</div>
                </div>

                {/* Servicios */}
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Servicios disponibles:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {branch.services.map((srv, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium"
                      >
                        ✓ {srv}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Acciones */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl flex items-center justify-center gap-1 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-blue-600" />
                    <span>Ver Mapa</span>
                  </a>

                  <a
                    href={waBranchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-green-50 hover:bg-green-100 text-green-700 font-semibold rounded-xl flex items-center justify-center gap-1 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-green-600" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                <button
                  onClick={() => setSelectedBranch(branch)}
                  className={`w-full py-2.5 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow'
                      : 'border border-slate-300 hover:border-tsigo-red text-slate-700 hover:text-tsigo-red'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-4 h-4 text-green-400" /> Tu sucursal activa para recolección
                    </>
                  ) : (
                    <>
                      <Store className="w-4 h-4" /> Seleccionar para mis pedidos
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SucursalesPage;
