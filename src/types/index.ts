export type UserRole =
  | 'cliente'
  | 'cajero_vendedor'
  | 'encargado_almacen'
  | 'supervisor'
  | 'repartidor'
  | 'admin_general'
  | 'jefe_taller'
  | 'mecanico';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  role: UserRole;
  assignedBranchId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  brand: string;
  category: 'filtros' | 'embrague' | 'bandas' | 'lubricantes' | 'frenos' | 'suspension';
  description: string;
  price: number;
  salePrice?: number;
  stockTotal: number;
  stockByBranch: {
    [branchId: string]: number;
  };
  isAvailable: boolean;
  images: string[];
  compatibility: string[];
  oemNumber?: string;
  badge?: 'Más vendido' | 'Oferta' | 'Nuevo' | 'Garantía';
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  description: string;
  itemCount: number;
}

export interface Branch {
  id: string;
  name: string;
  zone: string;
  address: string;
  phone: string;
  whatsapp: string;
  schedule: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  services: string[];
  isMainWarehouse?: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  validUntil: string;
  isActive: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | 'recibido'
  | 'en_preparacion'
  | 'listo_recoleccion'
  | 'en_ruta'
  | 'completado'
  | 'cancelado';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryType: 'store_pickup' | 'home_delivery';
  pickupBranchId?: string;
  shippingAddress?: string;
  assignedDeliveryUserId?: string;
  items: {
    productId: string;
    sku: string;
    title: string;
    price: number;
    quantity: number;
    subtotal: number;
  }[];
  couponCode?: string;
  discountAmount: number;
  totalAmount: number;
  status: OrderStatus;
  contactMethodChosen: 'whatsapp' | 'phone' | 'email';
  createdAt: string;
}

// ==========================================
// TIPOS DE LA FASE 2: TALLER AUTOMOTRIZ ERP
// ==========================================

export type WorkOrderStatus =
  | 'recepcion'
  | 'diagnostico'
  | 'espera_refacciones'
  | 'en_reparacion'
  | 'control_calidad'
  | 'listo_entrega'
  | 'entregado';

export interface Vehicle {
  brand: string;
  model: string;
  year: number;
  plates: string;
  color?: string;
  vin?: string;
  mileageKm: number;
}

export interface WorkshopServiceBase {
  id: string;
  title: string;
  category: string;
  description: string;
  estimatedHours: number;
  baseLaborPrice: number;
}

export interface Mechanic {
  id: string;
  name: string;
  specialty: string;
  branchId: string;
  activeOrders: number;
  phone: string;
}

export interface ServiceAppointment {
  id: string;
  appointmentFolio: string;
  customerName: string;
  customerPhone: string;
  vehicle: Vehicle;
  serviceId: string;
  serviceTitle: string;
  branchId: string;
  date: string;
  timeSlot: string;
  notes?: string;
  status: 'agendada' | 'confirmada' | 'en_taller' | 'completada' | 'cancelada';
  createdAt: string;
}

export interface WorkOrder {
  id: string;
  orderFolio: string;
  appointmentId?: string;
  customerName: string;
  customerPhone: string;
  branchId: string;
  vehicle: Vehicle;
  assignedMechanicId?: string;
  assignedMechanicName?: string;
  status: WorkOrderStatus;
  initialChecklist: {
    fuelLevel: '1/4' | '1/2' | '3/4' | 'Lleno';
    scratchesOrDents: boolean;
    valuableObjectsReported: boolean;
    dashboardWarningLights: string[];
    notes: string;
  };
  services: {
    serviceId: string;
    title: string;
    laborCost: number;
    completed: boolean;
  }[];
  partsInstalled: {
    sku: string;
    title: string;
    quantity: number;
    price: number;
  }[];
  totalLaborCost: number;
  totalPartsCost: number;
  grandTotal: number;
  warrantyDays: number;
  evidencePhotos: string[];
  createdAt: string;
  estimatedDeliveryDate: string;
}
