import { CartItem, Branch } from '@/types';

export interface WhatsAppOrderPayload {
  sellerPhone: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryType: 'store_pickup' | 'home_delivery';
  pickupBranch?: Branch;
  shippingAddress?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  notes?: string;
}

export function generateWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const cleanPhone = payload.sellerPhone.replace(/\D/g, '');
  
  const itemsText = payload.items
    .map((item) => {
      const price = item.product.salePrice ?? item.product.price;
      const sub = price * item.quantity;
      return `• ${item.quantity}x ${item.product.title}\n   (SKU: ${item.product.sku}) - $${sub.toFixed(2)} MXN`;
    })
    .join('\n');

  const deliveryText =
    payload.deliveryType === 'store_pickup'
      ? `🏬 *Recolección en Tienda:*\n   ${payload.pickupBranch?.name ?? 'Sucursal Mérida'}\n   ${payload.pickupBranch?.address ?? ''}`
      : `🚚 *Envío a Domicilio en Mérida:*\n   ${payload.shippingAddress ?? 'Dirección proporcionada'}`;

  const couponText = payload.couponCode
    ? `🎟️ *Cupón Aplicado:* ${payload.couponCode} (-$${payload.discount.toFixed(2)} MXN)\n`
    : '';

  const notesText = payload.notes ? `📝 *Notas adicionales:* ${payload.notes}\n` : '';

  const message = `👋 ¡Hola T-SIGO! Quiero confirmar mi pedido:

🔖 *Pedido:* #${payload.orderNumber}
👤 *Cliente:* ${payload.customerName}
📞 *Teléfono:* ${payload.customerPhone}
${payload.customerEmail ? `✉️ *Correo:* ${payload.customerEmail}\n` : ''}
🛒 *PRODUCTOS SOLICITADOS:*
------------------------------------
${itemsText}
------------------------------------
${couponText}💰 *Subtotal:* $${payload.subtotal.toFixed(2)} MXN
⭐ *TOTAL A PAGAR:* $${payload.total.toFixed(2)} MXN

${deliveryText}
${notesText}
✅ *Solicito confirmación de existencia y tiempo estimado de entrega.*`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function generateWhatsAppAdvisorUrl(params: {
  sellerPhone: string;
  vehicleInfo?: string;
  partNeeded?: string;
  symptoms?: string;
}): string {
  const cleanPhone = params.sellerPhone.replace(/\D/g, '');
  const message = `👋 ¡Hola T-SIGO! Vengo del catálogo web y necesito asesoría técnica para encontrar una refacción:

🚗 *Mi Vehículo:* ${params.vehicleInfo || 'No especificado'}
🔧 *Pieza que busco / Síntoma:* ${params.partNeeded || params.symptoms || 'Tengo dudas sobre compatibilidad'}

¿Podrían indicarme qué refacción le queda a mi auto y si tienen disponible en alguna sucursal de Mérida? ¡Gracias!`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
