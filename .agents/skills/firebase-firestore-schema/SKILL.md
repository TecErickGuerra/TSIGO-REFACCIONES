---
name: firebase-firestore-schema
description: Esquema de colecciones, interfaces TypeScript y reglas de seguridad para Firebase Firestore en el Catálogo WhatsApp.
---

# Esquema de Datos Firestore para Catálogo WhatsApp

Define el modelo de datos para Firestore optimizado para lectura rápida en catálogo y escritura atómica en checkout.

## 1. Colección `products` (Productos del Catálogo)
Documento: `products/{productId}`
```typescript
interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  isAvailable: boolean;
  orderIndex: number;
  createdAt: string; // ISO Timestamp o Firestore Timestamp
}
```

## 2. Colección `customers` (Clientes / Directorio CRM)
Documento: `customers/{customerId}` (el ID puede ser el número de teléfono sanitizado para evitar duplicados, ej: `525512345678`)
```typescript
interface Customer {
  id: string;              // Teléfono normalizado como clave primaria
  name: string;
  phone: string;
  lastAddress?: string;
  ordersCount: number;
  totalSpent: number;
  firstOrderAt: string;
  lastOrderAt: string;
}
```

## 3. Colección `orders` (Pedidos Realizados)
Documento: `orders/{orderId}`
```typescript
interface OrderItem {
  productId: string;
  title: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes?: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  whatsappSent: boolean;
  createdAt: string;
}
```

## 4. Reglas de Seguridad Básicas (Recomendación Inicial)
- `products`: Lectura pública (`allow read: if true;`), Escritura restringida al administrador/vendedor.
- `orders`: Creación permitida para nuevos pedidos (`allow create: if true;`), Lectura y actualización solo para el administrador.
- `customers`: Creación y actualización (upsert) en el checkout, Lectura restringida al administrador.
