import { NextRequest, NextResponse } from 'next/server';
import { MOCK_BRANCHES, MOCK_PRODUCTS } from '@/lib/mockData';

interface IncomingMessage {
  sender: 'bot' | 'user';
  text: string;
}

function buildFallbackReply(text: string): { reply: string; vehicleHint?: string } {
  const lower = text.toLowerCase();

  if (lower.includes('versa') || lower.includes('march') || lower.includes('nissan')) {
    return {
      vehicleHint: 'Nissan Versa / March 1.6L',
      reply:
        'Para Nissan motor 1.6L (Versa / March) manejamos el Filtro de Aceite Fram Sintético PH6607 ($155 MXN) y Aceite 5W-30 Motul. Ambos tienen stock en Sucursal Centro y Altabrisa.',
    };
  }
  if (lower.includes('aceite') || lower.includes('sintetico') || lower.includes('5w-30')) {
    return {
      reply:
        'Para el clima de Mérida recomendamos el Motul 8100 5W-30 100% Sintético (API SP). Protege contra altas temperaturas y previene lodos en el motor.',
    };
  }
  if (lower.includes('sucursal') || lower.includes('horario') || lower.includes('merida')) {
    return {
      reply:
        'Contamos con 3 sucursales en Mérida: Matriz Centro (Calle 65), Altabrisa (Av. Correa Rachó) y Ciudad Caucel (Av. Cronista Deportivo), abiertas desde las 8:00 AM con recolección en tienda.',
    };
  }
  if (lower.includes('clutch') || lower.includes('embrague') || lower.includes('aveo')) {
    return {
      vehicleHint: 'Kit Clutch Chevrolet Aveo / General',
      reply:
        'Manejamos kits de embrague LuK RepSet con plato, disco y collarín para Aveo, Vento, Gol y Tsuru. ¿Me indicas el año exacto de tu auto o prefieres cotizar por WhatsApp?',
    };
  }

  return {
    reply:
      'Para darte la compatibilidad exacta, indícame el Año, Marca, Modelo y Motor de tu vehículo. Si prefieres, también puedes escalar tu consulta con un asesor humano en WhatsApp.',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message: string = typeof body?.message === 'string' ? body.message.trim() : '';
    const history: IncomingMessage[] = Array.isArray(body?.history) ? body.history : [];

    if (!message) {
      return NextResponse.json({ error: 'Mensaje vacío.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || '';
    const isGeminiConfigured = Boolean(apiKey && apiKey !== 'tu_gemini_api_key_aqui');

    if (!isGeminiConfigured) {
      const fallback = buildFallbackReply(message);
      return NextResponse.json({ ...fallback, mode: 'fallback' });
    }

    const catalogSummary = MOCK_PRODUCTS.map(
      (p) =>
        `- ${p.sku} | ${p.title} (${p.brand}) | $${p.salePrice ?? p.price} MXN | Compatibilidad: ${p.compatibility.join(', ')} | Stock total: ${p.stockTotal}`
    ).join('\n');

    const branchesSummary = MOCK_BRANCHES.map(
      (b) => `- ${b.name} (${b.zone}): ${b.address}. Horario: ${b.schedule}`
    ).join('\n');

    const systemInstruction = [
      'Eres el Asesor Virtual de Refacciones T-SIGO en Mérida, Yucatán.',
      'Responde en español, de forma breve, clara y amable (máximo 4-5 líneas).',
      'Usa únicamente los precios y sucursales reales del catálogo cuando existan; si falta información del vehículo, pide Año, Marca, Modelo y Motor.',
      'Cuando el cliente necesite cotización específica o confirmación inmediata, invítalo a usar el botón de WhatsApp del chat.',
      '',
      'CATÁLOGO BASE T-SIGO:',
      catalogSummary,
      '',
      'SUCURSALES EN MÉRIDA:',
      branchesSummary,
    ].join('\n');

    const contents = [
      ...history.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 350,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const fallback = buildFallbackReply(message);
      return NextResponse.json({ ...fallback, mode: 'fallback' });
    }

    const data = await geminiRes.json();
    const replyText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      buildFallbackReply(message).reply;

    return NextResponse.json({
      reply: replyText,
      mode: 'gemini',
    });
  } catch {
    return NextResponse.json(
      {
        reply:
          'Tuve un problema temporal al consultar al asesor. Puedes intentar de nuevo o escribirnos directo por WhatsApp.',
        mode: 'fallback',
      },
      { status: 200 }
    );
  }
}
