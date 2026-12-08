import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { MOCK_BRANCHES, MOCK_PRODUCTS } from '@/lib/mockData';
import { Branch, Product } from '@/types';

export function subscribeProducts(
  onData: (products: Product[], source: 'firestore' | 'mock') => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured) {
    onData(MOCK_PRODUCTS, 'mock');
    return () => {};
  }

  return onSnapshot(
    collection(db, 'products'),
    (snapshot) => {
      if (snapshot.empty) {
        onData(MOCK_PRODUCTS, 'mock');
        return;
      }
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Product),
        id: d.id,
      }));
      onData(items, 'firestore');
    },
    (error) => {
      if (onError) onError(error);
      onData(MOCK_PRODUCTS, 'mock');
    }
  );
}

export function subscribeBranches(
  onData: (branches: Branch[], source: 'firestore' | 'mock') => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured) {
    onData(MOCK_BRANCHES, 'mock');
    return () => {};
  }

  return onSnapshot(
    collection(db, 'branches'),
    (snapshot) => {
      if (snapshot.empty) {
        onData(MOCK_BRANCHES, 'mock');
        return;
      }
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Branch),
        id: d.id,
      }));
      onData(items, 'firestore');
    },
    (error) => {
      if (onError) onError(error);
      onData(MOCK_BRANCHES, 'mock');
    }
  );
}

export async function seedInitialCatalog(): Promise<{ productsAdded: number; branchesAdded: number }> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase no está configurado en .env.local');
  }

  const batch = writeBatch(db);
  let productsAdded = 0;
  let branchesAdded = 0;

  const existingProducts = await getDocs(collection(db, 'products'));
  const existingProductIds = new Set(existingProducts.docs.map((d) => d.id));

  for (const product of MOCK_PRODUCTS) {
    if (!existingProductIds.has(product.id)) {
      batch.set(doc(db, 'products', product.id), product);
      productsAdded += 1;
    }
  }

  const existingBranches = await getDocs(collection(db, 'branches'));
  const existingBranchIds = new Set(existingBranches.docs.map((d) => d.id));

  for (const branch of MOCK_BRANCHES) {
    if (!existingBranchIds.has(branch.id)) {
      batch.set(doc(db, 'branches', branch.id), branch);
      branchesAdded += 1;
    }
  }

  if (productsAdded > 0 || branchesAdded > 0) {
    await batch.commit();
  }

  return { productsAdded, branchesAdded };
}

export async function updateProductStock(
  product: Product,
  branchId: string,
  delta: number
): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase no está configurado en .env.local');
  }

  const currentBranchStock = product.stockByBranch[branchId] ?? 0;
  const nextBranchStock = Math.max(0, currentBranchStock + delta);
  const nextStockByBranch = {
    ...product.stockByBranch,
    [branchId]: nextBranchStock,
  };
  const nextTotal = Object.values(nextStockByBranch).reduce((sum, val) => sum + val, 0);

  await updateDoc(doc(db, 'products', product.id), {
    stockByBranch: nextStockByBranch,
    stockTotal: nextTotal,
    isAvailable: nextTotal > 0,
  });
}

export async function createCatalogProduct(product: Omit<Product, 'id'>): Promise<string> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase no está configurado en .env.local');
  }

  const newRef = doc(collection(db, 'products'));
  const payload: Product = {
    ...product,
    id: newRef.id,
  };
  await setDoc(newRef, payload);
  return newRef.id;
}
