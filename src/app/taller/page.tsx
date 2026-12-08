'use client';

import React, { useEffect, useState } from 'react';
import {
  MOCK_WORKSHOP_SERVICES,
  MOCK_BRANCHES,
  MOCK_WORK_ORDERS,
} from '@/lib/mockData';
import { Branch, WorkOrder, ServiceAppointment, WorkOrderStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { isStaffRole } from '@/lib/rbac';
import { subscribeBranches } from '@/lib/catalogService';
import { persistAppointment, subscribeWorkOrders } from '@/lib/workshopService';
import {
  Wrench,
  Calendar,
  Clock,
  Car,
  CheckCircle2,
  AlertCircle,
  FileText,
  ShieldCheck,
  Camera,
  MapPin,
  Search,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';

const WORK_ORDER_STEPS: { key: WorkOrderStatus; label: string; desc: string }[] = [
  { key: 'recepcion', label: 'Recepción', desc: 'Ingreso e inventario' },
  { key: 'diagnostico', label: 'Diagnóstico', desc: 'Inspección técnica' },
  { key: 'espera_refacciones', label: 'Refacciones', desc: 'Surtido de almacén' },
  { key: 'en_reparacion', label: 'En Bahía', desc: 'Mecánico trabajando' },
  { key: 'control_calidad', label: 'Calidad', desc: 'Prueba de ruta' },
  { key: 'listo_entrega', label: 'Listo', desc: 'Esperando al cliente' },
  { key: 'entregado', label: 'Entregado', desc: 'Servicio concluido' },
];

function TallerClientPage() {
  const { currentUser, currentRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'agendar' | 'expediente'>('agendar');
  const [branches, setBranches] = useState<Branch[]>(MOCK_BRANCHES);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(MOCK_WORK_ORDERS);

  // Formulario de Cita
  const [brand, setBrand] = useState('Nissan');
  const [model, setModel] = useState('Versa');
  const [year, setYear] = useState('2019');
  const [plates, setPlates] = useState('YZC-412-D');
  const [selectedServiceId, setSelectedServiceId] = useState(MOCK_WORKSHOP_SERVICES[0].id);
  const [selectedBranchId, setSelectedBranchId] = useState('merida-centro');
  const [appointmentDate, setAppointmentDate] = useState('2026-09-30');
  const [timeSlot, setTimeSlot] = useState('09:00 AM');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState<ServiceAppointment | null>(null);

  // Consulta de Expediente Digital
  const [searchPlatesOrFolio, setSearchPlatesOrFolio] = useState('ORD-TL-801');
  const [foundWorkOrder, setFoundWorkOrder] = useState<WorkOrder | null>(MOCK_WORK_ORDERS[0]);
  const [searched, setSearched] = useState(true);

  useEffect(() => {
    const unsubBranches = subscribeBranches((items) => setBranches(items));
    const unsubWorkOrders = subscribeWorkOrders(
      { isStaff: isStaffRole(currentRole), userUid: currentUser?.uid },
      (items) => setWorkOrders(items)
    );
    return () => {
      unsubBranches();
      unsubWorkOrders();
    };
  }, [currentRole, currentUser?.uid]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !plates) {
      alert('Por favor completa tu nombre, teléfono y placas del vehículo.');
      return;
    }

    const service = MOCK_WORKSHOP_SERVICES.find((s) => s.id === selectedServiceId);
    const folio = `CIT-2026-${Math.floor(100 + Math.random() * 900)}`;

    const appointmentPayload = {
      appointmentFolio: folio,
      customerName,
      customerPhone,
      customerUid: currentUser?.uid,
      vehicle: {
        brand,
        model,
        year: Number(year),
        plates: plates.toUpperCase(),
        mileageKm: 75000,
      },
      serviceId: selectedServiceId,
      serviceTitle: service?.title || 'Servicio General',
      branchId: selectedBranchId,
      date: appointmentDate,
      timeSlot,
      notes,
      status: 'confirmada' as const,
      createdAt: new Date().toISOString(),
    };

    try {
      const saved = await persistAppointment(appointmentPayload);
      setBookingSuccess(saved);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'No se pudo guardar la cita.';
      alert(`Error al registrar la cita: ${msg}`);
      return;
    }

    // Preparar mensaje WhatsApp para el taller
    const branch = branches.find((b) => b.id === selectedBranchId);
    const waText = `👋 ¡Hola T-SIGO Taller! Acabo de agendar una cita de servicio en línea:

🔖 *Folio de Cita:* #${folio}
👤 *Cliente:* ${customerName} (Tel: ${customerPhone})
🚗 *Vehículo:* ${brand} ${model} ${year} (Placas: ${plates.toUpperCase()})
🔧 *Servicio:* ${service?.title}
📍 *Sucursal Taller:* ${branch?.name}
📅 *Fecha:* ${appointmentDate} a las ${timeSlot}
${notes ? `📝 *Detalles de la falla:* ${notes}\n` : ''}
¿Podrían confirmarme la recepción en bahía para esta fecha? ¡Gracias!`;

    const waUrl = `https://wa.me/${branch?.whatsapp || '529999234567'}?text=${encodeURIComponent(
      waText
    )}`;

    window.open(waUrl, '_blank');
  };

  const handleSearchOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const term = searchPlatesOrFolio.trim().toUpperCase();

    const allOrders = [...workOrders, ...MOCK_WORK_ORDERS];
    const found = allOrders.find(
      (wo) =>
        wo.orderFolio.toUpperCase() === term ||
        wo.vehicle.plates.toUpperCase() === term ||
        wo.customerPhone.includes(term)
    );

    setFoundWorkOrder(found || null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Encabezado */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 bg-tsigo-red/10 text-tsigo-red px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          <Wrench className="w-4 h-4 text-tsigo-red" /> T-SIGO Taller Mecánico & Bahías Mérida
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
          Servicio Mecánico, Citas y Expediente Digital
        </h1>
        <p className="text-slate-600 text-sm">
          Agenda tu mantenimiento o afinación con refacciones directas de almacén, garantía por escrito y seguimiento en tiempo real del trabajo en tu vehículo.
        </p>

        {/* Selector de Pestañas */}
        <div className="inline-flex p-1.5 bg-slate-200/80 rounded-2xl max-w-md w-full mt-4">
          <button
            onClick={() => setActiveTab('agendar')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'agendar'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4 text-tsigo-red" />
            <span>Agendar Cita en Taller</span>
          </button>
          <button
            onClick={() => setActiveTab('expediente')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'expediente'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Consultar mi Auto en Taller</span>
          </button>
        </div>
      </div>

      {/* PESTAÑA 1: AGENDAR CITA EN TALLER */}
      {activeTab === 'agendar' && (
        <div className="max-w-4xl mx-auto">
          {bookingSuccess ? (
            <div className="bg-white rounded-3xl border border-green-200 p-8 text-center space-y-4 shadow-xl">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <span className="text-xs font-bold text-green-700 uppercase tracking-wider">
                ¡Cita Confirmada con Éxito!
              </span>
              <h2 className="text-2xl font-black text-slate-900">
                Folio de Cita: #{bookingSuccess.appointmentFolio}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                Te esperamos el <strong>{bookingSuccess.date}</strong> a las{' '}
                <strong>{bookingSuccess.timeSlot}</strong> en nuestra sucursal{' '}
                <strong>{MOCK_BRANCHES.find((b) => b.id === bookingSuccess.branchId)?.name}</strong>.
              </p>
              <div className="p-4 bg-slate-50 rounded-2xl max-w-sm mx-auto text-xs text-left space-y-1 text-slate-700">
                <div>
                  <strong>Vehículo:</strong> {bookingSuccess.vehicle.brand}{' '}
                  {bookingSuccess.vehicle.model} ({bookingSuccess.vehicle.plates})
                </div>
                <div>
                  <strong>Servicio:</strong> {bookingSuccess.serviceTitle}
                </div>
                <div>
                  <strong>Cliente:</strong> {bookingSuccess.customerName}
                </div>
              </div>
              <button
                onClick={() => setBookingSuccess(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-3 rounded-xl"
              >
                Agendar otra cita
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleBookAppointment}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-8 shadow-sm"
            >
              {/* Paso 1: Datos del Vehículo */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="w-6 h-6 rounded-full bg-tsigo-red text-white flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Datos de tu Vehículo</h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Marca *</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="Ej. Nissan, Chevrolet"
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red focus:bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Modelo *</label>
                    <input
                      type="text"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="Ej. Versa, Aveo, Vento"
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red focus:bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Año *</label>
                    <input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="2018"
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red focus:bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Placas (Yucatán) *</label>
                    <input
                      type="text"
                      value={plates}
                      onChange={(e) => setPlates(e.target.value.toUpperCase())}
                      placeholder="YZA-123-B"
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red focus:bg-white font-mono uppercase"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Paso 2: Servicio Base */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="w-6 h-6 rounded-full bg-tsigo-red text-white flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Selecciona el Servicio Requerido</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {MOCK_WORKSHOP_SERVICES.map((srv) => {
                    const isSelected = selectedServiceId === srv.id;
                    return (
                      <button
                        type="button"
                        key={srv.id}
                        onClick={() => setSelectedServiceId(srv.id)}
                        className={`p-4 rounded-2xl border text-left transition-all space-y-2 ${
                          isSelected
                            ? 'border-tsigo-red bg-red-50/40 ring-2 ring-tsigo-red/20 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded">
                            {srv.category}
                          </span>
                          <span className="text-xs font-bold text-tsigo-red">
                            M.O: ${srv.baseLaborPrice} MXN
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs leading-snug">{srv.title}</h4>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                          {srv.description}
                        </p>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 pt-1">
                          <Clock className="w-3 h-3" /> Tiempo aprox: {srv.estimatedHours} hrs
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paso 3: Sucursal en Mérida y Horario */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="w-6 h-6 rounded-full bg-tsigo-red text-white flex items-center justify-center text-xs font-bold">
                    3
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Sucursal y Fecha de Cita</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Sucursal T-SIGO *</label>
                    <select
                      value={selectedBranchId}
                      onChange={(e) => setSelectedBranchId(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red"
                    >
                      {MOCK_BRANCHES.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.zone})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Fecha *</label>
                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Horario en Bahía *</label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red"
                    >
                      <option value="08:30 AM">08:30 AM</option>
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:30 AM">10:30 AM</option>
                      <option value="11:30 AM">11:30 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Paso 4: Datos de Contacto */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="w-6 h-6 rounded-full bg-tsigo-red text-white flex items-center justify-center text-xs font-bold">
                    4
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Datos del Propietario</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Nombre completo *</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Tu nombre completo"
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">WhatsApp para avisos *</label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="9991234567"
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-slate-600 block mb-1">
                      Síntomas o notas adicionales del auto (opcional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ej. Hace un rechinido al frenar, o testigo de batería parpadea..."
                      rows={2}
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-tsigo-red"
                    />
                  </div>
                </div>
              </div>

              {/* Botón de Envío */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  <span>Garantía de servicio y piezas originales T-SIGO</span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-bold text-xs sm:text-sm px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Confirmar Cita y Notificar por WhatsApp</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* PESTAÑA 2: EXPEDIENTE DIGITAL DEL AUTO EN TALLER */}
      {activeTab === 'expediente' && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Buscador de Orden */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">
              Ingresa el Folio de Orden o Placas de tu Auto:
            </h3>
            <form onSubmit={handleSearchOrder} className="flex gap-2">
              <input
                type="text"
                value={searchPlatesOrFolio}
                onChange={(e) => setSearchPlatesOrFolio(e.target.value)}
                placeholder="Ej. ORD-TL-801 o YZA-789-B..."
                className="flex-1 text-xs border border-slate-300 rounded-xl p-3 bg-slate-50 outline-none focus:border-tsigo-red font-mono uppercase"
              />
              <button
                type="submit"
                className="bg-tsigo-red hover:bg-tsigo-darkred text-white font-bold text-xs px-6 py-3 rounded-xl transition-colors"
              >
                Buscar Expediente
              </button>
            </form>
          </div>

          {/* Expediente Encontrado */}
          {foundWorkOrder ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-8 shadow-sm">
              {/* Cabecera del Auto */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
                <div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                    Expediente Digital de Unidad
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                    {foundWorkOrder.vehicle.brand} {foundWorkOrder.vehicle.model}{' '}
                    {foundWorkOrder.vehicle.year}
                    <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded border">
                      Placas: {foundWorkOrder.vehicle.plates}
                    </span>
                  </h2>
                  <div className="text-xs text-slate-500 mt-1">
                    Orden #{foundWorkOrder.orderFolio} | Mecánico asignado:{' '}
                    <strong>{foundWorkOrder.assignedMechanicName || 'En asignación'}</strong>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end">
                  <span className="text-xs text-slate-500">Estado del servicio:</span>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-tsigo-red text-white uppercase mt-1">
                    {foundWorkOrder.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Stepper de Avance en Taller */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Progreso en Bahía:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {WORK_ORDER_STEPS.map((st, i) => {
                    const isDone = i <= 3; // Simulado para orden en bahía
                    const isCurrent = st.key === foundWorkOrder.status;
                    return (
                      <div
                        key={st.key}
                        className={`p-2.5 rounded-xl border text-center text-xs transition-all ${
                          isCurrent
                            ? 'border-tsigo-red bg-red-50 text-tsigo-red font-bold ring-1 ring-tsigo-red/30'
                            : isDone
                            ? 'border-green-200 bg-green-50/50 text-slate-700'
                            : 'border-slate-100 bg-slate-50 text-slate-400'
                        }`}
                      >
                        <div className="text-[10px] text-slate-400">{i + 1}</div>
                        <div className="truncate font-semibold">{st.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Servicios y Refacciones Instaladas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs">
                {/* Trabajos realizados */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm">Servicios y Mano de Obra:</h4>
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {foundWorkOrder.services.map((srv, idx) => (
                      <div key={idx} className="p-3 flex justify-between items-center bg-white">
                        <span>{srv.title}</span>
                        <strong className="text-slate-900">${srv.laborCost.toFixed(2)} MXN</strong>
                      </div>
                    ))}
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm pt-2">
                    Refacciones T-SIGO Instaladas:
                  </h4>
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {foundWorkOrder.partsInstalled.map((p, idx) => (
                      <div key={idx} className="p-3 flex justify-between items-center bg-white">
                        <div>
                          <div>{p.title}</div>
                          <div className="text-[10px] text-slate-400 font-mono">SKU: {p.sku}</div>
                        </div>
                        <strong className="text-slate-900">${p.price.toFixed(2)} MXN</strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Evidencia Fotográfica y Garantía */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-tsigo-red" /> Evidencia de Piezas Reemplazadas:
                  </h4>
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-44">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={foundWorkOrder.evidencePhotos[0]}
                      alt="Evidencia fotográfica de taller"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4 bg-green-50 rounded-2xl border border-green-200 text-xs space-y-1">
                    <div className="font-bold text-green-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-green-700" /> Garantía de Taller por Escrito
                    </div>
                    <div className="text-green-800">
                      Este servicio cuenta con <strong>{foundWorkOrder.warrantyDays} días de garantía</strong> en refacciones y mano de obra en Mérida.
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between items-center text-sm font-black text-slate-900">
                    <span>Total de la Orden:</span>
                    <span className="text-tsigo-red">${foundWorkOrder.grandTotal.toFixed(2)} MXN</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            searched && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <h4 className="font-bold text-slate-800">No encontramos ninguna orden con ese criterio</h4>
                <p className="text-xs text-slate-500">
                  Verifica tu placa o consulta directamente a la recepción del taller.
                </p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default TallerClientPage;
