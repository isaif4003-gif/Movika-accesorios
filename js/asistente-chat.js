(function () {
  const WHATSAPP_FALLBACK = "525531190259";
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

  function limpiarTexto(txt) {
    return String(txt || "")
      .replace(/;\s*/g, ", ")
      .replace(/:\s*$/g, ".")
      .trim();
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
        cursor: pointer; box-shadow: 0 10px 28px rgba(28, 25, 23, 0.09);
        backdrop-filter: blur(8px);
        transition: transform .22s ease, background-color .22s ease, border-color .22s ease;
      }
      .mv-chat-launcher:hover {
        transform: translateY(-2px);
        background: #faf9f6;
        border-color: #cfc6b6;
      }
      .mv-chat-dot {
        width: 7px; height: 7px; border-radius: 50%; background: #0abab5;
        box-shadow: 0 0 0 3px rgba(10, 186, 181, 0.16);
      }
      .mv-chat-panel {
        position: fixed; left: 20px; bottom: 74px; z-index: 121;
        width: 365px; max-width: calc(100vw - 24px);
        height: 510px; max-height: calc(100vh - 105px);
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
        transition: color .2s ease;
      }
      .mv-chat-close:hover { color: #1c1917; }
      .mv-chat-msgs {
        flex: 1; overflow-y: auto; padding: 14px; background: #ffffff;
        display: flex; flex-direction: column; gap: 10px;
      }
      .mv-msg {
        max-width: 86%; padding: 10px 13px; border-radius: 12px;
        font-size: .83rem; line-height: 1.48; word-wrap: break-word;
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
        transition: border-color .2s ease, box-shadow .2s ease;
      }
      .mv-rec-card:hover { border-color: #cfc6b6; box-shadow: 0 4px 14px rgba(28, 25, 23, 0.05); }
      .mv-rec-card img {
        width: 56px; height: 56px; object-fit: cover; border-radius: 7px;
        flex-shrink: 0; background: #faf9f6; cursor: pointer;
        transition: transform .22s ease, opacity .2s ease;
      }
      .mv-rec-card img:hover { transform: scale(1.04); opacity: .92; }
      .mv-rec-info { flex: 1; min-width: 0; }
      .mv-rec-name {
        font-family: Georgia, serif; font-size: .83rem; font-weight: 400;
        color: #1c1917; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        cursor: pointer;
      }
      .mv-rec-name:hover { text-decoration: underline; }
      .mv-rec-price { font-size: .75rem; color: #0e8a86; font-weight: 600; margin-top: 2px; }
      .mv-rec-actions { display: flex; gap: 6px; margin-top: 6px; }
      .mv-rec-btn {
        font-size: .69rem; font-weight: 500; padding: 4px 9px; border-radius: 6px;
        border: 1px solid #dcd5c9; background: #ffffff; color: #292524;
        cursor: pointer; text-decoration: none; transition: all .2s ease;
      }
      .mv-rec-btn:hover { border-color: #292524; background: #faf9f6; }
      .mv-rec-btn.primary { background: #292524; border-color: #292524; color: #ffffff; }
      .mv-rec-btn.primary:hover { background: #44403c; }
      .mv-chips {
        display: flex; gap: 6px; overflow-x: auto; padding: 8px 12px;
        background: #faf9f6; border-top: 1px solid #efebe2; scrollbar-width: none;
      }
      .mv-chips::-webkit-scrollbar { display: none; }
      .mv-chip {
        white-space: nowrap; flex-shrink: 0; font-size: .72rem; padding: 5px 11px;
        border-radius: 999px; border: 1px solid #e2dcd0; background: #ffffff;
        color: #57534e; cursor: pointer; transition: all .2s ease;
      }
      .mv-chip:hover { border-color: #0abab5; color: #1c1917; background: #f4fbfa; }
      .mv-chat-form {
        display: flex; gap: 8px; padding: 10px 12px;
        background: #ffffff; border-top: 1px solid #ece7dd;
      }
      .mv-chat-input {
        flex: 1; min-width: 0; border: 1px solid #dfd9ce; border-radius: 999px;
        background: #faf9f6; color: #1c1917; padding: 8px 14px; font-size: .82rem; outline: none;
        transition: border-color .2s ease, background-color .2s ease;
      }
      .mv-chat-input:focus { background: #ffffff; border-color: #0abab5; }
      .mv-chat-send {
        background: #292524; color: #ffffff; border: none; border-radius: 999px;
        padding: 0 15px; font-size: .78rem; font-weight: 500; letter-spacing: .03em;
        cursor: pointer; transition: background-color .2s ease;
      }
      .mv-chat-send:hover { background: #44403c; }
      .mv-chat-send:disabled { opacity: .5; }
      .mv-wa-bar {
        display: block; text-align: center; background: #faf9f6; color: #0e8a86;
        border-top: 1px solid #ece7dd; padding: 8px 10px;
        font-size: .73rem; font-weight: 600; letter-spacing: .02em; text-decoration: none;
        transition: background-color .2s ease, color .2s ease;
      }
      .mv-wa-bar:hover { background: #f2f9f8; color: #0a6c69; }
      @media (max-width: 480px) {
        .mv-chat-launcher { left: 12px; bottom: 12px; padding: 10px 14px; font-size: .79rem; }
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
    if (porId) {
      porId.click();
      return;
    }

    const nombreNorm = String(pieza.nombre || "").toLowerCase().trim();
    const tarjetas = Array.from(document.querySelectorAll("article, [class*='card'], [class*='producto'], [class*='pieza']"));
    const matchCard = tarjetas.find((el) =>
      !el.closest("#mv-chat-panel, #mv-spot-drawer") &&
      (el.textContent || "").toLowerCase().includes(nombreNorm)
    );
    if (matchCard) {
      const targetClic = matchCard.querySelector("img, button, a") || matchCard;
      targetClic.click();
    }
  }

  async function respaldoClienteDesdeSupabase(pregunta) {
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
        imagen: r.imagen_url || r.imagenUrl || r.imagen || IMG_FALLBACK
      }));

    const q = String(pregunta || "").toLowerCase();
    let filtradas = [...disponibles];
    let pidioCategoria = false;

    if (/anillo/.test(q)) { filtradas = filtradas.filter((p) => /anillo/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }
    else if (/collar/.test(q)) { filtradas = filtradas.filter((p) => /collar/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }
    else if (/arete/.test(q)) { filtradas = filtradas.filter((p) => /arete/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }
    else if (/pulsera/.test(q)) { filtradas = filtradas.filter((p) => /pulsera/i.test(`${p.categoria} ${p.nombre}`)); pidioCategoria = true; }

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
        productos: filtradas.slice(0, 3)
      };
    }

    const masAccesibles = [...disponibles].sort((a, b) => a.precio - b.precio).slice(0, 2);
    return {
      respuesta: topePrecio !== null
        ? `Por ahora no tenemos piezas de $${topePrecio} MXN o menos disponibles, pero nuestra opción más accesible en este momento es esta.`
        : (pidioCategoria
            ? "Por ahora no tenemos piezas disponibles en esa categoría, pero estas son las opciones que tenemos hoy."
            : "Aquí tienes nuestras piezas disponibles en Plata Ley 925."),
      productos: masAccesibles
    };
  }

  function init() {
    if (!esVitrina() || document.getElementById("mv-chat-launcher")) return;
    inyectarEstilos();
    const historial = [
      { rol: "bot", texto: "Hola, soy tu asesor de Movika. ¿Buscas algún anillo, collar o regalo en Plata Ley 925?" }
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
            <img src="${esc(p.imagen || IMG_FALLBACK)}" alt="${esc(p.nombre)}" data-ver-idx="${idx}" title="Ver ${esc(p.nombre)}" onerror="this.onerror=null;this.src='${IMG_FALLBACK}'" />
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
      const trigger = ev.target.closest("[data-ver-idx]");
      if (!trigger) return;
      const list = trigger.closest(".mv-rec-list");
      const pieza = list && Array.isArray(list._productos) ? list._productos[Number(trigger.dataset.verIdx)] : null;
      abrirPiezaEnVitrina(pieza, panel);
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
        const txt = (data && data.respuesta) || "Con gusto te ayudo por WhatsApp.";
        const prods = (data && Array.isArray(data.productos)) ? data.productos : [];
        burbuja("bot", txt, prods);
        historial.push({ rol: "bot", texto: limpiarTexto(txt) });
        waBarEl.href = linkWa();
      } catch (_) {
        const local = await respaldoClienteDesdeSupabase(limpio).catch(() => null);
        wait.remove();
        const txt = (local && local.respuesta) || "Con gusto te ayudo por WhatsApp abajo.";
        burbuja("bot", txt, (local && local.productos) || []);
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
