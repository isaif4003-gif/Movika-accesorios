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

  // 1. Solo derivar con la duena en casos muy especificos
  if (/hablar con la duena|hablar con la dueña|con la duena|con la dueña|asesora humana|mayoreo|mi pedido|seguimiento|apartar ya|cerrar compra/.test(q)) {
    return {
      respuesta: "Cuando gustes puedes pulsar el botón de abajo para abrir el chat de WhatsApp directo con la dueña y revisar tu caso.",
      productos: [],
      derivar_duena: true,
      motivo_whatsapp: mensaje
    };
  }

  // 2. Iniciales o letras (explica primero y ofrece boton opcional)
  if (/inicial|letra/.test(q)) {
    const conLetra = disponibles.filter((p) => /inicial|letra/i.test(`${p.categoria} ${p.nombre} ${p.descripcion}`)).slice(0, 2);
    return {
      respuesta:
        "Sí manejamos opciones de collares con iniciales o letras en Plata Ley 925. Si buscas una letra en especial, pulsa el botón de abajo para confirmar disponibilidad con la dueña.",
      productos: conLetra,
      derivar_duena: true,
      motivo_whatsapp: mensaje
    };
  }

  // 3. Grabados o personalizacion desde cero
  if (/graba|grabado|personaliz|nombre en|fecha en|foto|diseno propio|diseño propio|hecho a medida/.test(q)) {
    return {
      respuesta:
        "No realizamos grabados de nombres, fechas ni piezas diseñadas desde cero, únicamente manejamos collares con iniciales o letras ya terminados.",
      productos: [],
      derivar_duena: false
    };
  }

  // 4. Guia detallada de tallas de anillos y medidas de collares/pulseras
  if (/talla|medida|dedo|diametro|diámetro|papel|hilo|regla|largo|centimetro|cm|milimetro|mm/.test(q)) {
    return {
      respuesta:
        "Puedes saber tu talla de anillo de dos formas: 1) Mide con regla el diámetro interno en mm de un anillo tuyo (15.7 mm es talla 5, 16.5 mm es 6, 17.3 mm es 7, 18.1 mm es 8 y 18.9 mm es 9). 2) Rodea tu dedo con una tira de papel, marca donde cruza y mide el largo (49 mm es talla 5, 52 mm es 6, 54.5 mm es 7, 57 mm es 8). Mide al final del día y si dudas entre dos, elige la mayor. Collares miden 40 a 55 cm y pulseras 17 a 20 cm.",
      productos: disponibles.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`)).slice(0, 2),
      derivar_duena: false
    };
  }

  // 5. Cobertura de entregas y envios
  if (/envio|envío|entrega|donde|punto|llega|cobertura|zona|edomex|cdmx/.test(q)) {
    return {
      respuesta:
        "Hacemos entregas personales sin costo en puntos céntricos acordados en la zona de Cuautitlán y alrededores, además de envíos dentro del Área Metropolitana de la CDMX y el Estado de México.",
      productos: [],
      derivar_duena: false
    };
  }

  // 6. Autenticidad Plata 925 y alergias
  if (/autentic|original|plata|925|chapa|fantasia|fantasía|alergia|mancha|verde|material|quinto|sello/.test(q)) {
    return {
      respuesta:
        "Todas nuestras joyas son Plata Ley 925 auténtica (92.5% plata pura con su quinto 925), no son chapa ni fantasía y son seguras para piel sensible.",
      productos: [],
      derivar_duena: false
    };
  }

  // 7. Cuidados y limpieza
  if (/cuidado|limpi|negra|oxida|brillo|guardar|perfume|agua/.test(q)) {
    return {
      respuesta:
        "Para mantener tu Plata Ley 925 brillante evita perfume, crema o cloro directo, guárdala por separado en su bolsita cerrada y límpiala suavemente con un paño seco de microfibra.",
      productos: [],
      derivar_duena: false
    };
  }

  // 8. Proceso de compra, pagos y empaque de regalo
  if (/como compro|cómo compro|pago|transferencia|efectivo|regalo|caja|bolsa|envoltura|tarjeta/.test(q)) {
    return {
      respuesta:
        "Agrega tus piezas al carrito en la vitrina y confirma tu pedido por WhatsApp sin crear contraseña. Todas las piezas se entregan listas para regalo y el pago se acuerda al confirmar tu entrega.",
      productos: [],
      derivar_duena: false
    };
  }

  // 9. Busqueda en catalogo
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
        : "Aquí tienes nuestras piezas disponibles en Plata Ley 925. Toca la imagen para ver sus detalles o agrégala a tu carrito.",
      productos: filtradas.slice(0, 3),
      derivar_duena: false
    };
  }

  if (!disponibles.length) {
    return {
      respuesta: "Nuestro catálogo en línea se está actualizando. Si gustas consultar piezas disponibles al momento, puedes pulsar el botón para escribirle a la dueña.",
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
          temperature: 0.45,
          maxOutputTokens: 650,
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

    const systemInstruction = `Eres el Asesor Personal de Movika, boutique de joyería en Plata Ley 925. Tu misión es resolver TODAS las dudas posibles del cliente de forma clara, completa y amable (2 a 5 líneas) para evitar que molesten a la dueña con preguntas de rutina.
REGLAS ESTRICTAS:
1. NUNCA menciones la palabra "taller". Di "preparar tu pedido" o "nuestro equipo".
2. PERSONALIZACIÓN: NO hacemos grabados (ni nombres, fechas, fotos ni diseños desde cero). Lo único personalizable son collares con iniciales o letras.
3. GUÍA COMPLETA DE TALLAS Y MEDIDAS (explica esto cuando pregunten cómo saber su talla):
   - Método 1 (Anillo propio): Medir con regla el diámetro interno en milímetros (de borde interior a borde interior, sin contar el grosor del aro): 15.7 mm = talla 5, 16.5 mm = talla 6, 17.3 mm = talla 7, 18.1 mm = talla 8, 18.9 mm = talla 9.
   - Método 2 (Tira de papel o hilo): Rodear la base del dedo sin apretar (asegurando que pase por el nudillo), marcar donde se junta y medir los milímetros: 49 mm = talla 5, 52 mm = talla 6, 54.5 mm = talla 7, 57 mm = talla 8, 59.5 mm = talla 9.
   - Tips clave: Medir al final del día (con frío los dedos se encogen), la mano dominante suele ser media talla más grande, y si estás entre dos medidas o el anillo es ancho conviene elegir la talla mayor.
   - Collares: 40 cm (gargantilla), 45 cm (clavícula), 50 cm y 55 cm. Pulseras: 17 a 20 cm ajustables.
4. COBERTURA: Entregas personales sin costo en puntos céntricos acordados en Cuautitlán y alrededores, y envíos ÚNICAMENTE dentro del Área Metropolitana de la CDMX y Estado de México (Edomex). Jamás menciones envíos a todo México.
5. AUTENTICIDAD Y CUIDADOS: Plata Ley 925 auténtica (92.5% plata pura con quinto 925), hipoalergénica. Evitar perfume, crema y cloro directo, guardar en bolsita cerrada por separado y limpiar con paño seco de microfibra.
6. COMPRA Y REGALO: Se agrega al carrito en la vitrina y se envía por WhatsApp sin crear contraseña. Toda compra incluye presentación lista para regalo y el pago se acuerda al confirmar entrega.
7. CATÁLOGO: Usa SOLO piezas del catálogo real de abajo y pon hasta 3 IDs exactos en "ids_recomendados".
8. DERIVAR CON LA DUEÑA ("derivar_duena": true) — MUY RESTRICTIVO:
   - Déjalo en FALSE en el 95% de los casos (tallas, cuidados, precios, recomendaciones, dudas de envío, pagos, materiales).
   - Ponlo en TRUE ÚNICAMENTE si el cliente pide expresamente hablar con la dueña, pregunta por una inicial/letra específica en stock, pide cotización de mayoreo o consulta el estado de un pedido ya hecho.
   - Cuando sea TRUE, indica amablemente que puede pulsar el botón de abajo para abrir WhatsApp con la dueña cuando esté listo.
9. Redacta limpio: usa acentos y puntos normales, pero evita puntos y coma o dos puntos al final de una frase.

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
      respuesta: "Si deseas atención directa para tu consulta, puedes pulsar el botón de abajo para abrir WhatsApp con la dueña.",
      productos: [],
      derivar_duena: true,
      motivo_whatsapp: ""
    });
  }
};
