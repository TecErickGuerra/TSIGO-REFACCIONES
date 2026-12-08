<?php
// taller.php
require_once __DIR__ . '/config/db.php';
$page_title = "Citas en Taller Mecánico & Expediente Digital Mérida";

// 1. Obtener Servicios Base de Taller desde MySQL
$stmt_srv = $pdo->query("SELECT * FROM servicios_taller WHERE activo = 1 ORDER BY id ASC");
$servicios = $stmt_srv->fetchAll();

// 2. Obtener Sucursales de Mérida
$stmt_suc = $pdo->query("SELECT * FROM sucursales WHERE activo = 1 ORDER BY es_matriz DESC");
$sucursales = $stmt_suc->fetchAll();

// 3. Consulta de Expediente Digital (si el usuario busca por folio o placas)
$busqueda_exp = trim($_GET['buscar_expediente'] ?? 'ORD-TL-801');
$orden_encontrada = null;
$refacciones_orden = [];

if ($busqueda_exp !== '') {
    $stmt_o = $pdo->prepare("
        SELECT o.*, s.nombre AS sucursal_nombre, u.nombre_completo AS mecanico_nombre
        FROM ordenes_trabajo o
        JOIN sucursales s ON o.sucursal_id = s.id
        LEFT JOIN usuarios u ON o.mecanico_id = u.id
        WHERE o.folio = :q OR o.vehiculo_placas = :q2 OR o.cliente_telefono LIKE :q3
        LIMIT 1
    ");
    $stmt_o->execute([':q' => $busqueda_exp, ':q2' => $busqueda_exp, ':q3' => "%" . $busqueda_exp . "%"]);
    $orden_encontrada = $stmt_o->fetch();

    if ($orden_encontrada) {
        $stmt_r = $pdo->prepare("
            SELECT r.*, p.titulo, p.sku
            FROM orden_refacciones r
            JOIN productos p ON r.producto_id = p.id
            WHERE r.orden_id = :oid
        ");
        $stmt_r->execute([':oid' => $orden_encontrada['id']]);
        $refacciones_orden = $stmt_r->fetchAll();
    }
}

$active_tab = isset($_GET['tab']) ? $_GET['tab'] : 'agendar';

include __DIR__ . '/includes/header.php';
include __DIR__ . '/includes/navbar.php';
?>

<div class="max-w-7xl mx-auto px-4 py-10 space-y-8">
  <!-- Encabezado -->
  <div class="text-center max-w-3xl mx-auto space-y-3">
    <div class="inline-flex items-center gap-2 bg-red-100 text-red-600 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
      <i data-lucide="wrench" class="w-4 h-4"></i> T-SIGO Taller Mecánico & Bahías Mérida
    </div>
    <h1 class="text-3xl sm:text-4xl font-black text-slate-900">
      Servicio Mecánico, Citas y Expediente Digital
    </h1>
    <p class="text-slate-600 text-sm">
      Agenda tu mantenimiento o afinación con refacciones directas de almacén, garantía por escrito y seguimiento en tiempo real del trabajo en tu vehículo.
    </p>

    <!-- Selector de Pestañas -->
    <div class="inline-flex p-1.5 bg-slate-200/80 rounded-2xl max-w-md w-full mt-4">
      <button onclick="switchTab('agendar')" id="tab-btn-agendar" class="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 <?php echo $active_tab === 'agendar' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-600'; ?>">
        <i data-lucide="calendar" class="w-4 h-4 text-red-600"></i>
        <span>Agendar Cita en Taller</span>
      </button>
      <button onclick="switchTab('expediente')" id="tab-btn-expediente" class="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 <?php echo $active_tab === 'expediente' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-600'; ?>">
        <i data-lucide="file-text" class="w-4 h-4 text-blue-600"></i>
        <span>Consultar mi Auto en Taller</span>
      </button>
    </div>
  </div>

  <!-- PESTAÑA 1: AGENDAR CITA EN TALLER -->
  <div id="tab-content-agendar" class="<?php echo $active_tab === 'agendar' ? '' : 'hidden'; ?> max-w-4xl mx-auto">
    <div id="cita-success-card" class="hidden bg-white rounded-3xl border border-green-200 p-8 text-center space-y-4 shadow-xl mb-6">
      <div class="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
        <i data-lucide="check-circle-2" class="w-10 h-10"></i>
      </div>
      <span class="text-xs font-bold text-green-700 uppercase tracking-wider">¡Cita Registrada en Base de Datos!</span>
      <h2 id="cita-success-folio" class="text-2xl font-black text-slate-900">Folio: #CIT-2026-000</h2>
      <p class="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
        Se abrió la confirmación en WhatsApp y tu cita quedó guardada en el sistema del taller.
      </p>
      <button onclick="location.reload()" class="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
        Agendar otra cita
      </button>
    </div>

    <form id="form-agendar-cita" onsubmit="submitCita(event)" class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-8 shadow-sm">
      <!-- Paso 1: Datos del Vehículo -->
      <div class="space-y-4">
        <div class="flex items-center gap-2 border-b border-slate-100 pb-2">
          <div class="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">1</div>
          <h3 class="font-bold text-slate-900 text-sm">Datos de tu Vehículo</h3>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Marca *</label>
            <input type="text" id="veh-marca" value="Nissan" placeholder="Ej. Nissan, Chevrolet" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600 focus:bg-white" required>
          </div>
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Modelo *</label>
            <input type="text" id="veh-modelo" value="Versa" placeholder="Ej. Versa, Aveo" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600 focus:bg-white" required>
          </div>
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Año *</label>
            <input type="number" id="veh-anio" value="2019" placeholder="2019" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600 focus:bg-white" required>
          </div>
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Placas (Yucatán) *</label>
            <input type="text" id="veh-placas" value="YZC-412-D" placeholder="YZC-412-D" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600 focus:bg-white font-mono uppercase" required>
          </div>
        </div>
      </div>

      <!-- Paso 2: Servicio Base -->
      <div class="space-y-4">
        <div class="flex items-center gap-2 border-b border-slate-100 pb-2">
          <div class="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">2</div>
          <h3 class="font-bold text-slate-900 text-sm">Selecciona el Servicio Requerido</h3>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <?php foreach ($servicios as $index => $srv): ?>
            <label class="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 cursor-pointer transition-all space-y-2 flex flex-col justify-between block">
              <div class="flex items-center justify-between">
                <span class="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded">
                  <?php echo htmlspecialchars($srv['categoria']); ?>
                </span>
                <input type="radio" name="servicio_id" value="<?php echo $srv['id']; ?>" <?php echo $index === 0 ? 'checked' : ''; ?> class="text-red-600">
              </div>
              <h4 class="font-bold text-slate-900 text-xs leading-snug"><?php echo htmlspecialchars($srv['titulo']); ?></h4>
              <p class="text-[11px] text-slate-500 leading-relaxed"><?php echo htmlspecialchars($srv['descripcion']); ?></p>
              <div class="text-xs font-bold text-red-600 pt-1 flex justify-between items-center border-t border-slate-100">
                <span>Mano de obra:</span>
                <span>$<?php echo number_format($srv['precio_mano_obra'], 2); ?> MXN</span>
              </div>
            </label>
          <?php endforeach; ?>
        </div>
      </div>

      <!-- Paso 3: Sucursal en Mérida y Horario -->
      <div class="space-y-4">
        <div class="flex items-center gap-2 border-b border-slate-100 pb-2">
          <div class="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">3</div>
          <h3 class="font-bold text-slate-900 text-sm">Sucursal y Fecha de Cita</h3>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Sucursal T-SIGO *</label>
            <select id="cita-sucursal" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600">
              <?php foreach ($sucursales as $suc): ?>
                <option value="<?php echo $suc['id']; ?>"><?php echo htmlspecialchars($suc['nombre']); ?> (<?php echo htmlspecialchars($suc['zona']); ?>)</option>
              <?php endforeach; ?>
            </select>
          </div>
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Fecha *</label>
            <input type="date" id="cita-fecha" value="<?php echo date('Y-m-d', strtotime('+1 day')); ?>" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600" required>
          </div>
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Horario de Ingreso *</label>
            <select id="cita-horario" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600">
              <option value="08:30 AM">08:30 AM</option>
              <option value="09:00 AM" selected>09:00 AM</option>
              <option value="10:30 AM">10:30 AM</option>
              <option value="11:30 AM">11:30 AM</option>
              <option value="02:00 PM">02:00 PM</option>
              <option value="04:00 PM">04:00 PM</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Paso 4: Datos del Propietario -->
      <div class="space-y-4">
        <div class="flex items-center gap-2 border-b border-slate-100 pb-2">
          <div class="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">4</div>
          <h3 class="font-bold text-slate-900 text-sm">Datos del Propietario</h3>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Nombre completo *</label>
            <input type="text" id="cli-nombre" placeholder="Tu nombre completo" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600" required>
          </div>
          <div>
            <label class="font-semibold text-slate-600 block mb-1">Teléfono WhatsApp *</label>
            <input type="tel" id="cli-telefono" placeholder="9991234567" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600" required>
          </div>
          <div class="sm:col-span-2">
            <label class="font-semibold text-slate-600 block mb-1">Síntomas o notas adicionales del auto (opcional)</label>
            <textarea id="cli-notas" placeholder="Ej. Rechina al frenar, testigo de aceite encendido..." rows="2" class="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 outline-none focus:border-red-600"></textarea>
          </div>
        </div>
      </div>

      <!-- Botón Confirmar -->
      <div class="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="text-xs text-slate-500 flex items-center gap-1.5">
          <i data-lucide="shield-check" class="w-4 h-4 text-green-600"></i>
          <span>Garantía por escrito y piezas certificadas T-SIGO</span>
        </div>

        <button type="submit" class="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-bold text-xs sm:text-sm px-8 py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
          <i data-lucide="message-square" class="w-4 h-4"></i>
          <span>Confirmar Cita y Enviar por WhatsApp</span>
        </button>
      </div>
    </form>
  </div>

  <!-- PESTAÑA 2: EXPEDIENTE DIGITAL -->
  <div id="tab-content-expediente" class="<?php echo $active_tab === 'expediente' ? '' : 'hidden'; ?> max-w-4xl mx-auto space-y-6">
    <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
      <h3 class="font-bold text-slate-900 text-sm">Ingresa el Folio de Orden o Placas de tu Auto:</h3>
      <form action="taller.php" method="GET" class="flex gap-2">
        <input type="hidden" name="tab" value="expediente">
        <input type="text" name="buscar_expediente" value="<?php echo htmlspecialchars($busqueda_exp); ?>" placeholder="Ej. ORD-TL-801 o YZA-789-B..." class="flex-1 text-xs border border-slate-300 rounded-xl p-3 bg-slate-50 outline-none focus:border-red-600 font-mono uppercase">
        <button type="submit" class="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-6 py-3 rounded-xl transition-colors">
          Buscar Expediente
        </button>
      </form>
    </div>

    <?php if ($orden_encontrada): ?>
      <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-8 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div>
            <div class="text-xs text-slate-500 font-bold uppercase tracking-wider">Expediente Digital de Unidad</div>
            <h2 class="text-2xl font-black text-slate-900 flex items-center gap-2">
              <?php echo htmlspecialchars($orden_encontrada['vehiculo_marca'] . ' ' . $orden_encontrada['vehiculo_modelo'] . ' ' . $orden_encontrada['vehiculo_anio']); ?>
              <span class="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded border">
                Placas: <?php echo htmlspecialchars($orden_encontrada['vehiculo_placas']); ?>
              </span>
            </h2>
            <div class="text-xs text-slate-500 mt-1">
              Orden #<?php echo htmlspecialchars($orden_encontrada['folio']); ?> | Mecánico asignado: <strong><?php echo htmlspecialchars($orden_encontrada['mecanico_nombre'] ?? 'Don Ricardo Chan'); ?></strong>
            </div>
          </div>

          <div class="flex flex-col sm:items-end">
            <span class="text-xs text-slate-500">Estado del servicio:</span>
            <span class="text-xs font-bold px-3 py-1 rounded-full bg-red-600 text-white uppercase mt-1">
              <?php echo str_replace('_', ' ', $orden_encontrada['estado']); ?>
            </span>
          </div>
        </div>

        <!-- Refacciones y Mano de Obra -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div class="space-y-3">
            <h4 class="font-bold text-slate-900 text-sm">Refacciones T-SIGO Instaladas:</h4>
            <div class="border border-slate-200 rounded-xl divide-y divide-slate-100">
              <?php if (empty($refacciones_orden)): ?>
                <div class="p-3 text-slate-500 italic">Diagnóstico e inspección general en proceso.</div>
              <?php else: ?>
                <?php foreach ($refacciones_orden as $r): ?>
                  <div class="p-3 flex justify-between items-center bg-white">
                    <div>
                      <div class="font-bold text-slate-800"><?php echo htmlspecialchars($r['titulo']); ?></div>
                      <div class="text-[10px] text-slate-400 font-mono">SKU: <?php echo htmlspecialchars($r['sku']); ?> | Cantidad: <?php echo $r['cantidad']; ?></div>
                    </div>
                    <strong class="text-slate-900">$<?php echo number_format($r['subtotal'], 2); ?> MXN</strong>
                  </div>
                <?php endforeach; ?>
              <?php endif; ?>
            </div>

            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div class="flex justify-between"><span>Mano de obra:</span> <strong>$<?php echo number_format($orden_encontrada['costo_mano_obra'], 2); ?></strong></div>
              <div class="flex justify-between"><span>Refacciones:</span> <strong>$<?php echo number_format($orden_encontrada['costo_refacciones'], 2); ?></strong></div>
              <div class="flex justify-between text-sm font-black text-red-600 pt-1 border-t"><span>Total Orden:</span> <span>$<?php echo number_format($orden_encontrada['total_orden'], 2); ?> MXN</span></div>
            </div>
          </div>

          <!-- Evidencia Fotográfica y Garantía -->
          <div class="space-y-3">
            <h4 class="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <i data-lucide="camera" class="w-4 h-4 text-red-600"></i> Evidencia de Piezas Reemplazadas:
            </h4>
            <div class="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-44">
              <img src="<?php echo htmlspecialchars($orden_encontrada['foto_evidencia_url'] ?: 'https://images.unsplash.com/photo-1600790142055-619df03207e6?auto=format&fit=crop&w=600&q=80'); ?>" alt="Evidencia de refacción" class="w-full h-full object-cover">
            </div>

            <div class="p-3.5 bg-green-50 rounded-2xl border border-green-200 text-xs space-y-1">
              <div class="font-bold text-green-900 flex items-center gap-1.5">
                <i data-lucide="shield-check" class="w-4 h-4 text-green-700"></i> Póliza de Garantía T-SIGO
              </div>
              <div class="text-green-800">
                Este trabajo cuenta con <strong><?php echo $orden_encontrada['dias_garantia']; ?> días de garantía</strong> en refacciones y mano de obra en Mérida.
              </div>
            </div>
          </div>
        </div>
      </div>
    <?php else: ?>
      <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
        <i data-lucide="alert-circle" class="w-8 h-8 text-amber-500 mx-auto"></i>
        <h4 class="font-bold text-slate-800">No encontramos ninguna orden con ese criterio</h4>
        <p class="text-xs text-slate-500">Verifica las placas o consulta con el personal de recepción.</p>
      </div>
    <?php endif; ?>
  </div>
</div>

<script>
  function switchTab(tab) {
    document.getElementById('tab-content-agendar').classList.toggle('hidden', tab !== 'agendar');
    document.getElementById('tab-content-expediente').classList.toggle('hidden', tab !== 'expediente');

    const btnAgendar = document.getElementById('tab-btn-agendar');
    const btnExp = document.getElementById('tab-btn-expediente');

    if (tab === 'agendar') {
      btnAgendar.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 bg-white text-slate-900 shadow-md';
      btnExp.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 text-slate-600';
    } else {
      btnAgendar.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 text-slate-600';
      btnExp.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 bg-white text-slate-900 shadow-md';
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function submitCita(e) {
    e.preventDefault();

    const radios = document.getElementsByName('servicio_id');
    let servicioId = 1;
    for (const r of radios) {
      if (r.checked) servicioId = r.value;
    }

    const payload = {
      cliente_nombre: document.getElementById('cli-nombre').value.trim(),
      cliente_telefono: document.getElementById('cli-telefono').value.trim(),
      vehiculo_marca: document.getElementById('veh-marca').value.trim(),
      vehiculo_modelo: document.getElementById('veh-modelo').value.trim(),
      vehiculo_anio: document.getElementById('veh-anio').value.trim(),
      vehiculo_placas: document.getElementById('veh-placas').value.trim(),
      servicio_id: servicioId,
      sucursal_id: document.getElementById('cita-sucursal').value,
      fecha_cita: document.getElementById('cita-fecha').value,
      horario: document.getElementById('cita-horario').value,
      sintomas_notas: document.getElementById('cli-notas').value.trim()
    };

    fetch('actions/agendar_cita.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        document.getElementById('form-agendar-cita').classList.add('hidden');
        document.getElementById('cita-success-card').classList.remove('hidden');
        document.getElementById('cita-success-folio').innerText = 'Folio: #' + data.folio;
        window.open(data.whatsapp_url, '_blank');
      } else {
        alert('Error: ' + data.error);
      }
    })
    .catch(err => {
      console.error(err);
      alert('Error al conectar con la base de datos MySQL.');
    });
  }
</script>

<?php
include __DIR__ . '/includes/chatbot.php';
include __DIR__ . '/includes/footer.php';
?>
