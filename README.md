# 🚗 T-SIGO: Plataforma Digital de Refacciones Automotrices & Taller Mecánico (Mérida)

Plataforma híbrida e integral de comercialización de refacciones automotrices y sistema operativo para taller mecánico en Mérida, Yucatán. Integra catálogo digital, compras con confirmación por WhatsApp, cuponera promocional, directorio de sucursales físicas, chatbot de asesoría técnica con IA, agendamiento de citas en taller, expedientes digitales de vehículos y panel de control operativo multi-rol (RBAC).

---

## 👥 Equipo de Agentes IA Desarrollador (Antigravity Squad)

Este proyecto fue estructurado y desarrollado de extremo a extremo por el equipo multidisciplinario de agentes en Google Antigravity:
* **`product-analyst`**: PRD, delimitación de Fase 1 (Comercio & Inventario) y Fase 2 (Taller mecánico ERP).
* **`architect-planner`**: Modelado de colecciones Firestore, compatibilidad vehicular, expedientes y contratos TypeScript.
* **`ai-advisor-engineer`**: Diseño del Asesor Virtual de Refacciones con escalamiento asistido a WhatsApp.
* **`frontend-ui-builder`**: Tienda responsiva estilo Petco, carrito deslizable, cuponera, agendamiento de citas y tablero de bahías.
* **`backend-db-manager`**: Arquitectura de base de datos Firebase y persistencia segura de clientes, pedidos y órdenes de servicio.
* **`qa-security-reviewer`**: Validación de RBAC, sanitización de enlaces de WhatsApp y privacidad de contraseñas.
* **`devops-engineer`**: Configuración de Next.js 14, Tailwind CSS y variables de entorno.
* **`docs-maintainer`**: Documentación técnica, manual de roles y guías de ejecución.

---

## 🗺️ Fases del Proyecto Implementadas

### 🎯 FASE 1: Plataforma Comercial, Inventario y Asesoría IA (E-commerce)
1. **Catálogo de Refacciones:** Categorías (Filtros, Clutch, Bandas, Frenos, Lubricantes, Suspensión), marcas certificadas y existencias en tiempo real por sucursal en Mérida.
2. **Carrito y Pedidos por WhatsApp:** Selector de recolección en tienda (*Mérida Centro, Altabrisa, Caucel*) o entrega a domicilio, validador de cupones y checkout seguro.
3. **Asesor Virtual T-SIGO:** Chatbot con IA para orientar a clientes sobre refacciones y compatibilidad, con botón de escalamiento a asesor humano en WhatsApp.
4. **Cuponera T-SIGO:** Descuentos promocionales activos con aplicación en 1 clic.
5. **Rastreo de Pedidos:** Stepper visual del ciclo de vida de la compra.

### 🚗 FASE 2: Sistema Operativo para Taller Automotriz (Taller ERP)
1. **Portal Público para Clientes (`/taller`):**
   - Agendamiento de citas en 4 pasos (Vehículo, Servicio, Sucursal Mérida y Fecha/Horario en bahía).
   - Generación de folio de cita y aviso inmediato al taller vía WhatsApp.
   - Consulta de **Expediente Digital de Unidad** (avance en bahía, checklist inicial, piezas sustituidas, fotos de evidencia y garantía por escrito).
2. **Backoffice Operativo para Personal de Taller (`/panel`):**
   - **Jefe de Taller:** Tablero de bahías activas, asignación de órdenes de trabajo a mecánicos, control de patio y recepción rápida con checklist digital.
   - **Mecánico:** Hoja de trabajo diario, checklist de tareas, solicitud de refacciones directas a almacén y subida de evidencia fotográfica de piezas reemplazadas.

---

## 🛡️ Matriz de Roles Operativos (RBAC)

La plataforma cuenta con 7 perfiles que pueden probarse interactivamente desde el selector superior o en `/panel`:
* **`cliente`**: Catálogo, carrito, cuponera y agendamiento de citas de taller.
* **`cajero_vendedor`**: Ventas de mostrador y cobro de pedidos web (*Click & Collect*).
* **`encargado_almacen`**: Existencias en Mérida, alertas de stock mínimo y surtido de piezas a taller.
* **`repartidor`**: Hoja de ruta para entregas a domicilio en Mérida con botón directo a WhatsApp.
* **`jefe_taller`**: Asignación de vehículos a bahías, recepción de unidades y expedientes de servicio.
* **`mecanico`**: Órdenes de trabajo asignadas, bitácora técnica y fotos de evidencia.
* **`supervisor`**: Cortes de caja de sucursal, porcentaje de cumplimiento de metas y autorizaciones.
* **`admin_general`**: Métricas globales ejecutivas, facturación acumulada y comparativa de sucursales.

---

## 🚀 Puesta en Marcha Local

### 1. Instalar dependencias
```bash
npm install
```

### 2. Iniciar el servidor local
```bash
npm run dev
```
Abre tu navegador en [http://localhost:3000](http://localhost:3000).

---

## 🧭 Rutas Principales

* `/`: Catálogo y tienda digital de refacciones en Mérida.
* `/taller`: Agendamiento de citas y consulta de expediente digital de vehículos.
* `/cuponera`: Cupones de descuento vigentes.
* `/sucursales`: Sucursales Mérida Centro, Altabrisa y Caucel con mapas y teléfonos.
* `/pedidos`: Rastreo del estatus de compra de refacciones.
* `/panel`: Backoffice operativo interactivo con alternador de roles.
