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
        <p style="margin:0;color:#44403c;"><strong>Cobertura de envíos:</strong> Realizamos entregas y envíos exclusivamente dentro del <strong>Área Metropolitana de la CDMX y Estado de México (Edomex)</strong>. Confirma tu zona al cerrar tu carrito por WhatsApp.</p>`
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

  function unificarAnimacionesFooterYMenuMovil() {
    if (!document.getElementById("mv-unified-hover-css")) {
      const style = document.createElement("style");
      style.id = "mv-unified-hover-css";
      style.textContent = `
        /* Unificar solo enlaces del footer sin tocar el menu de navegacion */
        .mv-footer-link {
          color: #57534e !important;
          text-decoration: none !important;
          border-bottom: none !important;
          background-image: none !important;
          display: inline-block;
          transition: color .22s ease, transform .22s ease !important;
          cursor: pointer;
        }
        .mv-footer-link::before,
        .mv-footer-link::after {
          display: none !important;
          content: none !important;
        }
        .mv-footer-link:hover,
        .mv-footer-link:focus-visible,
        .mv-footer-link:active {
          color: #111111 !important;
          transform: translateX(4px) !important;
        }

        /* Restaurar animaciones fluidas y tactiles en el menu de navegacion y movil */
        header nav a,
        header nav button,
        .pd-cat-bar a,
        .pd-cat-bar button,
        .pd-cat-link,
        [class*="mobile-menu"] a,
        [class*="mobile-menu"] button,
        [class*="drawer"] nav a,
        [class*="drawer"] nav button {
          position: relative;
          transition: color .25s ease, transform .22s cubic-bezier(.22, 1, .36, 1), opacity .2s ease, background-color .22s ease !important;
        }

        header nav a::after,
        header nav button::after,
        .pd-cat-bar .pd-cat-link::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -2px;
          width: 100%;
          height: 1.5px;
          background-color: #111111;
          transform: scaleX(0);
          transform-origin: right center;
          transition: transform .28s cubic-bezier(.22, 1, .36, 1);
        }

        header nav a:hover::after,
        header nav button:hover::after,
        header nav a:focus-visible::after,
        header nav button:focus-visible::after,
        header nav a:active::after,
        header nav button:active::after,
        .pd-cat-bar .pd-cat-link:hover::after,
        .pd-cat-bar .pd-cat-link:active::after,
        .pd-cat-bar .pd-cat-link.activa::after {
          transform: scaleX(1);
          transform-origin: left center;
        }

        @media (max-width: 768px) {
          header nav a:active,
          header nav button:active,
          .pd-cat-bar button:active,
          .pd-cat-link:active,
          [class*="mobile-menu"] a:active,
          [class*="mobile-menu"] button:active {
            transform: scale(0.96) translateY(1px) !important;
            opacity: 0.78 !important;
          }

          @keyframes mvMenuItemFadeSlide {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .pd-cat-bar .pd-cat-link,
          header nav a,
          header nav button {
            animation: mvMenuItemFadeSlide .38s cubic-bezier(.22, 1, .36, 1) both;
          }
          .pd-cat-bar .pd-cat-link:nth-child(2) { animation-delay: .04s; }
          .pd-cat-bar .pd-cat-link:nth-child(3) { animation-delay: .08s; }
          .pd-cat-bar .pd-cat-link:nth-child(4) { animation-delay: .12s; }
          .pd-cat-bar .pd-cat-link:nth-child(5) { animation-delay: .16s; }
          .pd-cat-bar .pd-cat-link:nth-child(6) { animation-delay: .20s; }
          .pd-cat-bar .pd-cat-link:nth-child(7) { animation-delay: .24s; }
        }
      `;
      document.head.appendChild(style);
    }

    document.querySelectorAll("footer a, footer button, footer li, [class*='footer'] a, [class*='footer'] button").forEach((el) => {
      if (el.closest("#mv-chat-panel, #mv-spot-drawer, #mv-servicio-modal")) return;
      if (el.querySelector("img, svg")) return;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 45) return;
      el.classList.add("mv-footer-link");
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
          if (Math.hypot(mEv.clientX - startX, mEv.clientY - startY) > 4) arrastro = true;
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


  function activarAnimacionesImagenesMovil() {
    if (!document.getElementById("mv-mobile-media-anim-css")) {
      const style = document.createElement("style");
      style.id = "mv-mobile-media-anim-css";
      style.textContent = `
        @media (max-width: 900px) {
          .pd-stage {
            overflow: hidden !important;
          }
          .pd-split-media,
          .pd-campaign-banner {
            overflow: hidden !important;
          }
          .pd-split-media img,
          .pd-campaign-banner img {
            transform: scale(1.07);
            transition: transform 750ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease !important;
            will-change: transform;
          }
          .pd-split-media.mv-visible img,
          .pd-campaign-banner.mv-visible img {
            transform: scale(1);
          }
          .pd-card.mv-card-activa {
            transform: translateY(-3px);
            border-color: #111111;
            box-shadow: 0 14px 28px rgba(0, 0, 0, 0.08);
          }
          .pd-card.mv-card-activa .pd-card-media img.pd-img-alt,
          .pd-card:active .pd-card-media img.pd-img-alt {
            opacity: 1 !important;
            transform: scale(1.05) !important;
          }
          .pd-card.mv-card-activa .pd-card-media img.pd-img-main,
          .pd-card:active .pd-card-media img.pd-img-main {
            transform: scale(1.05) !important;
          }
          .pd-card.mv-card-activa .pd-card-hover-hint {
            opacity: 1 !important;
            transform: translateY(0) !important;
          }
        }
      `;
      document.head.appendChild(style);
    }

    if (window.innerWidth > 900 || typeof IntersectionObserver === "undefined") return;

    const obsBloques = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) en.target.classList.add("mv-visible");
        });
      },
      { threshold: 0.18 }
    );

    const obsTarjetas = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          en.target.classList.toggle("mv-card-activa", en.isIntersecting);
        });
      },
      { rootMargin: "-26% 0px -26% 0px", threshold: 0.25 }
    );

    const observarNuevos = () => {
      document.querySelectorAll(".pd-split-media, .pd-campaign-banner").forEach((el) => {
        if (!el.dataset.mvObs) {
          el.dataset.mvObs = "1";
          obsBloques.observe(el);
        }
      });
      document.querySelectorAll(".pd-card").forEach((card) => {
        if (!card.dataset.mvCardObs) {
          card.dataset.mvCardObs = "1";
          obsTarjetas.observe(card);
        }
      });
    };

    observarNuevos();
    const mut = new MutationObserver(observarNuevos);
    mut.observe(document.body, { childList: true, subtree: true });
  }

  function initUX() {
    if (!esVitrina()) return;
    unificarAnimacionesFooterYMenuMovil();
    protegerYAcomodarGema();
    espaciarFilasCarrito();
    activarAnimacionesImagenesMovil();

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
    document.addEventListener("DOMContentLoaded", () => setTimeout(initUX, 350));
  } else {
    setTimeout(initUX, 350);
  }
  const obsCarrito = new MutationObserver(() => {
    if (esVitrina()) espaciarFilasCarrito();
  });
  obsCarrito.observe(document.body, { childList: true, subtree: true });
  setTimeout(protegerYAcomodarGema, 1300);
  window.addEventListener("resize", protegerYAcomodarGema);
})();
