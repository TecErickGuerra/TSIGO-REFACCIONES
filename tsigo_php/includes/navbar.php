<?php
// includes/navbar.php

// Procesar cambio de rol desde el simulador si viene por GET
if (isset($_GET['cambiar_rol'])) {
    $roles_validos = ['cliente', 'cajero_vendedor', 'encargado_almacen', 'repartidor', 'jefe_taller', 'mecanico', 'supervisor', 'admin_general'];
    if (in_array($_GET['cambiar_rol'], $roles_validos)) {
        $_SESSION['user_role'] = $_GET['cambiar_rol'];
        // Limpiar parámetro de la URL
        $url_limpia = strtok($_SERVER["REQUEST_URI"], '?');
        header("Location: " . $url_limpia);
        exit;
    }
}

$current_role = $_SESSION['user_role'] ?? 'cliente';

$role_labels = [
    'cliente'           => ['label' => 'Cliente', 'color' => 'bg-slate-100 text-slate-800'],
    'cajero_vendedor'   => ['label' => 'Cajero / POS', 'color' => 'bg-blue-100 text-blue-800'],
    'encargado_almacen' => ['label' => 'Almacén / Stock', 'color' => 'bg-amber-100 text-amber-800'],
    'repartidor'        => ['label' => 'Repartidor Mérida', 'color' => 'bg-emerald-100 text-emerald-800'],
    'jefe_taller'       => ['label' => 'Jefe de Taller', 'color' => 'bg-orange-100 text-orange-800'],
    'mecanico'          => ['label' => 'Mecánico', 'color' => 'bg-cyan-100 text-cyan-800'],
    'supervisor'        => ['label' => 'Supervisor Sucursal', 'color' => 'bg-purple-100 text-purple-800'],
    'admin_general'     => ['label' => 'Admin General', 'color' => 'bg-red-100 text-red-800'],
];

// Obtener sucursales para el selector rápido
$sucursales_nav = [];
try {
    if (isset($pdo)) {
        $stmt_nav = $pdo->query("SELECT id, nombre, zona FROM sucursales WHERE activo = 1 ORDER BY es_matriz DESC");
        $sucursales_nav = $stmt_nav->fetchAll();
    }
} catch (Exception $e) {
    // Si no está disponible aún
}
?>

<header class="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
  <!-- Barra superior de anuncios -->
  <div className="bg-slate-900 text-white text-xs py-1.5 px-4 bg-slate-900 text-white">
    <div class="max-w-7xl mx-auto flex items-center justify-between text-xs py-1.5 px-4">
      <div class="flex items-center gap-4">
        <span class="flex items-center gap-1.5 text-yellow-400 font-semibold">
          <i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Cupón TSIGO10: 10% OFF en tu primer pedido
        </span>
        <span class="hidden md:inline text-slate-400">|</span>
        <span class="hidden md:flex items-center gap-1 text-slate-300">
          <i data-lucide="truck" class="w-3.5 h-3.5"></i> Envíos locales el mismo día en Mérida
        </span>
      </div>

      <div class="flex items-center gap-3">
        <!-- Selector Rápido de Sucursal -->
        <div class="flex items-center gap-1 text-slate-300 text-[11px]">
          <i data-lucide="map-pin" class="w-3.5 h-3.5 text-red-500"></i>
          <span class="hidden sm:inline">Tu sucursal:</span>
          <select id="select-branch-nav" class="bg-slate-800 text-white border-none rounded px-2 py-0.5 outline-none cursor-pointer hover:bg-slate-700">
            <?php foreach ($sucursales_nav as $s): ?>
              <option value="<?php echo $s['id']; ?>"><?php echo htmlspecialchars($s['nombre']); ?></option>
            <?php endforeach; ?>
          </select>
        </div>

        <!-- Simulador de Rol Operativo (RBAC) -->
        <div class="relative">
          <button id="btn-role-dropdown" onclick="toggleRoleDropdown()" class="flex items-center gap-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded transition-colors" title="Cambiar rol para probar permisos">
            <i data-lucide="shield-check" class="w-3.5 h-3.5 text-blue-400"></i>
            <span class="hidden sm:inline">Rol:</span>
            <span class="font-bold text-white"><?php echo $role_labels[$current_role]['label']; ?></span>
            <i data-lucide="chevron-down" class="w-3 h-3"></i>
          </button>

          <div id="role-dropdown-menu" class="hidden absolute right-0 mt-1 w-56 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 py-1.5 z-50">
            <div class="px-3 py-1 text-[10px] uppercase font-bold text-slate-400">
              Simular rol operativo (Fase 1 & 2):
            </div>
            <?php foreach ($role_labels as $rk => $rdata): ?>
              <a href="?cambiar_rol=<?php echo $rk; ?>" class="w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 flex items-center justify-between <?php echo $current_role === $rk ? 'font-bold bg-slate-50' : ''; ?>">
                <span><?php echo $rdata['label']; ?></span>
                <span class="text-[10px] px-1.5 py-0.5 rounded <?php echo $rdata['color']; ?>">
                  <?php echo $current_role === $rk ? 'Activo' : ''; ?>
                </span>
              </a>
            <?php endforeach; ?>
            <div class="border-t border-slate-100 mt-1 pt-1 px-3 py-1 text-[11px]">
              <a href="panel.php" class="text-red-600 font-bold hover:underline block">
                Ir al Panel Operativo →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Barra Principal -->
  <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
    <!-- Logo -->
    <a href="index.php" class="flex items-center gap-2 group flex-shrink-0">
      <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-800 text-white flex items-center justify-center font-black text-xl shadow-md group-hover:scale-105 transition-transform">
        T
      </div>
      <div>
        <span class="font-black text-2xl tracking-tight text-slate-900 flex items-center">
          T-SIGO<span class="text-red-600">.</span>
        </span>
        <span class="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest -mt-1">
          Refacciones & Taller Mérida
        </span>
      </div>
    </a>

    <!-- Buscador Central -->
    <form action="index.php" method="GET" class="flex-1 max-w-xl hidden md:flex items-center relative">
      <input type="text" name="q" value="<?php echo isset($_GET['q']) ? htmlspecialchars($_GET['q']) : ''; ?>" placeholder="Buscar refacción (filtro, clutch, banda), vehículo (Versa, Aveo) o SKU..." class="w-full text-sm bg-slate-100 border border-slate-200 rounded-full py-2.5 pl-4 pr-11 outline-none focus:border-red-600 focus:bg-white transition-all shadow-inner">
      <button type="submit" class="absolute right-1.5 p-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors">
        <i data-lucide="search" class="w-4 h-4"></i>
      </button>
    </form>

    <!-- Accesos rápidos -->
    <div class="flex items-center gap-2 sm:gap-3">
      <a href="taller.php" class="hidden xl:flex items-center gap-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 px-3.5 py-2 rounded-xl transition-all shadow-sm">
        <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
        <span>Citas & Taller</span>
      </a>

      <a href="cuponera.php" class="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
        <i data-lucide="tag" class="w-4 h-4 text-red-600"></i>
        <span>Cuponera</span>
      </a>

      <a href="sucursales.php" class="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
        <i data-lucide="map-pin" class="w-4 h-4 text-blue-600"></i>
        <span>Sucursales Mérida</span>
      </a>

      <a href="pedidos.php" class="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
        <i data-lucide="truck" class="w-4 h-4 text-slate-600"></i>
        <span>Rastrear Pedido</span>
      </a>

      <!-- Botón Carrito Flotante -->
      <button onclick="toggleCartDrawer()" class="relative flex items-center gap-2 bg-slate-900 hover:bg-red-600 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow-md transition-all group">
        <i data-lucide="shopping-cart" class="w-4 h-4 group-hover:scale-110 transition-transform"></i>
        <span class="hidden sm:inline">Carrito</span>
        <span id="cart-badge-count" class="bg-red-600 group-hover:bg-white group-hover:text-red-600 text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center -mr-1 shadow">0</span>
      </button>

      <!-- Botón Menú Móvil -->
      <button onclick="toggleMobileMenu()" class="md:hidden p-2 text-slate-700 hover:text-slate-900 rounded-lg">
        <i data-lucide="menu" class="w-6 h-6"></i>
      </button>
    </div>
  </div>

  <!-- Menú Móvil Desplegable -->
  <div id="mobile-menu" class="hidden md:hidden border-t border-slate-200 bg-white p-4 space-y-3">
    <a href="taller.php" class="block text-sm font-bold text-red-600 flex items-center gap-1.5">
      <i data-lucide="calendar" class="w-4 h-4"></i> Agendar Cita en Taller
    </a>
    <a href="index.php" class="block text-sm font-semibold text-slate-800 hover:text-red-600">
      Catálogo de Refacciones
    </a>
    <a href="cuponera.php" class="block text-sm font-semibold text-slate-800 hover:text-red-600">
      Cuponera T-SIGO y Descuentos
    </a>
    <a href="sucursales.php" class="block text-sm font-semibold text-slate-800 hover:text-red-600">
      Sucursales en Mérida y Horarios
    </a>
    <a href="pedidos.php" class="block text-sm font-semibold text-slate-800 hover:text-red-600">
      Rastrear Pedido
    </a>
    <a href="panel.php" class="block text-sm font-bold text-slate-900 border-t pt-2">
      Panel Operativo (<?php echo $role_labels[$current_role]['label']; ?>) →
    </a>
  </div>
</header>

<script>
  function toggleRoleDropdown() {
    const el = document.getElementById('role-dropdown-menu');
    el.classList.toggle('hidden');
  }

  function toggleMobileMenu() {
    const el = document.getElementById('mobile-menu');
    el.classList.toggle('hidden');
  }

  // Cerrar dropdown si se hace clic fuera
  document.addEventListener('click', function(e) {
    const btn = document.getElementById('btn-role-dropdown');
    const menu = document.getElementById('role-dropdown-menu');
    if (btn && menu && !btn.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.add('hidden');
    }
  });
</script>
