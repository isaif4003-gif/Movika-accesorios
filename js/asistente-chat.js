(function () {
  const WHATSAPP_FALLBACK = "525500000000";
  const IMG_FALLBACK = "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80";

  function esVitrina() {
    return new URLSearchParams(window.location.search).has("vitrina") ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function precio(n) {
    return "$" + Number(n || 0).toLocaleString("es-MX", { maximumFractionDigits: 0 }) + " MXN";
  }

  function inyectarEstilos() {
    if (document.getElementById("movika-chat-css")) return;
    const style = document.createElement("style");
    style.id = "movika-chat-css";
    style.textContent = `
      .mv-chat-launcher {
        position: fixed; left: 18px; bottom: 18px; z-index: 120;
        display: inline-flex; align-items: center; gap: 9px;
        background: #111; color: #fff; border: 1px solid rgba(255,255,255,.18);
        border-radius: 999px; padding: 12px 18px; font: 600 .84rem inherit;
        cursor: pointer; box-shadow: 0 12px 30px rgba(0,0,0,.24);
        transition: transform .2s, background .2s;
      }
      .mv-chat-launcher:hover { transform: translateY(-2px); background: #0e7490; }
      .mv-chat-dot {
        width: 8px; height: 8px; border-radius: 50%; background: #34d399;
        box-shadow: 0 0 0 3px rgba(52,211,153,.25);
      }
      .mv-chat-panel {
        position: fixed; left: 18px; bottom: 74px; z-index: 121;
        width: 370px; max-width: calc(100vw - 24px);
        height: 520px; max-height: calc(100vh - 105px);
        background: #fff; border: 1px solid #e7e2d8; border-radius: 16px;
        box-shadow: 0 22px 54px rgba(0,0,0,.22);
        display: none; flex-direction: column; overflow: hidden;
      }
      .mv-chat-panel.abierto { display: flex; }
      .mv-chat-head {
        background: #111; color: #fff; padding: 14px 16px;
        display: flex; align-items: center; justify-content: space-between;
      }
      .mv-chat-title { font-family: Georgia, serif; font-size: .98rem; letter-spacing: .06em; margin: 0; }
      .mv-chat-sub { font-size: .72rem; color: #d6d3d1; margin-top: 2px; }
      .mv-chat-close { background: none; border: none; color: #fff; font-size: 1.3rem; cursor: pointer; padding: 4px 6px; }
      .mv-chat-msgs {
        flex: 1; overflow-y: auto; padding: 14px; background: #faf9f6;
        display: flex; flex-direction: column; gap: 10px;
      }
      .mv-msg { max-width: 86%; padding: 10px 13px; border-radius: 14px; font-size: .84rem; line-height: 1.45; word-wrap: break-word; }
      .mv-msg.bot { align-self: flex-start; background: #fff; color: #1c1917; border: 1px solid #e7e2d8; border-bottom-left-radius: 4px; }
      .mv-msg.user { align-self: flex-end; background: #111; color: #fff; border-bottom-right-radius: 4px; }
      .mv-rec-list { display: flex; flex-direction: column; gap: 8px; max-width: 92%; }
      .mv-rec-card {
        display: flex; align-items: center; gap: 10px;
        background: #fff; border: 1px solid #e7e2d8; border-radius: 10px; padding: 8px;
      }
      .mv-rec-card img { width: 52px; height: 52px; object-fit: cover; border-radius: 7px; flex-shrink: 0; }
      .mv-rec-info { flex: 1; min-width: 0; }
      .mv-rec-name { font-size: .8rem; font-weight: 700; color: #111; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mv-rec-price { font-size: .76rem; color: #0e7490; font-weight: 600; margin-top: 2px; }
      .mv-rec-actions { display: flex; gap: 5px; margin-top: 5px; }
      .mv-rec-btn {
        font-size: .7rem; font-weight: 600; padding: 4px 8px; border-radius: 6px;
        border: 1px solid #111; background: #fff; color: #111; cursor: pointer; text-decoration: none;
      }
      .mv-rec-btn.primary { background: #111; color: #fff; }
      .mv-chips {
        display: flex; gap: 6px; overflow-x: auto; padding: 8px 12px;
        background: #fff; border-top: 1px solid #f0ece4; scrollbar-width: none;
      }
      .mv-chips::-webkit-scrollbar { display: none; }
      .mv-chip {
        white-space: nowrap; flex-shrink: 0; font-size: .73rem; padding: 5px 10px;
        border-radius: 999px; border: 1px solid #d6d3d1; background: #faf9f6; color: #292524; cursor: pointer;
      }
      .mv-chip:hover { border-color: #111; background: #111; color: #fff; }
      .mv-chat-form { display: flex; gap: 8px; padding: 10px 12px; background: #fff; border-top: 1px solid #e7e2d8; }
      .mv-chat-input { flex: 1; min-width: 0; border: 1px solid #d6d3d1; border-radius: 999px; padding: 8px 14px; font-size: .84rem; outline: none; }
      .mv-chat-send { background: #111; color: #fff; border: none; border-radius: 999px; padding: 0 15px; font-size: .8rem; font-weight: 600; cursor: pointer; }
      .mv-chat-send:disabled { opacity: .5; }
      .mv-wa-bar {
        display: block; text-align: center; background: #ecfdf5; color: #065f46;
        border-top: 1px solid #a7f3d0; padding: 7px 10px; font-size: .74rem; font-weight: 700; text-decoration: none;
      }
      @media (max-width: 480px) {
        .mv-chat-launcher { left: 12px; bottom: 12px; padding: 10px 14px; font-size: .8rem; }
        .mv-chat-panel { right: 12px; left: 12px; width: auto; max-width: none; bottom: 64px; height: 68vh; }
      }
    `;
    document.head.appendChild(style);
  }

  function linkWa(pieza) {
    const btn = document.querySelector('a[href*="wa.me/"]');
    if (!pieza && btn && btn.href) return btn.href;
    const m = btn && btn.href ? btn.href.match(/wa\.me\/(\d+)/) : null;
    const num = m ? m[1] : WHATSAPP_FALLBACK;
    const txt = pieza
      ? `Hola Movika, me interesa la pieza "${pieza.nombre}" (${precio(pieza.precio)}) que vi con su asesor.`
      : "Hola Movika, me gustaría recibir atención para hacer un pedido de joyería.";
    return `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
  }

  function init() {
    if (!esVitrina() || document.getElementById("mv-chat-launcher")) return;
    inyectarEstilos();
    const historial = [
      { rol: "bot", texto: "¡Hola! Soy tu asesor de Movika ✨ ¿Buscas algún anillo, collar o regalo en Plata Ley 925?" }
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
        <button type="button" class="mv-chip" data-q="¿Qué me recomiendas para regalo por menos de $500?">🎁 Regalo &lt; $500</button>
        <button type="button" class="mv-chip" data-q="¿Qué anillos tienen disponibles?">💍 Anillos</button>
        <button type="button" class="mv-chip" data-q="¿Cómo puedo saber mi talla de anillo?">📏 Mi talla</button>
        <button type="button" class="mv-chip" data-q="¿Cómo funcionan los envíos y entregas?">🚚 Entregas</button>
      </div>
      <form class="mv-chat-form" id="mv-chat-form">
        <input type="text" class="mv-chat-input" id="mv-chat-input" placeholder="Pregunta por piezas, tallas o precios..." autocomplete="off" />
        <button type="submit" class="mv-chat-send" id="mv-chat-send">Enviar</button>
      </form>
      <a class="mv-wa-bar" id="mv-wa-bar" href="${linkWa()}" target="_blank" rel="noopener">
        ¿Ya elegiste? Cerrar pedido por WhatsApp →
      </a>
    `;

    document.body.append(launcher, panel);
    const msgsEl = panel.querySelector("#mv-chat-msgs");
    const inputEl = panel.querySelector("#mv-chat-input");
    const sendEl = panel.querySelector("#mv-chat-send");
    const waBarEl = panel.querySelector("#mv-wa-bar");

    function burbuja(rol, texto, productos) {
      const div = document.createElement("div");
      div.className = "mv-msg " + (rol === "user" ? "user" : "bot");
      div.textContent = texto;
      msgsEl.appendChild(div);
      if (Array.isArray(productos) && productos.length) {
        const list = document.createElement("div");
        list.className = "mv-rec-list";
        productos.forEach((p) => {
          const card = document.createElement("div");
          card.className = "mv-rec-card";
          card.innerHTML = `
            <img src="${esc(p.imagen || IMG_FALLBACK)}" alt="${esc(p.nombre)}" onerror="this.onerror=null;this.src='${IMG_FALLBACK}'" />
            <div class="mv-rec-info">
              <div class="mv-rec-name">${esc(p.nombre)}</div>
              <div class="mv-rec-price">${esc(precio(p.precio))}</div>
              <div class="mv-rec-actions">
                <button type="button" class="mv-rec-btn" data-ver-id="${esc(p.id)}">Ver pieza</button>
                <a class="mv-rec-btn primary" href="${esc(linkWa(p))}" target="_blank" rel="noopener">Pedir</a>
              </div>
            </div>`;
          list.appendChild(card);
        });
        msgsEl.appendChild(list);
      }
      msgsEl.scrollTop = msgsEl.scrollHeight;
      return div;
    }

    burbuja("bot", historial[0].texto);

    launcher.addEventListener("click", () => {
      panel.classList.toggle("abierto");
      waBarEl.href = linkWa();
      if (panel.classList.contains("abierto")) inputEl.focus();
    });

    panel.querySelector(".mv-chat-close").addEventListener("click", () => {
      panel.classList.remove("abierto");
    });

    msgsEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-ver-id]");
      if (!btn) return;
      const el = document.querySelector(`[data-pieza-id="${btn.dataset.verId}"], [data-id="${btn.dataset.verId}"]`);
      if (el) {
        el.click();
        if (window.innerWidth <= 768) panel.classList.remove("abierto");
      }
    });

    async function enviar(q) {
      const limpio = q.trim();
      if (!limpio) return;
      burbuja("user", limpio);
      historial.push({ rol: "user", texto: limpio });
      inputEl.value = "";
      inputEl.disabled = true;
      sendEl.disabled = true;
      const wait = burbuja("bot", "Revisando catálogo de Plata 925...");
      try {
        const resp = await fetch("/api/asistente", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mensaje: limpio, historial })
        });
        const data = await resp.json();
        wait.remove();
        const txt = data.respuesta || data.error || "Con gusto te ayudo por WhatsApp.";
        burbuja("bot", txt, data.productos || []);
        historial.push({ rol: "bot", texto: txt });
        waBarEl.href = linkWa();
      } catch (_) {
        wait.textContent = "Hubo un problema de conexión. Puedes escribirnos directo por WhatsApp abajo.";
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

(function () {
  if (window.__mvChatFallbackInstalled) return;
  window.__mvChatFallbackInstalled = true;

  const origFetch = window.fetch.bind(window);

  function formatoMXN(n) {
    return "$" + Number(n || 0).toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + " MXN";
  }

  async function respuestaDesdeCatalogoVivo(bodyRaw) {
    let pregunta = "";
    try {
      const parsed = JSON.parse(bodyRaw || "{}");
      pregunta = String(
        parsed.message || parsed.mensaje || parsed.prompt ||
        (Array.isArray(parsed.messages) ? (parsed.messages[parsed.messages.length - 1]?.content || "") : "")
      ).toLowerCase();
    } catch (_) {}

    const sb = window.clienteSupabase;
    if (!sb) return null;

    const { data: rows, error } = await sb.from("productos").select("*");
    if (error || !Array.isArray(rows) || !rows.length) return null;

    const piezas = rows
      .filter((r) => Number(r.stock ?? r.existencias ?? 1) > 0)
      .map((r) => ({
        nombre: r.nombre_pieza || r.nombrePieza || r.nombre || "Pieza Movika",
        tipo: (r.tipo_accesorio || r.tipoAccesorio || r.categoria || "").toLowerCase(),
        precio: Number(r.precio_venta ?? r.precioVenta ?? r.precio ?? 0),
        material: r.material_personalizable || r.materialPersonalizable || "Plata Ley 925"
      }));

    let filtradas = piezas;
    if (/anillo/.test(pregunta)) filtradas = piezas.filter((p) => /anillo/.test(p.tipo) || /anillo/.test(p.nombre.toLowerCase()));
    else if (/collar/.test(pregunta)) filtradas = piezas.filter((p) => /collar/.test(p.tipo) || /collar/.test(p.nombre.toLowerCase()));
    else if (/arete/.test(pregunta)) filtradas = piezas.filter((p) => /arete/.test(p.tipo) || /arete/.test(p.nombre.toLowerCase()));
    else if (/pulsera/.test(pregunta)) filtradas = piezas.filter((p) => /pulsera/.test(p.tipo) || /pulsera/.test(p.nombre.toLowerCase()));
    else if (/500|regalo|barat|econom/.test(pregunta)) filtradas = piezas.filter((p) => p.precio > 0 && p.precio <= 500);

    const listaFinal = filtradas.length ? filtradas.slice(0, 5) : piezas.slice(0, 4);
    const lineas = listaFinal.map((p) => `• ${p.nombre} — ${formatoMXN(p.precio)} (${p.material})`);

    return (
      `Estas son las piezas disponibles en este momento en nuestro catálogo:\n\n` +
      lineas.join("\n") +
      `\n\nSi te interesa alguna, puedes abrir su ficha en la vitrina o escribirnos directo por WhatsApp para apartarla.`
    );
  }

  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : (input && input.url) || "";
    if (!url.includes("/api/chat")) {
      return origFetch(input, init);
    }

    try {
      let res = await origFetch(input, init);
      if (!res.ok) {
        await new Promise((r) => setTimeout(r, 850));
        res = await origFetch(input, init);
      }
      if (res.ok) return res;
    } catch (_) {}

    const textoRespaldo = await respuestaDesdeCatalogoVivo(init && init.body);
    if (textoRespaldo) {
      return new Response(
        JSON.stringify({
          reply: textoRespaldo,
          respuesta: textoRespaldo,
          text: textoRespaldo,
          message: textoRespaldo
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    return origFetch(input, init);
  };
})();
