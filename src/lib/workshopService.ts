import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '@/lib/firebase';
import { MOCK_APPOINTMENTS, MOCK_WORK_ORDERS } from '@/lib/mockData';
import { ServiceAppointment, WorkOrder, WorkOrderStatus } from '@/types';

export interface CreateAppointmentInput extends Omit<ServiceAppointment, 'id'> {
  customerUid?: string;
}

export async function persistAppointment(
  input: CreateAppointmentInput
): Promise<ServiceAppointment> {
  const id = `app-${Date.now()}`;
  const record: ServiceAppointment & { customerUid?: string } = {
    ...input,
    id,
  };

  if (isFirebaseConfigured) {
    const clean = Object.fromEntries(
      Object.entries(record).filter(([, v]) => v !== undefined)
    );
    await setDoc(doc(db, 'appointments', id), clean);
  }

  try {
    const existing = JSON.parse(localStorage.getItem('tsigo_saved_appointments') || '[]');
    existing.unshift(record);
    localStorage.setItem('tsigo_saved_appointments', JSON.stringify(existing));
  } catch {
    // Ignorar en SSR
  }

  return record;
}

export function subscribeAppointments(
  options: { isStaff: boolean; userUid?: string },
  onData: (appointments: ServiceAppointment[], source: 'firestore' | 'mock') => void
): Unsubscribe {
  if (!isFirebaseConfigured || (!options.isStaff && !options.userUid)) {
    onData(MOCK_APPOINTMENTS, 'mock');
    return () => { };
  }

  const col = collection(db, 'appointments');
  const q = options.isStaff
    ? query(col, orderBy('createdAt', 'desc'))
    : query(col, where('customerUid', '==', options.userUid));

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(MOCK_APPOINTMENTS, 'mock');
        return;
      }
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as ServiceAppointment),
        id: d.id,
      }));
      onData(items, 'firestore');
    },
    () => {
      onData(MOCK_APPOINTMENTS, 'mock');
    }
  );
}

export function subscribeWorkOrders(
  options: { isStaff: boolean; userUid?: string },
  onData: (workOrders: WorkOrder[], source: 'firestore' | 'mock') => void
): Unsubscribe {
  if (!isFirebaseConfigured || (!options.isStaff && !options.userUid)) {
    onData(MOCK_WORK_ORDERS, 'mock');
    return () => { };
  }

  const col = collection(db, 'workOrders');
  const q = options.isStaff
    ? query(col, orderBy('createdAt', 'desc'))
    : query(col, where('customerUid', '==', options.userUid));

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(MOCK_WORK_ORDERS, 'mock');
        return;
      }
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as WorkOrder),
        id: d.id,
      }));
      onData(items, 'firestore');
    },
    () => {
      onData(MOCK_WORK_ORDERS, 'mock');
    }
  );
}

export async function seedInitialWorkshop(): Promise<{
  appointmentsAdded: number;
  workOrdersAdded: number;
}> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase no está configurado en .env.local');
  }

  const batch = writeBatch(db);
  let appointmentsAdded = 0;
  let workOrdersAdded = 0;

  const existingApps = await getDocs(collection(db, 'appointments'));
  const appIds = new Set(existingApps.docs.map((d) => d.id));
  for (const app of MOCK_APPOINTMENTS) {
    if (!appIds.has(app.id)) {
      batch.set(doc(db, 'appointments', app.id), app);
      appointmentsAdded += 1;
    }
  }

  const existingWos = await getDocs(collection(db, 'workOrders'));
  const woIds = new Set(existingWos.docs.map((d) => d.id));
  for (const wo of MOCK_WORK_ORDERS) {
    if (!woIds.has(wo.id)) {
      batch.set(doc(db, 'workOrders', wo.id), wo);
      workOrdersAdded += 1;
    }
  }

  if (appointmentsAdded > 0 || workOrdersAdded > 0) {
    await batch.commit();
  }

  return { appointmentsAdded, workOrdersAdded };
}

export async function updateWorkOrderStatusInFirestore(
  workOrderId: string,
  newStatus: WorkOrderStatus
): Promise<void> {
  if (!isFirebaseConfigured) return;
  await updateDoc(doc(db, 'workOrders', workOrderId), {
    status: newStatus,
    updatedAt: new Date().toISOString(),
  });
}

export async function toggleWorkOrderServiceInFirestore(
  workOrder: WorkOrder,
  serviceIndex: number
): Promise<void> {
  if (!isFirebaseConfigured) return;
  const updatedServices = workOrder.services.map((s, idx) =>
    idx === serviceIndex ? { ...s, completed: !s.completed } : s
  );
  await updateDoc(doc(db, 'workOrders', workOrder.id), {
    services: updatedServices,
    updatedAt: new Date().toISOString(),
  });
}

export async function uploadWorkOrderEvidencePhoto(
  workOrder: WorkOrder,
  file: File
): Promise<string> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase no está configurado en .env.local');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `workOrders/${workOrder.id}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file);
  const downloadUrl = await getDownloadURL(storageRef);

  const nextPhotos = [...(workOrder.evidencePhotos || []), downloadUrl];
  await updateDoc(doc(db, 'workOrders', workOrder.id), {
    evidencePhotos: nextPhotos,
    updatedAt: new Date().toISOString(),
  });

  return downloadUrl;
}

export async function createWorkOrder(input: Omit<WorkOrder, 'id'>):
  Promise<WorkOrder> {
  const id = `wo-${Date.now()}`;
  const record: WorkOrder = { ...input, id };
  if (isFirebaseConfigured) {
    await setDoc(doc(db, 'workOrders', id), record);
  }
  return record;
}