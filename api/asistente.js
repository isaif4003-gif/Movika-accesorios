const SUPABASE_URL = "https://jciqkpdbsmypbdabqlej.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjaXFrcGRic215cGJkYWJxbGVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTQ0MDIsImV4cCI6MjExMTgzMDQwMn0.Op-dhdEJ7FfR8vRcwuadnVLfBsN__TUCidsr1bpztgU";

const FOTOS_CAT_CHAT = {
  Anillo: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
  Collar: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
  Aretes: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
  Pulsera: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80"
};

function extraerPrimeraFotoChat(raw, categoria) {
  const val = String(raw || "").trim();
  if (val) {
    if (val.startsWith("[")) {
      try {
        const arr = JSON.parse(val);
        if (Array.isArray(arr) && arr.length) {
          const primera = String(arr[0] || "").trim();
          if (primera) return primera;
        }
      } catch (_) {}
    }
    const primera = val.split(/[\n,|]+/)[0].trim();
    if (primera && (/^https?:\/\//i.test(primera) || primera.startsWith("data:image/"))) {
      return primera;
    }
  }
  const cat = String(categoria || "").toLowerCase();
  if (cat.includes("anillo")) return FOTOS_CAT_CHAT.Anillo;
  if (cat.includes("collar")) return FOTOS_CAT_CHAT.Collar;
  if (cat.includes("arete")) return FOTOS_CAT_CHAT.Aretes;
  if (cat.includes("pulsera")) return FOTOS_CAT_CHAT.Pulsera;
  return FOTOS_CAT_CHAT.Collar;
}

let cacheCatalogo = { datos: null, expira: 0 };

async function obtenerCatalogoVivo() {
  if (cacheCatalogo.datos && Date.now() < cacheCatalogo.expira) {
    return cacheCatalogo.datos;
  }
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/productos?select=*`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!resp.ok) return [];
    const rows = await resp.json();
    if (!Array.isArray(rows)) return [];
    const mapeados = rows.map((r) => ({
      id: r.id,
      nombre: r.nombre_pieza || r.nombrePieza || r.nombre || "Pieza Movika",
      categoria: r.tipo_accesorio || r.tipoAccesorio || r.categoria || "Joyería",
      precio: Number(r.precio_venta ?? r.precioVenta ?? r.precio ?? 0),
      material: r.material_personalizable || r.materialPersonalizable || r.material || "Plata Ley 925",
      descripcion: r.descripcion || "",
      stock: Number(r.stock ?? r.existencias ?? 1),
      imagen: extraerPrimeraFotoChat(r.imagen_url || r.imagenUrl || r.imagen, r.tipo_accesorio || r.tipoAccesorio || r.categoria)
    }));
    cacheCatalogo = { datos: mapeados, expira: Date.now() + 60000 };
    return mapeados;
  } catch (_) {
    return [];
  }
}

function analizarConsultaRespaldo(mensaje, disponibles) {
  const q = String(mensaje || "").toLowerCase().trim();

  // 1. Casos muy especificos donde se ofrece boton opcional para hablar con la duena
  if (/hablar con la duena|hablar con la dueña|con la duena|con la dueña|asesora humana|mayoreo|mi pedido|seguimiento|apartar ya|cerrar compra/.test(q)) {
    return {
      respuesta: "Cuando gustes puedes pulsar el botón de abajo para abrir el chat de WhatsApp directo con la dueña y revisar tu caso.",
      productos: [],
      derivar_duena: true,
      motivo_whatsapp: mensaje
    };
  }

  // 2. Iniciales o letras
  if (/\b(inicial|iniciales|letra|letras)\b/.test(q)) {
    const conLetra = disponibles.filter((p) => /inicial|letra/i.test(`${p.categoria} ${p.nombre} ${p.descripcion}`)).slice(0, 2);
    return {
      respuesta:
        "Sí manejamos opciones de collares con iniciales o letras en Plata Ley 925. Si buscas una letra en especial, pulsa el botón de abajo para confirmar disponibilidad con la dueña.",
      productos: conLetra,
      derivar_duena: true,
      motivo_whatsapp: mensaje
    };
  }

  // 3. Grabados o personalizaciones desde cero
  if (/graba|grabado|personaliz|nombre en|fecha en|foto|diseno propio|diseño propio|hecho a medida/.test(q)) {
    return {
      respuesta:
        "No realizamos grabados de nombres, fechas ni piezas diseñadas desde cero, únicamente manejamos collares con iniciales o letras ya terminados.",
      productos: [],
      derivar_duena: false
    };
  }

  // 4. Guia completa de tallas y medidas
  if (/talla|medida|dedo|diametro|diámetro|papel|hilo|regla|largo|centimetro|cm|milimetro|mm/.test(q)) {
    return {
      respuesta:
        "Puedes saber tu talla de anillo de dos formas. Primero, mide con regla el diámetro interno en milímetros de uno que te quede bien (15.7 mm es talla 5, 16.5 mm es 6, 17.3 mm es 7, 18.1 mm es 8 y 18.9 mm es 9). Segundo, rodea tu dedo con una tira de papel, marca donde cruza y mide el largo (49 mm es talla 5, 52 mm es 6, 54.5 mm es 7, 57 mm es 8). Mide al final del día y si dudas entre dos, elige la mayor. Collares miden 40 a 55 cm y pulseras 17 a 20 cm.",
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
  if (/autentic|original|\bplata\b|\b925\b|chapa|fantasia|fantasía|alergia|mancha|verde|material|quinto|sello/.test(q)) {
    return {
      respuesta:
        "Todas nuestras joyas son Plata Ley 925 auténtica (92.5% plata pura con su quinto 925), no son chapa ni fantasía y son seguras para piel sensible.",
      productos: [],
      derivar_duena: false
    };
  }

  // 7. Cuidados y limpieza
  if (/cuidado|limpi|negra|oxida|brillo|guardar|perfume|agua|bañar|banar/.test(q)) {
    return {
      respuesta:
        "Para mantener tu Plata Ley 925 brillante evita perfume, crema, alberca o cloro directo, guárdala por separado en su bolsita cerrada y límpiala suavemente con un paño seco de microfibra.",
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

  // 9. Analizador inteligente de categoria, palabras clave y rango/monto de precio
  let porCategoria = [...disponibles];
  let nombreCategoria = "";

  if (/anillo/.test(q)) {
    porCategoria = porCategoria.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`));
    nombreCategoria = "anillos";
  } else if (/collar|cadena|dije/.test(q)) {
    porCategoria = porCategoria.filter((p) => /collar|cadena|dije/i.test(`${p.categoria} ${p.nombre}`));
    nombreCategoria = "collares";
  } else if (/arete|broquel|arracada/.test(q)) {
    porCategoria = porCategoria.filter((p) => /arete|broquel|arracada/i.test(`${p.categoria} ${p.nombre}`));
    nombreCategoria = "aretes";
  } else if (/pulsera|brazalete/.test(q)) {
    porCategoria = porCategoria.filter((p) => /pulsera|brazalete/i.test(`${p.categoria} ${p.nombre}`));
    nombreCategoria = "pulseras";
  }

  // Detectar precios sin falsos positivos (evita confundir 1500 con 500)
  let minPrecio = null;
  let maxPrecio = null;
  let precioObjetivo = null;

  const mRango = q.match(/(?:entre|de)\s*\$?\s*(\d{2,5})\s*(?:y|a|-)\s*\$?\s*(\d{2,5})/);
  const mMax = q.match(/(?:menos de|menor a|menor de|bajo|hasta|máximo|maximo|<)\s*\$?\s*(\d{2,5})/);
  const mMin = q.match(/(?:más de|mas de|mayor a|mayor de|arriba de|desde|>)\s*\$?\s*(\d{2,5})/);
  const mExacto = q.match(/(?:de|en|por|unos|alrededor de|aprox(?:imadamente)?)\s*\$?\s*(\d{2,5})(?!\d)/);

  if (mRango) {
    minPrecio = Math.min(Number(mRango[1]), Number(mRango[2]));
    maxPrecio = Math.max(Number(mRango[1]), Number(mRango[2]));
  } else if (mMax) {
    maxPrecio = Number(mMax[1]);
  } else if (mMin) {
    minPrecio = Number(mMin[1]);
  } else if (mExacto) {
    precioObjetivo = Number(mExacto[1]);
    minPrecio = Math.round(precioObjetivo * 0.8);
    maxPrecio = Math.round(precioObjetivo * 1.2);
  } else if (/\b500\b|barat|econom/.test(q)) {
    maxPrecio = 500;
  }

  const hayFiltroPrecio = minPrecio !== null || maxPrecio !== null;
  let resultado = [...porCategoria];

  if (minPrecio !== null) {
    resultado = resultado.filter((p) => p.precio >= minPrecio);
  }
  if (maxPrecio !== null) {
    resultado = resultado.filter((p) => p.precio > 0 && p.precio <= maxPrecio);
  }

  // Si no filtro por categoria ni precio, buscar por palabras clave en nombre/descripcion
  if (!nombreCategoria && !hayFiltroPrecio) {
    const palabras = q
      .replace(/[¿?¡!.,]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !/^(tienes|tienen|busco|quiero|hola|como|para|algo|pieza|piezas|plata|precio|cuesta|cuanto|disponible|disponibles)$/.test(w));

    if (palabras.length) {
      const porTexto = resultado.filter((p) => {
        const blob = `${p.nombre} ${p.categoria} ${p.descripcion} ${p.material}`.toLowerCase();
        return palabras.some((w) => blob.includes(w));
      });
      if (porTexto.length) resultado = porTexto;
    }
  }

  resultado.sort((a, b) => a.precio - b.precio);

  if (resultado.length > 0) {
    let texto = "Aquí tienes nuestras piezas disponibles en Plata Ley 925. Toca la imagen para ver sus detalles.";
    if (precioObjetivo !== null) {
      texto = `Estas son las opciones disponibles cerca de $${precioObjetivo} MXN${nombreCategoria ? " en " + nombreCategoria : ""}. Toca la imagen para ver sus detalles.`;
    } else if (minPrecio !== null && maxPrecio !== null) {
      texto = `Estas son nuestras piezas disponibles entre $${minPrecio} y $${maxPrecio} MXN. Toca la imagen para ver sus detalles.`;
    } else if (maxPrecio !== null) {
      texto = `Estas son nuestras piezas disponibles por $${maxPrecio} MXN o menos. Toca la imagen para ver sus detalles.`;
    } else if (minPrecio !== null) {
      texto = `Estas son nuestras piezas disponibles desde $${minPrecio} MXN. Toca la imagen para ver sus detalles.`;
    } else if (nombreCategoria) {
      texto = `Estos son los ${nombreCategoria} disponibles en Plata Ley 925. Toca la imagen para ver sus detalles.`;
    }
    return {
      respuesta: texto,
      productos: resultado.slice(0, 3),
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

  // Explicar con exactitud por que no hubo coincidencia sin inventar montos equivocados
  const rangoStr = precioObjetivo !== null
    ? `alrededor de $${precioObjetivo} MXN`
    : (minPrecio !== null && maxPrecio !== null
        ? `entre $${minPrecio} y $${maxPrecio} MXN`
        : (maxPrecio !== null
            ? `de $${maxPrecio} MXN o menos`
            : (minPrecio !== null ? `de $${minPrecio} MXN o más` : "")));

  let aviso = "Aquí tienes las piezas que tenemos disponibles hoy en Plata Ley 925.";
  if (nombreCategoria && hayFiltroPrecio) {
    aviso = porCategoria.length > 0
      ? `En ${nombreCategoria} no tenemos opciones ${rangoStr} en este momento, pero sí contamos con estas piezas disponibles.`
      : `Por ahora no tenemos ${nombreCategoria} ${rangoStr} en existencia, pero estas son las piezas disponibles hoy en nuestro catálogo.`;
  } else if (nombreCategoria) {
    aviso = `Por ahora no tenemos ${nombreCategoria} en existencia, pero estas son las piezas disponibles hoy en nuestro catálogo.`;
  } else if (hayFiltroPrecio) {
    aviso = `Por ahora no tenemos piezas ${rangoStr} en nuestro catálogo en vivo, pero estas son las opciones disponibles hoy.`;
  }

  const sugerencias = (porCategoria.length ? porCategoria : disponibles)
    .sort((a, b) => a.precio - b.precio)
    .slice(0, 2);

  return { respuesta: aviso, productos: sugerencias, derivar_duena: false };
}

async function llamarGemini(apiKey, systemInstruction, contents) {
  const modelos = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest"];
  const errores = [];

  const instruccionConFormato = systemInstruction + `


REGLAS ADICIONALES OBLIGATORIAS:
- NUNCA derives a WhatsApp (derivar_duena debe ser false) cuando el cliente pregunte por el estatus, rastreo o seguimiento de su pedido. Indícale que puede iniciar sesión con su WhatsApp y contraseña aquí mismo o entrar al apartado "Rastrear pedido".
- Cuando el cliente pregunte por Aviso de Privacidad, seguridad de datos, Términos y Condiciones, garantías o devoluciones, responde con claridad (sin recomendar joyas, ids_recomendados: [], derivar_duena: false):
  * Privacidad y seguridad: Movika solo solicita nombre o alias y WhatsApp (10 dígitos) para coordinar apartados y entregas; las contraseñas se almacenan cifradas; no se solicitan datos bancarios en el sitio ni se comparten datos con terceros (conforme a la LFPDPPP y Derechos ARCO).
  * Términos y Condiciones: Todas las piezas son Plata Ley 925 auténtica; no se hacen grabados ni diseños especiales desde cero (solo iniciales o letras sujetas a disponibilidad); entregas personales en Cuautitlán y alrededores y envíos únicamente dentro del Área Metropolitana de CDMX y Estado de México; por la naturaleza del metal no hay pólizas de garantía posteriores a la entrega, pero se incluye guía de cuidados.

FORMATO DE SALIDA OBLIGATORIO:
Responde ÚNICAMENTE con un objeto JSON válido (sin markdown ni texto extra) con esta estructura exacta:
{"respuesta": "tu respuesta aquí", "ids_recomendados": [], "derivar_duena": false, "motivo_whatsapp": ""}`;

  for (const modelo of modelos) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruccionConFormato }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 950
        }
      })
    });

    if (resp.ok) {
      const data = await resp.json();
      const rawText = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      if (!rawText) continue;

      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          return { parsed: JSON.parse(jsonMatch[0]), modelo };
        } catch (_) {}
      }

      return {
        parsed: {
          respuesta: rawText.replace(/^```[a-z]*\s*/i, "").replace(/```\s*$/i, "").trim(),
          ids_recomendados: [],
          derivar_duena: false,
          motivo_whatsapp: ""
        },
        modelo
      };
    } else {
      let msgApi = "";
      try {
        const errJson = await resp.json();
        msgApi = errJson?.error?.message || "";
      } catch (_) {}
      errores.push(`${modelo}: HTTP ${resp.status}${msgApi ? " (" + msgApi + ")" : ""}`);
    }
  }
  throw new Error(errores.join(" | ") || "Sin respuesta de Gemini");
}

module.exports = async function handler(req, res) {
  // Endpoint rapido de diagnostico (GET /api/asistente)
  if (req.method === "GET") {
    const apiKey = process.env.GEMINI_API_KEY;
    const catalogo = await obtenerCatalogoVivo();
    const disponibles = catalogo.filter((p) => p.stock > 0);
    if (!apiKey) {
      return res.status(200).json({
        ok: false,
        tieneApiKey: false,
        piezasDisponibles: disponibles.length,
        mensaje: "Falta configurar GEMINI_API_KEY en las variables de entorno de Vercel."
      });
    }
    try {
      const prueba = await llamarGemini(
        apiKey,
        "Responde en JSON con respuesta, ids_recomendados y derivar_duena.",
        [{ role: "user", parts: [{ text: "Di hola" }] }]
      );
      return res.status(200).json({
        ok: true,
        tieneApiKey: true,
        modeloActivo: prueba.modelo,
        piezasDisponibles: disponibles.length
      });
    } catch (err) {
      return res.status(200).json({
        ok: false,
        tieneApiKey: true,
        piezasDisponibles: disponibles.length,
        detalleError: String(err && err.message ? err.message : err)
      });
    }
  }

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
      return res.status(200).json(analizarConsultaRespaldo(mensaje, disponibles));
    }

    const resumen = disponibles.length
      ? disponibles
          .map(
            (p) =>
              `- ID:${p.id} | ${p.nombre} | Categoría: ${p.categoria} | Precio: $${p.precio} MXN | Material: ${p.material} | Stock: ${p.stock}${p.descripcion ? " | Detalle: " + p.descripcion : ""}`
          )
          .join("\n")
      : "Catálogo en actualización.";

    const systemInstruction = `Eres el Asesor Personal de Movika, boutique de joyería en Plata Ley 925. Analiza con atención exactamente qué pide el cliente (categoría, precio, ocasión, material, talla o duda general) y dale una respuesta hecha a la medida en 2 a 4 líneas para que no tenga que contactar a la dueña por dudas normales.
REGLAS ESTRICTAS:
1. NUNCA menciones la palabra "taller". Di "preparar tu pedido" o "nuestro equipo".
2. PERSONALIZACIÓN: NO hacemos grabados (ni nombres, fechas, fotos ni diseños desde cero). Lo único personalizable son collares con iniciales o letras.
3. COHERENCIA CON EL CATÁLOGO: Revisa los precios y categorías reales del catálogo de abajo. Si el cliente pide algo que NO coincide (por ejemplo pide anillos de $1,500 y solo hay un collar de $1,500), dilo con claridad y honestidad antes de sugerir alternativas reales. Nunca inventes piezas ni precios.
4. GUÍA DE TALLAS:
   - Anillos con regla (diámetro interno en mm): 15.7 mm = talla 5, 16.5 mm = talla 6, 17.3 mm = talla 7, 18.1 mm = talla 8, 18.9 mm = talla 9.
   - Anillos con tira de papel (contorno en mm): 49 mm = talla 5, 52 mm = talla 6, 54.5 mm = talla 7, 57 mm = talla 8, 59.5 mm = talla 9.
   - Tips: medir al final del día, considerar que la mano dominante es media talla mayor y elegir la mayor si dudas entre dos. Collares: 40 a 55 cm. Pulseras: 17 a 20 cm.
5. COBERTURA: Entregas personales sin costo en puntos céntricos acordados en Cuautitlán y alrededores, y envíos ÚNICAMENTE dentro del Área Metropolitana de la CDMX y Estado de México (Edomex). Jamás menciones envíos a todo México.
6. AUTENTICIDAD Y CUIDADOS: Plata Ley 925 auténtica (92.5% plata pura con quinto 925), hipoalergénica. Evitar perfume, crema, alberca y cloro directo, guardar en bolsa cerrada y limpiar con paño seco de microfibra.
7. COMPRA Y REGALO: Se agrega al carrito en la vitrina y se envía por WhatsApp sin contraseña. Toda pieza incluye presentación lista para regalo y el pago se acuerda al confirmar entrega.
8. PRODUCTOS RECOMENDADOS: Pon hasta 3 IDs exactos del catálogo en "ids_recomendados" solo si tienen relación con la consulta.
9. DERIVAR CON LA DUEÑA ("derivar_duena": true) — MUY RESTRICTIVO:
   - Déjalo en FALSE en el 95% de los casos.
   - Ponlo en TRUE ÚNICAMENTE si el cliente pide hablar con la dueña, pregunta por una inicial/letra específica, pide mayoreo o consulta el seguimiento de un pedido ya hecho.
10. Redacta limpio: usa acentos y puntos normales, evita puntos y coma o dos puntos al final de frase.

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
      const { parsed: resultado } = await llamarGemini(apiKey, systemInstruction, contents);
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
      return res.status(200).json(analizarConsultaRespaldo(mensaje, disponibles));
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
