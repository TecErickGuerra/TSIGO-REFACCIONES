<?php
// sucursales.php
require_once __DIR__ . '/config/db.php';
$page_title = "Sucursales de Refacciones en Mérida, Yucatán";

$stmt = $pdo->query("SELECT * FROM sucursales WHERE activo = 1 ORDER BY es_matriz DESC");
$sucursales = $stmt->fetchAll();

include __DIR__ . '/includes/header.php';
include __DIR__ . '/includes/navbar.php';
?>

<div class="max-w-7xl mx-auto px-4 py-10 space-y-8">
  <div class="text-center max-w-2xl mx-auto space-y-3">
    <div class="inline-flex items-center gap-1.5 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
      <i data-lucide="map-pin" class="w-3.5 h-3.5 text-blue-600"></i> Presencia en Mérida
    </div>
    <h1 class="text-3xl sm:text-4xl font-black text-slate-900">
      Sucursales T-SIGO en Mérida
    </h1>
    <p class="text-slate-600 text-sm">
      Visítanos en cualquiera de nuestros 3 puntos de venta y taller o solicita recolección express de tus refacciones sin costo de envío.
    </p>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <?php foreach ($sucursales as $s): 
      $maps_url = "https://www.google.com/maps/search/?api=1&query=" . urlencode($s['nombre'] . " " . $s['direccion']);
      $wa_url = "https://wa.me/" . $s['whatsapp'] . "?text=" . urlencode("Hola " . $s['nombre'] . ", tengo dudas sobre refacciones o taller.");
    ?>
      <div class="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all space-y-5">
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full uppercase">
              Zona <?php echo htmlspecialchars($s['zona']); ?>
            </span>
            <?php if ($s['es_matriz']): ?>
              <span class="text-[11px] bg-slate-900 text-white font-bold px-2 py-0.5 rounded">Matriz & Almacén</span>
            <?php else: ?>
              <span class="text-[11px] bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded">Sucursal</span>
            <?php endif; ?>
          </div>

          <div>
            <h3 class="text-lg font-black text-slate-900"><?php echo htmlspecialchars($s['nombre']); ?></h3>
            <p class="text-xs text-slate-600 mt-1 flex items-start gap-1.5 leading-relaxed">
              <i data-lucide="map-pin" class="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5"></i>
              <span><?php echo htmlspecialchars($s['direccion']); ?></span>
            </p>
          </div>

          <div class="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1">
            <div class="font-bold text-slate-700 flex items-center gap-1.5">
              <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-500"></i> Horario de Atención:
            </div>
            <div class="text-slate-600"><?php echo htmlspecialchars($s['horario']); ?></div>
          </div>

          <div class="space-y-1 text-xs">
            <div class="font-bold text-slate-700">Teléfono:</div>
            <div class="text-slate-600 font-mono"><?php echo htmlspecialchars($s['telefono']); ?></div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 text-xs pt-4 border-t border-slate-100">
          <a href="<?php echo $maps_url; ?>" target="_blank" class="p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl flex items-center justify-center gap-1 transition-colors">
            <i data-lucide="navigation" class="w-3.5 h-3.5 text-blue-600"></i>
            <span>Ver Mapa</span>
          </a>
          <a href="<?php echo $wa_url; ?>" target="_blank" class="p-2 bg-green-50 hover:bg-green-100 text-green-700 font-semibold rounded-xl flex items-center justify-center gap-1 transition-colors">
            <i data-lucide="message-square" class="w-3.5 h-3.5 text-green-600"></i>
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</div>

<?php
include __DIR__ . '/includes/chatbot.php';
include __DIR__ . '/includes/footer.php';
?>
