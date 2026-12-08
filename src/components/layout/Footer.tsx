import React from 'react';
import Link from 'next/link';
import { Wrench, MapPin, Phone, ShieldCheck, Truck, Clock, MessageSquare } from 'lucide-react';
import { MOCK_BRANCHES } from '@/lib/mockData';

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4">
        {/* Banner de Confianza */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tsigo-red/10 border border-tsigo-red/30 flex items-center justify-center text-tsigo-red flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">Garantía Directa</div>
              <div className="text-slate-400">Refacciones 100% garantizadas y probadas.</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">Envíos en Mérida</div>
              <div className="text-slate-400">Entrega rápida en todo el periférico.</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-400 flex-shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">Asesoría Técnica</div>
              <div className="text-slate-400">Te ayudamos a buscar la pieza exacta.</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">3 Sucursales Físicas</div>
              <div className="text-slate-400">Centro, Altabrisa y Ciudad Caucel.</div>
            </div>
          </div>
        </div>

        {/* Columnas Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-10 text-xs">
          {/* Columna 1: Marca */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-tsigo-red text-white flex items-center justify-center font-black">
                T
              </div>
              <span className="font-black text-xl text-white tracking-tight">
                T-SIGO<span className="text-tsigo-red">.</span>
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Plataforma digital especializada en comercialización y gestión de refacciones automotrices en Mérida, Yucatán. Filtros, embragues, bandas, lubricantes y frenos con entrega local.
            </p>
            <div className="pt-2">
              <span className="text-[11px] bg-slate-900 text-slate-400 px-2.5 py-1 rounded border border-slate-800">
                Mérida, Yucatán, México
              </span>
            </div>
          </div>

          {/* Columna 2: Sucursales Mérida */}
          <div className="space-y-2">
            <h4 className="font-bold text-white text-sm mb-3">Sucursales en Mérida</h4>
            {MOCK_BRANCHES.map((b) => (
              <div key={b.id} className="space-y-0.5 text-slate-400 pb-2">
                <div className="font-semibold text-white flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-tsigo-red" /> {b.name}
                </div>
                <div>{b.address}</div>
                <div className="text-slate-500">{b.phone}</div>
              </div>
            ))}
          </div>

          {/* Columna 3: Enlaces Rápidos */}
          <div className="space-y-2">
            <h4 className="font-bold text-white text-sm mb-3">Explorar Plataforma</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Catálogo Completo
                </Link>
              </li>
              <li>
                <Link href="/cuponera" className="hover:text-white transition-colors">
                  Cuponera T-SIGO y Promociones
                </Link>
              </li>
              <li>
                <Link href="/sucursales" className="hover:text-white transition-colors">
                  Mapa y Horarios de Sucursales
                </Link>
              </li>
              <li>
                <Link href="/pedidos" className="hover:text-white transition-colors">
                  Rastreo de Pedido
                </Link>
              </li>
              <li>
                <Link href="/panel" className="text-tsigo-red font-semibold hover:underline">
                  Acceso a Panel Operativo (RBAC)
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Horarios y Contacto */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm mb-3">Atención al Cliente</h4>
            <p className="text-slate-400">
              ¿Requieres cotización de mayoreo para taller o flotilla?
            </p>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-green-400" /> WhatsApp Directo
              </div>
              <div className="text-slate-400 text-[11px]">(999) 923-4567</div>
              <div className="text-[10px] text-slate-500">Lunes a Sábado</div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
          <div>
            © {new Date().getFullYear()} T-SIGO Refacciones Automotrices. Todos los derechos reservados.
          </div>
          <div className="flex items-center gap-4">
            <span>Privacidad y Protección de Datos</span>
            <span>Términos de Servicio</span>
            <span className="text-slate-400 font-semibold">Fase 1 (MVP)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
