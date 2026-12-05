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
  } catch (_) {
    return [];
  }
}

function respuestaLocalCatalogo(mensaje, disponibles) {
  const q = String(mensaje || "").toLowerCase();

  if (/talla|medida|dedo/.test(q)) {
    return {
      respuesta:
        "Para conocer tu talla de anillo, mide el diámetro interno en milímetros de uno que ya te quede bien. Como referencia, 15.7 mm es talla 5, 16.5 mm es talla 6, 17.3 mm es talla 7 y 18.1 mm es talla 8.",
      productos: disponibles.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`)).slice(0, 3)
    };
  }

  if (/envio|entrega|donde|punto|llega/.test(q)) {
    return {
      respuesta:
        "Hacemos entregas personales sin costo en puntos céntricos acordados en la zona de Cuautitlán y alrededores, además de envíos dentro del Área Metropolitana de la CDMX y el Estado de México.",
      productos: []
    };
  }

  if (/cuidado|limpi|negra|oxida/.test(q)) {
    return {
      respuesta:
        "Para conservar el brillo de tu Plata Ley 925, evita aplicar perfume o cloro directamente sobre la pieza, guárdala en su bolsita cerrada y límpiala suavemente con un paño seco de microfibra.",
      productos: []
    };
  }

  let filtradas = [...disponibles];
  let pidioCategoria = false;

  if (/anillo/.test(q)) {
    filtradas = filtradas.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`));
    pidioCategoria = true;
  } else if (/collar/.test(q)) {
    filtradas = filtradas.filter((p) => /collar/i.test(`${p.categoria} ${p.nombre}`));
    pidioCategoria = true;
  } else if (/arete/.test(q)) {
    filtradas = filtradas.filter((p) => /arete/i.test(`${p.categoria} ${p.nombre}`));
    pidioCategoria = true;
  } else if (/pulsera/.test(q)) {
    filtradas = filtradas.filter((p) => /pulsera/i.test(`${p.categoria} ${p.nombre}`));
    pidioCategoria = true;
  }

  const matchPrecio = q.match(/(?:menos de|menor a|bajo|hasta|<)\s*\$?\s*(\d+)/);
  const topePrecio = matchPrecio ? Number(matchPrecio[1]) : (/500|barat|econom/.test(q) ? 500 : null);

  if (topePrecio !== null) {
    filtradas = filtradas.filter((p) => p.precio > 0 && p.precio <= topePrecio);
  }

  filtradas.sort((a, b) => a.precio - b.precio);

  if (filtradas.length > 0) {
    return {
      respuesta: topePrecio !== null
        ? `Estas son nuestras piezas disponibles por ${topePrecio} MXN o menos en Plata Ley 925. Toca la imagen para ver sus detalles.`
        : "Aquí tienes nuestras piezas disponibles en Plata Ley 925. Toca la imagen para ver sus detalles o pídela por WhatsApp.",
      productos: filtradas.slice(0, 3)
    };
  }

  if (!disponibles.length) {
    return {
      respuesta: "Nuestro catálogo en Plata Ley 925 se está actualizando. Escríbenos por WhatsApp para mostrarte las piezas disponibles al momento.",
      productos: []
    };
  }

  const masAccesibles = [...disponibles].sort((a, b) => a.precio - b.precio).slice(0, 2);
  const aviso = topePrecio !== null
    ? `Por ahora no tenemos piezas de ${topePrecio} MXN o menos disponibles, pero nuestra opción más accesible en este momento es esta.`
    : (pidioCategoria
        ? "Por ahora no tenemos piezas disponibles en esa categoría, pero estas son las opciones que tenemos hoy."
        : "Aquí tienes nuestras piezas disponibles en Plata Ley 925.");

  return { respuesta: aviso, productos: masAccesibles };
}

async function llamarGemini(apiKey, systemInstruction, contents) {
  for (const modelo of ["gemini-2.5-flash", "gemini-2.5-flash-lite"]) {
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
      const rawText = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}")
        .replace(/^```json\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      return JSON.parse(rawText);
    }
  }
  throw new Error("Error conectando con Gemini");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const mensaje = String(body.mensaje || "").trim().slice(0, 600);
    const historial = Array.isArray(body.historial) ? body.historial.slice(-6) : [];
    if (!mensaje) return res.status(400).json({ error: "Escribe una consulta." });

    const catalogo = await obtenerCatalogoVivo();
    const disponibles = catalogo.filter((p) => p.stock > 0);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(200).json(respuestaLocalCatalogo(mensaje, disponibles));
    }

    const resumen = disponibles.length
      ? disponibles
          .map(
            (p) =>
              `- ID:${p.id} | ${p.nombre} | Categoría: ${p.categoria} | Precio: $${p.precio} MXN | Material: ${p.material} | Stock: ${p.stock}${p.descripcion ? " | Detalle: " + p.descripcion : ""}`
          )
          .join("\n")
      : "Catálogo en actualización.";

    const systemInstruction = `Eres el Asesor Personal de Movika, boutique de joyería artesanal en Plata Ley 925. Responde con calidez, naturalidad y brevedad en 2 o 3 líneas. Usa acentos y puntos finales normales, pero evita puntos y coma, dos puntos al final de una frase, viñetas o signos innecesarios.
REGLAS:
1. Usa SOLO piezas del catálogo real de abajo. Nunca inventes precios ni productos.
2. Si recomiendas piezas, pon hasta 3 IDs exactos en "ids_recomendados" (si no, deja []).
3. Cobertura de entregas y envíos: ÚNICAMENTE Área Metropolitana de la CDMX y Estado de México (Edomex). Nunca menciones envíos a todo México ni fuera de CDMX y Edomex.
4. Regalos: cada pieza se prepara lista para regalo; detalles de empaque se confirman por WhatsApp.
5. Cuidados Plata 925: evitar perfumes/cloro directos y guardar en bolsa cerrada.
6. Talla de anillo: medir diámetro interno en mm de un anillo propio o contorno del dedo con tira de papel.

CATÁLOGO EN VIVO:
${resumen}`;

    const contents = [];
    for (const h of historial) {
      if (!h || !h.texto) continue;
      const role = h.rol === "bot" ? "model" : "user";
      if (contents.length === 0 && role === "model") continue;
      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        contents[contents.length - 1].parts.push({ text: String(h.texto).slice(0, 500) });
      } else {
        contents.push({ role, parts: [{ text: String(h.texto).slice(0, 500) }] });
      }
    }
    if (contents.length === 0 || contents[contents.length - 1].role !== "user") {
      contents.push({ role: "user", parts: [{ text: mensaje }] });
    }

    try {
      const resultado = await llamarGemini(apiKey, systemInstruction, contents);
      const idsSet = new Set((resultado.ids_recomendados || []).map(Number));
      const productos = disponibles.filter((p) => idsSet.has(Number(p.id))).slice(0, 3);

      return res.status(200).json({
        respuesta: String(resultado.respuesta || "Con gusto te ayudo a elegir tu pieza de Plata 925.").replace(/;\s*/g, ", ").replace(/:\s*$/g, "."),
        productos
      });
    } catch (_) {
      return res.status(200).json(respuestaLocalCatalogo(mensaje, disponibles));
    }
  } catch (_) {
    return res.status(200).json({
      respuesta: "Con gusto te ayudo a elegir tu pieza en Plata Ley 925. Escríbenos directo por WhatsApp para mostrarte las piezas disponibles al momento.",
      productos: []
    });
  }
};
