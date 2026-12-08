'use client';

import React, { useState } from 'react';
import { MessageSquare, X, Send, Bot, User, PhoneCall, Sparkles, ChevronRight } from 'lucide-react';
import { generateWhatsAppAdvisorUrl } from '@/lib/whatsapp';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  suggestions?: string[];
  vehicleHint?: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'bot',
    text: '¡Hola! 👋 Soy tu Asesor Virtual de Refacciones T-SIGO. ¿En qué vehículo estás trabajando o qué pieza estás buscando hoy?',
    timestamp: 'Ahora',
    suggestions: [
      '¿Qué aceite sintético me recomiendan?',
      'Busco filtro para Nissan Versa',
      '¿Dónde están sus sucursales en Mérida?',
      '¿Tienen kits de clutch (embrague)?',
    ],
  },
];

export function AiAdvisorChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [vehicleDetected, setVehicleDetected] = useState('');
  const [lastUserQuery, setLastUserQuery] = useState('');

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isTyping) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: 'Ahora',
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLastUserQuery(text);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: nextHistory.map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });

      const data = await res.json();
      const detected = data?.vehicleHint || vehicleDetected;
      if (detected) setVehicleDetected(detected);

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text:
            data?.reply ||
            'No pude procesar tu consulta. Puedes escribirnos directamente por WhatsApp.',
          timestamp: 'Ahora',
          vehicleHint: detected || undefined,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: 'Error de conexión con el asesor. Intenta de nuevo o usa el botón de WhatsApp.',
          timestamp: 'Ahora',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const whatsappAdvisorUrl = generateWhatsAppAdvisorUrl({
    sellerPhone: process.env.NEXT_PUBLIC_WHATSAPP_SELLER_PHONE || '529991234567',
    vehicleInfo: vehicleDetected || 'Consulta general desde web',
    partNeeded: lastUserQuery || inputValue || 'Asesoría de refacción en catálogo',
  });

  return (
    <>
      {/* Botón Flotante */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-5 z-40 flex items-center gap-2.5 bg-gradient-to-r from-tsigo-red to-tsigo-darkred text-white px-4 py-3 rounded-full shadow-2xl hover:scale-105 transition-all duration-200 border-2 border-white/20 group"
          aria-label="Abrir Asesor Virtual de Refacciones"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white"></span>
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-semibold uppercase tracking-wider text-red-100 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-yellow-300" /> Asesor T-SIGO
            </div>
            <div className="text-sm font-bold">¿Dudas con tu refacción?</div>
          </div>
        </button>
      )}

      {/* Ventana de Chat */}
      {isOpen && (
        <div className="fixed bottom-5 right-4 sm:right-6 z-50 w-[94vw] sm:w-[400px] h-[550px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-tsigo-red/20 border border-tsigo-red flex items-center justify-center text-tsigo-red">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  Asesor Virtual T-SIGO
                  <span className="text-[10px] bg-green-500/20 text-green-400 font-semibold px-2 py-0.5 rounded-full">
                    En línea
                  </span>
                </div>
                <div className="text-xs text-slate-400">Especialista en refacciones Mérida</div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'bot' && (
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center flex-shrink-0 text-xs mt-0.5">
                    TS
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-line shadow-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-tsigo-red text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  {m.text}

                  {/* Sugerencias Rápidas */}
                  {m.suggestions && (
                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-col gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-400">Preguntas comunes:</span>
                      {m.suggestions.map((sug, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSend(sug)}
                          className="text-left text-xs bg-slate-100 hover:bg-red-50 hover:text-tsigo-red text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 transition-colors flex items-center justify-between group"
                        >
                          <span>{sug}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-tsigo-red" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {m.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-red-100 text-tsigo-red flex items-center justify-center flex-shrink-0 text-xs mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-400 italic pl-10">
                <span className="w-2 h-2 bg-tsigo-red rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-tsigo-red rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-tsigo-red rounded-full animate-bounce [animation-delay:0.4s]"></span>
                Consultando catálogo de piezas...
              </div>
            )}
          </div>

          {/* Escalamiento a Asesor Humano en WhatsApp */}
          <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 flex items-center justify-between">
            <span className="text-xs text-amber-900 font-medium flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-amber-700" /> ¿Pieza muy específica?
            </span>
            <a
              href={whatsappAdvisorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1 rounded-md transition-colors shadow-sm inline-flex items-center gap-1"
            >
              Hablar por WhatsApp
            </a>
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Escribe tu auto (ej: March 2017) o refacción..."
              className="flex-1 text-sm bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-tsigo-red focus:bg-white transition-colors"
            />
            <button
              onClick={() => handleSend()}
              disabled={!inputValue.trim()}
              className="p-2.5 bg-tsigo-red hover:bg-tsigo-darkred disabled:opacity-50 text-white rounded-xl transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
