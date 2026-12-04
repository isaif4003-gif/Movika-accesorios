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
      return img && /\$\s*\d/.test(txt) && r.width >= 160 && r.width <= 420 && r.height >= 220 && r.height <= 620;
    });

    const vistos = new Set();
    const lista = [];
    tarjetas.forEach((card, idx) => {
      const imgEl = card.querySelector("img");
      const lineas = (card.innerText || "").split("\n").map((l) => l.trim()).filter(Boolean);
      const precioLinea = lineas.find((l) => /^\$\s*[\d,.]+/.test(l)) || "$0";
      const precioNum = Number(precioLinea.replace(/[^0-9.]/g, "")) || 0;
      const nombre = lineas.find(
        (l) => !/^(nuevo|plata ley|agregar|whatsapp|\$|detalle|ver )/i.test(l) && l.length >= 4
      ) || "Pieza Movika";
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
    if (Array.isArray(cacheProductos) && cacheProductos.length) return cacheProductos;
    const delDom = extraerDesdeDOM();
    let deApi = [];
    try {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/productos?select=*`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
      });
      if (resp.ok) {
        const rows = await resp.json();
        if (Array.isArray(rows)) {
          deApi = rows.map((r) => ({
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
      else if (!mapa.get(k).domRef && item.domRef) mapa.get(k).domRef = item.domRef;
    });
    cacheProductos = Array.from(mapa.values());
    return cacheProductos;
  }

  function inyectarEstilosBuscador() {
    if (document.getElementById("mv-movika-search-css")) return;
    const style = document.createElement("style");
    style.id = "mv-movika-search-css";
    style.textContent = `
      .mv-srch-overlay {
        position: fixed; left: 0; right: 0; bottom: 0; top: 108px;
        z-index: 115; background: rgba(17, 17, 17, 0.34);
        display: none;
      }
      .mv-srch-overlay.abierto { display: block; }
      .mv-srch-drawer {
        width: 100%; background: #ffffff;
        border-top: 1px solid #e6e3de; border-bottom: 1px solid #e6e3de;
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.14);
        max-height: calc(100vh - 120px); overflow: hidden;
        display: flex; flex-direction: column;
      }
      .mv-srch-grid {
        max-width: 1320px; width: 100%; margin: 0 auto;
        display: grid; grid-template-columns: 260px 1fr;
        min-height: 310px; max-height: calc(100vh - 122px);
      }
      .mv-srch-rail {
        background: #faf9f6; border-right: 1px solid #ece9e2;
        padding: 24px 22px; overflow-y: auto;
        display: flex; flex-direction: column; gap: 20px;
      }
      .mv-srch-kicker {
        font-size: .68rem; font-weight: 700; letter-spacing: .16em;
        text-transform: uppercase; color: #78716c; margin: 0 0 10px;
      }
      .mv-srch-list {
        list-style: none; margin: 0; padding: 0;
        display: flex; flex-direction: column; gap: 8px;
      }
      .mv-srch-item {
        background: none; border: none; padding: 2px 0; text-align: left;
        font-size: .84rem; color: #57534e; cursor: pointer;
        transition: color .2s ease, transform .2s ease;
      }
      .mv-srch-item:hover, .mv-srch-item.activo {
        color: #111111; font-weight: 600; transform: translateX(4px);
      }
      .mv-srch-main {
        padding: 22px 28px; overflow-y: auto; background: #ffffff;
      }
      .mv-srch-bar {
        display: flex; align-items: center; justify-content: space-between;
        padding-bottom: 14px; margin-bottom: 18px;
        border-bottom: 1px solid #efede8;
      }
      .mv-srch-status {
        font-size: .72rem; letter-spacing: .14em; text-transform: uppercase;
        color: #57534e; font-weight: 600;
      }
      .mv-srch-close {
        background: none; border: none; font-size: .72rem;
        letter-spacing: .14em; text-transform: uppercase;
        color: #111111; font-weight: 700; cursor: pointer; padding: 4px 0;
      }
      .mv-srch-cards {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px;
      }
      .mv-srch-card {
        border: 1px solid #ece9e2; background: #ffffff; cursor: pointer;
        display: flex; flex-direction: column; transition: border-color .2s ease;
      }
      .mv-srch-card:hover { border-color: #111111; }
      .mv-srch-thumb {
        width: 100%; aspect-ratio: 1 / 1; background: #f7f6f3; overflow: hidden;
      }
      .mv-srch-thumb img {
        width: 100%; height: 100%; object-fit: cover; transition: transform .35s ease;
      }
      .mv-srch-card:hover .mv-srch-thumb img { transform: scale(1.03); }
      .mv-srch-info {
        padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 5px; flex: 1;
      }
      .mv-srch-meta {
        font-size: .65rem; letter-spacing: .14em; text-transform: uppercase; color: #78716c;
      }
      .mv-srch-title {
        font-family: Georgia, serif; font-size: .92rem; color: #111111; margin: 0;
      }
      .mv-srch-price {
        font-size: .84rem; font-weight: 600; color: #111111; margin-top: 2px;
      }
      .mv-srch-btn {
        margin-top: 10px; width: 100%; padding: 9px 10px;
        background: #111111; color: #ffffff; border: 1px solid #111111;
        font-size: .7rem; font-weight: 700; letter-spacing: .14em;
        text-transform: uppercase; cursor: pointer; transition: background .2s ease;
      }
      .mv-srch-btn:hover { background: #292524; }
      @media (max-width: 900px) {
        .mv-srch-grid { grid-template-columns: 1fr; }
        .mv-srch-rail { display: none; }
        .mv-srch-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .mv-srch-main { padding: 16px; }
      }
    `;
    document.head.appendChild(style);
  }

  function iniciarBuscadorMovika() {
    if (!esVitrina()) return;
    const input = Array.from(document.querySelectorAll("input")).find((el) => {
      if (el.id === "mv-chat-input" || el.type === "hidden" || el.type === "password") return false;
      const meta = norm(`${el.type} ${el.id} ${el.name} ${el.className} ${el.placeholder}`);
      return el.type === "search" || /busc|search|anillos|collares|plata/.test(meta);
    });
    if (!input) return;

    inyectarEstilosBuscador();
    cargarProductos();

    let filtroCategoria = "todas";
    let bloqueandoScroll = false;

    const origScrollTo = window.scrollTo.bind(window);
    const origScrollIntoView = Element.prototype.scrollIntoView;

    window.scrollTo = function (...args) {
      if (bloqueandoScroll) return;
      return origScrollTo(...args);
    };

    Element.prototype.scrollIntoView = function (...args) {
      if (bloqueandoScroll) return;
      return origScrollIntoView.apply(this, args);
    };

    const overlay = document.createElement("div");
    overlay.id = "mv-spot-drawer";
    overlay.className = "mv-srch-overlay";
    overlay.innerHTML = `
      <div class="mv-srch-drawer" role="region" aria-label="Resultados de búsqueda Movika">
        <div class="mv-srch-grid">
          <aside class="mv-srch-rail">
            <div>
              <h4 class="mv-srch-kicker">Colecciones y Búsquedas</h4>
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
                <li><button type="button" class="mv-srch-item activo" data-cat="todas">Todas las piezas</button></li>
                <li><button type="button" class="mv-srch-item" data-cat="anillo">Anillos</button></li>
                <li><button type="button" class="mv-srch-item" data-cat="collar">Collares</button></li>
                <li><button type="button" class="mv-srch-item" data-cat="arete">Aretes</button></li>
                <li><button type="button" class="mv-srch-item" data-cat="pulsera">Pulseras</button></li>
              </ul>
            </div>
            <div style="margin-top:auto;padding-top:14px;border-top:1px solid #e6e3de;">
              <h4 class="mv-srch-kicker">Asesoría Personal</h4>
              <button type="button" class="mv-srch-item" id="mv-srch-ai-link" style="color:#111111;font-weight:600;">
                Preguntar al Asesor Movika →
              </button>
            </div>
          </aside>
          <div class="mv-srch-main">
            <div class="mv-srch-bar">
              <span class="mv-srch-status" id="mv-srch-status">Catálogo Movika · Plata Ley 925</span>
              <button type="button" class="mv-srch-close" id="mv-srch-close">Cerrar ✕</button>
            </div>
            <div class="mv-srch-cards" id="mv-srch-cards"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const cardsEl = overlay.querySelector("#mv-srch-cards");
    const statusEl = overlay.querySelector("#mv-srch-status");

    function posicionarDebajoHeader() {
      const header = input.closest("header") || document.querySelector("header");
      const topPx = header ? Math.max(64, Math.round(header.getBoundingClientRect().bottom)) : 108;
      overlay.style.top = topPx + "px";
    }

    async function actualizarResultados() {
      posicionarDebajoHeader();
      const lista = await cargarProductos();
      const q = norm(input.value);
      const tokens = q.split(/\s+/).filter(Boolean).map((w) => w.replace(/(es|s)$/, ""));

      const filtrados = lista.filter((p) => {
        const blob = norm(`${p.nombre} ${p.categoria} ${p.material} ${p.descripcion}`);
        const okTexto = !tokens.length || tokens.every((t) => blob.includes(t));
        if (!okTexto) return false;
        if (filtroCategoria === "todas") return true;
        return norm(`${p.categoria} ${p.nombre}`).includes(filtroCategoria);
      });

      const etiqueta = input.value.trim() ? `Resultados para "${input.value.trim()}"` : "Piezas seleccionadas";
      statusEl.textContent = `${etiqueta} (${filtrados.length})`;

      if (!filtrados.length) {
        cardsEl.innerHTML = `<div style="grid-column:1/-1;padding:36px 12px;text-align:center;color:#57534e;font-size:.88rem;">
          No encontramos piezas que coincidan con <strong>"${esc(input.value.trim())}"</strong>. Prueba con "anillo", "collar" o "plata".
        </div>`;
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
    }

    function cerrarDrawer() {
      overlay.classList.remove("abierto");
    }

    function irAArticuloEspecifico(item, rawId) {
      bloqueandoScroll = false;
      cerrarDrawer();

      const buscarPieza = () => {
        if (item && item.domRef && document.body.contains(item.domRef)) return item.domRef;
        if (rawId && !String(rawId).startsWith("dom-")) {
          const porId = document.querySelector(`[data-pieza-id="${rawId}"], [data-id="${rawId}"]`);
          if (porId) return porId;
        }
        if (item && item.nombre) {
          const objetivo = norm(item.nombre);
          const cards = Array.from(
            document.querySelectorAll("[data-pieza-id], [data-id], .producto-card, .pieza-card, article")
          );
          return cards.find(
            (el) => !el.closest("#mv-spot-drawer, #mv-chat-panel") && norm(el.textContent).includes(objetivo)
          ) || null;
        }
        return null;
      };

      let destino = buscarPieza();

      if (!destino || destino.offsetParent === null) {
        const navCatalogo = Array.from(document.querySelectorAll("a, button, [data-vista], [data-tab]")).find((el) => {
          if (el.closest("#mv-spot-drawer, #mv-chat-panel, footer")) return false;
          const t = norm(el.textContent);
          return t === "catalogo" || t === "coleccion" || t === "joyeria" || t === "ver todo";
        });
        if (navCatalogo) navCatalogo.click();
      }

      setTimeout(() => {
        destino = buscarPieza();
        if (!destino) return;
        origScrollIntoView.call(destino, { behavior: "smooth", block: "center" });
        const prevOutline = destino.style.outline;
        destino.style.outline = "2px solid #111111";
        destino.style.outlineOffset = "4px";
        setTimeout(() => { destino.style.outline = prevOutline; }, 1800);
        const clickTarget = destino.querySelector("img, button, a") || destino;
        clickTarget.click();
      }, 120);
    }

    function manejarEscritura(e) {
      e.stopImmediatePropagation();
      bloqueandoScroll = true;
      clearTimeout(manejarEscritura._t);
      manejarEscritura._t = setTimeout(() => {
        bloqueandoScroll = false;
      }, 450);

      if (input.value.trim().length > 0) {
        abrirDrawer();
      } else {
        cerrarDrawer();
      }
    }

    ["input", "keyup", "change", "search"].forEach((evt) => {
      input.addEventListener(evt, manejarEscritura, { capture: true });
    });

    const formPadre = input.closest("form");
    if (formPadre) {
      formPadre.addEventListener("submit", (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (input.value.trim().length > 0) abrirDrawer();
      }, { capture: true });
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        cerrarDrawer();
        input.blur();
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (input.value.trim().length > 0) abrirDrawer();
      }
    }, { capture: true });

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.id === "mv-srch-close") cerrarDrawer();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("abierto")) cerrarDrawer();
    });

    overlay.querySelector("#mv-srch-sug").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-q]");
      if (!btn) return;
      input.value = btn.dataset.q || "";
      filtroCategoria = "todas";
      overlay.querySelectorAll("#mv-srch-cats .mv-srch-item").forEach((el, i) => el.classList.toggle("activo", i === 0));
      abrirDrawer();
      input.focus();
    });

    overlay.querySelector("#mv-srch-cats").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      overlay.querySelectorAll("#mv-srch-cats .mv-srch-item").forEach((el) => el.classList.remove("activo"));
      btn.classList.add("activo");
      filtroCategoria = btn.dataset.cat || "todas";
      actualizarResultados();
    });

    cardsEl.addEventListener("click", (e) => {
      const card = e.target.closest(".mv-srch-card");
      if (!card) return;
      const item = (cardsEl._items || [])[Number(card.dataset.idx)];
      irAArticuloEspecifico(item, card.dataset.piezaId);
    });

    overlay.querySelector("#mv-srch-ai-link").addEventListener("click", () => {
      const q = input.value.trim();
      cerrarDrawer();
      const launcher = document.getElementById("mv-chat-launcher");
      const panel = document.getElementById("mv-chat-panel");
      if (launcher && panel && !panel.classList.contains("abierto")) launcher.click();
      const chatInput = document.getElementById("mv-chat-input");
      if (chatInput && q) {
        chatInput.value = `Busco: ${q}`;
        chatInput.focus();
      }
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
