const SUPABASE_URL = "https://jciqkpdbsmypbdabqlej.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjaXFrcGRic215cGJkYWJxbGVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTQ0MDIsImV4cCI6MjExMTgzMDQwMn0.Op-dhdEJ7FfR8vRcwuadnVLfBsN__TUCidsr1bpztgU";

async function obtenerCatalogoVivo() {
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/productos?select=*`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!resp.ok) return [];
    const rows = await resp.json();
    if (!Array.isArray(rows)) return [];
    return rows.map((r) => ({
      id: r.id,
      nombre: r.nombre_pieza || r.nombrePieza || r.nombre || "Pieza Movika",
      categoria: r.tipo_accesorio || r.tipoAccesorio || r.categoria || "Joyería",
      precio: Number(r.precio_venta ?? r.precioVenta ?? r.precio ?? 0),
      material: r.material_personalizable || r.materialPersonalizable || r.material || "Plata Ley 925",
      descripcion: r.descripcion || "",
      stock: Number(r.stock ?? r.existencias ?? 1),
      imagen: r.imagen_url || r.imagenUrl || r.imagen || ""
    }));
  } catch (_) { return []; }
}

async function llamarGemini(apiKey, systemInstruction, contents) {
  for (const modelo of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.55,
          maxOutputTokens: 550,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              respuesta: { type: "STRING" },
              ids_recomendados: { type: "ARRAY", items: { type: "INTEGER" } }
            },
            required: ["respuesta", "ids_recomendados"]
          }
        }
      })
    });
    if (resp.ok) {
      const data = await resp.json();
      return JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
    }
  }
  throw new Error("Error conectando con Gemini");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido" });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "Falta configurar GEMINI_API_KEY en Vercel." });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const mensaje = String(body.mensaje || "").trim().slice(0, 600);
    const historial = Array.isArray(body.historial) ? body.historial.slice(-6) : [];
    if (!mensaje) return res.status(400).json({ error: "Escribe una consulta." });

    const catalogo = await obtenerCatalogoVivo();
    const disponibles = catalogo.filter((p) => p.stock > 0);
    const resumen = disponibles.length
      ? disponibles.map((p) => `- ID:${p.id} | ${p.nombre} | Categoría: ${p.categoria} | Precio: $${p.precio} MXN | Material: ${p.material} | Stock: ${p.stock}${p.descripcion ? " | Detalle: " + p.descripcion : ""}`).join("\n")
      : "Catálogo en actualización.";

    const systemInstruction = `Eres el Asesor Personal de Movika, boutique de joyería artesanal en Plata Ley 925. Responde con calidez y brevedad (2 a 4 líneas).
REGLAS:
1. Usa SOLO piezas del catálogo real de abajo. Nunca inventes precios ni productos.
2. Si recomiendas piezas, pon hasta 3 IDs exactos en "ids_recomendados" (si no, deja []).
3. Entregas y envíos: se coordinan por WhatsApp al confirmar el pedido.
4. Regalos: cada pieza se prepara lista para regalo; detalles de empaque se confirman por WhatsApp.
5. Cuidados Plata 925: evitar perfumes/cloro directos y guardar en bolsa cerrada.
6. Talla de anillo: medir diámetro interno en mm de un anillo propio o contorno del dedo con tira de papel.

CATÁLOGO EN VIVO:
${resumen}`;

    const contents = historial
      .filter((h) => h && h.texto)
      .map((h) => ({ role: h.rol === "bot" ? "model" : "user", parts: [{ text: String(h.texto).slice(0, 500) }] }));
    contents.push({ role: "user", parts: [{ text: mensaje }] });

    const resultado = await llamarGemini(apiKey, systemInstruction, contents);
    const idsSet = new Set((resultado.ids_recomendados || []).map(Number));
    const productos = disponibles.filter((p) => idsSet.has(Number(p.id))).slice(0, 3);

    return res.status(200).json({
      respuesta: resultado.respuesta || "Con gusto te ayudo a elegir tu pieza de Plata 925.",
      productos
    });
  } catch (_) {
    return res.status(500).json({ error: "El asesor está ocupado un momento. Intenta de nuevo o escríbenos por WhatsApp." });
  }
};
