(function () {
  const WHATSAPP_FALLBACK = "525531190259";
  const IMG_FALLBACK = "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80";
  const STORAGE_SESION = "movika_vitrina_sesion_v1";
  const STORAGE_CUENTAS = "movika_vitrina_cuentas_v1";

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

  function esVitrina() {
    return (new URLSearchParams(window.location.search).has("vitrina") || /^\/vitrina(?:\/|$)/i.test(window.location.pathname || "")) ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function ultimos10(tel) {
    const d = String(tel || "").replace(/\D/g, "");
    return d.length >= 10 ? d.slice(-10) : d;
  }

  function precio(n) {
    return "$" + Number(n || 0).toLocaleString("es-MX", { maximumFractionDigits: 0 }) + " MXN";
  }

  function limpiarTexto(txt) {
    return String(txt || "")
      .replace(/;\s*/g, ", ")
      .replace(/:\s*$/g, ".")
      .trim();
  }

  function leerSesionChat() {
    try {
      const sesion = JSON.parse(localStorage.getItem(STORAGE_SESION) || "null");
      if (!sesion || !sesion.identificador) return null;
      return sesion;
    } catch (_) {
      return null;
    }
  }

  function guardarSesionChat(cuenta) {
    try {
      const tel = ultimos10(cuenta.whatsapp || cuenta.identificador);
      const obj = {
        identificador: tel,
        whatsapp: tel,
        nombre: cuenta.nombre || "Cliente Movika",
        pin: cuenta.pin || "",
        deseos: Array.isArray(cuenta.deseos) ? cuenta.deseos : [],
        carrito: Array.isArray(cuenta.carrito) ? cuenta.carrito : []
      };
      localStorage.setItem(STORAGE_SESION, JSON.stringify(obj));
      const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "{}");
      if (cuentas && typeof cuentas === "object" && !Array.isArray(cuentas)) {
        cuentas[tel] = { ...(cuentas[tel] || {}), ...obj };
        localStorage.setItem(STORAGE_CUENTAS, JSON.stringify(cuentas));
      }
      const btnCuenta = document.getElementById("pd-nav-cuenta");
      if (btnCuenta) {
        const primerNombre = String(obj.nombre || "").trim().split(/\s+/)[0];
        btnCuenta.textContent = primerNombre ? `Hola, ${primerNombre}` : "Mi cuenta";
      }
      return obj;
    } catch (_) {
      return cuenta;
    }
  }

  function inyectarEstilos() {
    if (document.getElementById("movika-chat-css")) return;
    const style = document.createElement("style");
    style.id = "movika-chat-css";
    style.textContent = `
      .mv-chat-launcher {
        position: fixed; left: 20px; bottom: 20px; z-index: 120;
        display: inline-flex; align-items: center; gap: 9px;
        background: rgba(255, 255, 255, 0.96); color: #1c1917;
        border: 1px solid #e2dcd0;
        border-radius: 999px; padding: 11px 18px;
        font: 500 .82rem "Plus Jakarta Sans", system-ui, sans-serif;
        letter-spacing: .03em;
        cursor: grab; touch-action: none;
        user-select: none; -webkit-user-select: none;
        box-shadow: 0 10px 28px rgba(28, 25, 23, 0.09);
        backdrop-filter: blur(8px);
        transition: transform .22s ease, background-color .22s ease, border-color .22s ease, box-shadow .22s ease;
      }
      .mv-chat-launcher:hover {
        transform: translateY(-2px);
        background: #faf9f6;
        border-color: #cfc6b6;
      }
      .mv-chat-launcher.arrastrando {
        cursor: grabbing;
        transform: scale(1.06);
        background: #ffffff;
        border-color: #0abab5;
        box-shadow: 0 16px 36px rgba(28, 25, 23, 0.22);
        transition: none !important;
      }
      .mv-chat-launcher.acoplando {
        transition: left .28s cubic-bezier(.22, 1, .36, 1), top .28s cubic-bezier(.22, 1, .36, 1), transform .2s ease, box-shadow .2s ease;
      }
      .mv-chat-dot {
        width: 7px; height: 7px; border-radius: 50%; background: #0abab5;
        box-shadow: 0 0 0 3px rgba(10, 186, 181, 0.16);
        pointer-events: none;
      }
      .mv-chat-panel {
        position: fixed; left: 20px; bottom: 74px; z-index: 121;
        width: 372px; max-width: calc(100vw - 24px);
        height: 525px; max-height: calc(100vh - 105px);
        background: #ffffff; border: 1px solid #e6e1d6; border-radius: 14px;
        box-shadow: 0 18px 46px rgba(28, 25, 23, 0.12);
        display: none; flex-direction: column; overflow: hidden;
      }
      .mv-chat-panel.abierto { display: flex; }
      .mv-chat-head {
        background: #faf9f6; color: #1c1917; padding: 14px 16px;
        border-bottom: 1px solid #ece7dd;
        display: flex; align-items: center; justify-content: space-between;
      }
      .mv-chat-title {
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 1.05rem; font-weight: 600; letter-spacing: .1em;
        color: #1c1917; margin: 0;
      }
      .mv-chat-sub { font-size: .71rem; color: #78716c; margin-top: 2px; letter-spacing: .03em; }
      .mv-chat-close {
        background: none; border: none; color: #78716c;
        font-size: 1.25rem; line-height: 1; cursor: pointer; padding: 4px 6px;
      }
      .mv-chat-close:hover { color: #1c1917; }
      .mv-chat-msgs {
        flex: 1; overflow-y: auto; padding: 14px; background: #ffffff;
        display: flex; flex-direction: column; gap: 10px;
      }
      .mv-msg {
        max-width: 88%; padding: 10px 13px; border-radius: 12px;
        font-size: .83rem; line-height: 1.5; word-wrap: break-word;
      }
      .mv-msg.bot {
        align-self: flex-start; background: #faf9f6; color: #292524;
        border: 1px solid #ece7dd; border-bottom-left-radius: 4px;
      }
      .mv-msg.user {
        align-self: flex-end; background: #eef6f5; color: #1c1917;
        border: 1px solid #d7e8e6; border-bottom-right-radius: 4px;
      }
      .mv-rec-list { display: flex; flex-direction: column; gap: 8px; max-width: 94%; }
      .mv-rec-card {
        display: flex; align-items: center; gap: 10px;
        background: #ffffff; border: 1px solid #e6e1d6; border-radius: 10px; padding: 8px;
      }
      .mv-rec-card img {
        width: 56px; height: 56px; object-fit: cover; border-radius: 7px;
        flex-shrink: 0; background: #faf9f6; cursor: pointer;
      }
      .mv-rec-info { flex: 1; min-width: 0; }
      .mv-rec-name {
        font-family: Georgia, serif; font-size: .83rem; color: #1c1917;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer;
      }
      .mv-rec-price { font-size: .75rem; color: #0e8a86; font-weight: 600; margin-top: 2px; }
      .mv-rec-actions { display: flex; gap: 6px; margin-top: 6px; }
      .mv-rec-btn {
        font-size: .69rem; font-weight: 500; padding: 4px 9px; border-radius: 6px;
        border: 1px solid #dcd5c9; background: #ffffff; color: #292524;
        cursor: pointer; text-decoration: none;
      }
      .mv-rec-btn.primary { background: #1c1917; border-color: #1c1917; color: #ffffff; }
      .mv-owner-card, .mv-chat-widget {
        align-self: flex-start; width: 92%; box-sizing: border-box;
        background: #faf9f6; border: 1px solid #e5e5e5; border-left: 3px solid #0abab5;
        border-radius: 10px; padding: 12px 13px;
        display: flex; flex-direction: column; gap: 8px;
      }
      .mv-owner-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        background: #f4f0e8; color: #1c1917; text-decoration: none;
        border: 1px solid #cfc6b6;
        padding: 9px 13px; border-radius: 7px; font-size: .75rem; font-weight: 600;
        letter-spacing: .03em; cursor: pointer;
        transition: background-color .2s ease, color .2s ease, border-color .2s ease;
      }
      .mv-owner-btn:hover:not(:disabled) {
        background: #1c1917; border-color: #1c1917; color: #ffffff;
      }
      .mv-owner-btn:disabled { opacity: .55; cursor: wait; }
      .mv-owner-btn.sec {
        background: #ffffff; color: #57534e; border: 1px solid #e2dcd0; font-weight: 500;
      }
      .mv-owner-btn.sec:hover:not(:disabled) {
        background: #1c1917; border-color: #1c1917; color: #ffffff;
      }
      .mv-chat-tabs {
        display: grid; grid-template-columns: 1fr 1fr;
        background: #faf9f6; border: 1px solid #e2dcd0; border-radius: 7px; overflow: hidden;
      }
      .mv-chat-tab {
        padding: 7px 8px; font-size: .71rem; font-weight: 600;
        letter-spacing: .05em; text-transform: uppercase;
        border: none; border-bottom: 2px solid transparent;
        background: transparent; color: #78716c; cursor: pointer;
        transition: all .18s ease;
      }
      .mv-chat-tab:hover { color: #1c1917; background: #f5f2eb; }
      .mv-chat-tab.activo {
        background: #ffffff; color: #1c1917; font-weight: 700;
        border-bottom-color: #0abab5;
      }
      .mv-widget-input {
        width: 100%; box-sizing: border-box; padding: 8px 10px;
        border: 1px solid #d4d4d4; border-radius: 6px; background: #ffffff;
        font-size: .8rem; color: #111111; outline: none;
      }
      .mv-widget-input:focus { border-color: #111111; }
      .mv-chips {
        display: flex; gap: 6px; overflow-x: auto; padding: 8px 12px;
        background: #faf9f6; border-top: 1px solid #efebe2; scrollbar-width: none;
      }
      .mv-chips::-webkit-scrollbar { display: none; }
      .mv-chip {
        white-space: nowrap; flex-shrink: 0; font-size: .72rem; padding: 5px 11px;
        border-radius: 999px; border: 1px solid #e2dcd0; background: #ffffff;
        color: #57534e; cursor: pointer;
      }
      .mv-chip:hover { border-color: #0abab5; color: #1c1917; background: #f4fbfa; }
      .mv-chat-form {
        display: flex; gap: 8px; padding: 10px 12px;
        background: #ffffff; border-top: 1px solid #ece7dd;
      }
      .mv-chat-input {
        flex: 1; min-width: 0; border: 1px solid #dfd9ce; border-radius: 999px;
        background: #faf9f6; color: #1c1917; padding: 8px 14px; font-size: .82rem; outline: none;
      }
      .mv-chat-input:focus { background: #ffffff; border-color: #0abab5; }
      .mv-chat-send {
        background: #1c1917; color: #ffffff; border: none; border-radius: 999px;
        padding: 0 15px; font-size: .78rem; font-weight: 500; cursor: pointer;
      }
      .mv-chat-send:disabled { opacity: .5; }
      .mv-wa-bar {
        display: block; text-align: center; background: #faf9f6; color: #0e8a86;
        border-top: 1px solid #ece7dd; padding: 8px 10px;
        font-size: .73rem; font-weight: 600; text-decoration: none;
      }
      @media (max-width: 480px) {
        .mv-chat-launcher { padding: 9px 14px; font-size: .78rem; }
        .mv-chat-panel { right: 12px; left: 12px; width: auto; max-width: none; bottom: 64px; height: 68vh; }
      }
    `;
    document.head.appendChild(style);
  }

  function obtenerNumeroWa() {
    const btn = document.querySelector('a[href*="wa.me/"]');
    const m = btn && btn.href ? btn.href.match(/wa\.me\/(\d+)/) : null;
    return m ? m[1] : WHATSAPP_FALLBACK;
  }

  function linkWa(pieza) {
    const num = obtenerNumeroWa();
    const txt = pieza
      ? `Hola Movika, me interesa la pieza "${pieza.nombre}" (${precio(pieza.precio)}) que vi con su asesor.`
      : "Hola Movika, me gustaría recibir atención para hacer un pedido de joyería.";
    return `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
  }

  function linkWaDuena(motivo) {
    const num = obtenerNumeroWa();
    const detalle = String(motivo || "").trim();
    const txt = detalle
      ? `Hola Movika, vengo del Asesor en la vitrina y me gustaría hablar directamente contigo sobre: "${detalle}"`
      : "Hola Movika, vengo del Asesor en la vitrina y me gustaría recibir atención personal.";
    return `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
  }

  function abrirPiezaEnVitrina(pieza, panel) {
    if (!pieza) return;
    if (panel) panel.classList.remove("abierto");

    if (typeof window.__mvAbrirDetalleArticulo === "function") {
      const itemNormalizado = {
        id: pieza.id,
        idProducto: pieza.id,
        nombre: pieza.nombre,
        nombrePieza: pieza.nombre,
        categoria: pieza.categoria || "Joyería",
        tipoAccesorio: pieza.categoria || "Joyería",
        precio: Number(pieza.precio || 0),
        imagen: pieza.imagen || IMG_FALLBACK,
        imagenUrl: pieza.imagen || IMG_FALLBACK,
        material: pieza.material || "Plata Ley 925",
        descripcion: pieza.descripcion || ""
      };
      window.__mvAbrirDetalleArticulo(itemNormalizado, String(pieza.id || ""));
      return;
    }

    const porId = document.querySelector(`[data-pieza-id="${pieza.id}"], [data-id="${pieza.id}"]`);
    if (porId) porId.click();
  }

  function esConsultaPedido(q) {
    return /mi pedido|mis pedidos|estatus|estado de mi|seguimiento|rastrear|rastreo|donde va mi|dónde va mi|cuando llega|cuándo llega/.test(q);
  }

  function esConsultaLegal(q) {
    return /aviso|privacidad|seguridad|datos|terminos|términos|condiciones|legal|garantia|garantía|devolucion|devolución|reembolso/.test(q);
  }

  function respuestaLegalDeterminista(q) {
    const pidePrivacidad = /aviso|privacidad|seguridad|datos/.test(q);
    const pideTerminos = /terminos|términos|condiciones|garantia|garantía|devolucion|devolución/.test(q);

    if (pidePrivacidad && !pideTerminos) {
      return {
        respuesta:
          "En Movika protegemos tus datos conforme a la Ley Federal de Protección de Datos Personales (LFPDPPP). Solo solicitamos tu nombre o alias y tu WhatsApp (10 dígitos) para coordinar apartados y entregas, tus contraseñas se guardan cifradas, no pedimos datos bancarios en este sitio y nunca compartimos tu información con terceros.",
        productos: [],
        derivar_duena: false,
        accionesLegales: ["privacidad"]
      };
    }

    if (pideTerminos && !pidePrivacidad) {
      return {
        respuesta:
          "Nuestros Términos y Condiciones establecen que todas las joyas son Plata Ley 925 auténtica, no realizamos grabados ni fabricación desde cero (solo modelos con iniciales o letras sujetos a disponibilidad), las entregas personales son en Cuautitlán y alrededores con envíos únicamente en Área Metropolitana de CDMX y Edomex, y por la naturaleza del metal no contamos con pólizas de garantía posteriores a la entrega (incluye guía de cuidados).",
        productos: [],
        derivar_duena: false,
        accionesLegales: ["terminos"]
      };
    }

    return {
      respuesta:
        "Sobre seguridad de datos y condiciones de compra en Movika: 1) Aviso de Privacidad: solo pedimos tu nombre y WhatsApp (10 dígitos) para gestionar tu pedido, tu contraseña se guarda cifrada y nunca compartimos tus datos con terceros. 2) Términos y Condiciones: joyas en Plata Ley 925 auténtica, sin grabados ni diseños especiales desde cero (solo iniciales/letras en catálogo), entregas y envíos únicamente en CDMX y Estado de México, y sin garantías posteriores a la entrega. Puedes abrir ambos documentos completos aquí abajo.",
      productos: [],
      derivar_duena: false,
      accionesLegales: ["privacidad", "terminos"]
    };
  }

  async function respaldoClienteDesdeSupabase(pregunta) {
    const q = String(pregunta || "").toLowerCase();

    if (esConsultaLegal(q)) {
      return respuestaLegalDeterminista(q);
    }

    if (esConsultaPedido(q)) {
      return {
        respuesta:
          "Puedes consultar el estado de tus pedidos aquí mismo ingresando tu WhatsApp y contraseña, o abrir directamente la pestaña Rastrear pedido.",
        productos: [],
        derivar_duena: false,
        modoRastreoChat: true
      };
    }

    if (/duena|dueña|asesora|humano|persona|hablar con la duena|hablar con la dueña|con la duena|con la dueña|mayoreo|inicial|letra/.test(q)) {
      return {
        respuesta: "Cuando gustes puedes pulsar el botón de abajo para abrir el chat de WhatsApp directo con la dueña.",
        productos: [],
        derivar_duena: true,
        motivo_whatsapp: pregunta
      };
    }

    if (/graba|grabado|personaliz|nombre en|fecha en/.test(q)) {
      return {
        respuesta:
          "No realizamos grabados ni piezas personalizadas desde cero, pero sí contamos con opciones de collares con iniciales o letras.",
        productos: [],
        derivar_duena: false
      };
    }

    if (/cuidado|limpi|alberca|perfume|cloro|mancha|oscurec/.test(q)) {
      return {
        respuesta:
          "Para conservar el brillo de tu Plata Ley 925 evita el contacto con perfumes, cremas, cloro o agua de alberca, guárdala por separado en su bolsita cerrada y límpiala suavemente con un paño seco de microfibra.",
        productos: [],
        derivar_duena: false
      };
    }

    if (/talla|medida|dedo|largo/.test(q)) {
      return {
        respuesta:
          "Puedes saber tu talla de anillo midiendo con regla el diámetro interno en mm de un anillo tuyo (15.7 mm es talla 5, 16.5 mm es 6, 17.3 mm es 7, 18.1 mm es 8 y 18.9 mm es 9) o rodeando tu dedo con una tira de papel (49 mm es talla 5, 52 mm es 6, 54.5 mm es 7, 57 mm es 8). Collares miden 40 a 55 cm y pulseras 17 a 20 cm.",
        productos: [],
        derivar_duena: false
      };
    }

    if (/envio|envío|entrega|donde|punto|cobertura|edomex|cdmx/.test(q)) {
      return {
        respuesta:
          "Hacemos entregas personales sin costo en puntos acordados de la zona de Cuautitlán y alrededores, además de envíos dentro del Área Metropolitana de la CDMX y el Estado de México.",
        productos: [],
        derivar_duena: false
      };
    }

    const sb = window.clienteSupabase;
    if (!sb) return null;
    const { data: rows, error } = await sb.from("productos").select("*");
    if (error || !Array.isArray(rows)) return null;

    const disponibles = rows
      .filter((r) => Number(r.stock ?? r.existencias ?? 1) > 0)
      .map((r) => ({
        id: r.id,
        nombre: r.nombre_pieza || r.nombrePieza || r.nombre || "Pieza Movika",
        categoria: r.tipo_accesorio || r.tipoAccesorio || r.categoria || "Joyería",
        precio: Number(r.precio_venta ?? r.precioVenta ?? r.precio ?? 0),
        material: r.material_personalizable || r.materialPersonalizable || "Plata Ley 925",
        descripcion: r.descripcion || "",
        imagen: extraerPrimeraFotoChat(r.imagen_url || r.imagenUrl || r.imagen, r.tipo_accesorio || r.tipoAccesorio || r.categoria)
      }));

    let filtradas = [...disponibles];
    let pidioCategoria = false;

    if (/anillo/.test(q)) { filtradas = filtradas.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }
    else if (/collar/.test(q)) { filtradas = filtradas.filter((p) => /collar/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }
    else if (/arete/.test(q)) { filtradas = filtradas.filter((p) => /arete/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }
    else if (/pulsera/.test(q)) { filtradas = filtradas.filter((p) => /pulsera/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }

    const matchPrecio = q.match(/(?:menos de|menor a|bajo|hasta|<)\s*\$?\s*(\d+)/);
    const topePrecio = matchPrecio ? Number(matchPrecio[1]) : (/\b500\b|barat|econom/.test(q) ? 500 : null);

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

    const masAccesibles = [...disponibles].sort((a, b) => a.precio - b.precio).slice(0, 2);
    return {
      respuesta: topePrecio !== null
        ? `Por ahora no tenemos piezas de $${topePrecio} MXN o menos disponibles, pero nuestra opción más accesible en este momento es esta.`
        : (pidioCategoria
            ? "Por ahora no tenemos piezas disponibles en esa categoría, pero estas son las opciones que tenemos hoy."
            : "Aquí tienes nuestras piezas disponibles en Plata Ley 925."),
      productos: masAccesibles,
      derivar_duena: false
    };
  }

  function init() {
    if (!esVitrina() || document.getElementById("mv-chat-launcher")) return;
    inyectarEstilos();
    const historial = [
      { rol: "bot", texto: "Hola, soy tu asesor de Movika. Te ayudo con piezas de Plata Ley 925, el estado de tus pedidos, tallas, cuidados o políticas de compra." }
    ];

    const launcher = document.createElement("button");
    launcher.id = "mv-chat-launcher";
    launcher.type = "button";
    launcher.className = "mv-chat-launcher";
    launcher.innerHTML = '<span class="mv-chat-dot"></span><span>Asesor Movika</span>';

    const panel = document.createElement("aside");
    panel.id = "mv-chat-panel";
    panel.className = "mv-chat-panel";
    panel.innerHTML = `
      <div class="mv-chat-head">
        <div>
          <h3 class="mv-chat-title">ASESOR MOVIKA</h3>
          <div class="mv-chat-sub">Plata Ley 925 · Catálogo en vivo</div>
        </div>
        <button type="button" class="mv-chat-close" aria-label="Cerrar">&times;</button>
      </div>
      <div class="mv-chat-msgs" id="mv-chat-msgs"></div>
      <div class="mv-chips" id="mv-chat-chips">
        <button type="button" class="mv-chip" data-q="Quiero revisar el estado de mi pedido">📦 Mi pedido</button>
        <button type="button" class="mv-chip" data-q="¿Qué anillos tienen disponibles?">💍 Anillos</button>
        <button type="button" class="mv-chip" data-q="¿Cómo puedo saber mi talla de anillo?">📏 Mi talla</button>
        <button type="button" class="mv-chip" data-q="¿Cuáles son el aviso de privacidad y términos y condiciones?">📄 Privacidad y Términos</button>
        <button type="button" class="mv-chip" data-q="¿Cómo debo cuidar mi Plata Ley 925?">✨ Cuidados</button>
      </div>
      <form class="mv-chat-form" id="mv-chat-form">
        <input type="text" class="mv-chat-input" id="mv-chat-input" placeholder="Pregunta por piezas, tu pedido o términos..." autocomplete="off" />
        <button type="submit" class="mv-chat-send" id="mv-chat-send">Enviar</button>
      </form>
      <a class="mv-wa-bar" id="mv-wa-bar" href="${linkWa()}" target="_blank" rel="noopener">
        Ir directo con la dueña por WhatsApp →
      </a>
    `;

    document.body.append(launcher, panel);
    const msgsEl = panel.querySelector("#mv-chat-msgs");
    const inputEl = panel.querySelector("#mv-chat-input");
    const sendEl = panel.querySelector("#mv-chat-send");
    const waBarEl = panel.querySelector("#mv-wa-bar");

    async function consultarYMostrarPedidosEnChat(tel10, contenedorSalida) {
      contenedorSalida.innerHTML = `<span style="font-size:.78rem;color:#57534e;">Consultando pedidos de ${esc(tel10)}...</span>`;
      try {
        if (!window.clienteSupabase) throw new Error("Sin conexión");
        const { data, error } = await window.clienteSupabase.rpc("rastrear_pedidos_cliente", {
          p_whatsapp: tel10
        });
        if (error) throw error;
        const lista = Array.isArray(data) ? data : [];

        if (!lista.length) {
          contenedorSalida.innerHTML = `
            <div style="font-size:.8rem;color:#292524;line-height:1.45;">
              Aún no tienes pedidos registrados con el número <strong>${esc(tel10)}</strong>. Si acabas de hacer una solicitud por WhatsApp, aparecerá en cuanto se registre.
            </div>
            <button type="button" class="mv-owner-btn sec" data-abrir-rastreo-tab="1">Ir al apartado Rastrear pedido →</button>
          `;
        } else {
          const itemsHtml = lista.slice(0, 3).map((it) => `
            <div style="background:#ffffff;border:1px solid #e5e5e5;border-radius:7px;padding:8px 10px;font-size:.78rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong>${esc(it.folio)}</strong>
                <span style="color:#0e8a86;font-weight:700;">${esc(it.estado)}</span>
              </div>
              <div style="color:#525252;margin-top:3px;">${esc(it.detalles || "Piezas Plata Ley 925")}</div>
              ${Number(it.total) > 0 ? `<div style="font-weight:700;margin-top:3px;">Total: ${esc(precio(it.total))}</div>` : ""}
            </div>
          `).join("");

          contenedorSalida.innerHTML = `
            <div style="font-size:.76rem;font-weight:700;color:#0e8a86;">PEDIDOS ENCONTRADOS (${lista.length})</div>
            ${itemsHtml}
            <button type="button" class="mv-owner-btn" data-abrir-rastreo-tab="1">Ver detalle completo y descargar PDF →</button>
          `;
        }
      } catch (_) {
        contenedorSalida.innerHTML = `
          <div style="font-size:.79rem;color:#b91c1c;">No se pudo consultar en este momento.</div>
          <button type="button" class="mv-owner-btn sec" data-abrir-rastreo-tab="1">Abrir pestaña Rastrear pedido →</button>
        `;
      }

      const btnTab = contenedorSalida.querySelector("[data-abrir-rastreo-tab]");
      if (btnTab) {
        btnTab.addEventListener("click", () => {
          panel.classList.remove("abierto");
          if (typeof window.__mvAbrirVistaRastreo === "function") {
            window.__mvAbrirVistaRastreo(false);
          }
        });
      }
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function montarWidgetRastreoEnChat() {
      const box = document.createElement("div");
      box.className = "mv-chat-widget";
      const sesion = leerSesionChat();
      const telActivo = sesion ? ultimos10(sesion.whatsapp || sesion.identificador) : "";

      if (telActivo.length === 10) {
        box.innerHTML = `<div class="mv-chat-orders-out"></div>`;
        msgsEl.appendChild(box);
        consultarYMostrarPedidosEnChat(telActivo, box.querySelector(".mv-chat-orders-out"));
        return;
      }

      const preguntasHtml = [
        "¿Cuál es el nombre de tu primera mascota?",
        "¿Cuál es tu color favorito?",
        "¿En qué ciudad naciste?",
        "¿Cuál es el segundo nombre de tu mamá?",
        "¿Cuál es tu comida favorita?"
      ].map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("");

      box.innerHTML = `
        <div class="mv-chat-tabs">
          <button type="button" data-chat-tab="login" class="mv-chat-tab activo">Iniciar sesión</button>
          <button type="button" data-chat-tab="reg" class="mv-chat-tab">Crear cuenta</button>
        </div>

        <form class="mv-chat-login-form" style="display:flex;flex-direction:column;gap:7px;">
          <div data-chat-reg-only="1" style="display:none;flex-direction:column;gap:7px;">
            <input type="text" class="mv-widget-input" name="nombre" placeholder="Tu nombre completo" />
          </div>
          <input type="tel" inputmode="numeric" maxlength="15" class="mv-widget-input" name="wa" placeholder="WhatsApp (10 dígitos)" required />
          <input type="password" maxlength="40" class="mv-widget-input" name="pass" placeholder="Contraseña (mín. 4 caracteres)" required />
          <div data-chat-reg-seg="1" style="display:none;flex-direction:column;gap:7px;">
            <select class="mv-widget-input" name="pregunta" aria-label="Pregunta de seguridad">${preguntasHtml}</select>
            <input type="text" class="mv-widget-input" name="respuesta" placeholder="Respuesta secreta (para recuperar clave)" />
          </div>
          <div class="mv-chat-login-err" style="display:none;font-size:.75rem;color:#b91c1c;line-height:1.4;"></div>
          <button type="button" class="mv-owner-btn sec mv-chat-switch-reg" style="display:none;font-size:.72rem;">Crear cuenta con este número →</button>
          <button type="submit" class="mv-owner-btn" data-chat-submit="1">Consultar mi pedido</button>
        </form>
        <button type="button" class="mv-owner-btn sec" data-ir-tab-rastreo="1">Ir a la pestaña Rastrear pedido →</button>
      `;

      let modoRegistro = false;
      const tabLogin = box.querySelector('[data-chat-tab="login"]');
      const tabReg = box.querySelector('[data-chat-tab="reg"]');
      const regOnly = box.querySelector('[data-chat-reg-only="1"]');
      const regSeg = box.querySelector('[data-chat-reg-seg="1"]');
      const form = box.querySelector(".mv-chat-login-form");
      const errEl = box.querySelector(".mv-chat-login-err");
      const switchRegBtn = box.querySelector(".mv-chat-switch-reg");
      const submitBtn = box.querySelector('[data-chat-submit="1"]');

      function cambiarModoChat(esReg) {
        modoRegistro = esReg;
        tabLogin.classList.toggle("activo", !esReg);
        tabReg.classList.toggle("activo", esReg);
        regOnly.style.display = esReg ? "flex" : "none";
        regSeg.style.display = esReg ? "flex" : "none";
        switchRegBtn.style.display = "none";
        errEl.style.display = "none";
        submitBtn.textContent = esReg ? "Crear cuenta y ver pedidos" : "Consultar mi pedido";
        msgsEl.scrollTop = msgsEl.scrollHeight;
      }

      tabLogin.addEventListener("click", () => cambiarModoChat(false));
      tabReg.addEventListener("click", () => cambiarModoChat(true));
      switchRegBtn.addEventListener("click", () => {
        cambiarModoChat(true);
        form.nombre.focus();
      });

      box.querySelector("[data-ir-tab-rastreo]").addEventListener("click", () => {
        panel.classList.remove("abierto");
        if (typeof window.__mvAbrirVistaRastreo === "function") {
          window.__mvAbrirVistaRastreo(false);
        }
      });

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        errEl.style.display = "none";
        switchRegBtn.style.display = "none";

        const tel10 = ultimos10(form.wa.value);
        const pass = String(form.pass.value || "").trim();

        if (tel10.length !== 10 || pass.length < 4) {
          errEl.textContent = "Ingresa tu WhatsApp (10 dígitos) y una contraseña de al menos 4 caracteres.";
          errEl.style.display = "block";
          return;
        }

        if (modoRegistro) {
          const nombre = String(form.nombre.value || "").trim();
          const pregunta = String(form.pregunta.value || "").trim();
          const respuesta = String(form.respuesta.value || "").trim();

          if (nombre.length < 2) {
            errEl.textContent = "Escribe tu nombre completo para crear tu cuenta.";
            errEl.style.display = "block";
            return;
          }
          if (respuesta.length < 2) {
            errEl.textContent = "Escribe una respuesta secreta para recuperar tu contraseña si la olvidas.";
            errEl.style.display = "block";
            return;
          }

          submitBtn.disabled = true;
          submitBtn.textContent = "Creando cuenta...";
          try {
            if (window.clienteSupabase) {
              const { data, error } = await window.clienteSupabase.rpc("registrar_cuenta_cliente", {
                p_nombre: nombre,
                p_whatsapp: tel10,
                p_password: pass,
                p_pregunta: pregunta,
                p_respuesta: respuesta
              });
              if (error) throw error;
              if (!data || data.ok === false) {
                errEl.textContent = (data && data.error) || "No se pudo crear la cuenta.";
                errEl.style.display = "block";
                submitBtn.disabled = false;
                submitBtn.textContent = "Crear cuenta y ver pedidos";
                return;
              }
            }
            guardarSesionChat({ nombre, whatsapp: tel10, pin: pass });
            box.innerHTML = `<div class="mv-chat-orders-out"></div>`;
            consultarYMostrarPedidosEnChat(tel10, box.querySelector(".mv-chat-orders-out"));
          } catch (_) {
            errEl.textContent = "No se pudo crear la cuenta en este momento. Intenta en la pestaña Rastrear pedido.";
            errEl.style.display = "block";
            submitBtn.disabled = false;
            submitBtn.textContent = "Crear cuenta y ver pedidos";
          }
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Verificando...";

        try {
          let nombre = "Cliente Movika";
          if (window.clienteSupabase) {
            const { data, error } = await window.clienteSupabase.rpc("iniciar_sesion_cliente", {
              p_whatsapp: tel10,
              p_password: pass
            });
            if (error) throw error;
            if (!data || data.ok === false) {
              const msgErr = (data && data.error) || "WhatsApp o contraseña incorrectos.";
              errEl.textContent = msgErr;
              errEl.style.display = "block";
              if (/no encontramos|no existe/i.test(msgErr)) {
                switchRegBtn.style.display = "inline-flex";
              }
              submitBtn.disabled = false;
              submitBtn.textContent = "Consultar mi pedido";
              return;
            }
            nombre = (data.cuenta && data.cuenta.nombre) || nombre;
          }

          guardarSesionChat({ nombre, whatsapp: tel10, pin: pass });
          box.innerHTML = `<div class="mv-chat-orders-out"></div>`;
          consultarYMostrarPedidosEnChat(tel10, box.querySelector(".mv-chat-orders-out"));
        } catch (_) {
          errEl.textContent = "No se pudo verificar en este momento. Intenta en la pestaña Rastrear pedido.";
          errEl.style.display = "block";
          submitBtn.disabled = false;
          submitBtn.textContent = "Consultar mi pedido";
        }
      });

      msgsEl.appendChild(box);
    }

    function burbuja(rol, texto, productos, opciones) {
      const opts = opciones || {};
      const div = document.createElement("div");
      div.className = "mv-msg " + (rol === "user" ? "user" : "bot");
      div.textContent = limpiarTexto(texto);
      msgsEl.appendChild(div);

      if (Array.isArray(productos) && productos.length) {
        const list = document.createElement("div");
        list.className = "mv-rec-list";
        list._productos = productos;
        productos.forEach((p, idx) => {
          const card = document.createElement("div");
          card.className = "mv-rec-card";
          card.innerHTML = `
            <img src="${esc(extraerPrimeraFotoChat(p.imagen, p.categoria))}" alt="${esc(p.nombre)}" data-ver-idx="${idx}" title="Ver ${esc(p.nombre)}" onerror="this.onerror=null;this.src='${esc(extraerPrimeraFotoChat("", p.categoria))}'" />
            <div class="mv-rec-info">
              <div class="mv-rec-name" data-ver-idx="${idx}">${esc(p.nombre)}</div>
              <div class="mv-rec-price">${esc(precio(p.precio))}</div>
              <div class="mv-rec-actions">
                <button type="button" class="mv-rec-btn" data-ver-idx="${idx}">Ver pieza</button>
                <a class="mv-rec-btn primary" href="${esc(linkWa(p))}" target="_blank" rel="noopener">Pedir</a>
              </div>
            </div>`;
          list.appendChild(card);
        });
        msgsEl.appendChild(list);
      }

      if (opts.modoRastreoChat) {
        montarWidgetRastreoEnChat();
      }

      if (Array.isArray(opts.accionesLegales) && opts.accionesLegales.length) {
        const legalBox = document.createElement("div");
        legalBox.className = "mv-chat-widget";
        legalBox.innerHTML = `
          <div style="font-size:.74rem;color:#525252;">Documentos completos de Movika:</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${opts.accionesLegales.includes("privacidad") ? `<button type="button" class="mv-owner-btn sec" style="flex:1;" data-open-doc="privacidad">Aviso de Privacidad</button>` : ""}
            ${opts.accionesLegales.includes("terminos") ? `<button type="button" class="mv-owner-btn sec" style="flex:1;" data-open-doc="terminos">Términos y Condiciones</button>` : ""}
          </div>
        `;
        legalBox.addEventListener("click", (ev) => {
          const btnDoc = ev.target.closest("[data-open-doc]");
          if (!btnDoc) return;
          const footerLink = document.querySelector(`.mv-legal-link[data-legal="${btnDoc.dataset.openDoc}"]`);
          if (footerLink) footerLink.click();
        });
        msgsEl.appendChild(legalBox);
      }

      if (opts.derivarDuena) {
        const urlDuena = linkWaDuena(opts.motivoWhatsapp);
        const ownerBox = document.createElement("div");
        ownerBox.className = "mv-owner-card";
        ownerBox.innerHTML = `
          <span style="font-size:.77rem;color:#292524;">Atención directa por WhatsApp con el contexto de tu consulta:</span>
          <a class="mv-owner-btn" href="${esc(urlDuena)}" target="_blank" rel="noopener">Vamos con la dueña →</a>
        `;
        msgsEl.appendChild(ownerBox);
      }

      msgsEl.scrollTop = msgsEl.scrollHeight;
      return div;
    }

    burbuja("bot", historial[0].texto);

    function esPantallaMovilChat() {
      return window.innerWidth <= 768;
    }

    function clavePosicionChat() {
      return esPantallaMovilChat() ? "movika_chat_pos_mob_v1" : "movika_chat_pos_desk_v1";
    }

    function limitesPantallaChat(rect) {
      const movil = esPantallaMovilChat();
      const margenX = movil ? 12 : 20;
      const margenTop = movil ? 118 : 84;
      const margenBottom = movil ? 16 : 20;
      const maxX = Math.max(margenX, window.innerWidth - rect.width - margenX);
      const maxY = Math.max(margenTop, window.innerHeight - rect.height - margenBottom);
      return { margenX, margenTop, margenBottom, maxX, maxY };
    }

    function posicionarPanelSegunLauncher() {
      const rect = launcher.getBoundingClientRect();
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const abreHaciaAbajo = rect.top < vh * 0.45;

      if (vw <= 480) {
        panel.style.left = "12px";
        panel.style.right = "12px";
        panel.style.width = "auto";
        if (abreHaciaAbajo) {
          const topPanel = Math.round(rect.bottom + 10);
          panel.style.top = topPanel + "px";
          panel.style.bottom = "auto";
          panel.style.maxHeight = Math.max(260, vh - topPanel - 14) + "px";
        } else {
          const bottomPanel = Math.round(vh - rect.top + 10);
          panel.style.bottom = bottomPanel + "px";
          panel.style.top = "auto";
          panel.style.maxHeight = Math.max(260, rect.top - 14) + "px";
        }
        return;
      }

      const enMitadDerecha = (rect.left + rect.width / 2) > (vw / 2);
      panel.style.width = "372px";
      if (enMitadDerecha) {
        panel.style.right = Math.max(16, Math.round(vw - rect.right)) + "px";
        panel.style.left = "auto";
      } else {
        panel.style.left = Math.max(16, Math.round(rect.left)) + "px";
        panel.style.right = "auto";
      }

      if (abreHaciaAbajo) {
        const topPanel = Math.round(rect.bottom + 10);
        panel.style.top = topPanel + "px";
        panel.style.bottom = "auto";
        panel.style.maxHeight = Math.max(300, vh - topPanel - 20) + "px";
      } else {
        const bottomPanel = Math.round(vh - rect.top + 10);
        panel.style.bottom = bottomPanel + "px";
        panel.style.top = "auto";
        panel.style.maxHeight = Math.max(300, rect.top - 20) + "px";
      }
    }

    function aplicarPosicionInicialOGuardada() {
      const rect = launcher.getBoundingClientRect();
      const lim = limitesPantallaChat(rect);
      let guardada = null;
      try {
        guardada = JSON.parse(localStorage.getItem(clavePosicionChat()) || "null");
      } catch (_) {}

      let lado = guardada && (guardada.lado === "left" || guardada.lado === "right")
        ? guardada.lado
        : (esPantallaMovilChat() ? "right" : "left");

      let topObjetivo;
      if (guardada && typeof guardada.topRatio === "number" && !Number.isNaN(guardada.topRatio)) {
        topObjetivo = Math.round(guardada.topRatio * window.innerHeight);
      } else {
        // Por defecto: en movil arriba a la derecha bajo categorias (no estorba); en PC abajo a la izquierda
        topObjetivo = esPantallaMovilChat() ? 126 : lim.maxY;
      }

      const finalLeft = lado === "left" ? lim.margenX : lim.maxX;
      const finalTop = Math.min(Math.max(topObjetivo, lim.margenTop), lim.maxY);

      launcher.style.left = finalLeft + "px";
      launcher.style.top = finalTop + "px";
      launcher.style.right = "auto";
      launcher.style.bottom = "auto";

      if (panel.classList.contains("abierto")) {
        posicionarPanelSegunLauncher();
      }
    }

    aplicarPosicionInicialOGuardada();
    window.addEventListener("resize", aplicarPosicionInicialOGuardada);

    let pointerIdActivo = null;
    let startX = 0;
    let startY = 0;
    let offsetX = 0;
    let offsetY = 0;
    let arrastrando = false;
    let huboArrastre = false;
    let holdTimer = null;

    function iniciarModoArrastre() {
      if (arrastrando) return;
      arrastrando = true;
      huboArrastre = true;
      launcher.classList.remove("acoplando");
      launcher.classList.add("arrastrando");
      if (navigator.vibrate) {
        try { navigator.vibrate(15); } catch (_) {}
      }
    }

    launcher.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      pointerIdActivo = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      const rect = launcher.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      arrastrando = false;
      huboArrastre = false;

      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        if (pointerIdActivo !== null) iniciarModoArrastre();
      }, 180);

      try { launcher.setPointerCapture(e.pointerId); } catch (_) {}
    });

    launcher.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointerIdActivo) return;
      const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (!arrastrando && dist > 6) {
        clearTimeout(holdTimer);
        iniciarModoArrastre();
      }
      if (!arrastrando) return;

      const rect = launcher.getBoundingClientRect();
      const lim = limitesPantallaChat(rect);
      const rawX = e.clientX - offsetX;
      const rawY = e.clientY - offsetY;
      const clampedX = Math.min(Math.max(rawX, lim.margenX), lim.maxX);
      const clampedY = Math.min(Math.max(rawY, lim.margenTop), lim.maxY);

      launcher.style.left = clampedX + "px";
      launcher.style.top = clampedY + "px";
      launcher.style.right = "auto";
      launcher.style.bottom = "auto";
    });

    function finalizarArrastre(e) {
      if (e.pointerId !== pointerIdActivo) return;
      clearTimeout(holdTimer);
      try { launcher.releasePointerCapture(e.pointerId); } catch (_) {}
      pointerIdActivo = null;

      if (!arrastrando) return;
      arrastrando = false;
      launcher.classList.remove("arrastrando");
      launcher.classList.add("acoplando");

      const rect = launcher.getBoundingClientRect();
      const lim = limitesPantallaChat(rect);
      const centroX = rect.left + rect.width / 2;
      const lado = centroX < (window.innerWidth / 2) ? "left" : "right";
      const finalLeft = lado === "left" ? lim.margenX : lim.maxX;
      const finalTop = Math.min(Math.max(rect.top, lim.margenTop), lim.maxY);

      launcher.style.left = finalLeft + "px";
      launcher.style.top = finalTop + "px";

      try {
        localStorage.setItem(clavePosicionChat(), JSON.stringify({
          lado,
          topRatio: finalTop / Math.max(1, window.innerHeight)
        }));
      } catch (_) {}

      if (panel.classList.contains("abierto")) {
        setTimeout(posicionarPanelSegunLauncher, 40);
      }
      setTimeout(() => launcher.classList.remove("acoplando"), 300);
    }

    launcher.addEventListener("pointerup", finalizarArrastre);
    launcher.addEventListener("pointercancel", finalizarArrastre);

    launcher.addEventListener("click", (e) => {
      if (huboArrastre) {
        e.preventDefault();
        e.stopPropagation();
        huboArrastre = false;
        return;
      }
      const vaAAbrir = !panel.classList.contains("abierto");
      if (vaAAbrir) posicionarPanelSegunLauncher();
      panel.classList.toggle("abierto");
      waBarEl.href = linkWa();
      if (panel.classList.contains("abierto")) inputEl.focus();
    });

    panel.querySelector(".mv-chat-close").addEventListener("click", () => {
      panel.classList.remove("abierto");
    });

    msgsEl.addEventListener("click", (ev) => {
      const trigger = ev.target.closest("[data-ver-idx]");
      if (!trigger) return;
      const list = trigger.closest(".mv-rec-list");
      const pieza = list && Array.isArray(list._productos) ? list._productos[Number(trigger.dataset.verIdx)] : null;
      abrirPiezaEnVitrina(pieza, panel);
    });

    async function enviar(q) {
      const limpio = q.trim();
      if (!limpio) return;
      const qLow = limpio.toLowerCase();

      burbuja("user", limpio);
      historial.push({ rol: "user", texto: limpio });
      inputEl.value = "";
      inputEl.disabled = true;
      sendEl.disabled = true;

      // Flujos directos garantizados (rastreo de pedido y documentos legales)
      if (esConsultaPedido(qLow) || esConsultaLegal(qLow)) {
        const directo = await respaldoClienteDesdeSupabase(limpio);
        burbuja("bot", directo.respuesta, [], {
          modoRastreoChat: Boolean(directo.modoRastreoChat),
          accionesLegales: directo.accionesLegales || []
        });
        historial.push({ rol: "bot", texto: limpiarTexto(directo.respuesta) });
        inputEl.disabled = false;
        sendEl.disabled = false;
        inputEl.focus();
        return;
      }

      const wait = burbuja("bot", "Revisando información de Movika...");
      try {
        let data = null;
        const resp = await fetch("/api/asistente", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mensaje: limpio, historial })
        });
        if (resp.ok) {
          data = await resp.json();
        }
        if (!data || (!data.respuesta && data.error)) {
          data = await respaldoClienteDesdeSupabase(limpio);
        }
        wait.remove();
        const txt = (data && data.respuesta) || "Con gusto te ayudo con información sobre Movika.";
        const prods = (data && Array.isArray(data.productos)) ? data.productos : [];
        const derivarDuena = Boolean(data && data.derivar_duena);
        const motivoWhatsapp = (data && data.motivo_whatsapp) || limpio;
        burbuja("bot", txt, prods, { derivarDuena, motivoWhatsapp });
        historial.push({ rol: "bot", texto: limpiarTexto(txt) });
        waBarEl.href = linkWa();
      } catch (_) {
        const local = await respaldoClienteDesdeSupabase(limpio).catch(() => null);
        wait.remove();
        const txt = (local && local.respuesta) || "Con gusto te ayudo con información sobre Movika.";
        burbuja("bot", txt, (local && local.productos) || [], {
          derivarDuena: local ? Boolean(local.derivar_duena) : false,
          motivoWhatsapp: limpio
        });
      } finally {
        inputEl.disabled = false;
        sendEl.disabled = false;
        inputEl.focus();
      }
    }

    panel.querySelector("#mv-chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      enviar(inputEl.value);
    });

    panel.querySelector("#mv-chat-chips").addEventListener("click", (e) => {
      const c = e.target.closest(".mv-chip");
      if (c) enviar(c.dataset.q || c.textContent);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(init, 350));
  } else {
    setTimeout(init, 350);
  }
})();
