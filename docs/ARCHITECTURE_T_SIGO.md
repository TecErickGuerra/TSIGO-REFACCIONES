# 🏛️ Documento de Arquitectura Técnica - T-SIGO

**Proyecto:** Plataforma Digital T-SIGO Refacciones  
**Autor:** Agente `architect-planner`  
**Versión:** 1.1.0  
**Fecha:** Septiembre 2026  

---

## 1. Stack Tecnológico Seleccionado

| Capa | Tecnología | Justificación |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router, React 19 / TypeScript)** | SSR para SEO en catálogo de refacciones, velocidad de carga y soporte de componentes de servidor. |
| **Estilos & UI** | **Tailwind CSS + Lucide Icons** | Diseño visual ágil, moderno, mobile-first inspirado en navegación tipo e-commerce líder (Petco). |
| **Base de Datos & Auth** | **Firebase (Firestore, Auth, Storage)** | Persistencia en tiempo real, autenticación segura gestionada (sin contraseñas planas) y almacenamiento de imágenes de piezas. |
| **Chatbot Asesor IA** | **Gemini API / Vercel AI SDK** | Motor conversacional ligero para responder dudas de compatibilidad y derivar a WhatsApp. |
| **Gráficas y KPIs** | **Recharts** | Visualización de ventas, productos más vendidos y métricas en el panel administrativo. |

---

## 2. Esquema de Colecciones en Firestore

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "gestiona_o_compra"
    BRANCHES ||--o{ PRODUCTS : "disponibilidad"
    BRANCHES ||--o{ USERS : "sucursal_asignada"
    CATEGORIES ||--o{ PRODUCTS : "clasifica"
    PRODUCTS ||--o{ ORDER_ITEMS : "incluye"
    ORDERS ||--|{ ORDER_ITEMS : "contiene"
    COUPONS ||--o{ ORDERS : "aplica_en"
```

### 1. `users` (Usuarios y Roles RBAC)
Documento: `users/{userId}`
```typescript
type UserRole = 
  | 'cliente'
  | 'cajero_vendedor'
  | 'encargado_almacen'
  | 'supervisor'
  | 'repartidor'
  | 'admin_general'
  | 'mecanico'; // Fase 2

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  role: UserRole;
  assignedBranchId?: string;       // ID de sucursal en Mérida (para cajeros, almacén y supervisores)
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}
```

### 2. `products` (Catálogo de Refacciones)
```typescript
interface Product {
  id: string;
  sku: string;                    // Código de parte único (ej. "FLT-0042")
  title: string;                  // "Filtro de Aceite Sintético PH6607"
  brand: string;                  // "Fram", "Gates", "Luk", "Gonher"
  category: string;               // "filtros", "embrague", "bandas", etc.
  description: string;
  price: number;
  salePrice?: number;             // Precio promocional con descuento
  stockTotal: number;
  stockByBranch: { [branchId: string]: number }; // Inventario por sucursal Mérida
  isAvailable: boolean;
  images: string[];
  compatibilityNotes?: string;    // "Compatible con Nissan March 2012-2020 1.6L"
  createdAt: string;
}
```

### 3. `branches` (Sucursales T-SIGO Mérida)
```typescript
interface Branch {
  id: string;
  name: string;                   // "Sucursal Mérida Centro", "Sucursal Altabrisa", "Sucursal Caucel"
  address: string;
  phone: string;
  schedule: string;               // "Lunes a Viernes 8:00 AM - 6:30 PM, Sábados 8:00 AM - 2:00 PM"
  coordinates: { lat: number; lng: number };
  services: string[];             // ["Venta de mostrador", "Instalación express", "Entrega a domicilio"]
}
```

### 4. `coupons` (Cuponera T-SIGO)
```typescript
interface Coupon {
  id: string;
  code: string;                   // "TSIGO10", "REFACCIONESMÉRIDA"
  discountType: "percentage" | "fixed";
  discountValue: number;          // 10 (% o MXN)
  minOrderAmount: number;
  validUntil: string;             // ISO Date
  isActive: boolean;
  usageCount: number;
}
```

### 5. `orders` (Pedidos de Refacciones)
```typescript
type OrderStatus = 
  | 'recibido'
  | 'en_preparacion'
  | 'listo_recoleccion'
  | 'en_ruta'
  | 'completado'
  | 'cancelado';

interface Order {
  id: string;
  orderNumber: string;            // "#TS-2026-0001"
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryType: 'store_pickup' | 'home_delivery';
  pickupBranchId?: string;
  shippingAddress?: string;
  assignedDeliveryUserId?: string; // ID del repartidor asignado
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
  updatedAt: string;
}
```

---

## 3. Matriz de Control de Acceso por Rutas (Next.js Middleware)

```text
/                              -> Público (Todos)
/catalogo                      -> Público (Todos)
/cuponera                      -> Público (Todos)
/sucursales                    -> Público (Todos)
/carrito y /checkout           -> Público / Cliente autenticado
/cuenta                        -> Cliente autenticado (solo sus propios datos)
/panel/pos                     -> 'cajero_vendedor', 'supervisor', 'admin_general'
/panel/almacen                 -> 'encargado_almacen', 'supervisor', 'admin_general'
/panel/reparto                 -> 'repartidor', 'admin_general'
/panel/supervisor              -> 'supervisor', 'admin_general'
/panel/admin                   -> Exclusivo 'admin_general'
```

---

## 4. Principio de Cero Fuga de Credenciales y Seguridad
- **Autenticación Delegada:** Las credenciales y contraseñas son procesadas exclusivamente por Firebase Auth con tokens JWT. Nunca se exponen contraseñas en Firestore ni en interfaces administrativas.
- **Custom Claims:** Los roles se inyectan en el token de autenticación para que el middleware de Next.js y las reglas de seguridad de Firestore verifiquen permisos en milisegundos sin consultas redundantes.
