import { describe, it, expect, vi, beforeEach } from 'vitest';
import { persistOrderAndCustomer } from '@/lib/orderService';

const mockTransactionUpdate = vi.fn();
const mockTransactionSet = vi.fn();
let mockAvailableStock = 10;

vi.mock('@/lib/firebase', () => ({
    db: {},
    isFirebaseConfigured: true,
}));

vi.mock('firebase/firestore', () => ({
    collection: vi.fn(),
    doc: vi.fn((_db, col, id) => ({ path: `${col}/${id}` })),
    getDocs: vi.fn(),
    increment: vi.fn((n) => n),
    onSnapshot: vi.fn(),
    orderBy: vi.fn(),
    query: vi.fn(),
    setDoc: vi.fn(),
    updateDoc: vi.fn(),
    where: vi.fn(),
    writeBatch: vi.fn(),
    runTransaction: vi.fn(async (_db, callback) => {
        const transaction = {
            get: vi.fn(async () => ({
                exists: () => true,
                ref: { path: 'products/prod-1' },
                data: () => ({
                    stockByBranch: { 'merida-centro': mockAvailableStock },
                }),
            })),
            update: mockTransactionUpdate,
            set: mockTransactionSet,
        };
        return callback(transaction);
    }),
}));

describe('persistOrderAndCustomer (stock)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockAvailableStock = 10;
    });

    it('descuenta el stock correctamente al confirmar un pedido', async () => {
        await persistOrderAndCustomer({
            orderNumber: 'TS-1001',
            customerName: 'Ana López',
            customerPhone: '9991234567',
            deliveryType: 'store_pickup',
            pickupBranchId: 'merida-centro',
            items: [
                {
                    productId: 'prod-1',
                    sku: 'SKU-1',
                    title: 'Filtro de Aceite',
                    price: 155,
                    quantity: 5,
                    subtotal: 775,
                },
            ],
            discountAmount: 0,
            totalAmount: 775,
            status: 'recibido',
            contactMethodChosen: 'whatsapp',
            createdAt: new Date().toISOString(),
        });

        expect(mockTransactionUpdate).toHaveBeenCalledWith(
            { path: 'products/prod-1' },
            {
                stockByBranch: { 'merida-centro': 5 },
                stockTotal: 5,
                isAvailable: true,
            }
        );
        expect(mockTransactionSet).toHaveBeenCalledTimes(1);
    });

    it('lanza error si se piden más piezas de las disponibles', async () => {
        mockAvailableStock = 3;

        await expect(
            persistOrderAndCustomer({
                orderNumber: 'TS-1002',
                customerName: 'Ana López',
                customerPhone: '9991234567',
                deliveryType: 'store_pickup',
                pickupBranchId: 'merida-centro',
                items: [
                    {
                        productId: 'prod-1',
                        sku: 'SKU-1',
                        title: 'Filtro de Aceite',
                        price: 155,
                        quantity: 5,
                        subtotal: 775,
                    },
                ],
                discountAmount: 0,
                totalAmount: 775,
                status: 'recibido',
                contactMethodChosen: 'whatsapp',
                createdAt: new Date().toISOString(),
            })
        ).rejects.toThrow('Stock insuficiente');

        expect(mockTransactionUpdate).not.toHaveBeenCalled();
    });
});