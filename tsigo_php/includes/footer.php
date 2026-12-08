<?php
// includes/footer.php
?>
<footer class="bg-slate-950 text-slate-300 pt-12 pb-8 border-t border-slate-800 mt-auto">
  <div class="max-w-7xl mx-auto px-4">
    <!-- Banner de Confianza -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-slate-800 text-xs">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-red-600/10 border border-red-600/30 flex items-center justify-center text-red-500 flex-shrink-0">
          <i data-lucide="shield-check" class="w-5 h-5"></i>
        </div>
        <div>
          <div class="font-bold text-white text-sm">Garantía Directa</div>
          <div class="text-slate-400">Refacciones 100% garantizadas y probadas.</div>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
          <i data-lucide="truck" class="w-5 h-5"></i>
        </div>
        <div>
          <div class="font-bold text-white text-sm">Envíos en Mérida</div>
          <div class="text-slate-400">Entrega rápida en todo el periférico.</div>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-400 flex-shrink-0">
          <i data-lucide="message-square" class="w-5 h-5"></i>
        </div>
        <div>
          <div class="font-bold text-white text-sm">Asesoría Técnica</div>
          <div class="text-slate-400">Te ayudamos a buscar la pieza exacta.</div>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
          <i data-lucide="clock" class="w-5 h-5"></i>
        </div>
        <div>
          <div class="font-bold text-white text-sm">3 Sucursales Físicas</div>
          <div class="text-slate-400">Centro, Altabrisa y Ciudad Caucel.</div>
        </div>
      </div>
    </div>

    <!-- Columnas Principales -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-10 text-xs">
      <!-- Columna 1: Marca -->
      <div class="space-y-3">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-black">
            T
          </div>
          <span class="font-black text-xl text-white tracking-tight">
            T-SIGO<span class="text-red-600">.</span>
          </span>
        </div>
        <p class="text-slate-400 leading-relaxed">
          Plataforma digital de comercialización y gestión de refacciones automotrices con taller mecánico en Mérida, Yucatán. Filtros, embragues, bandas, lubricantes y frenos con entrega local.
        </p>
        <div class="pt-2">
          <span class="text-[11px] bg-slate-900 text-slate-400 px-2.5 py-1 rounded border border-slate-800">
            Mérida, Yucatán, México
          </span>
        </div>
      </div>

      <!-- Columna 2: Sucursales Mérida -->
      <div class="space-y-2">
        <h4 class="font-bold text-white text-sm mb-3">Sucursales en Mérida</h4>
        <div class="space-y-0.5 text-slate-400 pb-2">
          <div class="font-semibold text-white flex items-center gap-1">
            <i data-lucide="map-pin" class="w-3 h-3 text-red-500"></i> Matriz Centro
          </div>
          <div>Calle 65 #480 x 54 y 56</div>
          <div class="text-slate-500">(999) 923-4567</div>
        </div>
        <div class="space-y-0.5 text-slate-400 pb-2">
          <div class="font-semibold text-white flex items-center gap-1">
            <i data-lucide="map-pin" class="w-3 h-3 text-red-500"></i> Altabrisa
          </div>
          <div>Av. Correa Rachó #210 x 21</div>
          <div class="text-slate-500">(999) 948-1234</div>
        </div>
        <div class="space-y-0.5 text-slate-400">
          <div class="font-semibold text-white flex items-center gap-1">
            <i data-lucide="map-pin" class="w-3 h-3 text-red-500"></i> Ciudad Caucel
          </div>
          <div>Av. Cronista Deportivo #612</div>
          <div class="text-slate-500">(999) 911-7890</div>
        </div>
      </div>

      <!-- Columna 3: Enlaces Rápidos -->
      <div class="space-y-2">
        <h4 class="font-bold text-white text-sm mb-3">Navegación</h4>
        <ul class="space-y-2 text-slate-400">
          <li><a href="index.php" class="hover:text-white transition-colors">Catálogo Completo</a></li>
          <li><a href="taller.php" class="hover:text-white text-red-400 font-semibold transition-colors">Agendar Cita en Taller</a></li>
          <li><a href="cuponera.php" class="hover:text-white transition-colors">Cuponera y Promociones</a></li>
          <li><a href="sucursales.php" class="hover:text-white transition-colors">Mapa de Sucursales</a></li>
          <li><a href="pedidos.php" class="hover:text-white transition-colors">Rastrear mi Pedido</a></li>
          <li><a href="panel.php" class="text-red-500 font-semibold hover:underline">Panel de Control (RBAC)</a></li>
        </ul>
      </div>

      <!-- Columna 4: Atención al Cliente -->
      <div class="space-y-3">
        <h4 class="font-bold text-white text-sm mb-3">Atención Inmediata</h4>
        <p class="text-slate-400">
          ¿Dudas sobre compatibilidad o refacciones para taller?
        </p>
        <div class="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
          <div class="font-bold text-white flex items-center gap-1.5">
            <i data-lucide="phone" class="w-3.5 h-3.5 text-green-400"></i> WhatsApp Mostrador
          </div>
          <div class="text-slate-400 text-[11px]">(999) 923-4567</div>
          <div class="text-[10px] text-slate-500">Lunes a Sábado • Mérida, Yuc.</div>
        </div>
      </div>
    </div>

    <!-- Footer Bottom -->
    <div class="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
      <div>
        © <?php echo date('Y'); ?> T-SIGO Refacciones & Taller Mecánico. Todos los derechos reservados.
      </div>
      <div class="flex items-center gap-4">
        <span>PHP 8 + MySQL (XAMPP)</span>
        <span>Mérida, Yucatán</span>
        <span class="text-slate-400 font-semibold">Fase 1 & 2 Operativa</span>
      </div>
    </div>
  </div>
</footer>

<!-- Inicializar iconos Lucide -->
<script>
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
</script>
</body>
</html>
