(function () {
  const SUPABASE_URL = "https://jciqkpdbsmypbdabqlej.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjaXFrcGRic215cGJkYWJxbGVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTQ0MDIsImV4cCI6MjExMTgzMDQwMn0.Op-dhdEJ7FfR8vRcwuadnVLfBsN__TUCidsr1bpztgU";
  const IMG_FALLBACK = "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80";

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
    return "$" + Number(n || 0).toLocaleString("es-MX", { maximumFractionDigits: 0 }) + " MXN";
  }

  async function cargarProductos() {
    if (Array.isArray(cacheProductos) && cacheProductos.length) return cacheProductos;
    try {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/productos?select=*`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
      });
      if (resp.ok) {
        const rows = await resp.json();
        if (Array.isArray(rows) && rows.length) {
          cacheProductos = rows.map((r) => ({
            id: r.id,
            nombre: r.nombre_pieza || r.nombrePieza || r.nombre || "Pieza Movika",
            categoria: r.tipo_accesorio || r.tipoAccesorio || r.categoria || "Joyería",
            precio: Number(r.precio_venta ?? r.precioVenta ?? r.precio ?? 0),
            material: r.material_personalizable || r.materialPersonalizable || r.material || "Plata Ley 925",
            descripcion: r.descripcion || "",
            stock: Number(r.stock ?? r.existencias ?? 1),
            imagen: r.imagen_url || r.imagenUrl || r.imagen || IMG_FALLBACK
          })).filter((p) => p.stock > 0);
          return cacheProductos;
        }
      }
    } catch (_) {}
    return [];
  }

  function inyectarEstilosBuscador() {
    if (document.getElementById("mv-spotlight-css")) return;
    const style = document.createElement("style");
    style.id = "mv-spotlight-css";
    style.textContent = `
      .mv-spot-backdrop {
        position: fixed; inset: 0; z-index: 130;
        background: rgba(17, 17, 17, 0.42);
        backdrop-filter: blur(4px);
        display: none; align-items: flex-start; justify-content: center;
        padding: 74px 16px 24px;
      }
      .mv-spot-backdrop.abierto { display: flex; }
      .mv-spot-box {
        width: 100%; max-width: 1020px; max-height: calc(100vh - 96px);
        background: #fdfcfb; border: 1px solid #e7e2d8; border-radius: 18px;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.28);
        display: flex; flex-direction: column; overflow: hidden;
      }
      .mv-spot-top {
        background: #111111; color: #ffffff; padding: 12px 18px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
      }
      .mv-spot-label { font-family: Georgia, serif; font-size: .86rem; letter-spacing: .12em; }
      .mv-spot-count {
        font-size: .74rem; background: rgba(255,255,255,.14);
        padding: 3px 10px; border-radius: 999px; color: #e7e5e4;
      }
      .mv-spot-close {
        background: none; border: 1px solid rgba(255,255,255,.28); color: #fff;
        border-radius: 999px; padding: 4px 12px; font-size: .75rem; cursor: pointer;
      }
      .mv-spot-close:hover { background: #fff; color: #111; }
      .mv-spot-filters {
        display: flex; gap: 8px; overflow-x: auto; padding: 10px 18px;
        background: #ffffff; border-bottom: 1px solid #ede8df; scrollbar-width: none;
      }
      .mv-spot-filters::-webkit-scrollbar { display: none; }
      .mv-spot-pill {
        white-space: nowrap; font-size: .76rem; font-weight: 600;
        padding: 6px 13px; border-radius: 999px; border: 1px solid #d6d3d1;
        background: #faf9f6; color: #292524; cursor: pointer; transition: all .15s;
      }
      .mv-spot-pill.activo, .mv-spot-pill:hover {
        background: #111111; color: #ffffff; border-color: #111111;
      }
      .mv-spot-body {
        display: grid; grid-template-columns: 1fr 270px;
        overflow: hidden; flex: 1; min-height: 260px;
      }
      .mv-spot-results {
        padding: 16px 18px; overflow-y: auto;
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;
        align-content: start;
      }
      .mv-spot-card {
        display: flex; gap: 12px; background: #ffffff;
        border: 1px solid #e7e2d8; border-radius: 12px; padding: 10px;
        transition: border-color .2s, transform .2s;
      }
      .mv-spot-card:hover { border-color: #111111; transform: translateY(-2px); }
      .mv-spot-card img {
        width: 78px; height: 78px; object-fit: cover;
        border-radius: 9px; flex-shrink: 0; background: #f5f5f4;
      }
      .mv-spot-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; }
      .mv-spot-cat { font-size: .66rem; letter-spacing: .08em; text-transform: uppercase; color: #0e7490; font-weight: 700; }
      .mv-spot-name { font-size: .86rem; font-weight: 700; color: #111; margin: 2px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mv-spot-price { font-size: .82rem; font-weight: 700; color: #1c1917; }
      .mv-spot-cta {
        margin-top: 6px; align-self: flex-start; font-size: .72rem; font-weight: 600;
        padding: 4px 10px; border-radius: 6px; border: 1px solid #111;
        background: #111; color: #fff; cursor: pointer;
      }
      .mv-spot-side {
        background: #f6f3ed; border-left: 1px solid #e7e2d8;
        padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;
      }
      .mv-spot-side h4 { font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: #57534e; margin: 0 0 8px; }
      .mv-spot-tags { display: flex; flex-wrap: wrap; gap: 6px; }
      .mv-spot-tag {
        font-size: .75rem; padding: 5px 10px; border-radius: 8px;
        background: #ffffff; border: 1px solid #ded8cc; color: #1c1917; cursor: pointer;
      }
      .mv-spot-tag:hover { background: #111; color: #fff; border-color: #111; }
      .mv-spot-ai-box {
        margin-top: auto; background: #ffffff; border: 1px solid #e7e2d8;
        border-radius: 12px; padding: 12px;
      }
      .mv-spot-ai-btn {
        width: 100%; margin-top: 8px; padding: 8px 10px; border-radius: 8px;
        border: none; background: #0e7490; color: #fff; font-size: .76rem; font-weight: 700; cursor: pointer;
      }
      @media (max-width: 768px) {
        .mv-spot-backdrop { padding: 62px 10px 14px; }
        .mv-spot-body { grid-template-columns: 1fr; }
        .mv-spot-results { grid-template-columns: 1fr; padding: 12px; }
        .mv-spot-side { border-left: none; border-top: 1px solid #e7e2d8; }
      }
    `;
    document.head.appendChild(style);
  }

  function iniciarBuscadorMovika() {
    if (!esVitrina()) return;
    const input = Array.from(document.querySelectorAll("input")).find((el) => {
      if (el.id === "mv-chat-input" || el.type === "hidden" || el.type === "password") return false;
      const meta = norm(`${el.type} ${el.id} ${el.name} ${el.className} ${el.placeholder}`);
      return el.type === "search" || /busc|search|joya|collar|anillo/.test(meta);
    });
    if (!input) return;

    inyectarEstilosBuscador();
    cargarProductos();

    let categoriaActiva = "todas";
    const backdrop = document.createElement("div");
    backdrop.id = "mv-spot-backdrop";
    backdrop.className = "mv-spot-backdrop";
    backdrop.innerHTML = `
      <div class="mv-spot-box" role="dialog" aria-label="Buscador Movika">
        <div class="mv-spot-top">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="mv-spot-label">EXPLORADOR MOVIKA</span>
            <span class="mv-spot-count" id="mv-spot-count">Plata Ley 925</span>
          </div>
          <button type="button" class="mv-spot-close" id="mv-spot-close">Cerrar · ESC</button>
        </div>
        <div class="mv-spot-filters" id="mv-spot-filters">
          <button type="button" class="mv-spot-pill activo" data-cat="todas">Todas las piezas</button>
          <button type="button" class="mv-spot-pill" data-cat="anillo">Anillos</button>
          <button type="button" class="mv-spot-pill" data-cat="collar">Collares</button>
          <button type="button" class="mv-spot-pill" data-cat="arete">Aretes</button>
          <button type="button" class="mv-spot-pill" data-cat="pulsera">Pulseras</button>
          <button type="button" class="mv-spot-pill" data-cat="menor500">Menos de $500</button>
        </div>
        <div class="mv-spot-body">
          <div class="mv-spot-results" id="mv-spot-results"></div>
          <aside class="mv-spot-side">
            <div>
              <h4>Búsquedas sugeridas</h4>
              <div class="mv-spot-tags" id="mv-spot-tags">
                <button type="button" class="mv-spot-tag" data-q="Collar">Collares en Plata 925</button>
                <button type="button" class="mv-spot-tag" data-q="Anillo">Anillos artesanales</button>
                <button type="button" class="mv-spot-tag" data-q="Luna">Colección Luna</button>
                <button type="button" class="mv-spot-tag" data-q="Corazón">Detalles de corazón</button>
              </div>
            </div>
            <div class="mv-spot-ai-box">
              <div style="font-size:.8rem;font-weight:700;color:#111;">¿Buscas un regalo especial?</div>
              <div style="font-size:.74rem;color:#57534e;margin-top:3px;">Nuestro asesor IA te recomienda piezas según tu presupuesto.</div>
              <button type="button" class="mv-spot-ai-btn" id="mv-spot-ai-btn">Consultar al Asesor Movika</button>
            </div>
          </aside>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const resultsEl = backdrop.querySelector("#mv-spot-results");
    const countEl = backdrop.querySelector("#mv-spot-count");

    async function renderResultados() {
      const lista = await cargarProductos();
      const q = norm(input.value);
      const tokens = q.split(/\s+/).filter(Boolean).map((w) => w.replace(/(es|s)$/, ""));

      const filtrados = lista.filter((p) => {
        const texto = norm(`${p.nombre} ${p.categoria} ${p.material} ${p.descripcion}`);
        const okTexto = !tokens.length || tokens.every((t) => texto.includes(t));
        if (!okTexto) return false;
        if (categoriaActiva === "todas") return true;
        if (categoriaActiva === "menor500") return p.precio > 0 && p.precio < 500;
        return norm(p.categoria + " " + p.nombre).includes(categoriaActiva);
      });

      countEl.textContent = `${filtrados.length} ${filtrados.length === 1 ? "pieza disponible" : "piezas disponibles"}`;

      if (!filtrados.length) {
        resultsEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:34px 16px;color:#57534e;font-size:.88rem;">
          No encontramos coincidencias exactas para <strong>"${esc(input.value)}"</strong>. Prueba con otra palabra o consulta al Asesor Movika a la derecha.
        </div>`;
        return;
      }

      resultsEl.innerHTML = filtrados.map((p) => `
        <article class="mv-spot-card">
          <img src="${esc(p.imagen || IMG_FALLBACK)}" alt="${esc(p.nombre)}" onerror="this.onerror=null;this.src='${IMG_FALLBACK}'" />
          <div class="mv-spot-meta">
            <div>
              <div class="mv-spot-cat">${esc(p.categoria)} · ${esc(p.material)}</div>
              <div class="mv-spot-name">${esc(p.nombre)}</div>
              <div class="mv-spot-price">${esc(formatoPrecio(p.precio))}</div>
            </div>
            <button type="button" class="mv-spot-cta" data-abrir-id="${esc(p.id)}">Ver pieza</button>
          </div>
        </article>
      `).join("");
    }

    function abrirPanel() {
      backdrop.classList.add("abierto");
      renderResultados();
    }

    function cerrarPanel() {
      backdrop.classList.remove("abierto");
    }

    input.addEventListener("focus", (e) => {
      e.stopImmediatePropagation();
      abrirPanel();
    }, true);

    input.addEventListener("input", (e) => {
      e.stopImmediatePropagation();
      abrirPanel();
    }, true);

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cerrarPanel();
      if (e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); abrirPanel(); }
    }, true);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.id === "mv-spot-close") cerrarPanel();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("abierto")) cerrarPanel();
    });

    backdrop.querySelector("#mv-spot-filters").addEventListener("click", (e) => {
      const pill = e.target.closest(".mv-spot-pill");
      if (!pill) return;
      backdrop.querySelectorAll(".mv-spot-pill").forEach((b) => b.classList.remove("activo"));
      pill.classList.add("activo");
      categoriaActiva = pill.dataset.cat || "todas";
      renderResultados();
    });

    backdrop.querySelector("#mv-spot-tags").addEventListener("click", (e) => {
      const tag = e.target.closest(".mv-spot-tag");
      if (!tag) return;
      input.value = tag.dataset.q || "";
      categoriaActiva = "todas";
      backdrop.querySelectorAll(".mv-spot-pill").forEach((b, i) => b.classList.toggle("activo", i === 0));
      renderResultados();
    });

    resultsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-abrir-id]");
      if (!btn) return;
      const id = btn.dataset.abrirId;
      cerrarPanel();
      const card = document.querySelector(`[data-pieza-id="${id}"], [data-id="${id}"]`);
      if (card) card.click();
    });

    backdrop.querySelector("#mv-spot-ai-btn").addEventListener("click", () => {
      const consulta = input.value.trim();
      cerrarPanel();
      const launcher = document.getElementById("mv-chat-launcher");
      const panel = document.getElementById("mv-chat-panel");
      if (launcher && panel && !panel.classList.contains("abierto")) launcher.click();
      const chatInput = document.getElementById("mv-chat-input");
      if (chatInput && consulta) {
        chatInput.value = `Busco: ${consulta}`;
        chatInput.focus();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(iniciarBuscadorMovika, 300));
  } else {
    setTimeout(iniciarBuscadorMovika, 300);
  }
})();
