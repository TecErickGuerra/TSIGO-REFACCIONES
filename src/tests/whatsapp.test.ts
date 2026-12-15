import { describe, it, expect } from 'vitest';
import { generateWhatsAppOrderUrl } from '@/lib/whatsapp';
import { MOCK_BRANCHES, MOCK_PRODUCTS } from '@/lib/mockData';

describe('generateWhatsAppOrderUrl', () => {
    it('genera una URL válida de WhatsApp con el pedido, sucursal y cupón completamente codificados', () => {
        const url = generateWhatsAppOrderUrl({
            sellerPhone: '+52 999-123-4567',
            orderNumber: 'TS-9001',
            customerName: 'Juan Pérez',
            customerPhone: '9991112233',
            deliveryType: 'store_pickup',
            pickupBranch: MOCK_BRANCHES[0],
            items: [{ product: MOCK_PRODUCTS[0], quantity: 2 }],
            subtotal: 310,
            discount: 31,
            couponCode: 'TSIGO10',
            total: 279,
        });

        expect(url.startsWith('https://wa.me/529991234567?text=')).toBe(true);

        const decoded = decodeURIComponent(url.split('?text=')[1]);
        expect(decoded).contain('TS-9001');
        expect(decoded).contain('Juan Pérez');
        expect(decoded).contain(MOCK_PRODUCTS[0].title);
        expect(decoded).contain('TSIGO10');
        expect(decoded).contain('279.00');
    });
});