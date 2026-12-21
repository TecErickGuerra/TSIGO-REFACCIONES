import {
  collection,
  doc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Unsubscribe,
  arrayUnion,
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
    // 1. Transacción atómica: validar y descontar stock + guardar pedido (antes de abrir WhatsApp)
    const cleanOrder = Object.fromEntries(
      Object.entries(orderRecord).filter(([, v]) => v !== undefined)
    );
    const branchId =
      orderInput.deliveryType === 'store_pickup'
        ? orderInput.pickupBranchId || 'merida-centro'
        : 'merida-centro';

    await runTransaction(db, async (transaction) => {
      const productSnaps = await Promise.all(
        orderInput.items.map((item) =>
          transaction.get(doc(db, 'products', item.productId))
        )
      );

      const updates: {
        ref: ReturnType<typeof doc>;
        stockByBranch: Record<string, number>;
        stockTotal: number;
      }[] = [];

      for (let i = 0; i < orderInput.items.length; i++) {
        const item = orderInput.items[i];
        const snap = productSnaps[i];
        if (!snap.exists()) continue;

        const data = snap.data();
        const stockByBranch: Record<string, number> = { ...(data.stockByBranch || {}) };
        const currentBranchStock = stockByBranch[branchId] ?? 0;

        if (currentBranchStock < item.quantity) {
          throw new Error(
            `Stock insuficiente para "${item.title}" (disponibles: ${currentBranchStock}, solicitados: ${item.quantity}).`
          );
        }

        stockByBranch[branchId] = currentBranchStock - item.quantity;
        const stockTotal = Object.values(stockByBranch).reduce((sum, val) => sum + val, 0);

        updates.push({
          ref: snap.ref,
          stockByBranch,
          stockTotal,
        });
      }

      for (const u of updates) {
        transaction.update(u.ref, {
          stockByBranch: u.stockByBranch,
          stockTotal: u.stockTotal,
          isAvailable: u.stockTotal > 0,
        });
      }

      transaction.set(doc(db, 'orders', orderId), cleanOrder);
    });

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
        ...(orderInput.couponCode ? { usedCoupons: arrayUnion(orderInput.couponCode) } : {}),
      },
      { merge: true }
    );
  }

  // Respaldo local para consulta rápida en /pedidos aunque sea invitado
  try {
    const existingOrders = JSON.parse(localStorage.getItem('tsigo_saved_orders') || '[]');
    existingOrders.unshift(orderRecord);
    localStorage.setItem('tsigo_saved_orders', JSON.stringify(existingOrders));
    if (orderInput.couponCode) {
      const used: string[] = JSON.parse(localStorage.getItem('tsigo_used:_coupons') || '[]');
      if (!used.includes(orderInput.couponCode)) {
        used.push(orderInput.couponCode);
        localStorage.setItem('tsigo_used_coupons', JSON.stringify(used));
      }
    }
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
    return () => { };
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
    return () => { };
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
