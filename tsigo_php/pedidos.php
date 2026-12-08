<?php
// pedidos.php
require_once __DIR__ . '/config/db.php';
$page_title = "Rastreo y Seguimiento de Pedidos";

$busqueda = trim($_GET['folio'] ?? 'TS-2026-0842');
$pedido_encontrado = null;
$detalles_pedido = [];

if ($busqueda !== '') {
    $stmt = $pdo->prepare("
        SELECT p.*, s.nombre AS sucursal_nombre, s.direccion AS sucursal_direccion
        FROM pedidos p
        LEFT JOIN sucursales s ON p.sucursal_recoleccion_id = s.id
        WHERE p.folio = :q OR p.cliente_telefono LIKE :q2
        LIMIT 1
    ");
    $stmt->execute([':q' => $busqueda, ':q2' => "%" . $busqueda . "%"]);
    $pedido_encontrado = $stmt->fetch();

    if ($pedido_encontrado) {
        $stmt_det = $pdo->prepare("
            SELECT d.*, pr.titulo, pr.sku
            FROM pedido_detalles d
            JOIN productos pr ON d.producto_id = pr.id
            WHERE d.pedido_id = :pid
        ");
        $stmt_det->execute([':pid' => $pedido_encontrado['id']]);
        $detalles_pedido = $stmt_det->fetchAll();
    }
}

include __DIR__ . '/includes/header.php';
include __DIR__ . '/includes/navbar.php';
?>

<div class="max-w-4xl mx-auto px-4 py-10 space-y-8">
  <div class="text-center space-y-2">
    <h1 class="text-3xl font-black text-slate-900">Rastreo de Pedidos de Refacciones</h1>
    <p class="text-slate-600 text-sm max-w-lg mx-auto">
      Ingresa tu folio (ej. <strong>TS-2026-0842</strong>) o tu teléfono de WhatsApp registrado para conocer el estado de surtido de tus refacciones.
    </p>
  </div>

  <form action="pedidos.php" method="GET" class="max-w-xl mx-auto flex gap-2">
    <div class="flex-1 relative">
      <input type="text" name="folio" value="<?php echo htmlspecialchars($busqueda); ?>" placeholder="Folio de pedido (ej: TS-2026-0842)..." class="w-full text-sm bg-white border border-slate-300 rounded-xl py-3 pl-4 pr-10 outline-none focus:border-red-600 font-mono uppercase shadow-sm">
      <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5"></i>
    </div>
    <button type="submit" class="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow transition-colors">
      Consultar
    </button>
  </form>

  <?php if ($pedido_encontrado): ?>
    <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-8 shadow-sm">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
        <div>
          <div class="text-xs text-slate-500 font-semibold">Folio de Pedido:</div>
          <div class="text-2xl font-black text-slate-900 font-mono">
            #<?php echo htmlspecialchars($pedido_encontrado['folio']); ?>
          </div>
          <div class="text-xs text-slate-400 mt-1">
            Registrado el: <?php echo date('d/m/Y H:i', strtotime($pedido_encontrado['creado_el'])); ?>
          </div>
        </div>

        <div class="flex flex-col sm:items-end">
          <span class="text-xs text-slate-500 font-semibold">Estado actual:</span>
          <span class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-800 uppercase mt-1">
            <i data-lucide="clock" class="w-3.5 h-3.5"></i> <?php echo str_replace('_', ' ', $pedido_encontrado['estado']); ?>
          </span>
        </div>
      </div>

      <!-- Stepper Visual -->
      <div class="space-y-4">
        <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider">Línea de tiempo de entrega:</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <?php
            $etapas = [
              'recibido'          => ['Paso 1', 'Recibido', 'Registrado en MySQL'],
              'en_preparacion'    => ['Paso 2', 'En Preparación', 'Almacén surtiendo piezas'],
              'listo_recoleccion' => ['Paso 3', 'Listo / En Ruta', 'En sucursal o con repartidor'],
              'completado'        => ['Paso 4', 'Completado', 'Entregado al cliente']
            ];
            $orden_actual = $pedido_encontrado['estado'];
            $mapa = ['recibido' => 1, 'en_preparacion' => 2, 'listo_recoleccion' => 3, 'en_ruta' => 3, 'completado' => 4];
            $idx_actual = $mapa[$orden_actual] ?? 1;

            $i = 1;
            foreach ($etapas as $k => $step):
              $isDone = ($i < $idx_actual);
              $isCurrent = ($i === $idx_actual);
          ?>
            <div class="p-4 rounded-xl border <?php echo $isCurrent ? 'border-red-600 bg-red-50/50 ring-1 ring-red-600/30' : ($isDone ? 'border-green-200 bg-green-50/40' : 'border-slate-100 bg-slate-50 text-slate-400'); ?>">
              <div class="flex items-center justify-between mb-2">
                <span class="text-[11px] font-bold"><?php echo $step[0]; ?></span>
                <?php if ($isDone): ?>
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-green-600"></i>
                <?php elseif ($isCurrent): ?>
                  <span class="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
                <?php else: ?>
                  <span class="w-2 h-2 rounded-full bg-slate-300"></span>
                <?php endif; ?>
              </div>
              <div class="text-xs font-bold <?php echo $isCurrent ? 'text-red-600' : 'text-slate-800'; ?>">
                <?php echo $step[1]; ?>
              </div>
              <div class="text-[11px] text-slate-500 mt-0.5"><?php echo $step[2]; ?></div>
            </div>
          <?php $i++; endforeach; ?>
        </div>
      </div>

      <!-- Detalles del Pedido y Entrega -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100 text-xs">
        <div class="space-y-2">
          <h4 class="font-bold text-slate-800 text-sm">Refacciones en el Pedido:</h4>
          <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            <?php foreach ($detalles_pedido as $det): ?>
              <div class="p-3 flex justify-between items-center bg-white">
                <div>
                  <div class="font-bold text-slate-800"><?php echo htmlspecialchars($det['titulo']); ?></div>
                  <div class="text-slate-500 font-mono text-[11px]">
                    SKU: <?php echo htmlspecialchars($det['sku']); ?> | Cantidad: <?php echo $det['cantidad']; ?>
                  </div>
                </div>
                <div class="font-bold text-slate-900">$<?php echo number_format($det['subtotal'], 2); ?> MXN</div>
              </div>
            <?php endforeach; ?>
          </div>
        </div>

        <div class="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <h4 class="font-bold text-slate-800 text-sm">Información de Entrega:</h4>
          <div class="space-y-1.5 text-slate-600">
            <div><strong>Cliente:</strong> <?php echo htmlspecialchars($pedido_encontrado['cliente_nombre']); ?></div>
            <div><strong>Teléfono:</strong> <?php echo htmlspecialchars($pedido_encontrado['cliente_telefono']); ?></div>
            <div class="pt-2 border-t border-slate-200">
              <strong>Modalidad:</strong> <?php echo $pedido_encontrado['tipo_entrega'] === 'recoleccion_tienda' ? 'Recolección en Tienda Mérida' : 'A Domicilio en Mérida'; ?>
            </div>
            <?php if ($pedido_encontrado['tipo_entrega'] === 'recoleccion_tienda' && !empty($pedido_encontrado['sucursal_nombre'])): ?>
              <div><strong>Sucursal:</strong> <?php echo htmlspecialchars($pedido_encontrado['sucursal_nombre']); ?> (<?php echo htmlspecialchars($pedido_encontrado['sucursal_direccion']); ?>)</div>
            <?php endif; ?>
            <?php if ($pedido_encontrado['tipo_entrega'] === 'envio_domicilio' && !empty($pedido_encontrado['direccion_entrega'])): ?>
              <div><strong>Dirección:</strong> <?php echo htmlspecialchars($pedido_encontrado['direccion_entrega']); ?></div>
            <?php endif; ?>
            <div class="pt-2 text-sm font-black text-slate-900 flex justify-between border-t border-slate-200">
              <span>Total Pedido:</span>
              <span class="text-red-600">$<?php echo number_format($pedido_encontrado['total'], 2); ?> MXN</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  <?php else: ?>
    <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
      <i data-lucide="alert-circle" class="w-10 h-10 text-amber-500 mx-auto"></i>
      <h3 class="text-base font-bold text-slate-800">No encontramos ningún pedido con ese folio</h3>
      <p class="text-xs text-slate-500 max-w-sm mx-auto">
        Verifica el folio en tu chat de WhatsApp o contacta a nuestro Asesor Virtual.
      </p>
    </div>
  <?php endif; ?>
</div>

<?php
include __DIR__ . '/includes/chatbot.php';
include __DIR__ . '/includes/footer.php';
?>
