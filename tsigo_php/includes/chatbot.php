<?php
// includes/chatbot.php
?>
<!-- Botón Flotante del Asesor Virtual -->
<button id="btn-open-chatbot" onclick="toggleChatbot()" class="fixed bottom-20 md:bottom-6 right-5 z-40 flex items-center gap-2.5 bg-gradient-to-r from-red-600 to-red-800 text-white px-4 py-3 rounded-full shadow-2xl hover:scale-105 transition-all duration-200 border-2 border-white/20">
  <div class="relative">
    <i data-lucide="bot" class="w-6 h-6 animate-pulse"></i>
    <span class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white"></span>
  </div>
  <div class="text-left hidden sm:block">
    <div class="text-[10px] font-bold uppercase tracking-wider text-red-100 flex items-center gap-1">
      <i data-lucide="sparkles" class="w-3 h-3 text-yellow-300"></i> Asesor T-SIGO IA
    </div>
    <div class="text-xs font-bold">¿Dudas con tu refacción?</div>
  </div>
</button>

<!-- Ventana de Chatbot -->
<div id="chatbot-modal" class="hidden fixed bottom-5 right-4 sm:right-6 z-50 w-[94vw] sm:w-[400px] h-[550px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
  <!-- Header -->
  <div class="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-full bg-red-600/20 border border-red-500 flex items-center justify-center text-red-500">
        <i data-lucide="bot" class="w-5 h-5 text-white"></i>
      </div>
      <div>
        <div class="font-bold text-sm flex items-center gap-1.5">
          Asesor Virtual T-SIGO
          <span class="text-[10px] bg-green-500/20 text-green-400 font-semibold px-2 py-0.5 rounded-full">
            En línea
          </span>
        </div>
        <div class="text-xs text-slate-400">Especialista en refacciones Mérida</div>
      </div>
    </div>
    <button onclick="toggleChatbot()" class="text-slate-400 hover:text-white p-1 rounded-lg">
      <i data-lucide="x" class="w-5 h-5"></i>
    </button>
  </div>

  <!-- Mensajes -->
  <div id="chatbot-messages" class="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-sm">
    <!-- Mensaje Inicial -->
    <div class="flex gap-2.5 justify-start">
      <div class="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center flex-shrink-0 text-xs font-bold">
        TS
      </div>
      <div class="p-3.5 rounded-2xl max-w-[85%] bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm text-xs leading-relaxed space-y-2">
        <p>¡Hola! 👋 Soy tu Asesor Virtual de Refacciones T-SIGO. ¿En qué vehículo estás trabajando o qué pieza buscas hoy?</p>
        <div class="pt-2 border-t border-slate-100 space-y-1.5">
          <span class="text-[11px] font-bold text-slate-400 block">Consultas frecuentes:</span>
          <button onclick="sendQuickMessage('¿Qué aceite sintético me recomiendan?')" class="w-full text-left text-xs bg-slate-100 hover:bg-red-50 hover:text-red-600 p-2 rounded-lg border border-slate-200 transition-colors">
            • ¿Qué aceite sintético me recomiendan?
          </button>
          <button onclick="sendQuickMessage('Busco filtro para Nissan Versa')" class="w-full text-left text-xs bg-slate-100 hover:bg-red-50 hover:text-red-600 p-2 rounded-lg border border-slate-200 transition-colors">
            • Busco filtro para Nissan Versa
          </button>
          <button onclick="sendQuickMessage('¿Dónde están sus sucursales en Mérida?')" class="w-full text-left text-xs bg-slate-100 hover:bg-red-50 hover:text-red-600 p-2 rounded-lg border border-slate-200 transition-colors">
            • ¿Dónde están sus sucursales en Mérida?
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Escalamiento a Asesor Humano en WhatsApp -->
  <div class="px-4 py-2.5 bg-amber-50 border-t border-amber-200 flex items-center justify-between">
    <span class="text-xs text-amber-900 font-medium flex items-center gap-1.5">
      <i data-lucide="phone-call" class="w-3.5 h-3.5 text-amber-700"></i> ¿Duda técnica específica?
    </span>
    <a id="btn-escalar-whatsapp" href="https://wa.me/<?php echo TSIGO_WHATSAPP_PHONE; ?>?text=Hola%20T-SIGO,%20necesito%20asesoría%20sobre%20compatibilidad%20de%20refacciones" target="_blank" class="text-xs bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1 rounded-md transition-colors shadow-sm inline-flex items-center gap-1">
      Hablar por WhatsApp
    </a>
  </div>

  <!-- Input -->
  <div class="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
    <input id="chatbot-input" type="text" placeholder="Escribe tu auto (ej. Versa 2018) o refacción..." class="flex-1 text-xs bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-red-600 focus:bg-white" onkeydown="if(event.key === 'Enter') sendUserChatMessage()">
    <button onclick="sendUserChatMessage()" class="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors">
      <i data-lucide="send" class="w-4 h-4"></i>
    </button>
  </div>
</div>

<script>
  let vehicleDetected = '';

  function toggleChatbot() {
    const modal = document.getElementById('chatbot-modal');
    modal.classList.toggle('hidden');
    if (!modal.classList.contains('hidden')) {
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  }

  function sendQuickMessage(text) {
    document.getElementById('chatbot-input').value = text;
    sendUserChatMessage();
  }

  function sendUserChatMessage() {
    const input = document.getElementById('chatbot-input');
    const text = input.value.trim();
    if (!text) return;

    const messages = document.getElementById('chatbot-messages');

    // Mensaje del usuario
    const userDiv = document.createElement('div');
    userDiv.className = 'flex gap-2.5 justify-end';
    userDiv.innerHTML = `
      <div class="p-3 rounded-2xl max-w-[85%] bg-red-600 text-white rounded-br-none shadow-sm text-xs leading-relaxed">
        ${escapeHtml(text)}
      </div>
    `;
    messages.appendChild(userDiv);
    input.value = '';
    messages.scrollTop = messages.scrollHeight;

    // Respuesta inteligente del Asesor Automotriz
    setTimeout(() => {
      let reply = '';
      const lower = text.toLowerCase();

      if (lower.includes('versa') || lower.includes('march') || lower.includes('nissan')) {
        vehicleDetected = 'Nissan Versa / March 1.6L';
        reply = '¡Excelente! Para Nissan motor 1.6L manejamos el Filtro de Aceite Fram Sintético PH6607 ($155 MXN) y Aceite Motul 5W-30. Contamos con stock inmediato en Sucursal Centro y Altabrisa.';
      } else if (lower.includes('aceite') || lower.includes('sintetico') || lower.includes('5w-30')) {
        reply = 'Para el clima cálido de Mérida recomendamos el Motul 8100 5W-30 100% Sintético (API SP). Protege contra altas temperaturas y previene sedimentos.';
      } else if (lower.includes('sucursal') || lower.includes('horario') || lower.includes('merida')) {
        reply = 'Contamos con 3 sucursales en Mérida:\n📍 Matriz Centro (Calle 65)\n📍 Altabrisa (Av. Correa Rachó)\n📍 Ciudad Caucel.\nTodas abiertas desde las 8:00 AM con recolección en tienda.';
      } else if (lower.includes('clutch') || lower.includes('embrague') || lower.includes('aveo')) {
        vehicleDetected = 'Kit Clutch Chevrolet Aveo';
        reply = 'Manejamos kits de embrague LuK RepSet alemanes para Aveo, Vento y March. ¿Quieres que te comunique con nuestro mostrador para confirmar el año de tu caja?';
      } else {
        reply = 'Para darte la compatibilidad al 100%, indícame el Año, Marca, Modelo y Motor de tu vehículo. También puedes tocar el botón verde abajo para hablar con un asesor de mostrador.';
      }

      // Actualizar enlace de escalamiento a WhatsApp
      const waBtn = document.getElementById('btn-escalar-whatsapp');
      const waMsg = `👋 Hola T-SIGO, vengo del catálogo web y requiero asesoría para mi ${vehicleDetected || 'vehículo'}: ${text}`;
      waBtn.href = `https://wa.me/<?php echo TSIGO_WHATSAPP_PHONE; ?>?text=${encodeURIComponent(waMsg)}`;

      const botDiv = document.createElement('div');
      botDiv.className = 'flex gap-2.5 justify-start';
      botDiv.innerHTML = `
        <div class="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center flex-shrink-0 text-xs font-bold">
          TS
        </div>
        <div class="p-3.5 rounded-2xl max-w-[85%] bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm text-xs leading-relaxed whitespace-pre-line">
          ${reply}
        </div>
      `;
      messages.appendChild(botDiv);
      messages.scrollTop = messages.scrollHeight;
    }, 600);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.innerText = text;
    return div.innerHTML;
  }
</script>
