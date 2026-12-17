import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { MOCK_BRANCHES, MOCK_PRODUCTS } from '@/lib/mockData';

const mockClearCart = vi.fn();
const mockSetIsCartOpen = vi.fn();
const mockPersistOrder = vi.fn(async (...args: unknown[]) => ({}));

vi.mock('@/context/CartContext', () => ({
    useCart: () => ({
        items: [{ product: MOCK_PRODUCTS[0], quantity: 2 }],
        removeFromCart: vi.fn(),
        updateQuantity: vi.fn(),
        clearCart: mockClearCart,
        totalItems: 2,
        subtotal: 310,
        discount: 0,
        total: 310,
        appliedCoupon: null,
        applyCoupon: vi.fn(),
        removeCoupon: vi.fn(),
        selectedBranch: MOCK_BRANCHES[0],
        selectedBranches: vi.fn(),
        isCartOpen: true,
        setIsCartOpen: mockSetIsCartOpen,
    }),
}));

vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        currentUser: null,
        currentRole: 'cliente',
    }),
}));

vi.mock('@/lib/orderService', () => ({
    persistOrderAndCustomer: (...args: unknown[]) => mockPersistOrder(...args),
}));

describe('CartDrawer', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.stubGlobal('open', vi.fn());
    });

    it('persiste el pedido y abre WhatsApp al confirmar la compra', async () => {
        render(React.createElement(CartDrawer));

        fireEvent.change(screen.getByPlaceholderText('Nombre completo *'), {
            target: { value: 'Carlos Hernández' },
        });
        fireEvent.change(screen.getByPlaceholderText('Teléfono WhatsApp (10 dígitos) *'), {
            target: { value: '9991234567' },
        });

        fireEvent.click(screen.getByRole('button', { name: /Confirmar y Pedir por WhatsApp/i }));

        await waitFor(() => {
            expect(mockPersistOrder).toHaveBeenCalledTimes(1);
            expect(window.open).toHaveBeenCalledTimes(1);
            expect(mockClearCart).toHaveBeenCalledTimes(1);
        });
    });
});