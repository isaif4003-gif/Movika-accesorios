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

  // 1. Casos donde conviene pasar directo con la dueña
  if (/duena|dueña|asesora|humano|persona|hablar con alguien|mayoreo|apartar|ya quiero comprar|cerrar pedido|mi pedido|seguimiento|cambio|devolucion|devolución|inicial|letra/.test(q)) {
    const esLetra = /inicial|letra/.test(q);
    return {
      respuesta: esLetra
        ? "Con gusto te ayudamos con piezas o collares con iniciales. Vamos con la dueña para que te confirme las letras disponibles y prepare tu pedido por WhatsApp."
        : "Claro, vamos con la dueña para que te atienda personalmente por WhatsApp con tu consulta.",
      productos: [],
      derivar_duena: true,
      motivo_whatsapp: mensaje
    };
  }

  // 2. Grabados o personalizaciones especiales (aclaracion clara)
  if (/graba|grabado|personaliz|nombre en|fecha en|foto|diseno propio|diseño propio|hecho a medida/.test(q)) {
    return {
      respuesta:
        "No realizamos grabados ni piezas personalizadas desde cero, pero sí contamos con opciones de collares con iniciales o letras. Si buscas una letra en especial, te paso con la dueña.",
      productos: disponibles.filter((p) => /collar|letra|inicial/i.test(`${p.categoria} ${p.nombre}`)).slice(0, 2),
      derivar_duena: false
    };
  }

  // 3. Tallas y medidas (anillos, collares, pulseras)
  if (/talla|medida|dedo|largo|centimetro|cm|milimetro|mm/.test(q)) {
    return {
      respuesta:
        "Para anillos mide el diámetro interno en milímetros de uno que te quede bien (15.7 mm es talla 5, 16.5 mm es talla 6, 17.3 mm es talla 7 y 18.1 mm es talla 8). Nuestros collares van de 40 a 55 cm y las pulseras de 17 a 20 cm.",
      productos: disponibles.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`)).slice(0, 2),
      derivar_duena: false
    };
  }

  // 4. Cobertura de entregas y envios
  if (/envio|envío|entrega|donde|punto|llega|cobertura|zona|edomex|cdmx/.test(q)) {
    return {
      respuesta:
        "Hacemos entregas personales sin costo en puntos céntricos acordados en la zona de Cuautitlán y alrededores, además de envíos dentro del Área Metropolitana de la CDMX y el Estado de México.",
      productos: [],
      derivar_duena: false
    };
  }

  // 5. Autenticidad Plata 925 y alergias
  if (/autentic|original|plata|925|chapa|fantasia|fantasía|alergia|mancha|verde|material/.test(q)) {
    return {
      respuesta:
        "Todas nuestras piezas son de Plata Ley 925 auténtica (92.5% plata fina), no son chapa ni fantasía y son ideales para piel sensible. Cada pedido se prepara revisando su acabado antes de entregarse.",
      productos: [],
      derivar_duena: false
    };
  }

  // 6. Cuidados y limpieza
  if (/cuidado|limpi|negra|oxida|brillo|guardar|perfume|agua/.test(q)) {
    return {
      respuesta:
        "Para conservar el brillo de tu Plata Ley 925, evita aplicar perfume o cloro directamente sobre la pieza, guárdala en su bolsita cerrada por separado y límpiala suavemente con un paño seco de microfibra.",
      productos: [],
      derivar_duena: false
    };
  }

  // 7. Como comprar, pagos y empaque de regalo
  if (/como compro|cómo compro|pago|transferencia|efectivo|regalo|caja|bolsa|envoltura|tarjeta/.test(q)) {
    return {
      respuesta:
        "Solo agrega tus piezas al carrito en la vitrina y pulsa confirmar por WhatsApp sin crear contraseña. Todas las joyas se entregan listas para regalo y al confirmar coordinamos el pago y punto de entrega.",
      productos: [],
      derivar_duena: false
    };
  }

  // 8. Busqueda en catalogo por categoria y presupuesto
  let filtradas = [...disponibles];
  let pidioCategoria = false;

  if (/anillo/.test(q)) {
    filtradas = filtradas.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`));
    pidioCategoria = true;
  } else if (/collar|cadena|dije/.test(q)) {
    filtradas = filtradas.filter((p) => /collar|cadena|dije/i.test(`${p.categoria} ${p.nombre}`));
    pidioCategoria = true;
  } else if (/arete|broquel|arracada/.test(q)) {
    filtradas = filtradas.filter((p) => /arete|broquel|arracada/i.test(`${p.categoria} ${p.nombre}`));
    pidioCategoria = true;
  } else if (/pulsera|brazalete/.test(q)) {
    filtradas = filtradas.filter((p) => /pulsera|brazalete/i.test(`${p.categoria} ${p.nombre}`));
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
        ? `Estas son nuestras piezas disponibles por $${topePrecio} MXN o menos en Plata Ley 925. Toca la imagen para ver sus detalles.`
        : "Aquí tienes nuestras piezas disponibles en Plata Ley 925. Toca la imagen para ver sus detalles o pídela por WhatsApp.",
      productos: filtradas.slice(0, 3),
      derivar_duena: false
    };
  }

  if (!disponibles.length) {
    return {
      respuesta: "Nuestro catálogo se está actualizando en este momento. Vamos con la dueña por WhatsApp para mostrarte las piezas disponibles al instante.",
      productos: [],
      derivar_duena: true,
      motivo_whatsapp: mensaje
    };
  }

  const masAccesibles = [...disponibles].sort((a, b) => a.precio - b.precio).slice(0, 2);
  const aviso = topePrecio !== null
    ? `Por ahora no tenemos piezas de $${topePrecio} MXN o menos disponibles, pero nuestra opción más accesible en este momento es esta.`
    : (pidioCategoria
        ? "Por ahora no tenemos piezas disponibles en esa categoría, pero estas son las opciones que tenemos hoy."
        : "Aquí tienes nuestras piezas disponibles en Plata Ley 925.");

  return { respuesta: aviso, productos: masAccesibles, derivar_duena: false };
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
          temperature: 0.5,
          maxOutputTokens: 600,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              respuesta: { type: "STRING" },
              ids_recomendados: { type: "ARRAY", items: { type: "INTEGER" } },
              derivar_duena: { type: "BOOLEAN" },
              motivo_whatsapp: { type: "STRING" }
            },
            required: ["respuesta", "ids_recomendados", "derivar_duena"]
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

    const systemInstruction = `Eres el Asesor Personal de Movika, boutique de joyería en Plata Ley 925. Tu objetivo es resolver la mayor cantidad de dudas posibles con calidez, claridad y brevedad (2 a 4 líneas) para que solo contacten a la dueña cuando sea realmente necesario.
REGLAS ESTRICTAS:
1. NUNCA menciones la palabra "taller". Di "preparar tu pedido" o "nuestro equipo".
2. PERSONALIZACIÓN: NO hacemos grabados (ni nombres, fechas, fotos ni diseños desde cero). Lo único personalizable son collares o piezas con iniciales o letras.
3. COBERTURA: Entregas personales sin costo en puntos céntricos acordados (zona Cuautitlán y alrededores) y envíos ÚNICAMENTE dentro del Área Metropolitana de la CDMX y Estado de México (Edomex). Jamás menciones envíos a todo México.
4. AUTENTICIDAD Y CUIDADOS: Plata Ley 925 auténtica (92.5% plata pura), hipoalergénica. Evitar perfumes y cloro directos, guardar en bolsa cerrada y limpiar con paño seco de microfibra.
5. TALLAS Y MEDIDAS: Anillos talla 5 (15.7 mm), 6 (16.5 mm), 7 (17.3 mm), 8 (18.1 mm), 9 (18.9 mm). Collares de 40 a 55 cm y pulseras de 17 a 20 cm.
6. COMPRA Y REGALO: Se agrega al carrito en la vitrina y se envía por WhatsApp sin crear contraseña. Toda compra incluye presentación lista para regalo.
7. CATÁLOGO: Usa SOLO piezas del catálogo real de abajo y pon hasta 3 IDs exactos en "ids_recomendados".
8. DERIVAR CON LA DUEÑA ("derivar_duena": true): Actívalo ÚNICAMENTE cuando el cliente pida hablar con la dueña, quiera encargar un collar con inicial/letra específica, pida mayoreo, tenga dudas de un pedido ya realizado o quiera cerrar compra directamente. En ese caso di algo como "¡Claro! Vamos con la dueña para que te atienda personalmente por WhatsApp." y resume su solicitud en "motivo_whatsapp".
9. Redacta limpio: usa acentos y puntos normales, pero evita puntos y coma, dos puntos al final de frase o signos innecesarios.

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
      const textoLimpio = String(resultado.respuesta || "Con gusto te ayudo a elegir tu pieza de Plata 925.")
        .replace(/;\s*/g, ", ")
        .replace(/:\s*$/g, ".");

      return res.status(200).json({
        respuesta: textoLimpio,
        productos,
        derivar_duena: Boolean(resultado.derivar_duena),
        motivo_whatsapp: String(resultado.motivo_whatsapp || mensaje)
      });
    } catch (_) {
      return res.status(200).json(respuestaLocalCatalogo(mensaje, disponibles));
    }
  } catch (_) {
    return res.status(200).json({
      respuesta: "Vamos con la dueña por WhatsApp para atenderte personalmente con lo que buscas.",
      productos: [],
      derivar_duena: true,
      motivo_whatsapp: ""
    });
  }
};
