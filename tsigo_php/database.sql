-- ==========================================================
-- BASE DE DATOS: tsigo_db
-- Sistema de Refacciones Automotrices & Taller Mecánico T-SIGO
-- Compatible con MySQL / MariaDB (XAMPP phpMyAdmin)
-- ==========================================================

CREATE DATABASE IF NOT EXISTS `tsigo_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `tsigo_db`;

-- Desactivar temporalmente verificación de claves foráneas
SET FOREIGN_KEY_CHECKS = 0;

-- 1. TABLA: SUCURSALES EN MÉRIDA
DROP TABLE IF EXISTS `sucursales`;
CREATE TABLE `sucursales` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(50) NOT NULL UNIQUE,
  `nombre` VARCHAR(150) NOT NULL,
  `zona` VARCHAR(50) NOT NULL,
  `direccion` VARCHAR(255) NOT NULL,
  `telefono` VARCHAR(50) NOT NULL,
  `whatsapp` VARCHAR(20) NOT NULL,
  `horario` VARCHAR(150) NOT NULL,
  `lat` DECIMAL(10, 7) NOT NULL,
  `lng` DECIMAL(10, 7) NOT NULL,
  `es_matriz` TINYINT(1) DEFAULT 0,
  `activo` TINYINT(1) DEFAULT 1,
  `creado_el` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. TABLA: USUARIOS Y ROLES (RBAC)
DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE `usuarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nombre_completo` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `telefono` VARCHAR(30) NULL,
  `rol` ENUM(
    'cliente',
    'cajero_vendedor',
    'encargado_almacen',
    'repartidor',
    'jefe_taller',
    'mecanico',
    'supervisor',
    'admin_general'
  ) NOT NULL DEFAULT 'cliente',
  `sucursal_id` INT NULL,
  `activo` TINYINT(1) DEFAULT 1,
  `creado_el` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`sucursal_id`) REFERENCES `sucursales`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. TABLA: CATEGORÍAS DE REFACCIONES
DROP TABLE IF EXISTS `categorias`;
CREATE TABLE `categorias` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(50) NOT NULL UNIQUE,
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` TEXT NULL,
  `icono` VARCHAR(50) DEFAULT 'wrench',
  `orden` INT DEFAULT 0,
  `activo` TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

-- 4. TABLA: PRODUCTOS (CATÁLOGO DE REFACCIONES)
DROP TABLE IF EXISTS `productos`;
CREATE TABLE `productos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sku` VARCHAR(50) NOT NULL UNIQUE,
  `categoria_id` INT NOT NULL,
  `titulo` VARCHAR(200) NOT NULL,
  `marca` VARCHAR(100) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `precio` DECIMAL(10, 2) NOT NULL,
  `precio_oferta` DECIMAL(10, 2) NULL,
  `compatibilidad` TEXT NOT NULL,
  `numero_oem` VARCHAR(100) NULL,
  `badge` VARCHAR(50) NULL,
  `imagen_url` VARCHAR(255) NOT NULL,
  `activo` TINYINT(1) DEFAULT 1,
  `creado_el` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`categoria_id`) REFERENCES `categorias`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. TABLA: INVENTARIO POR SUCURSAL
DROP TABLE IF EXISTS `inventario_sucursal`;
CREATE TABLE `inventario_sucursal` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `producto_id` INT NOT NULL,
  `sucursal_id` INT NOT NULL,
  `stock` INT NOT NULL DEFAULT 0,
  `stock_minimo` INT NOT NULL DEFAULT 3,
  `actualizado_el` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `idx_prod_sucursal` (`producto_id`, `sucursal_id`),
  FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`sucursal_id`) REFERENCES `sucursales`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. TABLA: CUPONERA T-SIGO
DROP TABLE IF EXISTS `cupones`;
CREATE TABLE `cupones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(30) NOT NULL UNIQUE,
  `titulo` VARCHAR(150) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `tipo_descuento` ENUM('porcentaje', 'fijo') NOT NULL,
  `valor_descuento` DECIMAL(10, 2) NOT NULL,
  `pedido_minimo` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `valido_hasta` DATE NOT NULL,
  `veces_usado` INT DEFAULT 0,
  `activo` TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

-- 7. TABLA: PEDIDOS DE REFACCIONES
DROP TABLE IF EXISTS `pedidos`;
CREATE TABLE `pedidos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `folio` VARCHAR(50) NOT NULL UNIQUE,
  `cliente_nombre` VARCHAR(150) NOT NULL,
  `cliente_telefono` VARCHAR(30) NOT NULL,
  `cliente_email` VARCHAR(150) NULL,
  `tipo_entrega` ENUM('recoleccion_tienda', 'envio_domicilio') NOT NULL,
  `sucursal_recoleccion_id` INT NULL,
  `direccion_entrega` TEXT NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `descuento` DECIMAL(10, 2) DEFAULT 0.00,
  `total` DECIMAL(10, 2) NOT NULL,
  `cupon_codigo` VARCHAR(30) NULL,
  `estado` ENUM('recibido', 'en_preparacion', 'listo_recoleccion', 'en_ruta', 'completado', 'cancelado') DEFAULT 'recibido',
  `repartidor_id` INT NULL,
  `notas` TEXT NULL,
  `creado_el` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`sucursal_recoleccion_id`) REFERENCES `sucursales`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`repartidor_id`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 8. TABLA: DETALLE DEL PEDIDO (PRODUCTOS)
DROP TABLE IF EXISTS `pedido_detalles`;
CREATE TABLE `pedido_detalles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pedido_id` INT NOT NULL,
  `producto_id` INT NOT NULL,
  `precio_unitario` DECIMAL(10, 2) NOT NULL,
  `cantidad` INT NOT NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (`pedido_id`) REFERENCES `pedidos`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ==========================================================
-- TABLAS DE LA FASE 2: TALLER AUTOMOTRIZ ERP
-- ==========================================================

-- 9. TABLA: SERVICIOS BASE DEL TALLER
DROP TABLE IF EXISTS `servicios_taller`;
CREATE TABLE `servicios_taller` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(50) NOT NULL UNIQUE,
  `titulo` VARCHAR(150) NOT NULL,
  `categoria` VARCHAR(100) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `horas_estimadas` DECIMAL(4, 1) NOT NULL,
  `precio_mano_obra` DECIMAL(10, 2) NOT NULL,
  `activo` TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

-- 10. TABLA: CITAS AGENDADAS EN TALLER
DROP TABLE IF EXISTS `citas_taller`;
CREATE TABLE `citas_taller` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `folio` VARCHAR(50) NOT NULL UNIQUE,
  `cliente_nombre` VARCHAR(150) NOT NULL,
  `cliente_telefono` VARCHAR(30) NOT NULL,
  `vehiculo_marca` VARCHAR(50) NOT NULL,
  `vehiculo_modelo` VARCHAR(50) NOT NULL,
  `vehiculo_anio` INT NOT NULL,
  `vehiculo_placas` VARCHAR(20) NOT NULL,
  `servicio_id` INT NOT NULL,
  `sucursal_id` INT NOT NULL,
  `fecha_cita` DATE NOT NULL,
  `horario` VARCHAR(20) NOT NULL,
  `sintomas_notas` TEXT NULL,
  `estado` ENUM('agendada', 'confirmada', 'en_taller', 'completada', 'cancelada') DEFAULT 'agendada',
  `creado_el` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`servicio_id`) REFERENCES `servicios_taller`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`sucursal_id`) REFERENCES `sucursales`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 11. TABLA: ÓRDENES DE TRABAJO (EXPEDIENTE DIGITAL)
DROP TABLE IF EXISTS `ordenes_trabajo`;
CREATE TABLE `ordenes_trabajo` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `folio` VARCHAR(50) NOT NULL UNIQUE,
  `cita_id` INT NULL,
  `cliente_nombre` VARCHAR(150) NOT NULL,
  `cliente_telefono` VARCHAR(30) NOT NULL,
  `sucursal_id` INT NOT NULL,
  `vehiculo_marca` VARCHAR(50) NOT NULL,
  `vehiculo_modelo` VARCHAR(50) NOT NULL,
  `vehiculo_anio` INT NOT NULL,
  `vehiculo_placas` VARCHAR(20) NOT NULL,
  `vehiculo_color` VARCHAR(50) DEFAULT 'No especificado',
  `vehiculo_kilometraje` INT NOT NULL,
  `mecanico_id` INT NULL,
  `nivel_gasolina` ENUM('1/4', '1/2', '3/4', 'Lleno') DEFAULT '1/2',
  `tiene_rayones` TINYINT(1) DEFAULT 0,
  `objetos_valor` TINYINT(1) DEFAULT 0,
  `estado` ENUM('recepcion', 'diagnostico', 'espera_refacciones', 'en_reparacion', 'control_calidad', 'listo_entrega', 'entregado') DEFAULT 'recepcion',
  `costo_mano_obra` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `costo_refacciones` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_orden` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `dias_garantia` INT DEFAULT 90,
  `foto_evidencia_url` VARCHAR(255) NULL,
  `notas_recepcion` TEXT NULL,
  `creado_el` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `fecha_estimada_entrega` DATETIME NULL,
  FOREIGN KEY (`cita_id`) REFERENCES `citas_taller`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`sucursal_id`) REFERENCES `sucursales`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`mecanico_id`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 12. TABLA: REFACCIONES ASIGNADAS A LA ORDEN DE TALLER
DROP TABLE IF EXISTS `orden_refacciones`;
CREATE TABLE `orden_refacciones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `orden_id` INT NOT NULL,
  `producto_id` INT NOT NULL,
  `cantidad` INT NOT NULL,
  `precio_unitario` DECIMAL(10, 2) NOT NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (`orden_id`) REFERENCES `ordenes_trabajo`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- ==========================================================
-- INSERCIÓN DE DATOS INICIALES (SEMILLA MÉRIDA)
-- ==========================================================

-- Sucursales
INSERT INTO `sucursales` (`id`, `slug`, `nombre`, `zona`, `direccion`, `telefono`, `whatsapp`, `horario`, `lat`, `lng`, `es_matriz`) VALUES
(1, 'merida-centro', 'T-SIGO Mérida Centro (Matriz)', 'Centro', 'Calle 65 #480 x 54 y 56, Centro Histórico, 97000 Mérida, Yuc.', '(999) 923-4567', '529999234567', 'Lun - Vie: 8:00 AM - 7:00 PM | Sáb: 8:00 AM - 3:00 PM', 20.9674000, -89.6237000, 1),
(2, 'merida-altabrisa', 'T-SIGO Altabrisa', 'Norte', 'Av. Correa Rachó #210 x 21, Col. Díaz Ordaz, 97130 Mérida, Yuc.', '(999) 948-1234', '529999481234', 'Lun - Vie: 8:30 AM - 6:30 PM | Sáb: 8:30 AM - 2:00 PM', 21.0069000, -89.5855000, 0),
(3, 'merida-caucel', 'T-SIGO Ciudad Caucel', 'Poniente', 'Av. Cronista Deportivo #612 x 59, Cd. Caucel, 97314 Mérida, Yuc.', '(999) 911-7890', '529999117890', 'Lun - Vie: 8:00 AM - 6:00 PM | Sáb: 8:00 AM - 2:00 PM', 20.9984000, -89.6983000, 0);

-- Usuarios de prueba para todos los roles (Contraseña por defecto: 123456)
-- Hash de '123456' en BCRYPT: $2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G
INSERT INTO `usuarios` (`nombre_completo`, `email`, `password`, `telefono`, `rol`, `sucursal_id`) VALUES
('Dirección General T-SIGO', 'admin@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999001122', 'admin_general', 1),
('Carlos Peniche (Supervisor)', 'supervisor@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999112233', 'supervisor', 1),
('Ana Laura Pech (Caja)', 'cajero@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999223344', 'cajero_vendedor', 1),
('Rodrigo Dzib (Almacén)', 'almacen@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999334455', 'encargado_almacen', 1),
('Manuel Canché (Reparto)', 'repartidor@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999445566', 'repartidor', 1),
('Ing. Fernando Solís', 'taller@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999556677', 'jefe_taller', 1),
('Don Ricardo Chan (Mecánico)', 'mecanico1@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999667788', 'mecanico', 1),
('Miguel Ángel Pech (Mecánico)', 'mecanico2@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9999778899', 'mecanico', 2),
('Cliente Mostrador Mérida', 'cliente@tsigo.mx', '$2y$10$wT5aVdK3p48J9rC6HhHke.QjB1oE6e39r0Yx0uGZ9BvQk3M.LZe2G', '9995320314', 'cliente', NULL);

-- Categorías
INSERT INTO `categorias` (`id`, `slug`, `nombre`, `descripcion`, `icono`, `orden`) VALUES
(1, 'filtros', 'Filtros (Aceite, Aire, Gasolina)', 'Protege tu motor con filtros de alta eficiencia.', 'filter', 1),
(2, 'embrague', 'Kits de Embrague (Clutch)', 'Discos, platos y collarines para cambios suaves y duraderos.', 'disc', 2),
(3, 'bandas', 'Bandas de Accesorios y Distribución', 'Bandas serpentinas y kits de tiempo resistentes al calor.', 'activity', 3),
(4, 'frenos', 'Sistema de Frenos', 'Balatas cerámicas, discos y tambores con máxima seguridad.', 'shield-alert', 4),
(5, 'lubricantes', 'Aceites y Lubricantes', 'Aceites sintéticos, semi-sintéticos y aditivos de alta calidad.', 'droplet', 5),
(6, 'suspension', 'Suspensión y Dirección', 'Amortiguadores, rótulas y terminales probados para calles de Mérida.', 'wrench', 6);

-- Productos
INSERT INTO `productos` (`id`, `sku`, `categoria_id`, `titulo`, `marca`, `descripcion`, `precio`, `precio_oferta`, `compatibilidad`, `numero_oem`, `badge`, `imagen_url`) VALUES
(1, 'FLT-001-OIL', 1, 'Filtro de Aceite Sintético Premium PH6607', 'Fram Ultra Synthetic', 'Filtro de alto rendimiento con válvula antifugas de silicón. Soporta hasta 20,000 km.', 185.00, 155.00, 'Nissan March 1.6L (2012-2023), Nissan Versa 1.6L (2012-2022), Renault Koleos', '15208-65F0A', 'Oferta', 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=600&q=80'),
(2, 'CLT-LUK-620', 2, 'Kit de Embrague (Clutch) RepSet 620 3084 00', 'LuK RepSet', 'Kit completo con plato opresor, disco orgánico de amortiguación torsional y collarín mecánico.', 2450.00, NULL, 'Chevrolet Aveo 1.6L (2008-2018), Pontiac G3 1.6L', NULL, 'Más vendido', 'assets/img/clutch.svg'),
(3, 'BND-GAT-6PK', 3, 'Banda Micro-V Serpentina 6PK1195', 'Gates', 'Banda de accesorios en compuesto EPDM resistente al calor y resequedad del clima yucateco.', 340.00, 295.00, 'Volkswagen Vento 1.6L (2014-2022), VW Polo 1.6L', NULL, 'Oferta', 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80'),
(4, 'OIL-MOT-5W30', 5, 'Aceite Motor 100% Sintético 5W-30 (Garrafa 5 Litros)', 'Motul 8100 X-cess', 'Protección antidesgaste superior con especificación API SP y dexos1 Gen 2.', 980.00, NULL, 'Universal para motores a gasolina modernos', NULL, 'Más vendido', 'https://images.unsplash.com/photo-1596838132731-3301c3fd4317?auto=format&fit=crop&w=600&q=80'),
(5, 'FRN-CER-WAG', 4, 'Juego de Balatas Delanteras Cerámicas QuickStop', 'Wagner Brake', 'Compuesto cerámico libre de ruidos y polvo metálico. Incluye láminas silenciadoras.', 760.00, 680.00, 'Toyota Yaris 1.5L (2016-2023), Toyota Avanza 1.5L', NULL, 'Garantía', 'https://images.unsplash.com/photo-1600790142055-619df03207e6?auto=format&fit=crop&w=600&q=80'),
(6, 'FLT-AIR-KNA', 1, 'Filtro de Aire de Alto Flujo Lavable 33-2414', 'K&N Engineering', 'Incrementa aceleración y flujo de aire. Lavable y reutilizable con garantía de por vida.', 1320.00, NULL, 'Honda Civic 1.8L (2006-2015), Honda HR-V 1.8L', NULL, 'Nuevo', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80');

-- Inventario en las 3 sucursales
INSERT INTO `inventario_sucursal` (`producto_id`, `sucursal_id`, `stock`, `stock_minimo`) VALUES
(1, 1, 25, 5), (1, 2, 15, 3), (1, 3, 8, 2),
(2, 1, 7, 2),  (2, 2, 3, 1),  (2, 3, 2, 1),
(3, 1, 14, 3), (3, 2, 10, 2), (3, 3, 4, 1),
(4, 1, 18, 4), (4, 2, 12, 3), (4, 3, 4, 2),
(5, 1, 9, 2),  (5, 2, 6, 2),  (5, 3, 4, 1),
(6, 1, 4, 1),  (6, 2, 3, 1),  (6, 3, 0, 1);

-- Cupones
INSERT INTO `cupones` (`codigo`, `titulo`, `descripcion`, `tipo_descuento`, `valor_descuento`, `pedido_minimo`, `valido_hasta`) VALUES
('TSIGO10', '10% OFF en tu Primer Pedido', 'Válido en filtros, lubricantes y bandas en compras mayores a $500.', 'porcentaje', 10.00, 500.00, '2026-12-31'),
('MERIDAFREE', 'Envío Gratis en Mérida', 'Aplica en pedidos a domicilio superiores a $999 en el periférico.', 'fijo', 80.00, 999.00, '2026-11-30'),
('AFINACION200', '$200 MXN en Combo de Afinación', 'Al comprar aceite sintético + 2 filtros en el mismo pedido.', 'fijo', 200.00, 1200.00, '2026-10-31');

-- Pedidos iniciales
INSERT INTO `pedidos` (`id`, `folio`, `cliente_nombre`, `cliente_telefono`, `cliente_email`, `tipo_entrega`, `sucursal_recoleccion_id`, `subtotal`, `descuento`, `total`, `cupon_codigo`, `estado`) VALUES
(1, 'TS-2026-0842', 'Carlos Mendiburu', '9995320314', 'carlos.mendi@gmail.com', 'recoleccion_tienda', 1, 1290.00, 129.00, 1161.00, 'TSIGO10', 'listo_recoleccion'),
(2, 'TS-2026-0843', 'Taller Mecánico El Águila', '9998765432', NULL, 'envio_domicilio', NULL, 2450.00, 0.00, 2450.00, NULL, 'en_ruta');

INSERT INTO `pedido_detalles` (`pedido_id`, `producto_id`, `precio_unitario`, `cantidad`, `subtotal`) VALUES
(1, 1, 155.00, 2, 310.00),
(1, 4, 980.00, 1, 980.00),
(2, 2, 2450.00, 1, 2450.00);

-- Servicios del Taller
INSERT INTO `servicios_taller` (`id`, `slug`, `titulo`, `categoria`, `descripcion`, `horas_estimadas`, `precio_mano_obra`) VALUES
(1, 'srv-afinacion', 'Afinación Mayor de Motor', 'Mantenimiento Preventivo', 'Cambio de aceite, filtro sintético, filtro de aire, bujías y lavado de inyectores por ultrasonido.', 3.5, 850.00),
(2, 'srv-clutch', 'Instalación de Kit de Embrague (Clutch)', 'Transmisión', 'Bajada de caja manual, rectificado de volante motriz e instalación de kit LuK nuevo.', 5.0, 1600.00),
(3, 'srv-frenos', 'Servicio Completo de Frenos', 'Frenos y Seguridad', 'Balatas cerámicas delanteras, rectificado de discos y purga de líquido DOT 4.', 2.0, 650.00),
(4, 'srv-banda', 'Cambio de Banda Serpentina / Distribución', 'Distribución', 'Reemplazo de polea tensora, polea loca y banda según torque oficial.', 2.5, 750.00),
(5, 'srv-escaner', 'Diagnóstico Computarizado Escáner OBD2', 'Diagnóstico', 'Lectura de códigos Check Engine, reseteo de testigos de servicio e informe técnico.', 1.0, 350.00);

-- Citas en Taller
INSERT INTO `citas_taller` (`folio`, `cliente_nombre`, `cliente_telefono`, `vehiculo_marca`, `vehiculo_modelo`, `vehiculo_anio`, `vehiculo_placas`, `servicio_id`, `sucursal_id`, `fecha_cita`, `horario`, `estado`) VALUES
('CIT-2026-101', 'Fernando Alcocer', '9994567890', 'Nissan', 'Versa', 2019, 'YZC-412-D', 1, 1, '2026-09-30', '09:00 AM', 'confirmada'),
('CIT-2026-102', 'Mariana González', '9997654321', 'Chevrolet', 'Aveo', 2016, 'YSB-890-C', 2, 2, '2026-09-30', '11:30 AM', 'agendada');

-- Órdenes de Trabajo Activas
INSERT INTO `ordenes_trabajo` (`folio`, `cliente_nombre`, `cliente_telefono`, `sucursal_id`, `vehiculo_marca`, `vehiculo_modelo`, `vehiculo_anio`, `vehiculo_placas`, `vehiculo_color`, `vehiculo_kilometraje`, `mecanico_id`, `nivel_gasolina`, `tiene_rayones`, `estado`, `costo_mano_obra`, `costo_refacciones`, `total_orden`, `dias_garantia`, `foto_evidencia_url`) VALUES
('ORD-TL-801', 'Javier Quintal', '9993456789', 1, 'Volkswagen', 'Vento', 2018, 'YZA-789-B', 'Gris Plata', 85200, 8, '1/2', 1, 'en_reparacion', 650.00, 680.00, 1330.00, 90, 'https://images.unsplash.com/photo-1600790142055-619df03207e6?auto=format&fit=crop&w=600&q=80'),
('ORD-TL-802', 'Auto Lavado y Taxis Mérida', '9995556677', 1, 'Chevrolet', 'Aveo', 2017, 'YXB-112-E', 'Blanco', 145000, 7, '3/4', 0, 'espera_refacciones', 1600.00, 2450.00, 4050.00, 180, 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80');

INSERT INTO `orden_refacciones` (`orden_id`, `producto_id`, `cantidad`, `precio_unitario`, `subtotal`) VALUES
(1, 5, 1, 680.00, 680.00),
(2, 2, 1, 2450.00, 2450.00);
