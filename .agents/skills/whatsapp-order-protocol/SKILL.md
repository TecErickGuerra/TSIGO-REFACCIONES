---
name: whatsapp-order-protocol
description: Especificación técnica y estándar para formatear pedidos de catálogo y generar URLs seguras para WhatsApp con codificación adecuada.
---

# Protocolo de Formato de Pedidos para WhatsApp

Este documento define la estructura y reglas de codificación para generar enlaces de pedido directo a WhatsApp (`https://wa.me/...`).

## 1. Estándar de Teléfono (Vendedor)
- Debe seguir el estándar internacional sin símbolos: `[CódigoPaís][Número]` (ejemplo México: `521XXXXXXXXXX` o `52XXXXXXXXXX`).
- Nunca incluir signos `+`, espacios, guiones ni paréntesis en el enlace:
  - ❌ `https://wa.me/+52 1 55-1234-5678`
  - ✅ `https://wa.me/5215512345678`

## 2. Plantilla del Mensaje de Pedido

```text
👋 ¡Hola! Quiero realizar el siguiente pedido:

🛒 *DETALLE DEL PEDIDO*
-----------------------------
• 2x Hamburguesa Clásica - $180.00
• 1x Papas Fritas Grandes - $45.00
• 1x Refresco 600ml - $25.00
-----------------------------
💰 *Total:* $250.00 MXN

👤 *DATOS DEL CLIENTE*
• *Nombre:* Juan Pérez
• *WhatsApp:* +52 55 1234 5678
• *Entrega:* Calle Sol #123, Col. Centro
• *Notas:* Timbre 2, salsa extra por favor.

🔖 *ID de Pedido:* #ORD-8492
```

## 3. Reglas de Codificación
- Usar siempre `encodeURIComponent(mensaje)` para asegurar que los saltos de línea (`\n`), asteriscos (`*`) y emojis no rompan la URL ni en Android ni en iOS.
- Estructura final:
  ```typescript
  const whatsappUrl = `https://wa.me/${sellerPhone}?text=${encodeURIComponent(orderText)}`;
  ```

## 4. Regla de Oro: Persistencia Previa
Antes de ejecutar `window.open(whatsappUrl, '_blank')` o redirigir:
1. El pedido y el cliente **deben haberse guardado exitosamente** en la base de datos (Firebase Firestore).
2. De esta forma, si el comprador no presiona "Enviar" en WhatsApp o se queda sin batería, el vendedor ya cuenta con el lead registrado en su panel.
