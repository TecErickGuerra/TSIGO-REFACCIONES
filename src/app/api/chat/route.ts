import { NextRequest, NextResponse } from 'next/server';
import { MOCK_BRANCHES, MOCK_COUPONS, MOCK_PRODUCTS } from '@/lib/mockData';
import { collection, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { Branch, Coupon, Product } from '@/types';

interface IncomingMessage {
  sender: 'bot' | 'user';
  text: string;
}

// función loadLiveCatalogData()
async function loadLiveCatalogData(): Promise<{
  products: Product[];
  coupons: Coupon[];
  branches: Branch[];
}> {
  if (!isFirebaseConfigured) {
    return { products: MOCK_PRODUCTS, coupons: MOCK_COUPONS, branches: MOCK_BRANCHES };
  }

  try {
    const [prodSnap, coupSnap, branchSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'coupons')),
      getDocs(collection(db, 'branches')),
    ]);

    return {
      products: prodSnap.empty ? MOCK_PRODUCTS : prodSnap.docs.map((d) => ({ ... (d.data() as Product), id: d.id })),
      coupons: coupSnap.empty ? MOCK_COUPONS : coupSnap.docs.map((d) => ({ ... (d.data() as Coupon), id: d.id })),
      branches: branchSnap.empty ? MOCK_BRANCHES : branchSnap.docs.map((d) => ({ ... (d.data() as Branch), id: d.id })),
    };
  } catch {
    return { products: MOCK_PRODUCTS, coupons: MOCK_COUPONS, branches: MOCK_BRANCHES };
  }
}

function buildFallbackReply(text: string, products: Product[], coupons: Coupon[]): { reply: string; vehicleHint?: string } {
  const lower = text.toLowerCase();

  // 1. Búsqueda dinámica en el catálogo por compatibilidad, título, marca o categoría
  const tokens = lower
    .replace(/[^a-z0-9áéíóúñ\s-]/gi, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !['para', 'tienen', 'necesito', 'saber', 'cuantas', 'piezas', 'disponibles', 'cuanto', 'cuesta', 'precio', 'busco', 'quiero'].includes(t));

  if (tokens.length > 0) {
    const matches = products.filter((p) => {
      const haystack = `${p.title} ${p.brand} ${p.category} ${p.sku} ${p.compatibility.join(' ')}`.toLowerCase();
      return tokens.some((t) => haystack.includes(t));
    }).slice(0, 2);

    if (matches.length > 0 && !lower.includes('cupon') && !lower.includes('pedido') && !lower.includes('sucursal')) {
      const lines = matches.map(
        (p) =>
          `• ${p.title} (${p.brand}) — $${p.salePrice ?? p.price} MXN | Stock total: ${p.stockTotal} pzas (Centro: ${p.stockByBranch['merida-centro'] ?? 0}, Altabrisa: ${p.stockByBranch['merida-altabrisa'] ?? 0}, Caucel: ${p.stockByBranch['merida-caucel'] ?? 0})`
      );
      return {
        vehicleHint: matches[0].compatibility[0],
        reply: `Encontré estas opciones disponibles en T-SIGO:\n${lines.join('\n')}\n¿Deseas agregarlo al carrito o cotizar otra medida por WhatsApp?`,
      };
    }
  }

  // 2. Cupones y descuentos
  if (lower.includes('cupon') || lower.includes('cupón') || lower.includes('descuento') || lower.includes('cuponera')) {
    const active = coupons.filter((c) => c.isActive)
      .map((c) => `• ${c.code}: ${c.title} (mínimo $${c.minOrderAmount} MXN)`)
      .join('\n');
    return {
      reply: `Estos son los cupones disponibles en /cuponera:\n${active}\nPuedes aplicarlos con 1 clic en /cuponera o escribiendo el código dentro del carrito.`,
    };
  }

  // 3. Rastreo de pedidos
  if (lower.includes('pedido') || lower.includes('rastreo') || lower.includes('rastrear') || lower.includes('folio')) {
    return {
      reply:
        'Para rastrear tu pedido entra a /pedidos e ingresa tu folio (ej. TS-XXXX) o tu número de WhatsApp. Ahí verás si está Recibido, En Preparación, Listo/En Ruta o Completado.',
    };
  }

  // 4. Taller y citas
  if (lower.includes('taller') || lower.includes('cita') || lower.includes('expediente') || lower.includes('mecanico') || lower.includes('mecánico')) {
    return {
      reply:
        'En /taller puedes agendar tu cita de servicio en 4 pasos o consultar el Expediente Digital de tu vehículo con tu folio (ej. ORD-TL-801) o placas.',
    };
  }

  // 5. Sucursales
  if (lower.includes('sucursal') || lower.includes('horario') || lower.includes('merida') || lower.includes('mérida') || lower.includes('ubicacion')) {
    return {
      reply:
        'Contamos con 3 sucursales en Mérida: Matriz Centro (Calle 65), Altabrisa (Av. Correa Rachó) y Ciudad Caucel (Av. Cronista Deportivo), abiertas desde las 8:00 AM con recolección en tienda.',
    };
  }

  return {
    reply:
      'Para darte la compatibilidad exacta, indícame el Año, Marca, Modelo y Motor de tu vehículo (o el nombre de la refacción). También puedo ayudarte con cupones, rastreo de pedidos (/pedidos) o citas de taller (/taller).',
  };
}

export async function POST(req: NextRequest) {
  try {

    const { products, coupons, branches } = await loadLiveCatalogData();


    const body = await req.json();
    const message: string = typeof body?.message === 'string' ? body.message.trim() : '';
    const history: IncomingMessage[] = Array.isArray(body?.history) ? body.history : [];

    if (!message) {
      return NextResponse.json({ error: 'Mensaje vacío.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || '';
    const isGeminiConfigured = Boolean(apiKey && apiKey !== 'tu_gemini_api_key_aqui');

    if (!isGeminiConfigured) {
      const fallback = buildFallbackReply(message, products, coupons);
      return NextResponse.json({ ...fallback, mode: 'fallback' });
    }

    const catalogSummary = products.map(
      (p) =>
        `- ${p.sku} | ${p.title} (${p.brand}) | $${p.salePrice ?? p.price} MXN | Compatibilidad: ${p.compatibility.join(', ')} | Stock total: ${p.stockTotal}`
    ).join('\n');

    const branchesSummary = branches.map(
      (b) => `- ${b.name} (${b.zone}): ${b.address}. Horario: ${b.schedule}`
    ).join('\n');

    const couponsSummary = coupons.map(
      (c) => `- ${c.code}: ${c.title} (mínimo $${c.minOrderAmount} MXN, vigente hasta ${c.validUntil})`
    ).join('\n');

    const systemInstruction = [
      'Eres el Asesor Virtual de Refacciones T-SIGO en Mérida, Yucatán.',
      'Responde en español, de forma breve, clara y amable (máximo 4-5 líneas).',
      'Usa únicamente los precios, existencias, cupones y sucursales reales del catálogo cuando existan; si falta información del vehículo, pide Año, Marca, Modelo y Motor.',
      'Para rastrear pedidos indica la ruta /pedidos (folio TS-XXXX o WhatsApp); para citas o expediente de taller indica /taller; para cupones indica /cuponera.',
      'Cuando el cliente necesite cotización específica o confirmación inmediata, invítalo a usar el botón de WhatsApp del chat.',
      '',
      'CATÁLOGO BASE T-SIGO:',
      catalogSummary,
      '',
      'CUPONES T-SIGO:',
      couponsSummary,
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
      const fallback = buildFallbackReply(message, products, coupons);
      return NextResponse.json({ ...fallback, mode: 'fallback' });
    }

    const data = await geminiRes.json();
    const replyText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      buildFallbackReply(message, products, coupons).reply;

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
