import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { AiAdvisorChatbot } from '@/components/chat/AiAdvisorChatbot';

export const metadata: Metadata = {
  title: 'T-SIGO | Refacciones Automotrices en Mérida, Yucatán',
  description:
    'Catálogo digital de refacciones automotrices en Mérida: filtros, kits de clutch, bandas, frenos y lubricantes con entrega a domicilio y recolección en sucursales Centro, Altabrisa y Caucel.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <AiAdvisorChatbot />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
