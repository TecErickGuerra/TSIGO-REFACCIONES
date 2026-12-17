'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Branch, OrderStatus, Product, ServiceAppointment, UserRole, WorkOrder, WorkOrderStatus } from '@/types';
import {
  subscribeProducts,
  subscribeBranches,
  seedInitialCatalog,
  updateProductStock,
  createCatalogProduct,
} from '@/lib/catalogService';
import {
  subscribeOrders,
  updateOrderStatusInFirestore,
} from '@/lib/orderService';
import {
  seedInitialWorkshop,
  subscribeAppointments,
  subscribeWorkOrders,
  toggleWorkOrderServiceInFirestore,
  updateWorkOrderStatusInFirestore,
  uploadWorkOrderEvidencePhoto,
  createWorkOrder,
} from '@/lib/workshopService';
import { isStaffRole } from '@/lib/rbac';
import { isFirebaseConfigured } from '@/lib/firebase';
import {
  MOCK_PRODUCTS,
  MOCK_ORDERS,
  MOCK_BRANCHES,
  MOCK_WORK_ORDERS,
  MOCK_MECHANICS,
  MOCK_APPOINTMENTS,
} from '@/lib/mockData';
import {
  ShieldCheck,
  TrendingUp,
  Package,
  Truck,
  Users,
  Store,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Wrench,
  Calendar,
  Camera,
  Plus,
  Car,
} from 'lucide-react';

function PanelPage() {
  const { currentUser, currentRole, setRole } = useAuth();
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [branches, setBranches] = useState<Branch[]>(MOCK_BRANCHES);
  const [catalogSource, setCatalogSource] = useState<'firestore' | 'mock'>('mock');
  const [selectedStockBranch, setSelectedStockBranch] = useState<string>('merida-centro');
  const [syncMessage, setSyncMessage] = useState<string>('');
  const [syncing, setSyncing] = useState<boolean>(false);
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [appointments, setAppointments] = useState<ServiceAppointment[]>(MOCK_APPOINTMENTS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(MOCK_WORK_ORDERS);
  const [workshopSource, setWorkshopSource] = useState<'firestore' | 'mock'>('mock');
  const [workshopMessage, setWorkshopMessage] = useState<string>('');
  const [uploadingWoId, setUploadingWoId] = useState<string | null>(null);
  const [selectedMechanicFilter, setSelectedMechanicFilter] = useState<string>('all');

  const [showReceptionForm, setShowReceptionForm] = useState(false);
  const [recCustomer, setRecCustomer] = useState('');
  const [recPhone, setRecPhone] = useState('');
  const [recBrand, setRecBrand] = useState('');
  const [recModel, setRecModel] = useState('');
  const [recPlates, setRecPlates] = useState('');
  const [recService, setRecService] = useState('Servicio de Afinación Mayor');

  const handleCreateWorkOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const folio = `ORD-TL-${Math.floor(100 + Math.random() * 900)}`;
    try {
      const created = await createWorkOrder({
        orderFolio: folio,
        customerName: recCustomer.trim(),
        customerPhone: recPhone.trim(),
        vehicle: {
          brand: recBrand.trim(),
          model: recModel.trim(),
          year: new Date().getFullYear(),
          plates: recPlates.trim().toUpperCase(),
          mileageKm: 50000,
        },
        branchId: 'merida-centro',
        status: 'recepcion',
        initialChecklist: {
          scratchesOrDents: false,
          fuelLevel: '1/2',
          valuableObjectsReported: false,
          dashboardWarningLights: [],
          notes: '',
        },
        services: [
          {
            serviceId: 'srv-general',
            title: recService,
            laborCost: 850,
            completed: false,
          }
        ],
        partsInstalled: [],
        totalLaborCost: 850,
        totalPartsCost: 0,
        grandTotal: 850,
        warrantyDays: 30,
        evidencePhotos: [],
        createdAt: new Date().toISOString(),
        estimatedDeliveryDate: new Date().toISOString().slice(0, 10),
      });
      setWorkOrders((prev) => [created, ...prev]);
      setWorkshopMessage(`Orden #${folio} registrada en Firestore.`);
      setShowReceptionForm(false);
      setRecCustomer('');
      setRecPhone('');
      setRecBrand('');
      setRecModel('');
      setRecPlates('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al registrar ingreso.';
      setWorkshopMessage(msg);
    }
  };

  useEffect(() => {
    const staff = isStaffRole(currentRole);
    const unsubProducts = subscribeProducts((items, source) => {
      setProducts(items);
      setCatalogSource(source);
    });
    const unsubBranches = subscribeBranches((items) => setBranches(items));
    const unsubOrders = subscribeOrders(
      { isStaff: staff, userUid: currentUser?.uid },
      (items) => setOrders(items)
    );
    const unsubAppointments = subscribeAppointments(
      { isStaff: staff, userUid: currentUser?.uid },
      (items) => setAppointments(items)
    );
    const unsubWorkOrders = subscribeWorkOrders(
      { isStaff: staff, userUid: currentUser?.uid },
      (items, source) => {
        setWorkOrders(items);
        setWorkshopSource(source);
      }
    );
    return () => {
      unsubProducts();
      unsubBranches();
      unsubOrders();
      unsubAppointments();
      unsubWorkOrders();
    };
  }, [currentRole, currentUser?.uid]);

  const handleSeedCatalog = async () => {
    setSyncing(true);
    setSyncMessage('');
    try {
      const { productsAdded, branchesAdded } = await seedInitialCatalog();
      setSyncMessage(
        `Firestore sincronizado: ${productsAdded} refacciones y ${branchesAdded} sucursales cargadas.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'No se pudo sincronizar con Firestore.';
      setSyncMessage(`Error: ${msg}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleAdjustStock = async (product: Product, delta: number) => {
    if (catalogSource === 'firestore' && isFirebaseConfigured) {
      try {
        await updateProductStock(product, selectedStockBranch, delta);
        return;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Permiso denegado o error en Firestore.';
        setSyncMessage(`Error al actualizar stock: ${msg}`);
        return;
      }
    }

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== product.id) return p;
        const current = p.stockByBranch[selectedStockBranch] ?? 0;
        const nextBranch = Math.max(0, current + delta);
        const nextMap = { ...p.stockByBranch, [selectedStockBranch]: nextBranch };
        const nextTotal = Object.values(nextMap).reduce((s, v) => s + v, 0);
        return { ...p, stockByBranch: nextMap, stockTotal: nextTotal, isAvailable: nextTotal > 0 };
      })
    );
  };

  // estados de handleCreateProduct
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [newSku, setNewSku] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategory, setNewCategory] = useState<
    'filtros' | 'embrague' | 'bandas' | 'lubricantes' | 'frenos' | 'suspension'
  >('filtros');
  const [newPrice, setNewPrice] = useState('');
  const [newStockCentro, setNewStockCentro] = useState('10');

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const stockNum = Math.max(0, Number(newStockCentro) || 0);
    try {
      await createCatalogProduct({
        sku: newSku.trim().toUpperCase(),
        title: newTitle.trim(),
        brand: newBrand.trim(),
        category: newCategory,
        description: `${newTitle.trim()} marca ${newBrand.trim()}`,
        price: Number(newPrice) || 0,
        stockTotal: stockNum,
        stockByBranch: {
          'merida-centro': stockNum,
          'merida-altabrisa': 0,
          'merida-caucel': 0,
        },
        isAvailable: stockNum > 0,
        images: ['https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600'],
        compatibility: ['Universal / Consultar asesor'],
      });
      setSyncMessage(`Refacción ${newSku.toUpperCase()} agregada a Firestore.`);
      setShowNewProductForm(false);
      setNewSku('');
      setNewTitle('');
      setNewBrand('');
      setNewPrice('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al crear refacción.';
      setSyncMessage(msg);
    }
  };

  // Métricas en tiempo real para Supervisor y Admin General
  const activeOrders = orders.filter((o) => o.status !== 'cancelado');
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalTickets = activeOrders.length;
  const avgTicket = totalTickets > 0 ? totalRevenue / totalTickets : 0;
  const totalUnitsSold = activeOrders.reduce(
    (sum, o) => sum + o.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );
  const getBranchSales = (branchId: string) =>
    activeOrders
      .filter((o) => (o.pickupBranchId || 'merida-centro') === branchId)
      .reduce((sum, o) => sum + o.totalAmount, 0);
  const topBranch = branches.reduce(
    (best, b) => (getBranchSales(b.id) > getBranchSales(best.id) ? b : best),
    branches[0]
  );

  // Actualización de estado en pedidos
  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    try {
      await updateOrderStatusInFirestore(orderId, newStatus);
    } catch {
      // Si el pedido era mock o aún no está en Firestore, se mantiene actualizado en UI
    }
  };

  // Actualización de estado en órdenes de taller
  const updateWorkOrderStatus = async (orderId: string, newStatus: WorkOrderStatus) => {
    setWorkOrders((prev) =>
      prev.map((wo) => (wo.id === orderId ? { ...wo, status: newStatus } : wo))
    );
    try {
      await updateWorkOrderStatusInFirestore(orderId, newStatus);
    } catch {
      // Mantiene estado local si es mock
    }
  };

  const handleSeedWorkshop = async () => {
    setWorkshopMessage('');
    try {
      const { appointmentsAdded, workOrdersAdded } = await seedInitialWorkshop();
      setWorkshopMessage(
        `Taller sincronizado: ${appointmentsAdded} citas y ${workOrdersAdded} órdenes cargadas.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'No se pudo sincronizar el taller.';
      setWorkshopMessage(`Error: ${msg}`);
    }
  };

  const handleToggleService = async (wo: WorkOrder, serviceIndex: number) => {
    setWorkOrders((prev) =>
      prev.map((item) =>
        item.id !== wo.id
          ? item
          : {
            ...item,
            services: item.services.map((s, idx) =>
              idx === serviceIndex ? { ...s, completed: !s.completed } : s
            ),
          }
      )
    );
    try {
      await toggleWorkOrderServiceInFirestore(wo, serviceIndex);
    } catch {
      // Mantiene cambio local si es mock
    }
  };

  const handleUploadEvidence = async (wo: WorkOrder, file?: File) => {
    if (!file) return;
    setUploadingWoId(wo.id);
    setWorkshopMessage('');
    try {
      const url = await uploadWorkOrderEvidencePhoto(wo, file);
      setWorkOrders((prev) =>
        prev.map((item) =>
          item.id === wo.id
            ? { ...item, evidencePhotos: [...(item.evidencePhotos || []), url] }
            : item
        )
      );
      setWorkshopMessage(`Foto subida al expediente #${wo.orderFolio}.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo subir la foto. Verifica Firebase Storage en Console.';
      setWorkshopMessage(`Error al subir foto: ${msg}`);
    } finally {
      setUploadingWoId(null);
    }
  };

  const roleTabs: { role: UserRole; title: string; desc: string }[] = [
    { role: 'cajero_vendedor', title: 'Cajero / POS', desc: 'Ventas mostrador y Click & Collect' },
    { role: 'encargado_almacen', title: 'Almacén / Stock', desc: 'Surtido, entradas y mermas' },
    { role: 'repartidor', title: 'Repartidor Mérida', desc: 'Rutas de entrega a domicilio' },
    { role: 'jefe_taller', title: 'Jefe de Taller', desc: 'Bahías, recepción y expedientes' },
    { role: 'mecanico', title: 'Mecánico', desc: 'Órdenes asignadas y evidencia' },
    { role: 'supervisor', title: 'Supervisor', desc: 'Caja, metas y métricas de sucursal' },
    { role: 'admin_general', title: 'Admin General', desc: 'Control global multi-sucursal y finanzas' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header Panel */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-tsigo-red/20 text-red-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-tsigo-red" /> Backoffice Operativo T-SIGO (Fase 1 & Fase 2)
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Panel de Control por Roles (RBAC)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Control integral de refaccionaria, almacenes en Mérida, logística de reparto y ERP operativo de taller mecánico con bahías de servicio.
          </p>
        </div>

        {/* Simulador de Rol Rápido */}
        <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-2xl space-y-2">
          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
            Prueba de Roles (Haz clic para alternar vista):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {roleTabs.map((tab) => (
              <button
                key={tab.role}
                onClick={() => setRole(tab.role)}
                className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${currentRole === tab.role
                  ? 'bg-tsigo-red text-white shadow-md'
                  : 'bg-slate-700/80 hover:bg-slate-700 text-slate-300'
                  }`}
              >
                {tab.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1. VISTA: CAJERO / VENDEDOR DE MOSTRADOR */}
      {currentRole === 'cajero_vendedor' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Pedidos por Cobrar / Entregar</span>
              <div className="text-2xl font-black text-slate-900">3 pedidos</div>
              <div className="text-[11px] text-blue-600">Recolección en sucursal Centro</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Ventas Mostrador Hoy</span>
              <div className="text-2xl font-black text-slate-900">$18,450.00 MXN</div>
              <div className="text-[11px] text-green-600">14 tickets emitidos</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Consultas WhatsApp / Chat</span>
              <div className="text-2xl font-black text-slate-900">8 activas</div>
              <div className="text-[11px] text-amber-600">Derivadas del Asesor Virtual</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-slate-900 text-base flex items-center justify-between">
              <span>Pedidos Web para Entrega en Mostrador</span>
              <span className="text-xs font-normal text-slate-500">Mérida Centro</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase">
                    <th className="py-2.5">Folio</th>
                    <th>Cliente</th>
                    <th>Refacciones</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="py-3 font-mono font-bold text-slate-900">#{o.orderNumber}</td>
                      <td>
                        <div className="font-semibold text-slate-800">{o.customerName}</div>
                        <div className="text-slate-400 text-[11px]">{o.customerPhone}</div>
                      </td>
                      <td>{o.items.map((i) => `${i.quantity}x ${i.title}`).join(', ')}</td>
                      <td className="font-bold text-slate-900">${o.totalAmount.toFixed(2)}</td>
                      <td>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                          {o.status}
                        </span>
                      </td>
                      <td>
                        {o.status !== 'completado' ? (
                          <button
                            onClick={() => updateOrderStatus(o.id, 'completado')}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                          >
                            Entregar y Cobrar
                          </button>
                        ) : (
                          <span className="text-green-600 font-bold flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Entregado
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. VISTA: ENCARGADO DE ALMACÉN / INVENTARIO */}
      {currentRole === 'encargado_almacen' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 space-y-1">
              <span className="text-xs font-bold text-amber-800 uppercase flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Alertas de Stock Crítico
              </span>
              <div className="text-2xl font-black text-amber-900">
                {products.filter((p) => p.stockTotal <= 5).length} productos
              </div>
              <div className="text-[11px] text-amber-700">Existencias menores al mínimo en Mérida</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Pedidos por Surtir (Picking)</span>
              <div className="text-2xl font-black text-slate-900">5 pedidos</div>
              <div className="text-[11px] text-blue-600">Revisión de lote y empaque</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Traspasos entre Sucursales</span>
              <div className="text-2xl font-black text-slate-900">2 en tránsito</div>
              <div className="text-[11px] text-slate-500">De Matriz Centro ➔ Caucel</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Control de Existencias por Sucursal
                </h3>
                <p className="text-[11px] text-slate-500">
                  Origen actual:{' '}
                  <strong className={catalogSource === 'firestore' ? 'text-emerald-600' : 'text-amber-600'}>
                    {catalogSource === 'firestore' ? 'Firestore en tiempo real' : 'Datos locales (Mock)'}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedStockBranch}
                  onChange={(e) => setNewCategory(e.target.value as typeof newCategory)}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 font-semibold text-slate-700"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      Ajustar en: {b.name}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleSeedCatalog}
                  disabled={syncing || !isFirebaseConfigured}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                >
                  {syncing ? 'Sincronizando...' : 'Cargar Catálogo a Firestore'}
                </button>

                // botón de formulario de vista encargado_almacen
                <button
                  onClick={() => setShowNewProductForm(!showNewProductForm)}
                  className="bg-tsigo-red hover:bg-tsigo-darkred text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                >
                  {showNewProductForm ? 'Cancelar' : '+ Nueva Refacción'}
                </button>

              </div>
            </div>

            {syncMessage && (
              <div className="text-xs bg-slate-100 border border-slate-200 text-slate-800 px-3 py-2 rounded-xl">
                {syncMessage}
              </div>
            )}

            {showNewProductForm && (
              <form onSubmit={handleCreateProduct} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <input required placeholder="SKU (ej.FIL-999)" value={newSku} onChange={(e) => setNewSku(e.target.value)} className="border rounded-lg px-3 py-2 bg-white" />
                <input required placeholder="Nombre de la refacción" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="border rounded-lg px-3 py-2 bg-white" />
                <input required placeholder="Marca (ej. Bosch)" value={newBrand} onChange={(e) => setNewBrand(e.target.value)} className="border rounded-lg px-3 py-2 bg-white" />
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as any)} className="border rounded-lg px-3 py-2 bg-white">
                  <option value="filros">Filtros</option>
                  <option value="embrague">Embrague</option>
                  <option value="bandas">Bandas</option>
                  <option value="lubricantes">Lubricantes</option>
                  <option value="frenos"> Frenos</option>
                  <option value="suspension">Suspensión</option>
                </select>
                <input required type="number" min="1" placeholder="Precio MXN" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className="border rounded-lg px-3 py-2 bg-white" />
                <input required type="number" min="0" placeholder="Stock inicial Centro" value={newStockCentro} onChange={(e) => setNewStockCentro(e.target.value)} className="border rounded-lg px-3 py-2 bg-white" />
                <button type="submit" className="sm:col-span-3 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 roundd-lg">
                  Guardar Refacción en Firestore
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase">
                    <th className="py-2.5">SKU / Marca</th>
                    <th>Refacción</th>
                    <th>Centro</th>
                    <th>Altabrisa</th>
                    <th>Caucel</th>
                    <th>Total</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-slate-50">
                      <td className="py-3 font-mono font-bold text-slate-800">
                        {prod.sku}
                        <span className="block text-[10px] text-slate-400 font-sans font-normal">
                          {prod.brand}
                        </span>
                      </td>
                      <td className="font-semibold text-slate-900">{prod.title}</td>
                      <td className="font-bold text-slate-700">{prod.stockByBranch['merida-centro'] ?? 0} pzas</td>
                      <td className="font-bold text-slate-700">{prod.stockByBranch['merida-altabrisa'] ?? 0} pzas</td>
                      <td className="font-bold text-slate-700">
                        <span
                          className={
                            (prod.stockByBranch['merida-caucel'] ?? 0) === 0
                              ? 'text-red-600 font-black'
                              : 'text-slate-700'
                          }
                        >
                          {prod.stockByBranch['merida-caucel'] ?? 0} pzas
                        </span>
                      </td>
                      <td className="font-black text-slate-900">{prod.stockTotal}</td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleAdjustStock(prod, 5)}
                            className="bg-slate-900 hover:bg-tsigo-red text-white text-[11px] font-bold px-2.5 py-1 rounded-lg"
                          >
                            +5 Stock
                          </button>
                          <button
                            onClick={() => handleAdjustStock(prod, -1)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold px-2 py-1 rounded-lg"
                          >
                            -1
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. VISTA: REPARTIDOR MÉRIDA */}
      {currentRole === 'repartidor' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase">Hoja de Ruta del Día</span>
              <h3 className="text-xl font-black text-emerald-950">2 entregas asignadas en Mérida</h3>
              <p className="text-xs text-emerald-700">Ruta: Altabrisa ➔ Francisco de Montejo ➔ Centro</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black">
              <Truck className="w-6 h-6" />
            </div>
          </div>

          <div className="space-y-4">
            {orders
              .filter((o) => o.deliveryType === 'home_delivery')
              .map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-sm text-slate-900">
                      #{order.orderNumber}
                    </span>
                    <span className="text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full uppercase">
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-slate-900 text-sm">{order.customerName}</div>
                    <div className="text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-tsigo-red" />
                      <span>{order.shippingAddress}</span>
                    </div>
                    <div className="text-slate-500">Teléfono: {order.customerPhone}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                    <a
                      href={`https://wa.me/${order.customerPhone}?text=${encodeURIComponent(
                        `Hola ${order.customerName}, soy tu repartidor de T-SIGO. Ya voy en camino con tus refacciones.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-2 rounded-xl flex items-center gap-1"
                    >
                      Avisar por WhatsApp
                    </a>

                    {order.status !== 'completado' ? (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'completado')}
                        className="bg-slate-900 hover:bg-tsigo-red text-white font-bold px-4 py-2 rounded-xl"
                      >
                        Confirmar Entregado ✓
                      </button>
                    ) : (
                      <span className="text-green-600 font-black">Entrega Completada</span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 4. VISTA: JEFE DE TALLER (FASE 2) */}
      {currentRole === 'jefe_taller' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Métricas Operativas de Taller */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Unidades en Patio</span>
              <div className="text-2xl font-black text-slate-900">4 vehículos</div>
              <div className="text-[11px] text-blue-600">2 en bahía activa</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Citas Hoy en Mérida</span>
              <div className="text-2xl font-black text-slate-900">{appointments.length} citas</div>
              <div className="text-[11px] text-green-600">100% confirmadas</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Mecánicos Activos</span>
              <div className="text-2xl font-black text-slate-900">{MOCK_MECHANICS.length} técnicos</div>
              <div className="text-[11px] text-slate-500">Capacidad al 80%</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Tiempo Prom. Servicio</span>
              <div className="text-2xl font-black text-slate-900">2.8 horas</div>
              <div className="text-[11px] text-green-600">Dentro de la meta</div>
            </div>
          </div>

          {/* Tablero Kanban de Órdenes de Taller */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-tsigo-red" />
                  <span>Tablero Operativo de Bahías (Órdenes Activas)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Gestión integral de expedientes, asignación a mecánicos y estatus de servicio ({' '}
                  <strong className={workshopSource === 'firestore' ? 'text-emerald-600' : 'text-amber-600'}>
                    {workshopSource === 'firestore' ? 'Firestore en tiempo real' : 'Datos locales'}
                  </strong>
                  ).
                </p>
              </div>

              <div className="flex flex-wrap gap-2 self-start">
                <button
                  onClick={handleSeedWorkshop}
                  disabled={!isFirebaseConfigured}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow transition-colors"
                >
                  Cargar Órdenes a Firestore
                </button>
                <button
                  onClick={() =>
                    setShowReceptionForm(!showReceptionForm)
                  }
                  className="bg-tsigo-red hover:bg-tsigo-darkred text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Ingreso Unidad (Recepción)</span>
                </button>
              </div>
            </div>

            {workshopMessage && (
              <div className="text-xs bg-slate-100 border border-slate-200 text-slate-800 px-3 py-2 rounded-xl">
                {workshopMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workOrders.map((wo) => (
                <div
                  key={wo.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3 relative hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-slate-900">
                      #{wo.orderFolio}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase bg-blue-100 text-blue-800">
                      {wo.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {wo.vehicle.brand} {wo.vehicle.model} ({wo.vehicle.year})
                    </h4>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="font-mono bg-white px-1.5 py-0.5 rounded border text-[11px]">
                        Placas: {wo.vehicle.plates}
                      </span>
                      <span>Km: {wo.vehicle.mileageKm.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Cliente:</span>
                      <span className="font-semibold text-slate-800">{wo.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mecánico:</span>
                      <span className="font-bold text-tsigo-red">
                        {wo.assignedMechanicName || 'Sin asignar'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total presupuesto:</span>
                      <span className="font-black text-slate-900">${wo.grandTotal.toFixed(2)} MXN</span>
                    </div>
                  </div>

                  {/* Acciones de cambio de estado */}
                  <div className="pt-2 flex items-center justify-between gap-2 text-xs">
                    <select
                      value={wo.status}
                      onChange={(e) => updateWorkOrderStatus(wo.id, e.target.value as WorkOrderStatus)}
                      className="text-xs border border-slate-300 rounded-lg p-1.5 bg-white font-semibold outline-none focus:border-tsigo-red"
                    >
                      <option value="recepcion">Recepción</option>
                      <option value="diagnostico">Diagnóstico</option>
                      <option value="espera_refacciones">Espera Refacciones</option>
                      <option value="en_reparacion">En Reparación</option>
                      <option value="control_calidad">Control de Calidad</option>
                      <option value="listo_entrega">Listo para Entrega</option>
                      <option value="entregado">Entregado</option>
                    </select>

                    <button
                      onClick={() =>
                        alert(
                          `Expediente #${wo.orderFolio}:\n• Refacciones: ${wo.partsInstalled
                            .map((p) => p.title)
                            .join(', ')}\n• Checklist: Rayones=${wo.initialChecklist.scratchesOrDents ? 'Sí' : 'No'
                          }, Gasolina=${wo.initialChecklist.fuelLevel}`
                        )
                      }
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg"
                    >
                      Ver Expediente
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. VISTA: MECÁNICO DE TALLER (FASE 2) */}
      {currentRole === 'mecanico' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-slate-950 text-white p-6 rounded-2xl flex items-center justify-between shadow-lg">
            <div>
              <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                Trabajo Diario Asignado en Bahía
              </span>
              <h2 className="text-2xl font-black mt-1">Don Ricardo Chan (Mecánico Especialista)</h2>
              <p className="text-xs text-slate-400">Sucursal Mérida Centro • Bahía 1</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-tsigo-red text-white flex items-center justify-center font-black">
              <Wrench className="w-6 h-6" />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Mis Órdenes de Trabajo Activas:</h3>
            {workOrders.map((wo) => (
              <div
                key={wo.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-black bg-slate-100 px-2 py-1 rounded">
                      #{wo.orderFolio}
                    </span>
                    <h4 className="font-bold text-base text-slate-900">
                      {wo.vehicle.brand} {wo.vehicle.model} ({wo.vehicle.plates})
                    </h4>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 uppercase">
                    {wo.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Tareas del Mecánico */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                  <div className="font-bold text-slate-800">Servicios a realizar:</div>
                  {wo.services.map((s, idx) => (
                    <label key={idx} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={s.completed}
                        onChange={() => handleToggleService(wo, idx)}
                        className="rounded text-tsigo-red"
                      />
                      <span className="text-slate-700">{s.title}</span>
                    </label>
                  ))}

                  <div className="pt-2 font-bold text-slate-800">Refacciones solicitadas a almacén:</div>
                  <div className="text-slate-600">
                    {wo.partsInstalled.map((p, idx) => (
                      <div key={idx}>
                        • {p.quantity}x {p.title} (SKU: {p.sku})
                      </div>
                    ))}
                  </div>
                </div>

                {/* Evidencia fotográfica */}
                {wo.evidencePhotos && wo.evidencePhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {wo.evidencePhotos.map((url, idx) => (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        key={idx}
                        src={url}
                        alt={`Evidencia ${idx + 1}`}
                        className="w-16 h-16 object-cover rounded-xl border border-slate-200"
                      />
                    ))}
                  </div>
                )}

                {workshopMessage && (
                  <div className="text-xs bg-slate-100 border border-slate-200 text-slate-800 px-3 py-2 rounded-xl">
                    {workshopMessage}
                  </div>
                )}

                {/* Acciones del mecánico */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex gap-2">
                    <label className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer">
                      <Camera className="w-4 h-4 text-tsigo-red" />
                      <span>
                        {uploadingWoId === wo.id ? 'Subiendo foto...' : 'Subir Foto Evidencia'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingWoId === wo.id}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadEvidence(wo, file);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>

                    <button
                      onClick={() =>
                        alert('Solicitud enviada al encargado de almacén para surtir refacciones.')
                      }
                      className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold px-3 py-2 rounded-xl"
                    >
                      Pedir Piezas a Almacén
                    </button>
                  </div>

                  <button
                    onClick={() => updateWorkOrderStatus(wo.id, 'control_calidad')}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1"
                  >
                    <span>Pasar a Control de Calidad ✓</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. VISTA: SUPERVISOR DE SUCURSAL */}
      {currentRole === 'supervisor' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Corte de Caja Sucursal</span>
              <div className="text-2xl font-black text-slate-900">
                ${totalRevenue.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
              </div>
              <div className="text-[11px] text-green-600">Calculado en vivo desde pedidos</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Cumplimiento Meta Mes</span>
              <div className="text-2xl font-black text-slate-900">
                {Math.min(100, Math.round((totalRevenue / 50000) * 100))}%
              </div>
              <div className="text-[11px] text-blue-600">Meta base: $50,000 MXN</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Tickets Emitidos</span>
              <div className="text-2xl font-black text-slate-900">{totalTickets} ventas</div>
              <div className="text-[11px] text-slate-500">
                Ticket promedio: ${avgTicket.toLocaleString('es-MX', { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Devoluciones / Garantías</span>
              <div className="text-2xl font-black text-slate-900">1 pendiente</div>
              <div className="text-[11px] text-amber-600">Requiere tu autorización</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Supervisión de Turno y Autorizaciones</h3>
            <p className="text-xs text-slate-500">
              Como supervisor de sucursal tienes la facultad de autorizar reembolsos, descuentos por mayoreo a talleres mecánicos y validar el inventario en tienda.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800">Solicitud de Descuento 15% Taller Los Primos</div>
                <div className="text-[11px] text-slate-500">Venta de 3 kits de clutch LuK para flotilla de taxis</div>
              </div>
              <div className="flex gap-2">
                <button className="bg-green-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg">
                  Autorizar
                </button>
                <button className="bg-slate-200 text-slate-700 font-bold text-xs px-3 py-1.5 rounded-lg">
                  Rechazar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. VISTA: ADMIN GENERAL / DIRECCIÓN */}
      {currentRole === 'admin_general' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-950 text-white p-5 rounded-2xl space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Ingresos Totales (Mes)</span>
              <div className="text-2xl font-black text-white">
                ${totalRevenue.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
              </div>
              <div className="text-[11px] text-green-400">{totalTickets} pedidos activos en Firestore</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Refacciones Vendidas</span>
              <div className="text-2xl font-black text-slate-900">{totalUnitsSold} piezas</div>
              <div className="text-[11px] text-blue-600">{products.length} SKUs en catálogo</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Órdenes de Taller</span>
              <div className="text-2xl font-black text-slate-900">{workOrders.length} activas</div>
              <div className="text-[11px] text-slate-500">{appointments.length} citas registradas</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Sucursal Más Rentable</span>
              <div className="text-2xl font-black text-tsigo-red">{topBranch?.name || 'Mérida Centro'}</div>
              <div className="text-[11px] text-slate-500">
                ${getBranchSales(topBranch?.id || 'merida-centro').toLocaleString('es-MX')} MXN
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Desempeño Comercial por Sucursales en Mérida</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {branches.map((b) => {
                const sales = getBranchSales(b.id);
                const pct = totalRevenue > 0 ? Math.round((sales / totalRevenue) * 100) : 0;
                return (
                  <div key={b.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="font-bold text-slate-800 text-sm">{b.name}</div>
                    <div className="text-xs text-slate-500">{b.zone}</div>
                    <div className="pt-2 text-sm font-black text-slate-900">
                      Ventas: ${sales.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-tsigo-red h-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PanelPage;
