<?php
// index.php
require_once __DIR__ . '/config/db.php';

$page_title = "Catálogo de Refacciones Automotrices en Mérida";

// Auto-reparar imagen de embrague en base de datos si tiene URL rota
try {
    $pdo->exec("UPDATE productos SET imagen_url = 'assets/img/clutch.svg' WHERE sku = 'CLT-LUK-620' OR imagen_url LIKE '%486006920555%'");
} catch (Exception $e) {}

// 1. Obtener Categorías
$stmt_cat = $pdo->query("SELECT * FROM categorias WHERE activo = 1 ORDER BY orden ASC");
$categorias = $stmt_cat->fetchAll();

// 2. Filtros activos
$filtro_categoria = $_GET['categoria'] ?? 'todas';
$filtro_marca     = $_GET['marca'] ?? 'todas';
$busqueda         = trim($_GET['q'] ?? '');

// 3. Construir Consulta de Productos
$sql = "
    SELECT p.*, c.nombre AS categoria_nombre, c.slug AS categoria_slug,
           COALESCE(SUM(inv.stock), 0) AS stock_total
    FROM productos p
    JOIN categorias c ON p.categoria_id = c.id
    LEFT JOIN inventario_sucursal inv ON p.id = inv.producto_id
    WHERE p.activo = 1
";
$params = [];

if ($filtro_categoria !== 'todas') {
    $sql .= " AND c.slug = :cat";
    $params[':cat'] = $filtro_categoria;
}

if ($filtro_marca !== 'todas') {
    $sql .= " AND p.marca LIKE :marca";
    $params[':marca'] = "%" . $filtro_marca . "%";
}

if ($busqueda !== '') {
    $sql .= " AND (p.titulo LIKE :q OR p.sku LIKE :q OR p.compatibilidad LIKE :q)";
    $params[':q'] = "%" . $busqueda . "%";
}

$sql .= " GROUP BY p.id ORDER BY p.id ASC";

$stmt_prod = $pdo->prepare($sql);
$stmt_prod->execute($params);
$productos = $stmt_prod->fetchAll();

// 4. Obtener Marcas Únicas para el selector de filtro
$stmt_marcas = $pdo->query("SELECT DISTINCT SUBSTRING_INDEX(marca, ' ', 1) as marca_corta FROM productos WHERE activo = 1");
$marcas = $stmt_marcas->fetchAll(PDO::FETCH_COLUMN);

// 5. Obtener Sucursales para el carrito y existencias
$stmt_suc = $pdo->query("SELECT * FROM sucursales WHERE activo = 1 ORDER BY es_matriz DESC");
$sucursales = $stmt_suc->fetchAll();

// 6. Obtener Stock por Sucursal de cada producto para JS
$stmt_inv = $pdo->query("SELECT producto_id, sucursal_id, stock FROM inventario_sucursal");
$inventarios = [];
while ($row = $stmt_inv->fetch()) {
    $inventarios[$row['producto_id']][$row['sucursal_id']] = (int)$row['stock'];
}

include __DIR__ . '/includes/header.php';
include __DIR__ . '/includes/navbar.php';
?>

<div class="space-y-10 pb-16">
  <!-- Hero Banner Estilo E-commerce Moderno -->
  <section class="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white relative overflow-hidden py-12 md:py-16 px-4">
    <div class="absolute -right-20 -bottom-20 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute left-10 -top-10 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

    <div class="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div class="lg:col-span-7 space-y-5">
        <div class="inline-flex items-center gap-2 bg-red-600/20 border border-red-500/40 text-red-200 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
          <i data-lucide="sparkles" class="w-3.5 h-3.5 text-yellow-400"></i> Especialistas en Refacciones Mérida
        </div>

        <h1 class="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
          Las refacciones que tu auto necesita,
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-yellow-400">
            con inventario real en Mérida.
          </span>
        </h1>

        <p class="text-slate-300 text-sm md:text-base max-w-xl leading-relaxed">
          Catálogo digital de venta directa respaldado por MySQL y PHP. Consulta existencias en tiempo real en nuestras 3 sucursales, aplica cupones y cierra tu pedido en WhatsApp.
        </p>

        <div class="flex flex-wrap items-center gap-3 pt-2">
          <a href="#catalogo" class="bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2">
            <span>Ver Refacciones</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>

          <a href="taller.php" class="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-xl border border-slate-700 transition-colors flex items-center gap-2">
            <i data-lucide="wrench" class="w-4 h-4 text-yellow-400"></i>
            <span>Agendar Cita en Taller</span>
          </a>
        </div>

        <div class="pt-4 flex flex-wrap gap-4 text-xs text-slate-300">
          <span class="flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-green-400"></i> Base de Datos MySQL XAMPP</span>
          <span class="flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-green-400"></i> 3 Sucursales Físicas</span>
          <span class="flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-green-400"></i> Cierre Directo en WhatsApp</span>
        </div>
      </div>

      <!-- Tarjeta Destacada de Promoción -->
      <div class="lg:col-span-5 bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl space-y-4 shadow-2xl">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-yellow-400">
            ⚡ Promoción del Mes en Mérida
          </span>
          <span class="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full">
            Activo
          </span>
        </div>

        <h3 class="text-xl font-bold text-white">Kit de Afinación Mayor T-SIGO</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          Lleva tu garrafa de 5L Aceite Sintético Motul 5W-30 + Filtro de Aceite Fram con $200 de descuento usando el código promocional:
        </p>

        <div class="p-3 bg-slate-900/90 rounded-xl border border-dashed border-yellow-500/50 flex items-center justify-between">
          <div>
            <div class="text-[10px] text-slate-400">Código de cupón:</div>
            <div class="font-mono text-base font-black text-yellow-400">AFINACION200</div>
          </div>
          <a href="cuponera.php" class="text-xs bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold px-3 py-1.5 rounded-lg transition-colors">
            Ver Cuponera
          </a>
        </div>

        <div class="text-[11px] text-slate-400 flex items-center gap-1.5">
          <i data-lucide="truck" class="w-3.5 h-3.5 text-blue-400"></i> Entrega el mismo día en Mérida Centro, Altabrisa y Caucel.
        </div>
      </div>
    </div>
  </section>

  <!-- Categorías de Refacciones (Estilo Petco) -->
  <section class="max-w-7xl mx-auto px-4">
    <div class="flex items-center justify-between mb-4">
      <div>
        <h2 class="text-xl font-black text-slate-900">Categorías de Refacciones</h2>
        <p class="text-xs text-slate-500">Selecciona el sistema o componente que necesitas</p>
      </div>
      <?php if ($filtro_categoria !== 'todas'): ?>
        <a href="index.php" class="text-xs text-red-600 font-bold hover:underline">
          Ver todas las refacciones
        </a>
      <?php endif; ?>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <?php foreach ($categorias as $cat): 
        $isSelected = ($filtro_categoria === $cat['slug']);
      ?>
        <a href="index.php?categoria=<?php echo $isSelected ? 'todas' : $cat['slug']; ?>" class="p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between group <?php echo $isSelected ? 'border-red-600 bg-red-50/50 shadow-md ring-2 ring-red-600/20' : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'; ?>">
          <div class="flex items-center justify-between">
            <span class="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold <?php echo $isSelected ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'; ?>">
              ⚙️
            </span>
          </div>
          <div class="mt-3">
            <div class="text-xs font-bold leading-tight <?php echo $isSelected ? 'text-red-600' : 'text-slate-900 group-hover:text-red-600'; ?>">
              <?php echo htmlspecialchars($cat['nombre']); ?>
            </div>
          </div>
        </a>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- Barra de Filtros y Búsqueda -->
  <section id="catalogo" class="max-w-7xl mx-auto px-4 scroll-mt-24 space-y-6">
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
      <form action="index.php" method="GET" class="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <div class="flex items-center gap-2">
          <i data-lucide="filter" class="w-4 h-4 text-red-600"></i>
          <span class="text-xs font-bold text-slate-700">Marca:</span>
          <select name="marca" onchange="this.form.submit()" class="text-xs border border-slate-300 rounded-lg p-2 bg-slate-50 outline-none focus:border-red-600">
            <option value="todas">Todas las marcas</option>
            <?php foreach ($marcas as $m): ?>
              <option value="<?php echo htmlspecialchars($m); ?>" <?php echo $filtro_marca === $m ? 'selected' : ''; ?>>
                <?php echo htmlspecialchars($m); ?>
              </option>
            <?php endforeach; ?>
          </select>
        </div>

        <?php if ($filtro_categoria !== 'todas'): ?>
          <input type="hidden" name="categoria" value="<?php echo htmlspecialchars($filtro_categoria); ?>">
        <?php endif; ?>
      </form>

      <!-- Contador de Resultados -->
      <div class="text-xs text-slate-500">
        Mostrando <strong><?php echo count($productos); ?></strong> refacciones disponibles en Mérida
      </div>
    </div>

    <!-- Grid de Productos -->
    <?php if (empty($productos)): ?>
      <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
        <div class="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <i data-lucide="search" class="w-6 h-6"></i>
        </div>
        <h3 class="text-base font-bold text-slate-800">No encontramos piezas con esos filtros</h3>
        <p class="text-xs text-slate-500 max-w-sm mx-auto">
          Prueba cambiando la marca o utiliza el Asesor Virtual en la esquina inferior derecha para cotizar existencias directas.
        </p>
        <a href="index.php" class="inline-block text-xs font-bold text-red-600 hover:underline">
          Restablecer filtros
        </a>
      </div>
    <?php else: ?>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <?php foreach ($productos as $prod): 
          $hasDiscount = !empty($prod['precio_oferta']) && $prod['precio_oferta'] < $prod['precio'];
          $precioFinal = $hasDiscount ? $prod['precio_oferta'] : $prod['precio'];
          $descuentoPorcentaje = $hasDiscount ? round((($prod['precio'] - $prod['precio_oferta']) / $prod['precio']) * 100) : 0;

          // Imagen local garantizada para clutch y fallback seguro
          $prodImagen = ($prod['sku'] === 'CLT-LUK-620' || empty($prod['imagen_url']) || strpos($prod['imagen_url'], '486006920555') !== false)
                        ? 'assets/img/clutch.svg'
                        : $prod['imagen_url'];
        ?>
          <div class="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <!-- Imagen y Badges -->
            <div class="relative h-48 bg-slate-100 overflow-hidden">
              <img src="<?php echo htmlspecialchars($prodImagen); ?>" 
                   alt="<?php echo htmlspecialchars($prod['titulo']); ?>" 
                   onerror="this.onerror=null; this.src='assets/img/clutch.svg';" 
                   class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">

              <div class="absolute top-3 left-3 flex flex-col gap-1.5">
                <?php if (!empty($prod['badge'])): ?>
                  <span class="text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm bg-red-600 text-white flex items-center gap-1">
                    <i data-lucide="sparkles" class="w-3 h-3 text-yellow-300"></i> <?php echo htmlspecialchars($prod['badge']); ?>
                  </span>
                <?php endif; ?>
                <?php if ($hasDiscount): ?>
                  <span class="text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm bg-yellow-400 text-slate-900">
                    -<?php echo $descuentoPorcentaje; ?>% OFF
                  </span>
                <?php endif; ?>
              </div>

              <span class="absolute bottom-2 right-2 text-[10px] bg-slate-900/80 backdrop-blur-sm text-slate-300 px-2 py-0.5 rounded font-mono">
                SKU: <?php echo htmlspecialchars($prod['sku']); ?>
              </span>
            </div>

            <!-- Contenido -->
            <div class="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                  <span class="font-bold text-slate-700 uppercase tracking-wider"><?php echo htmlspecialchars($prod['marca']); ?></span>
                  <span class="capitalize bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                    <?php echo htmlspecialchars($prod['categoria_nombre']); ?>
                  </span>
                </div>

                <h3 class="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-red-600 transition-colors">
                  <?php echo htmlspecialchars($prod['titulo']); ?>
                </h3>

                <div class="mt-2 text-[11px] bg-slate-50 text-slate-600 p-2 rounded-lg border border-slate-100 line-clamp-2">
                  <strong class="text-slate-700">Aplica a:</strong> <?php echo htmlspecialchars($prod['compatibilidad']); ?>
                </div>

                <!-- Existencias en Mérida -->
                <div class="mt-2.5 flex items-center gap-1.5 text-xs">
                  <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400"></i>
                  <span class="text-slate-500">Stock total Mérida:</span>
                  <?php if ($prod['stock_total'] > 0): ?>
                    <span class="font-semibold text-green-600"><?php echo $prod['stock_total']; ?> piezas disponibles</span>
                  <?php else: ?>
                    <span class="font-semibold text-amber-600">Por encargo (Surtido en 24h)</span>
                  <?php endif; ?>
                </div>
              </div>

              <!-- Precio y Botón de Carrito -->
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div class="flex items-baseline gap-1.5">
                    <span class="text-lg font-black text-slate-900">$<?php echo number_format($precioFinal, 2); ?></span>
                    <span class="text-xs text-slate-500">MXN</span>
                  </div>
                  <?php if ($hasDiscount): ?>
                    <span class="text-xs text-slate-400 line-through">
                      $<?php echo number_format($prod['precio'], 2); ?>
                    </span>
                  <?php endif; ?>
                </div>

                <div class="flex items-center gap-2">
                  <button onclick="addToCart(<?php echo htmlspecialchars(json_encode([
                    'id' => $prod['id'],
                    'sku' => $prod['sku'],
                    'titulo' => $prod['titulo'],
                    'precio' => (float)$precioFinal,
                    'imagen' => $prodImagen
                  ])); ?>)" class="bg-slate-900 hover:bg-red-600 text-white font-bold text-xs p-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow" title="Agregar al carrito">
                    <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                    <span class="hidden sm:inline">Agregar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>
  </section>

  <!-- Banner Sucursales en Mérida -->
  <section class="max-w-7xl mx-auto px-4">
    <div class="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 relative overflow-hidden">
      <div class="max-w-2xl space-y-3 relative z-10">
        <span class="text-xs font-bold text-red-500 uppercase tracking-wider flex items-center gap-1.5">
          <i data-lucide="map-pin" class="w-4 h-4"></i> Red de Sucursales T-SIGO
        </span>
        <h2 class="text-2xl sm:text-3xl font-black">
          Recoge tu refacción en 30 minutos sin costo de envío
        </h2>
        <p class="text-xs sm:text-sm text-slate-400">
          Ubicaciones estratégicas en Mérida Centro, Altabrisa y Ciudad Caucel para que tu taller mecánico o automóvil nunca se detenga.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 relative z-10">
        <?php foreach ($sucursales as $suc): ?>
          <div class="bg-slate-800/90 border border-slate-700/80 p-5 rounded-2xl space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-yellow-400"><?php echo htmlspecialchars($suc['zona']); ?></span>
              <?php if ($suc['es_matriz']): ?>
                <span class="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded">Matriz</span>
              <?php endif; ?>
            </div>
            <h4 class="font-bold text-white text-sm"><?php echo htmlspecialchars($suc['nombre']); ?></h4>
            <p class="text-xs text-slate-300 leading-relaxed"><?php echo htmlspecialchars($suc['direccion']); ?></p>
            <div class="text-[11px] text-slate-400 pt-1 border-t border-slate-700/60 flex items-center gap-1">
              <i data-lucide="clock" class="w-3.5 h-3.5"></i> <?php echo htmlspecialchars($suc['horario']); ?>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- Teaser Fase 2: Taller Automotriz -->
  <section class="max-w-7xl mx-auto px-4">
    <div class="bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div class="space-y-2">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold bg-red-600 text-white px-2.5 py-0.5 rounded-full uppercase">
            Fase 2 Operativa
          </span>
          <span class="text-xs font-semibold text-slate-600">Servicio Mecánico Profesional</span>
        </div>
        <h3 class="text-xl sm:text-2xl font-black text-slate-900">
          ¿Prefieres que nosotros instalemos tu refacción?
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 max-w-xl">
          Agenda tu cita en taller para afinación, clutch, balatas o bandas. Expediente digital con fotos del servicio y garantía por escrito de hasta 180 días.
        </p>
      </div>

      <div class="flex-shrink-0">
        <a href="taller.php" class="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow transition-all flex items-center gap-2">
          <i data-lucide="calendar" class="w-4 h-4 text-yellow-400"></i>
          <span>Agendar Cita en Taller →</span>
        </a>
      </div>
    </div>
  </section>
</div>

<!-- ============================================== -->
<!-- DRAWER DEL CARRITO DE COMPRAS FLOTANTE (HTML/JS) -->
<!-- ============================================== -->
<div id="cart-drawer-overlay" class="hidden fixed inset-0 z-50 overflow-hidden">
  <div onclick="toggleCartDrawer()" class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"></div>

  <div class="fixed inset-y-0 right-0 max-w-full flex pl-10">
    <div class="w-screen max-w-md bg-white shadow-2xl flex flex-col">
      <!-- Header -->
      <div class="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="font-bold text-base">Carrito de Refacciones</span>
          <span id="cart-drawer-badge" class="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">0</span>
        </div>
        <button onclick="toggleCartDrawer()" class="text-slate-400 hover:text-white p-1 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4">
        <div id="cart-items-container" class="space-y-3">
          <!-- Renderizado dinámico de items -->
        </div>

        <!-- Formulario de Entrega & Contacto -->
        <div id="cart-checkout-form" class="space-y-4 pt-4 border-t border-slate-200">
          <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
            <span class="font-bold text-slate-800 block">Tipo de Entrega en Mérida:</span>
            <div class="grid grid-cols-2 gap-2">
              <label class="p-2.5 rounded-xl border border-slate-200 bg-white font-medium flex items-center gap-2 cursor-pointer">
                <input type="radio" name="tipo_entrega" value="recoleccion_tienda" checked onchange="toggleDeliveryInputs()" class="text-red-600">
                <div>
                  <div class="font-bold">Recoger en Tienda</div>
                  <div class="text-[10px] text-green-600 font-semibold">Sin costo</div>
                </div>
              </label>
              <label class="p-2.5 rounded-xl border border-slate-200 bg-white font-medium flex items-center gap-2 cursor-pointer">
                <input type="radio" name="tipo_entrega" value="envio_domicilio" onchange="toggleDeliveryInputs()" class="text-red-600">
                <div>
                  <div class="font-bold">A Domicilio</div>
                  <div class="text-[10px] text-slate-500">Mérida y periférico</div>
                </div>
              </label>
            </div>

            <!-- Selector Sucursal -->
            <div id="field-sucursal-recoleccion" class="pt-2">
              <label class="text-[11px] font-semibold text-slate-600 block mb-1">Selecciona la sucursal de recolección:</label>
              <select id="input-sucursal-id" class="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none">
                <?php foreach ($sucursales as $s): ?>
                  <option value="<?php echo $s['id']; ?>"><?php echo htmlspecialchars($s['nombre']); ?> - <?php echo $s['zona']; ?></option>
                <?php endforeach; ?>
              </select>
            </div>

            <!-- Dirección Domicilio -->
            <div id="field-direccion-domicilio" class="hidden pt-2">
              <label class="text-[11px] font-semibold text-slate-600 block mb-1">Dirección completa en Mérida:</label>
              <textarea id="input-direccion" rows="2" placeholder="Ej. Calle 21 #150 x 32, Fracc. Las Américas, Mérida" class="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none"></textarea>
            </div>
          </div>

          <!-- Cuponera -->
          <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
            <span class="font-bold text-slate-800 block">¿Tienes un cupón?</span>
            <div class="flex gap-2">
              <input id="input-cupon" type="text" placeholder="Ej. TSIGO10" class="flex-1 text-xs border border-slate-300 rounded-lg p-2 bg-white uppercase outline-none">
              <button onclick="applyCoupon()" class="bg-slate-900 text-white font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-slate-800">
                Aplicar
              </button>
            </div>
            <div id="coupon-feedback" class="text-[11px] text-green-700 font-semibold hidden"></div>
          </div>

          <!-- Datos del Comprador -->
          <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
            <span class="font-bold text-slate-800 block">Tus Datos de Contacto:</span>
            <input id="input-cliente-nombre" type="text" placeholder="Nombre completo *" class="w-full border border-slate-300 rounded-lg p-2 bg-white outline-none">
            <input id="input-cliente-telefono" type="tel" placeholder="WhatsApp (10 dígitos) *" class="w-full border border-slate-300 rounded-lg p-2 bg-white outline-none">
            <input id="input-notas" type="text" placeholder="Notas adicionales del pedido" class="w-full border border-slate-300 rounded-lg p-2 bg-white outline-none">
          </div>
        </div>
      </div>

      <!-- Footer Totales y Checkout -->
      <div id="cart-footer-totals" class="p-4 bg-white border-t border-slate-200 space-y-3 shadow-lg">
        <div class="space-y-1 text-xs text-slate-600">
          <div class="flex justify-between">
            <span>Subtotal:</span>
            <strong id="cart-subtotal" class="text-slate-900">$0.00 MXN</strong>
          </div>
          <div id="cart-discount-row" class="hidden flex justify-between text-green-600">
            <span>Descuento cupón:</span>
            <strong id="cart-discount">-$0.00 MXN</strong>
          </div>
          <div class="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t border-slate-100">
            <span>Total a Pagar:</span>
            <span id="cart-total" class="text-base text-red-600">$0.00 MXN</span>
          </div>
        </div>

        <button onclick="submitOrderToWhatsApp()" class="w-full py-3.5 px-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
          <i data-lucide="message-square" class="w-5 h-5"></i>
          <span>Confirmar y Pedir por WhatsApp</span>
        </button>

        <div class="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
          <i data-lucide="shield-check" class="w-3.5 h-3.5 text-green-500"></i>
          <span>El pedido se registra en MySQL antes de abrir WhatsApp</span>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- ============================================== -->
<!-- SCRIPT DEL CARRITO Y PERSISTENCIA -->
<!-- ============================================== -->
<script>
  let cart = JSON.parse(localStorage.getItem('tsigo_php_cart') || '[]');
  let appliedDiscount = 0;
  let appliedCouponCode = '';

  function updateCartUI() {
    localStorage.setItem('tsigo_php_cart', JSON.stringify(cart));
    const count = cart.reduce((acc, item) => acc + item.cantidad, 0);

    const badge = document.getElementById('cart-badge-count');
    const drawerBadge = document.getElementById('cart-drawer-badge');
    if (badge) badge.innerText = count;
    if (drawerBadge) drawerBadge.innerText = count;

    const container = document.getElementById('cart-items-container');
    const footer = document.getElementById('cart-footer-totals');
    const form = document.getElementById('cart-checkout-form');

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 text-slate-500 space-y-2">
          <i data-lucide="shopping-cart" class="w-12 h-12 text-slate-300 mx-auto"></i>
          <p class="font-bold text-slate-700 text-sm">Tu carrito está vacío</p>
          <p class="text-xs text-slate-400">Agrega filtros, bandas, clutch o lubricantes desde el catálogo.</p>
        </div>
      `;
      if (footer) footer.style.display = 'none';
      if (form) form.style.display = 'none';
    } else {
      if (footer) footer.style.display = 'block';
      if (form) form.style.display = 'block';

      let html = '';
      let subtotal = 0;

      cart.forEach((item, index) => {
        const itemSub = item.precio * item.cantidad;
        subtotal += itemSub;
        html += `
          <div class="p-3 bg-white border border-slate-200 rounded-xl flex items-center gap-3">
            <img src="${item.imagen}" class="w-12 h-12 rounded-lg object-cover bg-slate-100 flex-shrink-0">
            <div class="flex-1 min-w-0">
              <h4 class="text-xs font-bold text-slate-800 truncate">${item.titulo}</h4>
              <div class="text-[11px] text-slate-400 font-mono">SKU: ${item.sku}</div>
              <div class="text-xs font-bold text-slate-900">$${item.precio.toFixed(2)} MXN</div>
            </div>
            <div class="flex flex-col items-end gap-1">
              <button onclick="removeFromCart(${index})" class="text-slate-400 hover:text-red-500">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
              <div class="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50 text-xs">
                <button onclick="changeQty(${index}, -1)" class="px-2 py-0.5 hover:bg-slate-200">-</button>
                <span class="px-2 font-bold">${item.cantidad}</span>
                <button onclick="changeQty(${index}, 1)" class="px-2 py-0.5 hover:bg-slate-200">+</button>
              </div>
            </div>
          </div>
        `;
      });

      container.innerHTML = html;

      // Calcular totales
      const total = Math.max(0, subtotal - appliedDiscount);
      document.getElementById('cart-subtotal').innerText = `$${subtotal.toFixed(2)} MXN`;
      document.getElementById('cart-total').innerText = `$${total.toFixed(2)} MXN`;

      const discRow = document.getElementById('cart-discount-row');
      if (appliedDiscount > 0) {
        discRow.classList.remove('hidden');
        document.getElementById('cart-discount').innerText = `-$${appliedDiscount.toFixed(2)} MXN`;
      } else {
        discRow.classList.add('hidden');
      }
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function addToCart(product) {
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
      existing.cantidad += 1;
    } else {
      cart.push({ ...product, cantidad: 1 });
    }
    updateCartUI();
    toggleCartDrawer(true);
  }

  function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
  }

  function changeQty(index, delta) {
    cart[index].cantidad += delta;
    if (cart[index].cantidad <= 0) {
      cart.splice(index, 1);
    }
    updateCartUI();
  }

  function toggleCartDrawer(forceOpen = false) {
    const drawer = document.getElementById('cart-drawer-overlay');
    if (forceOpen) {
      drawer.classList.remove('hidden');
    } else {
      drawer.classList.toggle('hidden');
    }
    if (!drawer.classList.contains('hidden')) {
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  }

  function toggleDeliveryInputs() {
    const radios = document.getElementsByName('tipo_entrega');
    let val = 'recoleccion_tienda';
    for (const r of radios) {
      if (r.checked) val = r.value;
    }

    const fieldSucursal = document.getElementById('field-sucursal-recoleccion');
    const fieldDireccion = document.getElementById('field-direccion-domicilio');

    if (val === 'recoleccion_tienda') {
      fieldSucursal.classList.remove('hidden');
      fieldDireccion.classList.add('hidden');
    } else {
      fieldSucursal.classList.add('hidden');
      fieldDireccion.classList.remove('hidden');
    }
  }

  function applyCoupon() {
    const input = document.getElementById('input-cupon').value.trim().toUpperCase();
    const fb = document.getElementById('coupon-feedback');

    if (input === 'TSIGO10') {
      appliedDiscount = 129.00;
      appliedCouponCode = 'TSIGO10';
      fb.innerText = '¡Cupón TSIGO10 aplicado! Descuento de $129.00 MXN';
      fb.classList.remove('hidden', 'text-red-600');
      fb.classList.add('text-green-700');
    } else if (input === 'AFINACION200') {
      appliedDiscount = 200.00;
      appliedCouponCode = 'AFINACION200';
      fb.innerText = '¡Cupón AFINACION200 aplicado! Descuento de $200.00 MXN';
      fb.classList.remove('hidden', 'text-red-600');
      fb.classList.add('text-green-700');
    } else {
      fb.innerText = 'Cupón no válido o inactivo.';
      fb.classList.remove('hidden', 'text-green-700');
      fb.classList.add('text-red-600');
    }
    updateCartUI();
  }

  function submitOrderToWhatsApp() {
    const nombre = document.getElementById('input-cliente-nombre').value.trim();
    const telefono = document.getElementById('input-cliente-telefono').value.trim();

    if (!nombre || !telefono) {
      alert('Por favor completa tu Nombre y Teléfono WhatsApp para registrar tu pedido.');
      return;
    }

    const radios = document.getElementsByName('tipo_entrega');
    let tipoEntrega = 'recoleccion_tienda';
    for (const r of radios) {
      if (r.checked) tipoEntrega = r.value;
    }

    const sucursalSelect = document.getElementById('input-sucursal-id');
    const sucursalId = sucursalSelect ? sucursalSelect.value : 1;
    const sucursalNombre = sucursalSelect ? sucursalSelect.options[sucursalSelect.selectedIndex].text : 'Mérida Centro';
    const direccion = document.getElementById('input-direccion').value.trim();
    const notas = document.getElementById('input-notas').value.trim();

    if (tipoEntrega === 'envio_domicilio' && !direccion) {
      alert('Por favor indica tu dirección de entrega en Mérida.');
      return;
    }

    // Enviar datos al endpoint PHP para persistir en MySQL
    const payload = {
      cliente_nombre: nombre,
      cliente_telefono: telefono,
      tipo_entrega: tipoEntrega,
      sucursal_id: sucursalId,
      direccion_entrega: direccion,
      cupon_codigo: appliedCouponCode,
      descuento: appliedDiscount,
      notas: notas,
      items: cart
    };

    fetch('actions/guardar_pedido.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        // Limpiar carrito
        cart = [];
        updateCartUI();
        toggleCartDrawer(false);
        // Abrir WhatsApp con el pedido generado
        window.open(data.whatsapp_url, '_blank');
      } else {
        alert('Error al registrar pedido: ' + data.error);
      }
    })
    .catch(err => {
      console.error(err);
      alert('Error de conexión con el servidor MySQL.');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
  });
</script>

<?php
include __DIR__ . '/includes/chatbot.php';
include __DIR__ . '/includes/footer.php';
?>
