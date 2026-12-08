# 🚀 Escuadrón Multidisciplinario de Agentes de Software - Proyecto T-SIGO

Este documento define la estructura, roles, flujo de trabajo y estándares operativos del **equipo multidisciplinario de agentes IA** en Google Antigravity para el proyecto **T-SIGO: Plataforma digital de comercialización y gestión de refacciones automotrices**.

---

## 👥 Miembros del Escuadrón y Responsabilidades

| Agente | Rol Clave | Misión Indispensable en el Equipo | Herramientas |
| :--- | :--- | :--- | :--- |
| **`product-analyst`** | Product Manager & Requerimientos | Traduce la visión de T-SIGO en PRDs, historias de usuario, delimitación de Fase 1 (MVP) vs Fase 2 (Taller) y criterios de aceptación. | Lectura, análisis, documentación |
| **`architect-planner`** | Arquitecto de Software | Diseña el modelo de datos (Firestore/SQL), compatibilidad vehicular (Año/Marca/Modelo), contratos de API y arquitectura general. | Lectura, diseño de arquitectura |
| **`ai-advisor-engineer`** | Especialista en IA y Chatbot Asesor | Diseña el chatbot inteligente para orientación de refacciones a clientes con dudas, FAQ automotriz y escalamiento a asesor humano. | Escritura de prompts, lógica conversacional |
| **`frontend-ui-builder`** | Ingeniero Frontend & UI/UX | Construye la experiencia de tienda (estilo Petco moderna), catálogo, carrito, buscador vehicular y dashboard administrativo en Next.js + Tailwind. | Escritura de código, terminal |
| **`backend-db-manager`** | Ingeniero Backend & Base de Datos | Implementa la lógica de negocio, persistencia en Firebase Firestore, control de inventario en tiempo real y seguridad RBAC (Cliente vs Admin). | Escritura de código, MCP (Firebase), terminal |
| **`qa-security-reviewer`** | Auditor de Calidad & Ciberseguridad | Audita el código, previene exposición de contraseñas/secretos, valida seguridad de roles y asegura integridad de pedidos. | Escritura de tests, auditoría de seguridad |
| **`devops-engineer`** | Ingeniero DevOps & Infraestructura | Gestiona variables de entorno (.env), configuración de build en Next.js, hosting (Firebase/Vercel) y automatización CI/CD. | Escritura, terminal, MCP |
| **`docs-maintainer`** | Documentador & Mantenimiento | Mantiene el `README.md`, manuales de sucursales, documentación de colecciones/APIs y el registro de cambios (`CHANGELOG.md`). | Escritura de documentación |

---

## 🗺️ Delimitación de Fases de T-SIGO

### 🎯 Fase 1: Plataforma Comercial & ERP de Ventas (MVP Prioritario)
1. **Portal Público Clientes:**
   - Catálogo de refacciones organizado por categorías (filtros, bandas, clutch, etc.) y búsqueda.
   - Detalle de producto con stock y especificaciones.
   - Carrito de compras, cuponera y promociones con vigencia.
   - Asesoría multicanal con **Chatbot IA T-SIGO** + botón directo a WhatsApp.
   - Directorio de Sucursales en Mérida (horarios, teléfonos, mapa y servicios).
   - Perfil de cliente (historial de pedidos, datos de contacto).
2. **Panel Administrativo (Backoffice T-SIGO):**
   - Catálogo e inventario (alta, baja, modificación, alerta de stock bajo).
   - Gestión de pedidos (cambio de estado: recibido, preparación, listo, enviado/recolección, completado).
   - Directorio CRM de clientes registrados.
   - Tablero de métricas comerciales (ventas, ingresos, productos más vendidos, metas).
   - Gestión de cupones, promociones y sucursales.

### 🚗 Fase 2: Sistema Operativo y ERP de Taller Mecánico
1. **Para Clientes:** Acceso público para agendar citas de servicio en taller y ver estado de su vehículo.
2. **Para Taller y Administración:**
   - Tablero general operativo.
   - Agenda interactiva de citas y calendario de bahías.
   - Recepción e ingreso de unidades con checklist.
   - Expedientes y órdenes de trabajo asignadas a mecánicos.
   - Registro de garantías con evidencia fotográfica.
   - Reportes de productividad y configuración de servicios base.

---

## 🔄 Flujo Operativo del Equipo

```mermaid
flowchart TD
    Req([Requerimientos de T-SIGO]) --> PA[1. product-analyst: PRD y Delimitación Fase 1 vs 2]
    PA --> Arch[2. architect-planner: Esquema de Datos y Arquitectura]
    Arch --> AI[3. ai-advisor-engineer: Base de Conocimiento y Flujo de Asesoría]
    Arch --> ParallelDev{Construcción Fase 1}
    ParallelDev --> Front[4. frontend-ui-builder: Catálogo, Carrito y Dashboard]
    ParallelDev --> Back[5. backend-db-manager: Firebase, Inventario y RBAC]
    AI --> Front
    Front --> QA[6. qa-security-reviewer: Pruebas y Auditoría de Seguridad]
    Back --> QA
    QA --> DevOps[7. devops-engineer: Configuración y Despliegue]
    DevOps --> Docs[8. docs-maintainer: Guías de Mantenimiento y Manuales]
    Docs --> Final([T-SIGO Fase 1 en Producción])
```
