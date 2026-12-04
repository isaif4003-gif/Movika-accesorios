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
      overlay.style.cssText = "position:fixed;inset:0;z-index:150;background:rgba(17,17,17,.48);display:flex;align-items:center;justify-content:center;padding:16px;";
      overlay.innerHTML = `
        <div style="background:#fff;border-radius:4px;max-width:440px;width:100%;padding:24px;box-shadow:0 24px 60px rgba(0,0,0,.22);border:1px solid #e7e2d8;position:relative;">
          <button type="button" id="mv-srv-close" aria-label="Cerrar" style="position:absolute;top:12px;right:14px;background:none;border:none;font-size:1.4rem;cursor:pointer;color:#111;">&times;</button>
          <h3 id="mv-srv-title" style="font-family:Georgia,serif;font-size:1.15rem;margin:0 0 12px;color:#111;"></h3>
          <div id="mv-srv-body" style="font-size:.86rem;"></div>
        </div>`;
      document.body.appendChild(overlay);
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target.id === "mv-srv-close") overlay.style.display = "none";
      });
    }
    overlay.querySelector("#mv-srv-title").textContent = info.titulo;
    overlay.querySelector("#mv-srv-body").innerHTML = info.html;
    overlay.style.display = "flex";
  }

  function unificarAnimacionesSubrayado() {
    if (!document.getElementById("mv-unified-hover-css")) {
      const style = document.createElement("style");
      style.id = "mv-unified-hover-css";
      style.textContent = `
        .mv-link-unificado {
          color: #57534e !important;
          text-decoration: none !important;
          border-bottom: none !important;
          background-image: none !important;
          transition: color .2s ease, transform .2s ease !important;
          cursor: pointer;
        }
        .mv-link-unificado::before,
        .mv-link-unificado::after {
          display: none !important;
          content: none !important;
          width: 0 !important;
          opacity: 0 !important;
        }
        .mv-link-unificado:hover,
        .mv-link-unificado:focus-visible {
          color: #111111 !important;
          text-decoration: none !important;
          border-bottom: none !important;
        }
        .mv-link-vertical { display: inline-block; }
        .mv-link-vertical:hover,
        .mv-link-vertical:focus-visible { transform: translateX(4px) !important; }
      `;
      document.head.appendChild(style);
    }

    const candidatos = document.querySelectorAll(
      "footer a, footer button, footer li, nav a, nav button, [class*='footer'] a, [class*='footer'] button, [class*='cat'] a, [class*='cat'] button, [class*='link']"
    );

    candidatos.forEach((el) => {
      if (el.closest("#mv-chat-panel, #mv-spot-drawer, #mv-servicio-modal")) return;
      if (el.querySelector("img, svg")) return;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 45) return;

      const enNavHorizontal = Boolean(el.closest("header nav"));
      const enFooter = Boolean(el.closest("footer, [class*='footer']"));
      const afterStyle = window.getComputedStyle(el, "::after");
      const tieneSubrayado =
        enFooter ||
        enNavHorizontal ||
        (afterStyle && afterStyle.content && afterStyle.content !== "none" && parseFloat(afterStyle.height) <= 4);

      if (tieneSubrayado) {
        el.classList.add("mv-link-unificado");
        if (!enNavHorizontal) el.classList.add("mv-link-vertical");
      }
    });
  }

  function protegerYAcomodarGema() {
    const todos = Array.from(document.querySelectorAll("div, button, aside, figure, a"));
    let gemaEl = null;
    let precioEl = null;

    for (const el of todos) {
      if (el.id === "mv-chat-launcher" || el.id === "mv-chat-panel") continue;
      const txt = (el.textContent || "").trim().toUpperCase();
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 20) continue;

      if (txt.includes("GEMA INTERACTIVA") && r.width <= 280 && r.height <= 280) {
        if (!gemaEl || r.width * r.height < gemaEl.getBoundingClientRect().width * gemaEl.getBoundingClientRect().height) {
          gemaEl = el;
        }
      } else if ((txt.includes("MXN") || txt.includes("COLLAR LUNA")) && r.width <= 380 && r.height <= 95 && r.right > window.innerWidth * 0.55) {
        if (!precioEl || r.width * r.height < precioEl.getBoundingClientRect().width * precioEl.getBoundingClientRect().height) {
          precioEl = el;
        }
      }
    }

    if (gemaEl && !gemaEl.dataset.mvDragGuard) {
      gemaEl.dataset.mvDragGuard = "1";
      gemaEl.style.touchAction = "none";

      gemaEl.addEventListener("pointerdown", (ev) => {
        const startX = ev.clientX;
        const startY = ev.clientY;
        let arrastro = false;

        const onMove = (mEv) => {
          if (Math.hypot(mEv.clientX - startX, mEv.clientY - startY) > 4) {
            arrastro = true;
          }
        };

        const onUp = (uEv) => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          const soltoFuera = !gemaEl.contains(uEv.target);
          if (arrastro || soltoFuera) {
            const evitarClickFondo = (cEv) => {
              if (!gemaEl.contains(cEv.target)) {
                cEv.preventDefault();
                cEv.stopPropagation();
                cEv.stopImmediatePropagation();
              }
            };
            window.addEventListener("click", evitarClickFondo, { capture: true, once: true });
            setTimeout(() => window.removeEventListener("click", evitarClickFondo, { capture: true }), 250);
          }
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }

    if (window.innerWidth >= 769) {
      if (precioEl) {
        precioEl.style.bottom = "22px";
        precioEl.style.right = "28px";
        precioEl.style.zIndex = "24";
      }
      if (gemaEl) {
        const altoPrecio = precioEl ? Math.ceil(precioEl.getBoundingClientRect().height) : 44;
        gemaEl.style.bottom = (altoPrecio + 38) + "px";
        gemaEl.style.right = "28px";
        gemaEl.style.zIndex = "25";
      }
    } else {
      if (precioEl) { precioEl.style.bottom = ""; precioEl.style.right = ""; }
      if (gemaEl) { gemaEl.style.bottom = ""; gemaEl.style.right = ""; }
    }
  }

  function initUX() {
    if (!esVitrina()) return;
    unificarAnimacionesSubrayado();
    protegerYAcomodarGema();

    document.addEventListener("click", (ev) => {
      const target = ev.target.closest("a, button, li, span, p");
      if (!target || target.closest("#mv-servicio-modal, #mv-chat-panel, #mv-spot-drawer")) return;
      const t = norm(target.textContent);
      if (t.includes("guia de tallas")) { ev.preventDefault(); abrirModalServicio("tallas"); }
      else if (t.includes("cuidado de plata")) { ev.preventDefault(); abrirModalServicio("cuidado"); }
      else if (t.includes("puntos de entrega")) { ev.preventDefault(); abrirModalServicio("entregas"); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initUX, 450));
  } else {
    setTimeout(initUX, 450);
  }
  setTimeout(protegerYAcomodarGema, 1300);
  window.addEventListener("resize", protegerYAcomodarGema);
})();

(function () {
  function espaciarFilasCarrito() {
    if (!document.getElementById("mv-carrito-gap-css")) {
      const style = document.createElement("style");
      style.id = "mv-carrito-gap-css";
      style.textContent = `
        .mv-cart-row-fix {
          gap: 18px !important;
          column-gap: 18px !important;
        }
        .mv-cart-row-fix > img {
          margin-right: 4px !important;
          flex-shrink: 0 !important;
        }
      `;
      document.head.appendChild(style);
    }

    document.querySelectorAll("div, article, li").forEach((el) => {
      if (el.closest("#mv-spot-drawer, #mv-chat-panel, header, footer")) return;
      const img = el.querySelector(":scope > img");
      if (!img) return;
      const txt = el.textContent || "";
      if (/eliminar/i.test(txt) && /\$/.test(txt)) {
        el.classList.add("mv-cart-row-fix");
      }
    });
  }

  const obsCarrito = new MutationObserver(espaciarFilasCarrito);
  obsCarrito.observe(document.body, { childList: true, subtree: true });
  setTimeout(espaciarFilasCarrito, 400);
})();
