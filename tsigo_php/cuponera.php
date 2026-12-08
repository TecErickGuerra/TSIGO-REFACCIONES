<?php
// cuponera.php
require_once __DIR__ . '/config/db.php';
$page_title = "Cuponera T-SIGO y Promociones en Mérida";

$stmt = $pdo->query("SELECT * FROM cupones WHERE activo = 1 ORDER BY valido_hasta ASC");
$cupones = $stmt->fetchAll();

include __DIR__ . '/includes/header.php';
include __DIR__ . '/includes/navbar.php';
?>

<div class="max-w-7xl mx-auto px-4 py-10 space-y-8">
  <div class="text-center max-w-2xl mx-auto space-y-3">
    <div class="inline-flex items-center gap-1.5 bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
      <i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Ahorra en tus Refacciones
    </div>
    <h1 class="text-3xl sm:text-4xl font-black text-slate-900">
      Cuponera T-SIGO Mérida
    </h1>
    <p class="text-slate-600 text-sm">
      Descuentos activos y vigentes para refacciones de afinación, kits de clutch, balatas y envíos locales en Mérida y periférico.
    </p>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <?php foreach ($cupones as $c): ?>
      <div class="rounded-2xl p-6 border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <i data-lucide="tag" class="w-3.5 h-3.5 text-red-600"></i> Cupón Oficial
            </span>
            <span class="text-[11px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">
              Activo
            </span>
          </div>

          <div class="text-2xl font-black text-slate-900">
            <?php echo $c['tipo_descuento'] === 'porcentaje' ? round($c['valor_descuento']) . '% DE DESCUENTO' : '$' . number_format($c['valor_descuento'], 0) . ' MXN MENOS'; ?>
          </div>

          <h3 class="font-bold text-slate-800 text-sm"><?php echo htmlspecialchars($c['titulo']); ?></h3>
          <p class="text-xs text-slate-600 leading-relaxed"><?php echo htmlspecialchars($c['descripcion']); ?></p>

          <div class="pt-2 text-[11px] text-slate-500 space-y-1 border-t border-slate-100">
            <div>Compra mínima: <strong>$<?php echo number_format($c['pedido_minimo'], 2); ?> MXN</strong></div>
            <div class="flex items-center gap-1 text-slate-400">
              <i data-lucide="clock" class="w-3 h-3"></i> Válido hasta: <?php echo $c['valido_hasta']; ?>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-dashed border-slate-200 flex items-center justify-between gap-3">
          <div class="bg-slate-100 border border-slate-300 px-3 py-2 rounded-xl font-mono text-sm font-black text-slate-800 tracking-wider">
            <?php echo htmlspecialchars($c['codigo']); ?>
          </div>

          <button onclick="copiarCupon('<?php echo htmlspecialchars($c['codigo']); ?>')" class="text-xs font-bold px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-all flex items-center gap-1.5 shadow-sm">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            <span>Copiar Cupón</span>
          </button>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</div>

<script>
  function copiarCupon(codigo) {
    navigator.clipboard.writeText(codigo);
    alert('¡Código ' + codigo + ' copiado! Pégalo en tu carrito de compras.');
  }
</script>

<?php
include __DIR__ . '/includes/chatbot.php';
include __DIR__ . '/includes/footer.php';
?>
