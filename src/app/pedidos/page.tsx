'use client';

import React, { useEffect, useState } from 'react';
import { MOCK_ORDERS } from '@/lib/mockData';
import { Order, OrderStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { isStaffRole } from '@/lib/rbac';
import { subscribeOrders } from '@/lib/orderService';
import { Search, PackageCheck, Clock, Truck, CheckCircle2, Store, AlertCircle } from 'lucide-react';

const STATUS_STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: 'recibido', label: 'Recibido', desc: 'Registrado en sistema' },
  { key: 'en_preparacion', label: 'En Preparación', desc: 'Almacén surtiendo piezas' },
  { key: 'listo_recoleccion', label: 'Listo / En Ruta', desc: 'Disponible o con repartidor' },
  { key: 'completado', label: 'Completado', desc: 'Entregado al cliente' },
];

function PedidosPage() {
  const { currentUser, currentRole } = useAuth();
  const [searchTerm, setSearchTerm] = useState('TS-2026-0842');
  const [firestoreOrders, setFirestoreOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(MOCK_ORDERS[0]);
  const [searched, setSearched] = useState(true);

  useEffect(() => {
    return subscribeOrders(
      { isStaff: isStaffRole(currentRole), userUid: currentUser?.uid },
      (list) => setFirestoreOrders(list)
    );
  }, [currentRole, currentUser?.uid]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const clean = searchTerm.trim().toUpperCase();

    // Buscar en pedidos de Firestore, localStorage y mock
    let savedOrders: Order[] = [];
    try {
      savedOrders = JSON.parse(localStorage.getItem('tsigo_saved_orders') || '[]');
    } catch {
      // Ignorar
    }

    const all = [...firestoreOrders, ...savedOrders, ...MOCK_ORDERS];
    const found = all.find(
      (o) =>
        o.orderNumber.toUpperCase() === clean ||
        o.customerPhone.includes(clean) ||
        o.id.toUpperCase() === clean
    );

    setCurrentOrder(found || null);
  };

  const getStepStatus = (stepKey: OrderStatus, currentStatus: OrderStatus) => {
    const orderIndexMap: { [key in OrderStatus]: number } = {
      recibido: 0,
      en_preparacion: 1,
      listo_recoleccion: 2,
      en_ruta: 2,
      completado: 3,
      cancelado: -1,
    };

    const currentIdx = orderIndexMap[currentStatus] ?? 0;
    const stepIdx = orderIndexMap[stepKey] ?? 0;

    if (currentStatus === 'cancelado') return 'cancelado';
    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'current';
    return 'upcoming';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-slate-900">Rastreo y Seguimiento de Pedidos</h1>
        <p className="text-slate-600 text-sm max-w-lg mx-auto">
          Ingresa tu número de folio (ej. <strong>TS-2026-0842</strong>) o número de WhatsApp para conocer el estado actual de tus refacciones.
        </p>
      </div>

      {/* Buscador */}
      <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Número de folio (ej: TS-2026-0842)..."
            className="w-full text-sm bg-white border border-slate-300 rounded-xl py-3 pl-4 pr-10 outline-none focus:border-tsigo-red font-mono uppercase shadow-sm"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
        </div>
        <button
          type="submit"
          className="bg-tsigo-red hover:bg-tsigo-darkred text-white font-bold text-xs px-6 py-3 rounded-xl shadow transition-colors"
        >
          Consultar
        </button>
      </form>

      {/* Resultado */}
      {currentOrder ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-8 shadow-sm">
          {/* Encabezado Pedido */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div>
              <div className="text-xs text-slate-500 font-semibold">Folio de Pedido:</div>
              <div className="text-2xl font-black text-slate-900 font-mono">
                #{currentOrder.orderNumber}
              </div>
              <div className="text-xs text-slate-400 mt-1" suppressHydrationWarning>
                Registrado el:{' '}
                {new Date(currentOrder.createdAt).toLocaleDateString('es-MX', {
                  timeZone: 'America/Merida',
                })}{' '}
                a las{' '}
                {new Date(currentOrder.createdAt).toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'America/Merida',
                })}
              </div>
            </div>

            <div className="flex flex-col sm:items-end">
              <span className="text-xs text-slate-500 font-semibold">Estado actual:</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-800 uppercase mt-1">
                <Clock className="w-3.5 h-3.5" /> {currentOrder.status.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Stepper Visual de Estados */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Línea de tiempo de entrega:
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {STATUS_STEPS.map((step, idx) => {
                const statusState = getStepStatus(step.key, currentOrder.status);
                const isCompleted = statusState === 'completed';
                const isCurrent = statusState === 'current';

                return (
                  <div
                    key={step.key}
                    className={`p-4 rounded-xl border transition-all ${
                      isCurrent
                        ? 'border-tsigo-red bg-red-50/50 shadow-sm ring-1 ring-tsigo-red/30'
                        : isCompleted
                        ? 'border-green-200 bg-green-50/40 text-slate-700'
                        : 'border-slate-100 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold">Paso {idx + 1}</span>
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      ) : isCurrent ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-tsigo-red animate-ping" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-300" />
                      )}
                    </div>
                    <div className={`text-xs font-bold ${isCurrent ? 'text-tsigo-red' : 'text-slate-800'}`}>
                      {step.label}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{step.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detalles del Pedido y Entrega */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100 text-xs">
            {/* Productos */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-800 text-sm">Refacciones en el Pedido:</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {currentOrder.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex justify-between items-center bg-white">
                    <div>
                      <div className="font-bold text-slate-800">{item.title}</div>
                      <div className="text-slate-500 font-mono text-[11px]">
                        SKU: {item.sku} | Cantidad: {item.quantity}
                      </div>
                    </div>
                    <div className="font-bold text-slate-900">${item.subtotal.toFixed(2)} MXN</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Datos de Entrega */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="font-bold text-slate-800 text-sm">Información de Entrega:</h4>
              <div className="space-y-1.5 text-slate-600">
                <div>
                  <strong>Cliente:</strong> {currentOrder.customerName}
                </div>
                <div>
                  <strong>Teléfono:</strong> {currentOrder.customerPhone}
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <strong>Modalidad:</strong>{' '}
                  {currentOrder.deliveryType === 'store_pickup'
                    ? 'Recolección en Tienda Mérida'
                    : 'Entrega a Domicilio'}
                </div>
                {currentOrder.shippingAddress && (
                  <div>
                    <strong>Dirección:</strong> {currentOrder.shippingAddress}
                  </div>
                )}
                {currentOrder.couponCode && (
                  <div className="text-green-700 font-semibold">
                    Cupón aplicado: {currentOrder.couponCode} (-${currentOrder.discountAmount} MXN)
                  </div>
                )}
                <div className="pt-2 text-sm font-black text-slate-900 flex justify-between">
                  <span>Total Pedido:</span>
                  <span className="text-tsigo-red">${currentOrder.totalAmount.toFixed(2)} MXN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        searched && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No encontramos ningún pedido con ese folio</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Verifica que el número coincida con el resumen enviado a tu WhatsApp o consulta a nuestro Asesor Virtual.
            </p>
          </div>
        )
      )}
    </div>
  );
}

export default PedidosPage;
