// Claude API service for invoice analysis
// API key is stored as a Vercel environment variable (VITE_CLAUDE_API_KEY)
// — never visible to end users in the UI.

const CLAUDE_API = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-3-5-haiku-20241022' // fast & cheap, great for invoice OCR

// Reads from the Vercel env var (set in Vercel dashboard, invisible to clients)
export function getApiKey() {
  return import.meta.env.VITE_CLAUDE_API_KEY || ''
}

/**
 * Analyzes an invoice image and returns extracted structured data.
 * @param {string} base64Image - base64-encoded image (without data: prefix)
 * @param {string} mediaType - e.g. 'image/jpeg', 'image/png', 'image/webp'
 * @returns {Promise<{descripcion, fecha, monto, categoria, referencia, proveedor, metodo}>}
 */
export async function analyzeInvoice(base64Image, mediaType = 'image/jpeg') {
  const apiKey = getApiKey()
  if (!apiKey) throw new Error('NO_API_KEY')

  const prompt = `Analiza esta factura, recibo o comprobante de pago y extrae la información en formato JSON.

Devuelve SOLO un objeto JSON válido con estos campos (sin explicaciones ni markdown):
{
  "descripcion": "descripción breve del concepto (max 60 chars)",
  "fecha": "fecha en formato YYYY-MM-DD",
  "monto": número positivo (ej: 1250.00),
  "categoria": "Ingreso" | "Gasto" | "Costo",
  "referencia": "número de factura o folio si existe, sino vacío",
  "proveedor": "nombre del proveedor o emisor",
  "metodo": "Efectivo" | "Transferencia" | "Tarjeta" | "Cheque" | "Depósito" | "Otro"
}

Reglas:
- Si es una venta o ingreso → categoria: "Ingreso"
- Si es un gasto operativo (renta, servicios, suministros) → categoria: "Gasto"
- Si es materia prima o costo de producción → categoria: "Costo"
- Si no puedes leer algún campo, usa un valor razonable o cadena vacía.
- El monto debe ser siempre positivo.`

  const response = await fetch(CLAUDE_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64Image } },
            { type: 'text', text: prompt },
          ],
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `API Error ${response.status}`)
  }

  const data = await response.json()
  const text = data.content?.[0]?.text || '{}'

  // Strip markdown code blocks if Claude wraps in ```json
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  return JSON.parse(clean)
}
