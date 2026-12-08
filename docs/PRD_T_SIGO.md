# 📄 Documento de Requerimientos de Producto (PRD) - T-SIGO

**Proyecto:** Plataforma Digital de Refacciones Automotrices T-SIGO  
**Autor:** Agente `product-analyst`  
**Versión:** 1.1.0  
**Fecha:** Septiembre 2026  
**Estado:** Aprobado con Matriz RBAC y Roles Operativos

---

## 1. Visión y Propósito del Producto
T-SIGO es una plataforma híbrida de comercio electrónico y gestión empresarial automotriz diseñada para digitalizar la comercialización de refacciones (filtros, clutch, bandas, lubricantes y piezas mecánicas) y la administración de pedidos, inventario y logística en Mérida, conectando a clientes particulares, talleres y mecánicos con asesores especializados, sucursales físicas y personal operativo.

---

## 2. Matriz de Usuarios y Roles Operativos (RBAC)

La plataforma cuenta con 6 roles principales para la Fase 1 y 1 rol operativo adicional para la Fase 2:

| Rol de Sistema | Descripción del Usuario | Alcance y Vistas Permitidas | Restricciones de Seguridad |
| :--- | :--- | :--- | :--- |
| **`cliente`** | Comprador particular o mecánico externo. | Catálogo público, búsqueda por refacción/vehículo, carrito, cupones, checkout (domicilio o recolección), seguimiento de pedidos y perfil personal. | Sin acceso a costos de compra, stock interno detallado ni datos de otros clientes. |
| **`cajero_vendedor`** | Vendedor de mostrador / Asesor web en sucursal. | Consulta de existencias multi-sucursal en Mérida; registro de ventas en mostrador (POS); asignación de pedidos web para entrega en tienda; atención de chats derivados del chatbot IA. | No puede modificar precios base, ni eliminar productos, ni ver reportes financieros globales. |
| **`encargado_almacen`** | Almacenista / Responsable de inventario. | Recepción de mercancía de proveedores; transferencias entre sucursales de Mérida; ajustes por mermas o inventario físico; empaque y preparación de pedidos web (*Picking & Packing*). | No ve datos de ventas monetarias ni administra usuarios o promociones. |
| **`supervisor`** | Gerente o Supervisor de Sucursal. | Supervisión de ventas, cortes de caja y desempeño de vendedores de su sucursal; autorización de cancelaciones, devoluciones o descuentos; consulta de metas y existencias locales. | Información limitada estrictamente a su sucursal asignada (salvo supervisores regionales). |
| **`repartidor`** | Chofer o repartidor local en Mérida. | Vista móvil simplificada con lista de entregas del día; detalle de dirección y notas; botón de contacto rápido al cliente (WhatsApp/Teléfono); confirmación de entrega con evidencia/firma. | Solo ve los pedidos asignados a su ruta; sin acceso a precios de compra, catálogo interno ni configuraciones. |
| **`admin_general`** | Dirección General / Dueño del Negocio. | Control total multi-sucursal: catálogo maestro, altas/bajas de usuarios y asignación de roles, cuponera global, reportes financieros ejecutivos y parametrización general. | Acceso irrestricto protegido con autenticación reforzada. |
| *(Fase 2)* **`mecanico`** | Técnico de servicio automotriz en taller. | Visualización de órdenes de trabajo asignadas en bahía; solicitud de refacciones requeridas al almacén; checklist de ingreso y bitácora de servicio. | Sin acceso al e-commerce ni a reportes financieros de caja. |

---

## 3. Alcance Dividido por Fases

### 🚀 FASE 1: Plataforma Comercial, Inventario, Logística y Asesoría IA (MVP)

#### Módulo 1: Portal Público y Catálogo (Estilo Petco)
- **Inicio atractivo:** Banners de promociones activas, cupones vigentes, productos destacados y categorías principales.
- **Navegación y Búsqueda:** Búsqueda rápida por nombre de refacción, categoría (Filtros, Frenos, Embrague, Bandas) y compatibilidad básica.
- **Ficha de Producto:** Fotos de alta calidad, descripción técnica, código de parte (SKU/OEM), precio público, disponibilidad por sucursal y productos relacionados.
- **Carrito de Compras:** Gestión de cantidades, cálculo de subtotales e impuestos, aplicación de cupones de descuento.
- **Checkout Flexible:** Selección de entrega (envío a domicilio en Mérida o recolección en sucursal) y confirmación con envío de resumen por WhatsApp o correo.

#### Módulo 2: Asesoría Multicanal y Chatbot IA
- Widget flotante interactivo en toda la tienda.
- **Chatbot Asesor Automotriz (Nivel 1):** Preguntas frecuentes, orientación según síntoma o modelo del auto.
- **Escalamiento inteligente:** Botón directo para transferir la conversación y carrito a un asesor en WhatsApp.

#### Módulo 3: Directorio de Sucursales (Mérida)
- Listado con nombre, dirección, mapa interactivo, horario de atención, teléfono y servicios disponibles.

#### Módulo 4: Cuponera T-SIGO
- Sección dedicada a cupones promocionales con código, porcentaje o monto de descuento, fecha de expiración y condiciones.

#### Módulo 5: Seguimiento de Pedidos y Perfil de Cliente
- Consulta de estado del pedido: `Recibido` ➔ `En preparación` ➔ `Listo` ➔ `En ruta / Disponible para recoger` ➔ `Completado`.
- Perfil de cliente con historial y datos guardados.

#### Módulo 6: Backoffice Operativo por Roles
- **Para Almacén:** Gestión de entradas, salidas, traspasos entre sucursales y alertas de stock bajo.
- **Para Cajeros/Vendedores:** Registro de ventas de mostrador y despacho de pedidos web con recolección en tienda.
- **Para Repartidores:** Vista móvil de ruta con entregas asignadas y botón para marcar completado.
- **Para Supervisores y Admin:** Dashboard con KPIs de ventas, ingresos, cumplimiento de metas y desempeño de sucursales.

---

### 🚗 FASE 2: Sistema Operativo para Taller Automotriz (Post-MVP)
- **Agendamiento público:** Clientes pueden reservar citas para servicio mecánico seleccionando sucursal y vehículo.
- **Módulo interno de Taller:**
  - Tablero de control operativo y calendario de citas por bahía.
  - Recepción de unidades con checklist y evidencias fotográficas.
  - Asignación de órdenes de trabajo a mecánicos.
  - Módulo de garantías con bitácora.
  - Reportes de productividad y tiempos de servicio.

---

## 4. Criterios de Aceptación Críticos (Fase 1)
1. **Seguridad:** Ninguna contraseña debe ser visible en texto plano ni accesible por administradores en la base de datos (Autenticación cifrada vía Firebase Auth).
2. **Aislamiento por Rol:** Cada usuario autenticado solo puede acceder a las rutas y colecciones permitidas según su `role` y `assignedBranchId`.
3. **Rendimiento:** Carga del catálogo en menos de 2 segundos en conexiones móviles 4G.
4. **Persistencia:** Todo pedido iniciado debe registrar al cliente y los productos en la base de datos antes de generar el salto a WhatsApp.
