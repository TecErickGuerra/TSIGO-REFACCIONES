<?php
// panel.php
require_once __DIR__ . '/config/db.php';
$page_title = "Panel Operativo T-SIGO (RBAC)";

$current_role = $_SESSION['user_role'] ?? 'cliente';

// Procesar actualización rápida de estado de pedido desde el panel
if (isset($_POST['actualizar_pedido'])) {
    $ped_id = (int)$_POST['pedido_id'];
    $nuevo_estado = $_POST['nuevo_estado'];
    $stmt_up = $pdo->prepare("UPDATE pedidos SET estado = :est WHERE id = :id");
    $stmt_up->execute([':est' => $nuevo_estado, ':id' => $ped_id]);
    header("Location: panel.php");
    exit;
}

// Procesar actualización rápida de orden de taller
if (isset($_POST['actualizar_orden_taller'])) {
    $orden_id = (int)$_POST['orden_id'];
    $nuevo_estado = $_POST['nuevo_estado'];
    $stmt_uo = $pdo->prepare("UPDATE ordenes_trabajo SET estado = :est WHERE id = :id");
    $stmt_uo->execute([':est' => $nuevo_estado, ':id' => $orden_id]);
    header("Location: panel.php");
    exit;
}

// Consultas de datos según rol
$pedidos_mostrador = $pdo->query("SELECT * FROM pedidos WHERE tipo_entrega = 'recoleccion_tienda' ORDER BY id DESC LIMIT 5")->fetchAll();
$pedidos_reparto = $pdo->query("SELECT * FROM pedidos WHERE tipo_entrega = 'envio_domicilio' ORDER BY id DESC LIMIT 5")->fetchAll();
$productos_inventario = $pdo->query("
    SELECT p.*, c.nombre as categoria_nombre, COALESCE(SUM(inv.stock), 0) as stock_total 
    FROM productos p 
    JOIN categorias c ON p.categoria_id = c.id
    LEFT JOIN inventario_sucursal inv ON p.id = inv.producto_id
    GROUP BY p.id
")->fetchAll();

$ordenes_taller = $pdo->query("
    SELECT o.*, u.nombre_completo as mecanico_nombre, s.nombre as sucursal_nombre
    FROM ordenes_trabajo o
    LEFT JOIN usuarios u ON o.mecanico_id = u.id
    JOIN sucursales s ON o.sucursal_id = s.id
    ORDER BY o.id DESC
")->fetchAll();

$citas_hoy = $pdo->query("
    SELECT c.*, s.titulo as servicio_titulo 
    FROM citas_taller c
    JOIN servicios_taller s ON c.servicio_id = s.id
    ORDER BY c.id DESC LIMIT 5
")->fetchAll();

$sucursales_kpi = $pdo->query("SELECT * FROM sucursales WHERE activo = 1")->fetchAll();

include __DIR__ . '/includes/header.php';
include __DIR__ . '/includes/navbar.php';
?>

<div class="max-w-7xl mx-auto px-4 py-8 space-y-6">
  <!-- Header del Panel -->
  <div class="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
    <div class="space-y-2">
      <div class="inline-flex items-center gap-2 bg-red-600/20 text-red-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
        <i data-lucide="shield-check" class="w-4 h-4 text-red-500"></i> Backoffice Operativo T-SIGO (PHP & MySQL)
      </div>
      <h1 class="text-2xl sm:text-3xl font-black">
        Panel de Control Multi-Rol (RBAC)
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 max-w-xl">
        Base de datos MySQL relacional con vistas dedicadas para mostrador, almacén, logística de reparto y bahías de servicio automotriz.
      </p>
    </div>

    <!-- Simulador Rápido de Roles -->
    <div class="bg-slate-800/90 border border-slate-700 p-3 rounded-2xl space-y-2">
      <span class="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
        Prueba de Roles (Haz clic para alternar vista):
      </span>
      <div class="flex flex-wrap gap-1.5">
        <?php foreach ($role_labels as $rk => $rdata): ?>
          <a href="?cambiar_rol=<?php echo $rk; ?>" class="text-xs px-3 py-1.5 rounded-xl font-bold transition-all <?php echo $current_role === $rk ? 'bg-red-600 text-white shadow-md' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'; ?>">
            <?php echo $rdata['label']; ?>
          </a>
        <?php endforeach; ?>
      </div>
    </div>
  </div>

  <!-- 1. VISTA: CAJERO / VENDEDOR DE MOSTRADOR -->
  <?php if ($current_role === 'cajero_vendedor'): ?>
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">Pedidos Recolección Tienda</span>
          <div class="text-2xl font-black text-slate-900"><?php echo count($pedidos_mostrador); ?> pedidos</div>
          <div class="text-[11px] text-blue-600">Sucursal Mérida Centro</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">Ventas Mostrador Hoy</span>
          <div class="text-2xl font-black text-slate-900">$18,450.00 MXN</div>
          <div class="text-[11px] text-green-600">14 tickets emitidos</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">WhatsApp de Atención</span>
          <div class="text-2xl font-black text-slate-900"><?php echo TSIGO_WHATSAPP_PHONE; ?></div>
          <div class="text-[11px] text-amber-600">Canal directo activo</div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <h3 class="font-bold text-slate-900 text-base">Pedidos Web Listos para Entrega en Mostrador</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-slate-400 font-bold uppercase">
                <th class="py-2.5">Folio</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <?php foreach ($pedidos_mostrador as $p): ?>
                <tr class="hover:bg-slate-50">
                  <td class="py-3 font-mono font-bold text-slate-900">#<?php echo htmlspecialchars($p['folio']); ?></td>
                  <td>
                    <div class="font-semibold text-slate-800"><?php echo htmlspecialchars($p['cliente_nombre']); ?></div>
                    <div class="text-slate-400 text-[11px]"><?php echo htmlspecialchars($p['cliente_telefono']); ?></div>
                  </td>
                  <td class="font-bold text-slate-900">$<?php echo number_format($p['total'], 2); ?></td>
                  <td>
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 uppercase">
                      <?php echo $p['estado']; ?>
                    </span>
                  </td>
                  <td>
                    <?php if ($p['estado'] !== 'completado'): ?>
                      <form method="POST" class="inline">
                        <input type="hidden" name="actualizar_pedido" value="1">
                        <input type="hidden" name="pedido_id" value="<?php echo $p['id']; ?>">
                        <input type="hidden" name="nuevo_estado" value="completado">
                        <button type="submit" class="bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs">
                          Entregar y Cobrar ✓
                        </button>
                      </form>
                    <?php else: ?>
                      <span class="text-green-600 font-bold">Completado ✓</span>
                    <?php endif; ?>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  <?php endif; ?>

  <!-- 2. VISTA: ENCARGADO DE ALMACÉN / INVENTARIO -->
  <?php if ($current_role === 'encargado_almacen'): ?>
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-amber-50 p-5 rounded-2xl border border-amber-200 space-y-1">
          <span class="text-xs font-bold text-amber-800 uppercase flex items-center gap-1.5">
            <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-600"></i> Alerta de Stock Mínimo
          </span>
          <div class="text-2xl font-black text-amber-900">Refacciones en Mérida</div>
          <div class="text-[11px] text-amber-700">Monitoreo activo por sucursal</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">Catálogo Activo</span>
          <div class="text-2xl font-black text-slate-900"><?php echo count($productos_inventario); ?> referencias</div>
          <div class="text-[11px] text-blue-600">Filtros, clutch, bandas, lubricantes</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">Almacén Central</span>
          <div class="text-2xl font-black text-slate-900">Mérida Centro</div>
          <div class="text-[11px] text-green-600">Traspasos activos hacia Altabrisa/Caucel</div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <h3 class="font-bold text-slate-900 text-base">Inventario de Refacciones en MySQL</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-slate-400 font-bold uppercase">
                <th class="py-2.5">SKU</th>
                <th>Refacción</th>
                <th>Marca</th>
                <th>Categoría</th>
                <th>Stock Total</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <?php foreach ($productos_inventario as $pr): ?>
                <tr class="hover:bg-slate-50">
                  <td class="py-3 font-mono font-bold text-slate-800"><?php echo htmlspecialchars($pr['sku']); ?></td>
                  <td class="font-semibold text-slate-900"><?php echo htmlspecialchars($pr['titulo']); ?></td>
                  <td class="text-slate-600"><?php echo htmlspecialchars($pr['marca']); ?></td>
                  <td class="text-slate-500"><?php echo htmlspecialchars($pr['categoria_nombre']); ?></td>
                  <td class="font-black text-slate-900"><?php echo $pr['stock_total']; ?> piezas</td>
                  <td>
                    <button onclick="alert('Entrada de inventario registrada en MySQL para SKU: <?php echo $pr['sku']; ?>')" class="bg-slate-900 hover:bg-red-600 text-white font-bold text-[11px] px-2.5 py-1 rounded-lg">
                      + Entrada Stock
                    </button>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  <?php endif; ?>

  <!-- 3. VISTA: REPARTIDOR MÉRIDA -->
  <?php if ($current_role === 'repartidor'): ?>
    <div class="space-y-6">
      <div class="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-emerald-800 uppercase">Hoja de Ruta de Reparto Local</span>
          <h3 class="text-xl font-black text-emerald-950"><?php echo count($pedidos_reparto); ?> entregas en Mérida</h3>
          <p class="text-xs text-emerald-700">Rutas activas en colonias de Mérida y periférico</p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black">
          <i data-lucide="truck" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="space-y-4">
        <?php foreach ($pedidos_reparto as $ord): ?>
          <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="font-mono font-black text-sm text-slate-900">#<?php echo htmlspecialchars($ord['folio']); ?></span>
              <span class="text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full uppercase">
                <?php echo $ord['estado']; ?>
              </span>
            </div>

            <div class="space-y-1 text-xs">
              <div class="font-bold text-slate-900 text-sm"><?php echo htmlspecialchars($ord['cliente_nombre']); ?></div>
              <div class="text-slate-600 flex items-center gap-1">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-red-500"></i>
                <span><?php echo htmlspecialchars($ord['direccion_entrega'] ?: 'Dirección en Mérida'); ?></span>
              </div>
              <div class="text-slate-500">Tel: <?php echo htmlspecialchars($ord['cliente_telefono']); ?></div>
            </div>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
              <a href="https://wa.me/<?php echo preg_replace('/\D/', '', $ord['cliente_telefono']); ?>?text=<?php echo urlencode('Hola ' . $ord['cliente_nombre'] . ', soy tu repartidor de T-SIGO. Ya voy en camino con tus refacciones.'); ?>" target="_blank" class="bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-2 rounded-xl flex items-center gap-1">
                <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
                <span>Avisar por WhatsApp</span>
              </a>

              <?php if ($ord['estado'] !== 'completado'): ?>
                <form method="POST" class="inline">
                  <input type="hidden" name="actualizar_pedido" value="1">
                  <input type="hidden" name="pedido_id" value="<?php echo $ord['id']; ?>">
                  <input type="hidden" name="nuevo_estado" value="completado">
                  <button type="submit" class="bg-slate-900 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-xl">
                    Confirmar Entregado ✓
                  </button>
                </form>
              <?php else: ?>
                <span class="text-green-600 font-black">Entrega Completada</span>
              <?php endif; ?>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  <?php endif; ?>

  <!-- 4. VISTA: JEFE DE TALLER (FASE 2) -->
  <?php if ($current_role === 'jefe_taller'): ?>
    <div class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Órdenes en Taller</span>
          <div class="text-2xl font-black text-slate-900"><?php echo count($ordenes_taller); ?> unidades</div>
          <div class="text-[11px] text-blue-600">Bahías activas en Mérida</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Citas Registradas</span>
          <div class="text-2xl font-black text-slate-900"><?php echo count($citas_hoy); ?> citas</div>
          <div class="text-[11px] text-green-600">Desde portal web</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Tiempo Promedio</span>
          <div class="text-2xl font-black text-slate-900">2.8 horas</div>
          <div class="text-[11px] text-green-600">Afinación y Frenos</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Garantías Activas</span>
          <div class="text-2xl font-black text-slate-900">100% cubiertas</div>
          <div class="text-[11px] text-slate-500">Refacciones originales</div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <h3 class="font-bold text-slate-900 text-base">Tablero Operativo de Bahías (Órdenes Activas)</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <?php foreach ($ordenes_taller as $wo): ?>
            <div class="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div class="flex items-center justify-between">
                <span class="font-mono text-xs font-black text-slate-900">#<?php echo htmlspecialchars($wo['folio']); ?></span>
                <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase bg-blue-100 text-blue-800">
                  <?php echo str_replace('_', ' ', $wo['estado']); ?>
                </span>
              </div>

              <div>
                <h4 class="font-bold text-slate-900 text-sm">
                  <?php echo htmlspecialchars($wo['vehiculo_marca'] . ' ' . $wo['vehiculo_modelo'] . ' (' . $wo['vehiculo_anio'] . ')'); ?>
                </h4>
                <div class="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                  <span class="font-mono bg-white px-1.5 py-0.5 rounded border text-[11px]">Placas: <?php echo htmlspecialchars($wo['vehiculo_placas']); ?></span>
                  <span>Km: <?php echo number_format($wo['vehiculo_kilometraje']); ?></span>
                </div>
              </div>

              <div class="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                <div class="flex justify-between"><span class="text-slate-500">Cliente:</span> <span class="font-semibold text-slate-800"><?php echo htmlspecialchars($wo['cliente_nombre']); ?></span></div>
                <div class="flex justify-between"><span class="text-slate-500">Mecánico:</span> <span class="font-bold text-red-600"><?php echo htmlspecialchars($wo['mecanico_nombre'] ?: 'Don Ricardo Chan'); ?></span></div>
                <div class="flex justify-between"><span class="text-slate-500">Total presupuesto:</span> <span class="font-black text-slate-900">$<?php echo number_format($wo['total_orden'], 2); ?> MXN</span></div>
              </div>

              <form method="POST" class="flex items-center justify-between gap-2 pt-2">
                <input type="hidden" name="actualizar_orden_taller" value="1">
                <input type="hidden" name="orden_id" value="<?php echo $wo['id']; ?>">
                <select name="nuevo_estado" class="text-xs border border-slate-300 rounded-lg p-1.5 bg-white font-semibold outline-none">
                  <option value="recepcion" <?php echo $wo['estado'] === 'recepcion' ? 'selected' : ''; ?>>Recepción</option>
                  <option value="diagnostico" <?php echo $wo['estado'] === 'diagnostico' ? 'selected' : ''; ?>>Diagnóstico</option>
                  <option value="espera_refacciones" <?php echo $wo['estado'] === 'espera_refacciones' ? 'selected' : ''; ?>>Espera Refacciones</option>
                  <option value="en_reparacion" <?php echo $wo['estado'] === 'en_reparacion' ? 'selected' : ''; ?>>En Reparación</option>
                  <option value="control_calidad" <?php echo $wo['estado'] === 'control_calidad' ? 'selected' : ''; ?>>Control de Calidad</option>
                  <option value="listo_entrega" <?php echo $wo['estado'] === 'listo_entrega' ? 'selected' : ''; ?>>Listo Entrega</option>
                  <option value="entregado" <?php echo $wo['estado'] === 'entregado' ? 'selected' : ''; ?>>Entregado</option>
                </select>
                <button type="submit" class="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3 py-1.5 rounded-lg">
                  Actualizar Estatus
                </button>
              </form>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    </div>
  <?php endif; ?>

  <!-- 5. VISTA: MECÁNICO DE TALLER (FASE 2) -->
  <?php if ($current_role === 'mecanico'): ?>
    <div class="space-y-6">
      <div class="bg-slate-950 text-white p-6 rounded-2xl flex items-center justify-between shadow-lg">
        <div>
          <span class="text-xs font-bold text-yellow-400 uppercase tracking-wider">
            Trabajo Diario Asignado en Bahía
          </span>
          <h2 class="text-2xl font-black mt-1">Don Ricardo Chan (Mecánico Especialista)</h2>
          <p class="text-xs text-slate-400">Sucursal Mérida Centro • Bahía 1</p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center font-black">
          <i data-lucide="wrench" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="space-y-4">
        <h3 class="font-bold text-slate-900 text-base">Mis Órdenes Activas:</h3>
        <?php foreach ($ordenes_taller as $wo): ?>
          <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <span class="font-mono text-sm font-black bg-slate-100 px-2 py-1 rounded">#<?php echo htmlspecialchars($wo['folio']); ?></span>
                <h4 class="font-bold text-base text-slate-900">
                  <?php echo htmlspecialchars($wo['vehiculo_marca'] . ' ' . $wo['vehiculo_modelo']); ?> (<?php echo htmlspecialchars($wo['vehiculo_placas']); ?>)
                </h4>
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 uppercase">
                <?php echo str_replace('_', ' ', $wo['estado']); ?>
              </span>
            </div>

            <div class="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
              <button onclick="alert('Cámara activada: Foto de evidencia de pieza reemplazada guardada.')" class="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3 py-2 rounded-xl flex items-center gap-1.5">
                <i data-lucide="camera" class="w-4 h-4 text-red-600"></i>
                <span>Subir Foto Evidencia</span>
              </button>

              <form method="POST" class="inline">
                <input type="hidden" name="actualizar_orden_taller" value="1">
                <input type="hidden" name="orden_id" value="<?php echo $wo['id']; ?>">
                <input type="hidden" name="nuevo_estado" value="control_calidad">
                <button type="submit" class="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-xl">
                  Pasar a Control de Calidad ✓
                </button>
              </form>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  <?php endif; ?>

  <!-- 6. VISTA: SUPERVISOR DE SUCURSAL -->
  <?php if ($current_role === 'supervisor'): ?>
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Corte de Caja Sucursal</span>
          <div class="text-2xl font-black text-slate-900">$48,290.00 MXN</div>
          <div class="text-[11px] text-green-600">+12% vs día anterior</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Cumplimiento Meta Mes</span>
          <div class="text-2xl font-black text-slate-900">84.2%</div>
          <div class="text-[11px] text-blue-600">Faltan $62,000 para bono</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Tickets Emitidos</span>
          <div class="text-2xl font-black text-slate-900">46 ventas</div>
          <div class="text-[11px] text-slate-500">Ticket promedio: $1,050</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Devoluciones / Garantías</span>
          <div class="text-2xl font-black text-slate-900">1 pendiente</div>
          <div class="text-[11px] text-amber-600">Requiere tu autorización</div>
        </div>
      </div>
    </div>
  <?php endif; ?>

  <!-- 7. VISTA: ADMIN GENERAL / DIRECCIÓN -->
  <?php if ($current_role === 'admin_general' || $current_role === 'cliente'): ?>
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-slate-950 text-white p-5 rounded-2xl space-y-1">
          <span class="text-xs font-bold text-slate-400 uppercase">Ingresos Totales (Mes)</span>
          <div class="text-2xl font-black text-white">$342,800.00 MXN</div>
          <div class="text-[11px] text-green-400">+18.4% vs mes anterior</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">Refacciones en Catálogo</span>
          <div class="text-2xl font-black text-slate-900"><?php echo count($productos_inventario); ?> SKUs</div>
          <div class="text-[11px] text-blue-600">Fram, LuK, Gates, Motul</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">Sucursales Mérida</span>
          <div class="text-2xl font-black text-slate-900"><?php echo count($sucursales_kpi); ?> activas</div>
          <div class="text-[11px] text-slate-500">Centro, Altabrisa y Caucel</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
          <span class="text-xs font-bold text-slate-500 uppercase">Base de Datos</span>
          <div class="text-2xl font-black text-red-600">MySQL / XAMPP</div>
          <div class="text-[11px] text-slate-500">Tablas relacionales activas</div>
        </div>
      </div>
    </div>
  <?php endif; ?>
</div>

<?php
include __DIR__ . '/includes/chatbot.php';
include __DIR__ . '/includes/footer.php';
?>
