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
      .mv-srch-overlay {
        position: fixed; left: 0; right: 0; bottom: 0; top: 96px;
        z-index: 115; background: rgba(17, 17, 17, 0.28);
        display: none;
      }
      .mv-srch-overlay.abierto { display: block; }
      .mv-srch-drawer {
        width: 100%; background: #ffffff;
        border-top: 1px solid #e6e3de; border-bottom: 1px solid #e6e3de;
        box-shadow: 0 20px 44px rgba(0, 0, 0, 0.13);
        max-height: 430px; overflow: hidden;
        display: flex; flex-direction: column;
      }
      .mv-srch-input-band {
        background: #faf9f6; border-bottom: 1px solid #ece9e2;
        padding: 10px 24px;
      }
      .mv-srch-input-wrap {
        max-width: 1272px; margin: 0 auto;
        display: flex; align-items: center; gap: 12px;
        background: #ffffff; border: 1px solid #d6d3d1;
        padding: 8px 14px; transition: border-color .2s ease;
      }
      .mv-srch-input-wrap:focus-within { border-color: #111111; }
      .mv-srch-field {
        flex: 1; border: none; outline: none; background: transparent;
        font-size: .9rem; color: #111111; font-family: inherit;
      }
      .mv-srch-clear {
        background: none; border: none; font-size: .7rem;
        letter-spacing: .12em; text-transform: uppercase;
        color: #78716c; cursor: pointer; display: none;
      }
      .mv-srch-clear.visible { display: inline-block; }
      .mv-srch-grid {
        max-width: 1320px; width: 100%; margin: 0 auto;
        display: grid; grid-template-columns: 235px 1fr;
        min-height: 215px; max-height: 368px;
      }
      .mv-srch-rail {
        background: #faf9f6; border-right: 1px solid #ece9e2;
        padding: 16px 20px; overflow-y: auto;
        display: flex; flex-direction: column; gap: 14px;
      }
      .mv-srch-kicker {
        font-size: .65rem; font-weight: 700; letter-spacing: .16em;
        text-transform: uppercase; color: #78716c; margin: 0 0 7px;
      }
      .mv-srch-list {
        list-style: none; margin: 0; padding: 0;
        display: flex; flex-direction: column; gap: 6px;
      }
      .mv-srch-item {
        background: none; border: none; padding: 1px 0; text-align: left;
        font-size: .81rem; color: #57534e; cursor: pointer;
        transition: color .2s ease, transform .2s ease;
      }
      .mv-srch-item:hover, .mv-srch-item.activo {
        color: #111111; font-weight: 600; transform: translateX(4px);
      }
      .mv-srch-main {
        padding: 16px 24px; overflow-y: auto; background: #ffffff;
        display: flex; flex-direction: column;
      }
      .mv-srch-bar {
        display: flex; align-items: center; justify-content: space-between;
        padding-bottom: 10px; margin-bottom: 14px;
        border-bottom: 1px solid #efede8;
      }
      .mv-srch-status {
        font-size: .7rem; letter-spacing: .14em; text-transform: uppercase;
        color: #57534e; font-weight: 600;
      }
      .mv-srch-close {
        background: none; border: none; font-size: .7rem;
        letter-spacing: .14em; text-transform: uppercase;
        color: #111111; font-weight: 700; cursor: pointer; padding: 3px 0;
      }
      .mv-srch-cards {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px;
      }
      .mv-srch-card {
        border: 1px solid #ece9e2; background: #ffffff; cursor: pointer;
        display: flex; flex-direction: column; transition: border-color .2s ease;
      }
      .mv-srch-card:hover { border-color: #111111; }
      .mv-srch-thumb {
        width: 100%; height: 124px; background: #f7f6f3; overflow: hidden;
      }
      .mv-srch-thumb img {
        width: 100%; height: 100%; object-fit: cover; transition: transform .35s ease;
      }
      .mv-srch-card:hover .mv-srch-thumb img { transform: scale(1.03); }
      .mv-srch-info {
        padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 3px; flex: 1;
      }
      .mv-srch-meta {
        font-size: .62rem; letter-spacing: .13em; text-transform: uppercase; color: #78716c;
      }
      .mv-srch-title {
        font-family: Georgia, serif; font-size: .86rem; color: #111111; margin: 0;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .mv-srch-price {
        font-size: .8rem; font-weight: 600; color: #111111; margin-top: 2px;
      }
      .mv-srch-btn {
        margin-top: 8px; width: 100%; padding: 7px 8px;
        background: #111111; color: #ffffff; border: 1px solid #111111;
        font-size: .66rem; font-weight: 700; letter-spacing: .14em;
        text-transform: uppercase; cursor: pointer; transition: background .2s ease;
      }
      .mv-srch-btn:hover { background: #292524; }
      @media (max-width: 900px) {
        .mv-srch-drawer { max-height: 72vh; }
        .mv-srch-grid { grid-template-columns: 1fr; max-height: calc(72vh - 56px); }
        .mv-srch-rail { display: none; }
        .mv-srch-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .mv-srch-main { padding: 14px; }
        .mv-srch-input-band { padding: 10px 14px; }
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

    let filtroCategoria = "todas";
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

    const overlay = document.createElement("div");
    overlay.id = "mv-spot-drawer";
    overlay.className = "mv-srch-overlay";
    overlay.innerHTML = `
      <div class="mv-srch-drawer" role="region" aria-label="Buscador de piezas Movika">
        <div class="mv-srch-input-band">
          <div class="mv-srch-input-wrap">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#57534e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7.5"></circle>
              <line x1="20.5" y1="20.5" x2="16.35" y2="16.35"></line>
            </svg>
            <input type="text" id="mv-drawer-input" class="mv-srch-field" placeholder="Escribe lo que buscas: anillo, collar luna, aretes, plata 925..." autocomplete="off" />
            <button type="button" id="mv-drawer-clear" class="mv-srch-clear">Limpiar</button>
          </div>
        </div>
        <div class="mv-srch-grid">
          <aside class="mv-srch-rail">
            <div>
              <h4 class="mv-srch-kicker">Búsquedas sugeridas</h4>
              <ul class="mv-srch-list" id="mv-srch-sug">
                <li><button type="button" class="mv-srch-item" data-q="Plata 925">Plata Ley 925</button></li>
                <li><button type="button" class="mv-srch-item" data-q="Luna">Colección Luna</button></li>
                <li><button type="button" class="mv-srch-item" data-q="Estrella">Destellos y Estrellas</button></li>
                <li><button type="button" class="mv-srch-item" data-q="Solitario">Anillo Solitario</button></li>
              </ul>
            </div>
            <div>
              <h4 class="mv-srch-kicker">Categorías</h4>
              <ul class="mv-srch-list" id="mv-srch-cats">
                <li><button type="button" class="mv-srch-item" data-cat="anillo">Anillos</button></li>
                <li><button type="button" class="mv-srch-item" data-cat="collar">Collares</button></li>
                <li><button type="button" class="mv-srch-item" data-cat="arete">Aretes</button></li>
                <li><button type="button" class="mv-srch-item" data-cat="pulsera">Pulseras</button></li>
              </ul>
            </div>
          </aside>
          <div class="mv-srch-main">
            <div class="mv-srch-bar">
              <span class="mv-srch-status" id="mv-srch-status">Buscador Movika · Plata Ley 925</span>
              <button type="button" class="mv-srch-close" id="mv-srch-close">Cerrar ✕</button>
            </div>
            <div class="mv-srch-cards" id="mv-srch-cards"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const drawerInput = overlay.querySelector("#mv-drawer-input");
    const clearBtn = overlay.querySelector("#mv-drawer-clear");
    const cardsEl = popoverCards = overlay.querySelector("#mv-srch-cards");
    const statusEl = overlay.querySelector("#mv-srch-status");

    function posicionarDebajoHeader() {
      const topPx = Math.max(58, Math.round(header.getBoundingClientRect().bottom));
      overlay.style.top = topPx + "px";
    }

    async function actualizarResultados() {
      posicionarDebajoHeader();
      const raw = drawerInput.value;
      const tieneTexto = raw.trim().length > 0;
      const tieneFiltroCat = filtroCategoria !== "todas";
      clearBtn.classList.toggle("visible", tieneTexto || tieneFiltroCat);

      // Si no hay texto escrito ni categoria seleccionada, mantener el area de resultados vacia
      if (!tieneTexto && !tieneFiltroCat) {
        statusEl.textContent = "Buscador Movika · Plata Ley 925";
        cardsEl.innerHTML = `<div style="grid-column:1/-1;padding:42px 16px;text-align:center;color:#78716c;font-size:.86rem;">
          Escribe arriba el nombre o tipo de joya para ver las coincidencias.
        </div>`;
        cardsEl._items = [];
        return;
      }

      const lista = await cargarProductos();
      const q = norm(raw);
      const tokens = q.split(/\s+/).filter(Boolean).map((w) => w.replace(/(es|s)$/, ""));

      const filtrados = lista.filter((p) => {
        const blob = norm(`${p.nombre} ${p.categoria} ${p.material} ${p.descripcion}`);
        const okTexto = !tokens.length || tokens.every((t) => blob.includes(t));
        if (!okTexto) return false;
        if (!tieneFiltroCat) return true;
        return norm(`${p.categoria} ${p.nombre}`).includes(filtroCategoria);
      });

      const etiqueta = tieneTexto ? `Coincidencias para "${raw.trim()}"` : `Categoría: ${filtroCategoria}`;
      statusEl.textContent = `${etiqueta} (${filtrados.length})`;

      if (!filtrados.length) {
        cardsEl.innerHTML = `<div style="grid-column:1/-1;padding:34px 12px;text-align:center;color:#57534e;font-size:.86rem;">
          No encontramos coincidencias para <strong>"${esc(raw.trim())}"</strong>.
        </div>`;
        cardsEl._items = [];
        return;
      }

      cardsEl.innerHTML = filtrados.map((p, idx) => `
        <article class="mv-srch-card" data-idx="${idx}" data-pieza-id="${esc(p.id)}">
          <div class="mv-srch-thumb">
            <img src="${esc(p.imagen || IMG_FALLBACK)}" alt="${esc(p.nombre)}" onerror="this.onerror=null;this.src='${IMG_FALLBACK}'" />
          </div>
          <div class="mv-srch-info">
            <span class="mv-srch-meta">${esc(p.material)} · ${esc(p.categoria)}</span>
            <h5 class="mv-srch-title">${esc(p.nombre)}</h5>
            <div class="mv-srch-price">${esc(formatoPrecio(p.precio))}</div>
            <button type="button" class="mv-srch-btn">Ver pieza</button>
          </div>
        </article>
      `).join("");

      cardsEl._items = filtrados;
    }

    function abrirDrawer() {
      overlay.classList.add("abierto");
      actualizarResultados();
      setTimeout(() => drawerInput.focus(), 25);
    }

    function cerrarDrawer() {
      overlay.classList.remove("abierto");
    }

    function abrirDetalleArticulo(item, rawId) {
      cerrarDrawer();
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

    lupaBtn.addEventListener("click", () => {
      if (overlay.classList.contains("abierto")) cerrarDrawer();
      else abrirDrawer();
    });

    drawerInput.addEventListener("input", actualizarResultados);
    drawerInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cerrarDrawer();
    });

    clearBtn.addEventListener("click", () => {
      drawerInput.value = "";
      filtroCategoria = "todas";
      overlay.querySelectorAll("#mv-srch-cats .mv-srch-item").forEach((el) => el.classList.remove("activo"));
      actualizarResultados();
      drawerInput.focus();
    });

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.id === "mv-srch-close") cerrarDrawer();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("abierto")) cerrarDrawer();
    });

    overlay.querySelector("#mv-srch-sug").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-q]");
      if (!btn) return;
      drawerInput.value = btn.dataset.q || "";
      filtroCategoria = "todas";
      overlay.querySelectorAll("#mv-srch-cats .mv-srch-item").forEach((el) => el.classList.remove("activo"));
      actualizarResultados();
      drawerInput.focus();
    });

    overlay.querySelector("#mv-srch-cats").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      const misma = btn.classList.contains("activo");
      overlay.querySelectorAll("#mv-srch-cats .mv-srch-item").forEach((el) => el.classList.remove("activo"));
      if (misma) {
        filtroCategoria = "todas";
      } else {
        btn.classList.add("activo");
        filtroCategoria = btn.dataset.cat || "todas";
      }
      actualizarResultados();
    });

    cardsEl.addEventListener("click", (e) => {
      const card = e.target.closest(".mv-srch-card");
      if (!card) return;
      const item = (cardsEl._items || [])[Number(card.dataset.idx)];
      abrirDetalleArticulo(item, card.dataset.piezaId);
    });

    window.addEventListener("resize", () => {
      if (overlay.classList.contains("abierto")) posicionarDebajoHeader();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(iniciarBuscadorMovika, 350));
  } else {
    setTimeout(iniciarBuscadorMovika, 350);
  }
})();
