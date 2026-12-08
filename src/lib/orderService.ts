import {
  collection,
  doc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { MOCK_COUPONS, MOCK_ORDERS } from '@/lib/mockData';
import { Coupon, Order, OrderStatus } from '@/types';

function sanitizePhoneId(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits || `guest-${Date.now()}`;
}

export interface CreateOrderInput extends Omit<Order, 'id'> {
  customerUid?: string;
}

export async function persistOrderAndCustomer(orderInput: CreateOrderInput): Promise<Order> {
  const orderId = `ord-${Date.now()}`;
  const orderRecord: Order & { customerUid?: string } = {
    ...orderInput,
    id: orderId,
  };

  if (isFirebaseConfigured) {
    // 1. Guardar pedido en Firestore (Regla de Oro: antes de abrir WhatsApp)
    const cleanOrder = Object.fromEntries(
      Object.entries(orderRecord).filter(([, v]) => v !== undefined)
    );
    await setDoc(doc(db, 'orders', orderId), cleanOrder);

    // 2. Upsert en directorio CRM de clientes
    const customerId = sanitizePhoneId(orderInput.customerPhone);
    const now = new Date().toISOString();
    await setDoc(
      doc(db, 'customers', customerId),
      {
        id: customerId,
        name: orderInput.customerName,
        phone: orderInput.customerPhone,
        lastAddress: orderInput.shippingAddress || orderInput.pickupBranchId || '',
        ordersCount: increment(1),
        totalSpent: increment(orderInput.totalAmount),
        lastOrderAt: now,
      },
      { merge: true }
    );
  }

  // Respaldo local para consulta rápida en /pedidos aunque sea invitado
  try {
    const existingOrders = JSON.parse(localStorage.getItem('tsigo_saved_orders') || '[]');
    existingOrders.unshift(orderRecord);
    localStorage.setItem('tsigo_saved_orders', JSON.stringify(existingOrders));
  } catch {
    // Ignorar en SSR o modo privado
  }

  return orderRecord;
}

export function subscribeOrders(
  options: { isStaff: boolean; userUid?: string },
  onData: (orders: Order[], source: 'firestore' | 'mock') => void
): Unsubscribe {
  if (!isFirebaseConfigured || (!options.isStaff && !options.userUid)) {
    onData(MOCK_ORDERS, 'mock');
    return () => {};
  }

  const ordersCol = collection(db, 'orders');
  const q = options.isStaff
    ? query(ordersCol, orderBy('createdAt', 'desc'))
    : query(ordersCol, where('customerUid', '==', options.userUid));

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(MOCK_ORDERS, 'mock');
        return;
      }
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Order),
        id: d.id,
      }));
      onData(items, 'firestore');
    },
    () => {
      onData(MOCK_ORDERS, 'mock');
    }
  );
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  newStatus: OrderStatus
): Promise<void> {
  if (!isFirebaseConfigured) return;
  await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
}

export function subscribeCoupons(
  onData: (coupons: Coupon[], source: 'firestore' | 'mock') => void
): Unsubscribe {
  if (!isFirebaseConfigured) {
    onData(MOCK_COUPONS, 'mock');
    return () => {};
  }

  return onSnapshot(
    collection(db, 'coupons'),
    (snapshot) => {
      if (snapshot.empty) {
        onData(MOCK_COUPONS, 'mock');
        return;
      }
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Coupon),
        id: d.id,
      }));
      onData(items, 'firestore');
    },
    () => {
      onData(MOCK_COUPONS, 'mock');
    }
  );
}

export async function seedInitialCoupons(): Promise<number> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase no está configurado en .env.local');
  }

  const existing = await getDocs(collection(db, 'coupons'));
  const existingIds = new Set(existing.docs.map((d) => d.id));
  const batch = writeBatch(db);
  let added = 0;

  for (const coupon of MOCK_COUPONS) {
    if (!existingIds.has(coupon.id)) {
      batch.set(doc(db, 'coupons', coupon.id), coupon);
      added += 1;
    }
  }

  if (added > 0) {
    await batch.commit();
  }
  return added;
}
