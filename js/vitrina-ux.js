(function () {
  function esVitrina() {
    return new URLSearchParams(window.location.search).has("vitrina") ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function norm(txt) {
    return String(txt || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().trim();
  }

  const INFO_SERVICIO = {
    tallas: {
      titulo: "Guía de Tallas de Anillos",
      html: `
        <p style="margin:0 0 10px;color:#44403c;">Mide el <strong>diámetro interno</strong> (en milímetros) de un anillo que ya te quede bien y ubícalo en la tabla:</p>
        <table style="width:100%;border-collapse:collapse;font-size:.84rem;margin-bottom:12px;">
          <thead><tr style="background:#f5f5f4;text-align:left;"><th style="padding:7px;border:1px solid #e7e2d8;">Talla MX / US</th><th style="padding:7px;border:1px solid #e7e2d8;">Diámetro interno</th><th style="padding:7px;border:1px solid #e7e2d8;">Contorno dedo</th></tr></thead>
          <tbody>
            <tr><td style="padding:6px 7px;border:1px solid #e7e2d8;">Talla 5</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">15.7 mm</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">49.3 mm</td></tr>
            <tr><td style="padding:6px 7px;border:1px solid #e7e2d8;">Talla 6</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">16.5 mm</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">51.9 mm</td></tr>
            <tr><td style="padding:6px 7px;border:1px solid #e7e2d8;">Talla 7</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">17.3 mm</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">54.4 mm</td></tr>
            <tr><td style="padding:6px 7px;border:1px solid #e7e2d8;">Talla 8</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">18.1 mm</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">57.0 mm</td></tr>
            <tr><td style="padding:6px 7px;border:1px solid #e7e2d8;">Talla 9</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">18.9 mm</td><td style="padding:6px 7px;border:1px solid #e7e2d8;">59.5 mm</td></tr>
          </tbody>
        </table>
        <p style="margin:0;font-size:.8rem;color:#57534e;">Tip: Si estás entre dos medidas, elige la talla mayor para mayor comodidad.</p>`
    },
    cuidado: {
      titulo: "Cuidado de tu Plata Ley 925",
      html: `
        <ul style="margin:0;padding-left:18px;color:#44403c;line-height:1.6;">
          <li><strong>Evita químicos directos:</strong> Coloca tu joyería después de aplicar perfume, crema o laca.</li>
          <li><strong>Alberca y mar:</strong> Retira tus piezas antes de entrar a agua con cloro o sal.</li>
          <li><strong>Guardado hermético:</strong> Guárdalas por separado en su bolsita cerrada para evitar rayaduras y oxidación natural.</li>
          <li><strong>Limpieza suave:</strong> Usa un paño seco de microfibra o franela especial para plata para devolverle su brillo original.</li>
        </ul>`
    },
    entregas: {
      titulo: "Puntos de Entrega y Envíos",
      html: `
        <p style="margin:0 0 10px;color:#44403c;"><strong>Entregas personales sin costo:</strong> Coordinamos día y horario directamente por WhatsApp en puntos céntricos acordados (zona Cuautitlán y alrededores).</p>
        <p style="margin:0;color:#44403c;"><strong>Envíos nacionales:</strong> Enviamos tu pedido protegido y listo para regalo a cualquier parte de México. Confirma tu código postal al cerrar tu carrito.</p>`
    }
  };

  function abrirModalServicio(clave) {
    const info = INFO_SERVICIO[clave];
    if (!info) return;
    let overlay = document.getElementById("mv-servicio-modal");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "mv-servicio-modal";
      overlay.style.cssText = "position:fixed;inset:0;z-index:140;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;";
      overlay.innerHTML = `
        <div style="background:#fff;border-radius:14px;max-width:440px;width:100%;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.28);border:1px solid #e7e2d8;position:relative;">
          <button type="button" id="mv-srv-close" aria-label="Cerrar" style="position:absolute;top:12px;right:14px;background:none;border:none;font-size:1.4rem;cursor:pointer;color:#111;">&times;</button>
          <h3 id="mv-srv-title" style="font-family:Georgia,serif;font-size:1.15rem;margin:0 0 12px;color:#111;"></h3>
          <div id="mv-srv-body" style="font-size:.86rem;"></div>
        </div>`;
      document.body.appendChild(overlay);
      overlay.addEventListener("click", (e) => { if (e.target === overlay || e.target.id === "mv-srv-close") overlay.style.display = "none"; });
    }
    overlay.querySelector("#mv-srv-title").textContent = info.titulo;
    overlay.querySelector("#mv-srv-body").innerHTML = info.html;
    overlay.style.display = "flex";
  }

  function activarServicioYBusqueda() {
    if (!esVitrina()) return;

    document.querySelectorAll("a, button, li, span, p").forEach((el) => {
      if (el.children.length > 0) return;
      const t = norm(el.textContent);
      if (t.includes("guia de tallas") || t.includes("cuidado de plata") || t.includes("puntos de entrega")) {
        el.style.cursor = "pointer";
      }
    });

    document.addEventListener("click", (ev) => {
      const target = ev.target.closest("a, button, li, span, p");
      if (!target || target.closest("#mv-servicio-modal, #mv-chat-panel")) return;
      const t = norm(target.textContent);
      if (t.includes("guia de tallas")) { ev.preventDefault(); abrirModalServicio("tallas"); }
      else if (t.includes("cuidado de plata")) { ev.preventDefault(); abrirModalServicio("cuidado"); }
      else if (t.includes("puntos de entrega")) { ev.preventDefault(); abrirModalServicio("entregas"); }
    });

    const inputs = Array.from(document.querySelectorAll("input")).filter((inp) => {
      if (inp.id === "mv-chat-input" || inp.type === "hidden" || inp.type === "password") return false;
      const meta = norm(`${inp.type} ${inp.id} ${inp.name} ${inp.className} ${inp.placeholder}`);
      return inp.type === "search" || /busc|search|filtrar|pieza|joya|anillo/.test(meta);
    });

    function obtenerCards() {
      const directas = Array.from(document.querySelectorAll("[data-pieza-id], [data-id], .producto-card, .pieza-card, .vitrina-card"));
      if (directas.length) return directas;
      const grids = Array.from(document.querySelectorAll("section, main, div")).filter((el) => {
        const hijos = Array.from(el.children);
        return hijos.length >= 2 && hijos.every((h) => /\$/.test(h.textContent) && h.querySelector("img"));
      });
      return grids.length ? Array.from(grids[0].children) : [];
    }

    function filtrarCatalogo(consultaRaw, hacerScroll) {
      const q = norm(consultaRaw);
      const tokens = q.split(/\s+/).filter(Boolean).map((w) => w.replace(/(es|s)$/, ""));
      const cards = obtenerCards();
      if (!cards.length) return;

      let visibles = 0;
      cards.forEach((card) => {
        const textoCard = norm(card.textContent);
        const coincide = !tokens.length || tokens.every((tok) => textoCard.includes(tok));
        card.style.display = coincide ? "" : "none";
        if (coincide) visibles++;
      });

      const contenedor = cards[0].parentElement;
      if (contenedor) {
        let aviso = document.getElementById("mv-search-empty");
        if (!aviso) {
          aviso = document.createElement("p");
          aviso.id = "mv-search-empty";
          aviso.style.cssText = "grid-column:1/-1;text-align:center;padding:28px 16px;color:#57534e;font-size:.92rem;display:none;";
          contenedor.appendChild(aviso);
        }
        if (tokens.length && visibles === 0) {
          aviso.textContent = `No encontramos piezas para "${consultaRaw.trim()}". Prueba buscar "anillo", "collar" o "plata".`;
          aviso.style.display = "block";
        } else {
          aviso.style.display = "none";
        }
        if (hacerScroll && tokens.length) {
          contenedor.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }

    inputs.forEach((inp) => {
      const form = inp.closest("form");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          filtrarCatalogo(inp.value, true);
        });
      }
      inp.addEventListener("input", () => filtrarCatalogo(inp.value, false));
      inp.addEventListener("search", () => filtrarCatalogo(inp.value, false));
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          filtrarCatalogo(inp.value, true);
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(activarServicioYBusqueda, 450));
  } else {
    setTimeout(activarServicioYBusqueda, 450);
  }
})();

(function () {
  function ajustarEsquinaDerechaPC() {
    const fixedEls = Array.from(document.querySelectorAll("*")).filter((el) => {
      if (el.id === "mv-chat-launcher" || el.id === "mv-chat-panel" || el.id === "mv-spot-backdrop") return false;
      const st = window.getComputedStyle(el);
      if (st.position !== "fixed") return false;
      const r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 20 && r.right > window.innerWidth - 160 && r.bottom > window.innerHeight - 240;
    });

    let gemaEl = null;
    let precioPillEl = null;

    fixedEls.forEach((el) => {
      const txt = (el.textContent || "").toUpperCase();
      if (txt.includes("GEMA")) gemaEl = el;
      else if (txt.includes("MXN") || txt.includes("$")) precioPillEl = el;
    });

    if (window.innerWidth >= 769) {
      if (precioPillEl) {
        precioPillEl.style.bottom = "20px";
        precioPillEl.style.right = "24px";
        precioPillEl.style.zIndex = "95";
      }
      if (gemaEl) {
        const altoPill = precioPillEl ? Math.ceil(precioPillEl.getBoundingClientRect().height) : 48;
        gemaEl.style.bottom = (altoPill + 34) + "px";
        gemaEl.style.right = "24px";
        gemaEl.style.zIndex = "96";
      }
    } else {
      if (precioPillEl) { precioPillEl.style.bottom = ""; precioPillEl.style.right = ""; }
      if (gemaEl) { gemaEl.style.bottom = ""; gemaEl.style.right = ""; }
    }
  }

  function estilizarHoverServicioCliente() {
    if (!document.getElementById("mv-servicio-hover-css")) {
      const style = document.createElement("style");
      style.id = "mv-servicio-hover-css";
      style.textContent = `
        .mv-srv-item {
          color: #57534e !important;
          transition: color .18s ease, transform .18s ease !important;
          display: inline-block;
        }
        .mv-srv-item:hover, .mv-srv-item:focus-visible {
          color: #111111 !important;
          font-weight: 600 !important;
          transform: translateX(3px);
        }
      `;
      document.head.appendChild(style);
    }

    document.querySelectorAll("a, button, li, span, p").forEach((el) => {
      if (el.children.length > 0) return;
      const t = (el.textContent || "").toLowerCase();
      if (t.includes("guía de tallas") || t.includes("cuidado de plata") || t.includes("puntos de entrega")) {
        el.classList.add("mv-srv-item");
      }
    });
  }

  function ejecutarAjustes() {
    ajustarEsquinaDerechaPC();
    estilizarHoverServicioCliente();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(ejecutarAjustes, 550));
  } else {
    setTimeout(ejecutarAjustes, 550);
  }
  window.addEventListener("resize", ajustarEsquinaDerechaPC);
})();
