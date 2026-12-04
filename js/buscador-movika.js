(function () {
  const SUPABASE_URL = "https://jciqkpdbsmypbdabqlej.supabase.co";
  const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
    "eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjaXFrcGRic215cGJkYWJxbGVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTQ0MDIsImV4cCI6MjExMTgzMDQwMn0." +
    "Op-dhdEJ7FfR8vRcwuadnVLfBsN__TUCidsr1bpztgU";
  const IMG_FALLBACK =
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80";

  let cacheProductos = null;

  function esVitrina() {
    return new URLSearchParams(window.location.search).has("vitrina") ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function norm(s) {
    return String(s || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().trim();
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function formatoPrecio(n) {
    return "$" + Number(n || 0).toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + " MXN";
  }

  function extraerDesdeDOM() {
    const tarjetas = Array.from(
      document.querySelectorAll("[data-pieza-id], [data-id], .producto-card, .pieza-card, article, div")
    ).filter((el) => {
      if (el.closest("#mv-spot-drawer, #mv-chat-panel, header, footer")) return false;
      const img = el.querySelector("img");
      const txt = el.textContent || "";
      const r = el.getBoundingClientRect();
      return img && /\$\s*\d/.test(txt) && r.width >= 160 && r.width <= 430 && r.height >= 220 && r.height <= 640;
    });

    const vistos = new Set();
    const lista = [];

    tarjetas.forEach((card, idx) => {
      const imgEl = card.querySelector("img");
      const headingEl = card.querySelector("h2, h3, h4, [class*='titulo'], [class*='nombre']");
      const lineas = (card.innerText || "").split("\n").map((l) => l.trim()).filter(Boolean);
      const precioLinea = lineas.find((l) => /^\$\s*[\d,.]+/.test(l)) || "$0";
      const precioNum = Number(precioLinea.replace(/[^0-9.]/g, "")) || 0;

      let nombre = headingEl ? headingEl.textContent.trim() : "";
      if (!nombre || nombre.length < 4) {
        nombre = lineas.find(
          (l) => !/^(nuevo|plata ley|plata 925|collar|anillo|arete|pulsera|agregar|whatsapp|\$|detalle|ver )/i.test(l) && l.length >= 5
        ) || lineas[0] || "Pieza Movika";
      }

      const key = norm(nombre);
      if (vistos.has(key)) return;
      vistos.add(key);

      const catGuess = /anillo/i.test(nombre) ? "Anillos"
        : /collar/i.test(nombre) ? "Collares"
        : /arete/i.test(nombre) ? "Aretes"
        : /pulsera/i.test(nombre) ? "Pulseras"
        : "Joyería";

      lista.push({
        id: card.dataset.piezaId || card.dataset.id || ("dom-" + idx),
        nombre,
        categoria: catGuess,
        precio: precioNum,
        material: "Plata Ley 925",
        descripcion: lineas.join(" "),
        imagen: imgEl ? imgEl.src : IMG_FALLBACK,
        domRef: card
      });
    });

    return lista;
  }

  async function cargarProductos() {
    const delDom = extraerDesdeDOM();
    if (Array.isArray(cacheProductos) && cacheProductos.length) {
      delDom.forEach((d) => {
        const hit = cacheProductos.find((c) => norm(c.nombre) === norm(d.nombre));
        if (hit && d.domRef) hit.domRef = d.domRef;
      });
      return cacheProductos;
    }

    let deApi = [];
    try {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/productos?select=*`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
      });
      if (resp.ok) {
        const rows = await resp.json();
        if (Array.isArray(rows)) {
          deApi = rows
            .filter((r) => Number(r.stock ?? r.existencias ?? 1) > 0)
            .map((r) => ({
              id: r.id,
              nombre: r.nombre_pieza || r.nombrePieza || r.nombre || "Pieza Movika",
              categoria: r.tipo_accesorio || r.tipoAccesorio || r.categoria || "Joyería",
              precio: Number(r.precio_venta ?? r.precioVenta ?? r.precio ?? 0),
              material: r.material_personalizable || r.materialPersonalizable || r.material || "Plata Ley 925",
              descripcion: r.descripcion || "",
              imagen: r.imagen_url || r.imagenUrl || r.imagen || IMG_FALLBACK
            }));
        }
      }
    } catch (_) {}

    const mapa = new Map();
    [...delDom, ...deApi].forEach((item) => {
      const k = norm(item.nombre);
      if (!mapa.has(k)) mapa.set(k, item);
      else {
        const prev = mapa.get(k);
        if (!prev.domRef && item.domRef) prev.domRef = item.domRef;
        if ((!prev.imagen || prev.imagen === IMG_FALLBACK) && item.imagen) prev.imagen = item.imagen;
      }
    });

    cacheProductos = Array.from(mapa.values());
    return cacheProductos;
  }

  function inyectarEstilosBuscador() {
    if (document.getElementById("mv-movika-search-css")) return;
    const style = document.createElement("style");
    style.id = "mv-movika-search-css";
    style.textContent = `
      .mv-lupa-trigger {
        display: inline-flex; align-items: center; justify-content: center;
        width: 38px; height: 38px; border-radius: 999px;
        background: transparent; border: 1px solid transparent;
        color: #111111; cursor: pointer;
        transition: background .2s ease, border-color .2s ease, transform .2s ease;
      }
      .mv-lupa-trigger:hover {
        background: #f5f4f0; border-color: #e6e3de; transform: scale(1.04);
      }
      .mv-srch-popover {
        position: fixed; right: 24px; top: 88px; z-index: 118;
        width: 450px; max-width: calc(100vw - 24px);
        background: #ffffff; border: 1px solid #e6e3de;
        box-shadow: 0 18px 42px rgba(17, 17, 17, 0.14);
        display: none; flex-direction: column; overflow: hidden;
      }
      .mv-srch-popover.abierto { display: flex; }
      .mv-srch-input-row {
        display: flex; align-items: center; gap: 10px;
        padding: 12px 14px; background: #faf9f6;
      }
      .mv-srch-field {
        flex: 1; min-width: 0; border: none; outline: none; background: transparent;
        font-size: .88rem; color: #111111; font-family: inherit;
      }
      .mv-srch-clear, .mv-srch-close {
        background: none; border: none; font-size: .68rem;
        letter-spacing: .12em; text-transform: uppercase;
        color: #78716c; cursor: pointer; padding: 3px 4px;
      }
      .mv-srch-clear:hover, .mv-srch-close:hover { color: #111111; }
      .mv-srch-clear { display: none; }
      .mv-srch-clear.visible { display: inline-block; }
      .mv-srch-results-wrap {
        display: none; border-top: 1px solid #ece9e2;
        max-height: 360px; overflow-y: auto; background: #ffffff;
      }
      .mv-srch-results-wrap.visible { display: block; }
      .mv-srch-count {
        padding: 8px 14px; font-size: .66rem; letter-spacing: .14em;
        text-transform: uppercase; color: #78716c;
        background: #ffffff; border-bottom: 1px solid #f3f1ec;
      }
      .mv-srch-row {
        display: flex; align-items: center; gap: 12px;
        padding: 10px 14px; border-bottom: 1px solid #f3f1ec;
        cursor: pointer; transition: background .16s ease;
      }
      .mv-srch-row:last-child { border-bottom: none; }
      .mv-srch-row:hover { background: #faf9f6; }
      .mv-srch-row img {
        width: 54px; height: 54px; object-fit: cover;
        background: #f5f4f0; flex-shrink: 0;
      }
      .mv-srch-row-info { flex: 1; min-width: 0; }
      .mv-srch-row-meta {
        font-size: .62rem; letter-spacing: .13em;
        text-transform: uppercase; color: #78716c;
      }
      .mv-srch-row-title {
        font-family: Georgia, serif; font-size: .88rem; color: #111111;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 2px 0;
      }
      .mv-srch-row-price { font-size: .8rem; font-weight: 600; color: #111111; }
      .mv-srch-row-go {
        font-size: .66rem; letter-spacing: .12em; text-transform: uppercase;
        color: #111111; font-weight: 700; flex-shrink: 0;
      }
      @media (max-width: 600px) {
        .mv-srch-popover { right: 12px; left: 12px; width: auto; max-width: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function iniciarBuscadorMovika() {
    if (!esVitrina()) return;
    const header = document.querySelector("header");
    if (!header || document.getElementById("mv-lupa-trigger")) return;

    inyectarEstilosBuscador();
    cargarProductos();

    const oldInput = Array.from(header.querySelectorAll("input")).find((el) => el.type !== "hidden");
    if (oldInput) {
      const box = oldInput.closest("form, [class*='busc'], [class*='search'], div") || oldInput;
      if (box !== header && box.querySelectorAll("a, button").length <= 2) {
        box.style.display = "none";
      } else {
        oldInput.style.display = "none";
      }
    }

    const lupaBtn = document.createElement("button");
    lupaBtn.id = "mv-lupa-trigger";
    lupaBtn.type = "button";
    lupaBtn.className = "mv-lupa-trigger";
    lupaBtn.setAttribute("aria-label", "Buscar en Movika");
    lupaBtn.title = "Buscar piezas";
    lupaBtn.innerHTML = `
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="7.5"></circle>
        <line x1="20.5" y1="20.5" x2="16.35" y2="16.35"></line>
      </svg>`;

    const loginAnchor = Array.from(header.querySelectorAll("a, button")).find((el) =>
      /iniciar sesion|cuenta|favoritos|carrito/i.test(norm(el.textContent))
    );
    if (loginAnchor && loginAnchor.parentElement) {
      loginAnchor.parentElement.insertBefore(lupaBtn, loginAnchor);
    } else {
      header.appendChild(lupaBtn);
    }

    let protegerContraLogin = false;

    document.addEventListener("click", (e) => {
      if (!protegerContraLogin) return;
      const btn = e.target.closest("button, a");
      if (!btn) return;
      const t = norm(btn.textContent);
      if (t.includes("iniciar sesion") || t.includes("favoritos") || t.includes("lista de deseos")) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);

    const popover = document.createElement("div");
    popover.id = "mv-spot-drawer";
    popover.className = "mv-srch-popover";
    popover.setAttribute("role", "search");
    popover.innerHTML = `
      <div class="mv-srch-input-row">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#57534e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="7.5"></circle>
          <line x1="20.5" y1="20.5" x2="16.35" y2="16.35"></line>
        </svg>
        <input type="text" id="mv-drawer-input" class="mv-srch-field" placeholder="Escribe para buscar joyas..." autocomplete="off" />
        <button type="button" id="mv-drawer-clear" class="mv-srch-clear">Borrar</button>
        <button type="button" id="mv-srch-close" class="mv-srch-close" aria-label="Cerrar">✕</button>
      </div>
      <div class="mv-srch-results-wrap" id="mv-srch-results-wrap">
        <div class="mv-srch-count" id="mv-srch-status"></div>
        <div id="mv-srch-cards"></div>
      </div>
    `;
    document.body.appendChild(popover);

    const drawerInput = popover.querySelector("#mv-drawer-input");
    const clearBtn = popover.querySelector("#mv-drawer-clear");
    const resultsWrap = popover.querySelector("#mv-srch-results-wrap");
    const cardsEl = popover.querySelector("#mv-srch-cards");
    const statusEl = popover.querySelector("#mv-srch-status");

    function posicionarPopover() {
      const topPx = Math.max(58, Math.round(header.getBoundingClientRect().bottom) + 8);
      popover.style.top = topPx + "px";
    }

    async function actualizarResultados() {
      const raw = drawerInput.value;
      const tieneTexto = raw.trim().length > 0;
      clearBtn.classList.toggle("visible", tieneTexto);

      if (!tieneTexto) {
        resultsWrap.classList.remove("visible");
        cardsEl.innerHTML = "";
        return;
      }

      const lista = await cargarProductos();
      const q = norm(raw);
      const tokens = q.split(/\s+/).filter(Boolean).map((w) => w.replace(/(es|s)$/, ""));

      const filtrados = lista.filter((p) => {
        const blob = norm(`${p.nombre} ${p.categoria} ${p.material} ${p.descripcion}`);
        return tokens.every((t) => blob.includes(t));
      });

      resultsWrap.classList.add("visible");
      statusEl.textContent = `${filtrados.length} ${filtrados.length === 1 ? "coincidencia" : "coincidencias"}`;

      if (!filtrados.length) {
        cardsEl.innerHTML = `<div style="padding:18px 14px;color:#57534e;font-size:.82rem;">
          Sin coincidencias para <strong>"${esc(raw.trim())}"</strong>.
        </div>`;
        cardsEl._items = [];
        return;
      }

      cardsEl.innerHTML = filtrados.map((p, idx) => `
        <div class="mv-srch-row" data-idx="${idx}" data-pieza-id="${esc(p.id)}">
          <img src="${esc(p.imagen || IMG_FALLBACK)}" alt="${esc(p.nombre)}" onerror="this.onerror=null;this.src='${IMG_FALLBACK}'" />
          <div class="mv-srch-row-info">
            <div class="mv-srch-row-meta">${esc(p.categoria)} · ${esc(p.material)}</div>
            <div class="mv-srch-row-title">${esc(p.nombre)}</div>
            <div class="mv-srch-row-price">${esc(formatoPrecio(p.precio))}</div>
          </div>
          <span class="mv-srch-row-go">Ver →</span>
        </div>
      `).join("");

      cardsEl._items = filtrados;
    }

    function abrirPopover() {
      posicionarPopover();
      popover.classList.add("abierto");
      actualizarResultados();
      setTimeout(() => drawerInput.focus(), 20);
    }

    function cerrarPopover() {
      popover.classList.remove("abierto");
    }

    function abrirDetalleArticulo(item, rawId) {
      cerrarPopover();
      protegerContraLogin = true;
      setTimeout(() => { protegerContraLogin = false; }, 600);

      const localizarTarjeta = () => {
        if (item && item.domRef && document.body.contains(item.domRef) && item.domRef.offsetParent !== null) {
          return item.domRef;
        }
        if (rawId && !String(rawId).startsWith("dom-")) {
          const porId = document.querySelector(`[data-pieza-id="${rawId}"], [data-id="${rawId}"]`);
          if (porId && porId.offsetParent !== null) return porId;
        }
        if (item && item.nombre) {
          const objetivo = norm(item.nombre);
          const cards = Array.from(
            document.querySelectorAll("[data-pieza-id], [data-id], .producto-card, .pieza-card, article, div")
          );
          return cards.find((el) => {
            if (el.closest("#mv-spot-drawer, #mv-chat-panel, header, footer")) return false;
            const r = el.getBoundingClientRect();
            return r.width >= 160 && r.width <= 430 && el.querySelector("img") && norm(el.textContent).includes(objetivo);
          }) || null;
        }
        return null;
      };

      let destino = localizarTarjeta();

      if (!destino) {
        const todasBtn = Array.from(document.querySelectorAll("a, button")).find((el) => {
          if (el.closest("#mv-spot-drawer, #mv-chat-panel, footer")) return false;
          return norm(el.textContent) === "todas las joyas";
        });
        if (todasBtn) todasBtn.click();
      }

      setTimeout(() => {
        destino = localizarTarjeta();
        if (!destino) return;
        const triggerSeguro = destino.querySelector("img, h2, h3, h4, [class*='titulo'], [class*='nombre']") || destino;
        triggerSeguro.click();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 140);
    }

    lupaBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (popover.classList.contains("abierto")) cerrarPopover();
      else abrirPopover();
    });

    drawerInput.addEventListener("input", actualizarResultados);
    drawerInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cerrarPopover();
    });

    clearBtn.addEventListener("click", () => {
      drawerInput.value = "";
      actualizarResultados();
      drawerInput.focus();
    });

    popover.querySelector("#mv-srch-close").addEventListener("click", cerrarPopover);

    document.addEventListener("click", (e) => {
      if (!popover.classList.contains("abierto")) return;
      if (!popover.contains(e.target) && !lupaBtn.contains(e.target)) {
        cerrarPopover();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && popover.classList.contains("abierto")) cerrarPopover();
    });

    cardsEl.addEventListener("click", (e) => {
      const row = e.target.closest(".mv-srch-row");
      if (!row) return;
      const item = (cardsEl._items || [])[Number(row.dataset.idx)];
      abrirDetalleArticulo(item, row.dataset.piezaId);
    });

    window.addEventListener("resize", () => {
      if (popover.classList.contains("abierto")) posicionarPopover();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(iniciarBuscadorMovika, 350));
  } else {
    setTimeout(iniciarBuscadorMovika, 350);
  }
})();
