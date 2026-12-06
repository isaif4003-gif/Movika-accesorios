(function () {
  "use strict";

  const STORAGE_SESION = "movika_vitrina_sesion_v1";
  const STORAGE_CUENTAS = "movika_vitrina_cuentas_v1";
  const WA_ATELIER = "525531190259";

  const PREGUNTAS_SEGURIDAD = [
    "¿Cuál es el nombre de tu primera mascota?",
    "¿Cuál es tu color favorito?",
    "¿En qué ciudad naciste?",
    "¿Cuál es el segundo nombre de tu mamá?",
    "¿Cuál es tu comida favorita?"
  ];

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

  function leerSesionActual() {
    try {
      const sesion = JSON.parse(localStorage.getItem(STORAGE_SESION) || "null");
      if (!sesion || !sesion.identificador) return null;
      const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "{}");
      if (cuentas && typeof cuentas === "object" && !Array.isArray(cuentas) && cuentas[sesion.identificador]) {
        return cuentas[sesion.identificador];
      }
      return sesion;
    } catch (_) {
      return null;
    }
  }

  function guardarSesionGlobal(cuenta) {
    try {
      const tel = ultimos10(cuenta.whatsapp || cuenta.identificador);
      const obj = {
        identificador: tel,
        whatsapp: tel,
        nombre: cuenta.nombre,
        pin: cuenta.pin || "",
        pregunta: cuenta.pregunta || "",
        respuestaNorm: cuenta.respuestaNorm || "",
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

  function cerrarSesionGlobal() {
    try {
      localStorage.removeItem(STORAGE_SESION);
      const btnCuenta = document.getElementById("pd-nav-cuenta");
      if (btnCuenta) btnCuenta.textContent = "Iniciar sesión";
    } catch (_) {}
  }

  function inyectarEstilosRastreo() {
    const prev = document.getElementById("mv-track-page-css");
    if (prev) prev.remove();

    const style = document.createElement("style");
    style.id = "mv-track-page-css";
    style.textContent = `
      .mv-track-nav-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        background: transparent;
        color: #525252;
        border: none;
        border-left: 1px solid #e5e5e5;
        border-bottom: 2px solid transparent;
        border-radius: 0;
        padding: 8px 4px 8px 16px;
        margin-left: 6px;
        font-family: inherit;
        font-size: 0.8rem;
        font-weight: 500;
        letter-spacing: 0.04em;
        cursor: pointer;
        white-space: nowrap;
        transition: color 0.2s ease, border-bottom-color 0.2s ease;
      }
      .mv-track-nav-dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #0abab5;
        flex-shrink: 0;
      }
      .mv-track-nav-btn:hover {
        color: #111111;
      }
      .mv-track-nav-btn.activa {
        color: #111111;
        font-weight: 700;
        border-bottom-color: #111111;
      }

      #vit-rastreo-view {
        background: #ffffff;
        color: #111111;
      }
      #vit-rastreo-view .pd-subview-inner {
        max-width: 1140px;
      }

      .mv-tr-split {
        display: grid;
        grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
        gap: 32px;
        align-items: stretch;
      }

      .mv-tr-panel-form {
        background: #ffffff;
        border: 1px solid #e5e5e5;
        padding: 36px 38px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .mv-tr-panel-info {
        background: #fafafa;
        border: 1px solid #e5e5e5;
        border-top: 2px solid #111111;
        padding: 36px 34px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 24px;
      }

      .mv-tr-kicker-aqua {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: #0e8a86;
        margin-bottom: 8px;
      }

      .mv-tr-panel-heading {
        font-family: var(--fuente-serif, Georgia, serif);
        font-size: 1.55rem;
        font-weight: 400;
        letter-spacing: 0.02em;
        color: #111111;
        margin: 0 0 10px;
      }

      .mv-tr-panel-sub {
        font-size: 0.86rem;
        color: #525252;
        line-height: 1.6;
        margin: 0 0 24px;
      }

      .mv-tr-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        background: #faf9f6;
        border: 1px solid #e2dcd0;
        margin-bottom: 24px;
      }

      .mv-tr-tab {
        padding: 12px 14px;
        background: transparent;
        color: #78716c;
        border: none;
        border-bottom: 2px solid transparent;
        border-radius: 0;
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 600;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        cursor: pointer;
        transition: background 0.18s ease, color 0.18s ease, border-bottom-color 0.18s ease;
      }
      .mv-tr-tab:hover {
        color: #1c1917;
        background: #f5f2eb;
      }
      .mv-tr-tab.activo {
        background: #ffffff;
        color: #1c1917;
        font-weight: 700;
        border-bottom-color: #0abab5;
      }

      .mv-tr-field {
        margin-bottom: 18px;
      }
      .mv-tr-label {
        display: block;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.13em;
        text-transform: uppercase;
        color: #262626;
        margin-bottom: 7px;
      }
      .mv-tr-input,
      .mv-tr-select {
        width: 100%;
        box-sizing: border-box;
        background: #ffffff !important;
        color: #111111 !important;
        border: 1px solid #d4d4d4 !important;
        border-radius: 0 !important;
        padding: 12px 14px !important;
        font-family: inherit;
        font-size: 0.9rem;
        outline: none;
        box-shadow: none !important;
        transition: border-color 0.18s ease;
      }
      .mv-tr-input::placeholder {
        color: #a3a3a3;
      }
      .mv-tr-input:focus,
      .mv-tr-select:focus {
        border-color: #111111 !important;
      }

      .mv-pass-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .mv-pass-wrap .mv-tr-input {
        padding-right: 76px !important;
      }
      .mv-pass-toggle {
        position: absolute;
        right: 12px;
        background: none;
        border: none;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #525252;
        cursor: pointer;
      }
      .mv-pass-toggle:hover {
        color: #111111;
      }

      .mv-tr-submit {
        width: 100%;
        padding: 14px 18px;
        background: #f4f0e8;
        color: #1c1917;
        border: 1px solid #cfc6b6;
        border-radius: 0;
        font-family: inherit;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        cursor: pointer;
        margin-top: 6px;
        transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
      }
      .mv-tr-submit:hover:not(:disabled) {
        background: #1c1917;
        border-color: #1c1917;
        color: #ffffff;
      }
      .mv-tr-submit:disabled {
        opacity: 0.55;
        cursor: wait;
      }

      .mv-tr-error {
        background: #fef2f2;
        border: 1px solid #fecaca;
        border-left: 3px solid #b91c1c;
        color: #991b1b;
        padding: 10px 12px;
        font-size: 0.82rem;
        margin: 0 0 14px;
      }

      .mv-sec-question-box {
        background: #fafafa;
        border: 1px solid #e5e5e5;
        border-left: 3px solid #0abab5;
        padding: 14px 16px;
        margin-bottom: 18px;
        font-size: 0.88rem;
        color: #111111;
      }

      .mv-link-btn {
        background: none;
        border: none;
        padding: 0;
        font-size: 0.8rem;
        color: #525252;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
      }
      .mv-link-btn:hover {
        color: #111111;
      }

      .mv-tr-steps {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 16px;
      }
      .mv-tr-step-item {
        display: grid;
        grid-template-columns: 32px 1fr;
        gap: 12px;
        align-items: start;
        padding-bottom: 14px;
        border-bottom: 1px solid #ececec;
      }
      .mv-tr-step-item:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }
      .mv-tr-step-num {
        font-family: var(--fuente-serif, Georgia, serif);
        font-size: 0.95rem;
        color: #0e8a86;
        font-weight: 600;
        padding-top: 1px;
      }
      .mv-tr-step-title {
        display: block;
        font-size: 0.84rem;
        font-weight: 700;
        color: #111111;
        margin-bottom: 2px;
      }
      .mv-tr-step-desc {
        font-size: 0.8rem;
        color: #525252;
        line-height: 1.5;
      }

      .mv-tr-concierge-box {
        background: #ffffff;
        border: 1px solid #e5e5e5;
        padding: 18px 20px;
      }

      .mv-track-layout {
        display: grid;
        grid-template-columns: 340px minmax(0, 1fr);
        gap: 32px;
        align-items: start;
      }
      .mv-track-profile-box {
        background: #fafafa;
        border: 1px solid #e5e5e5;
        border-top: 2px solid #111111;
        padding: 28px 24px;
      }
      .mv-track-order-card {
        background: #ffffff;
        border: 1px solid #e5e5e5;
        padding: 26px 28px;
        margin-bottom: 18px;
      }
      .mv-track-badge {
        display: inline-block;
        padding: 5px 12px;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        background: #f0fdfa;
        color: #0e8a86;
        border: 1px solid #bce3df;
      }

      @media (max-width: 900px) {
        .mv-tr-split,
        .mv-track-layout {
          grid-template-columns: 1fr;
        }
        .mv-tr-panel-form,
        .mv-tr-panel-info {
          padding: 24px 20px;
        }
        .mv-track-nav-btn {
          border-left: none;
          padding-left: 4px;
          margin-left: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function calcularProgreso(estado) {
    const e = String(estado || "").toLowerCase();
    if (/entregad|completad/.test(e)) return 4;
    if (/listo|camino|enviad/.test(e)) return 3;
    if (/proces|prepar|confirm/.test(e)) return 2;
    return 1;
  }

  function ocultarVistaRastreo() {
    const view = document.getElementById("vit-rastreo-view");
    if (view) view.hidden = true;
    const navBtn = document.getElementById("mv-track-nav-btn");
    if (navBtn) navBtn.classList.remove("activa");
  }

  function obtenerOCrearVistaRastreo() {
    inyectarEstilosRastreo();
    let view = document.getElementById("vit-rastreo-view");
    if (view) return view;

    const cuentaView = document.getElementById("vit-cuenta-view");
    const homeView = document.getElementById("vit-home-view");
    const padre =
      (cuentaView && cuentaView.parentElement) ||
      (homeView && homeView.parentElement) ||
      document.getElementById("contenido") ||
      document.body;

    view = document.createElement("section");
    view.id = "vit-rastreo-view";
    view.className = "pd-subview";
    view.hidden = true;

    const footer = padre.querySelector(".pd-footer, footer");
    if (cuentaView && cuentaView.parentElement === padre) {
      cuentaView.insertAdjacentElement("afterend", view);
    } else if (footer) {
      padre.insertBefore(view, footer);
    } else {
      padre.appendChild(view);
    }

    return view;
  }

  function bloqueColumnaDerechaEditorial() {
    return `
      <aside class="mv-tr-panel-info" aria-label="Guía de seguimiento Movika">
        <div>
          <span class="mv-tr-kicker-aqua">
            <span class="mv-track-nav-dot"></span>
            ATELIER MOVIKA · PLATA LEY 925
          </span>
          <h3 class="mv-tr-panel-heading" style="font-size:1.3rem;">Tu pedido paso a paso</h3>
          <p style="font-size:0.83rem;color:#525252;line-height:1.55;margin:0 0 20px;">
            Cada pieza se prepara y verifica artesanalmente antes de tu entrega. Con tu cuenta puedes consultar tu avance en cualquier momento.
          </p>

          <ul class="mv-tr-steps">
            <li class="mv-tr-step-item">
              <span class="mv-tr-step-num">01</span>
              <div>
                <span class="mv-tr-step-title">Solicitud recibida</span>
                <span class="mv-tr-step-desc">Registramos tu apartado con tu número de WhatsApp y confirmamos existencias.</span>
              </div>
            </li>
            <li class="mv-tr-step-item">
              <span class="mv-tr-step-num">02</span>
              <div>
                <span class="mv-tr-step-title">Preparación en atelier</span>
                <span class="mv-tr-step-desc">Verificamos talla, brillo de Plata 925, bolsa de regalo y nota personalizada.</span>
              </div>
            </li>
            <li class="mv-tr-step-item">
              <span class="mv-tr-step-num">03</span>
              <div>
                <span class="mv-tr-step-title">Listo para entrega</span>
                <span class="mv-tr-step-desc">Coordinamos punto de encuentro seguro en CDMX y Área Metropolitana.</span>
              </div>
            </li>
            <li class="mv-tr-step-item">
              <span class="mv-tr-step-num">04</span>
              <div>
                <span class="mv-tr-step-title">Entregado y comprobante PDF</span>
                <span class="mv-tr-step-desc">Descarga tu comprobante digital de compra directamente desde tu historial.</span>
              </div>
            </li>
          </ul>
        </div>

        <div class="mv-tr-concierge-box">
          <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#737373;margin-bottom:5px;">
            ATENCIÓN PERSONALIZADA
          </div>
          <p style="font-size:0.82rem;color:#262626;line-height:1.5;margin:0 0 12px;">
            ¿Necesitas ajustar la talla, fecha o punto de encuentro de un pedido activo?
          </p>
          <a href="https://wa.me/${WA_ATELIER}?text=${encodeURIComponent("Hola Movika Accesorios, me gustaría consultar información sobre mi pedido.")}"
             target="_blank" rel="noopener"
             class="pd-btn-light"
             style="display:inline-flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;text-decoration:none;font-size:0.73rem;">
            ESCRIBIR AL ATELIER POR WHATSAPP &nearr;
          </a>
        </div>
      </aside>
    `;
  }

  async function cargarPedidosEnVista(contenedorLista, sesion) {
    const tel10 = ultimos10(sesion.whatsapp || sesion.identificador);
    contenedorLista.innerHTML = `<div class="mv-track-order-card"><p style="font-size:.86rem;color:#525252;margin:0;">Consultando tu historial y estado de pedidos...</p></div>`;

    try {
      if (!window.clienteSupabase) throw new Error("Sin conexión");
      const { data, error } = await window.clienteSupabase.rpc("rastrear_pedidos_cliente", {
        p_whatsapp: tel10
      });
      if (error) throw error;

      const lista = Array.isArray(data) ? data : [];
      if (!lista.length) {
        contenedorLista.innerHTML = `
          <div class="mv-track-order-card">
            <span class="mv-tr-kicker-aqua"><span class="mv-track-nav-dot"></span>HISTORIAL VACÍO</span>
            <h3 style="font-family:var(--fuente-serif, Georgia, serif);font-size:1.35rem;font-weight:400;margin:0 0 10px;color:#111111;">Aún no tienes pedidos registrados</h3>
            <p style="margin:0 0 20px;font-size:.87rem;color:#525252;line-height:1.6;">
              Cuando realices una solicitud desde tu carrito con tu número <strong>${esc(tel10)}</strong>, aquí podrás seguir cada etapa de preparación y descargar tu comprobante en PDF.
            </p>
            <button type="button" class="pd-btn-solid" style="border-color:#111111;" id="mv-track-explorar">EXPLORAR COLECCIÓN</button>
          </div>
        `;
        const btnExp = contenedorLista.querySelector("#mv-track-explorar");
        if (btnExp) {
          btnExp.addEventListener("click", () => {
            ocultarVistaRastreo();
            const catBtn = document.querySelector("[data-abrir-cat]");
            if (catBtn) catBtn.click();
          });
        }
        return;
      }

      contenedorLista.innerHTML = "";
      lista.forEach((item) => {
        const paso = calcularProgreso(item.estado);
        const fechaStr = item.fecha
          ? new Date(item.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" })
          : "";
        const card = document.createElement("article");
        card.className = "mv-track-order-card";
        card.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <span style="font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:#737373;">Folio de seguimiento</span>
              <h3 style="font-family:var(--fuente-serif, Georgia, serif);font-size:1.35rem;font-weight:400;margin:3px 0 0;color:#111111;">${esc(item.folio)}</h3>
            </div>
            <span class="mv-track-badge">${esc(item.estado)}</span>
          </div>

          ${fechaStr ? `<div style="font-size:.8rem;color:#737373;margin-top:6px;">Fecha de registro: ${esc(fechaStr)}</div>` : ""}

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:20px 0 10px;">
            <div style="height:4px;background:${paso >= 1 ? "#0abab5" : "#e5e5e5"};"></div>
            <div style="height:4px;background:${paso >= 2 ? "#0abab5" : "#e5e5e5"};"></div>
            <div style="height:4px;background:${paso >= 3 ? "#0abab5" : "#e5e5e5"};"></div>
            <div style="height:4px;background:${paso >= 4 ? "#0abab5" : "#e5e5e5"};"></div>
          </div>
          <div style="font-size:.73rem;color:#525252;display:flex;justify-content:space-between;margin-bottom:16px;">
            <span>1. Recibido</span>
            <span>2. Preparando</span>
            <span>3. Listo para entrega</span>
            <span>4. Entregado</span>
          </div>

          <div style="padding-top:14px;border-top:1px solid #ececec;font-size:.86rem;color:#262626;line-height:1.6;">
            <strong>Detalle de piezas:</strong> ${esc(item.detalles || "Piezas en Plata Ley 925")}
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:18px;">
            ${Number(item.total) > 0 ? `<strong style="font-size:1.05rem;color:#111111;">Total: $${Number(item.total).toLocaleString("es-MX")} MXN</strong>` : `<span></span>`}
            ${
              item.tipo === "pedido"
                ? `<button type="button" class="pd-btn-solid mv-dl-client-pdf" style="border-color:#111111;padding:10px 16px;font-size:.73rem;">DESCARGAR COMPROBANTE PDF</button>`
                : `<span style="font-size:.78rem;color:#737373;">En validación de disponibilidad por WhatsApp</span>`
            }
          </div>
        `;

        const btnPdf = card.querySelector(".mv-dl-client-pdf");
        if (btnPdf && typeof window.generarComprobanteMovikaPDF === "function") {
          btnPdf.addEventListener("click", () => {
            window.generarComprobanteMovikaPDF(item, { abrirWhatsapp: false });
          });
        }

        contenedorLista.appendChild(card);
      });
    } catch (_) {
      contenedorLista.innerHTML = `
        <div class="mv-track-order-card">
          <p style="margin:0;font-size:.86rem;color:#b91c1c;">No se pudo consultar tu historial en este momento. Intenta actualizar en unos segundos.</p>
        </div>
      `;
    }
  }

  function renderizarRecuperarPassword(view) {
    let telVerificado = "";
    let nombreCuenta = "";
    let preguntaCuenta = "";

    view.innerHTML = `
      <div class="pd-subview-inner">
        <div class="pd-subview-head">
          <div>
            <span class="pd-subview-kicker">RECUPERACIÓN AUTOMÁTICA 24/7</span>
            <h2 class="pd-subview-title">RESTABLECER CONTRASEÑA</h2>
          </div>
          <button type="button" class="pd-pill-btn" id="mv-rec-back-login">&larr; Volver a iniciar sesión</button>
        </div>

        <div class="mv-tr-split">
          <div class="mv-tr-panel-form">
            <div>
              <span class="mv-tr-kicker-aqua"><span class="mv-track-nav-dot"></span>VERIFICACIÓN DE SEGURIDAD</span>
              <h3 class="mv-tr-panel-heading">Recupera tu acceso al instante</h3>
              <p class="mv-tr-panel-sub">
                Ingresa tu WhatsApp registrado y responde la pregunta de seguridad que configuraste al crear tu cuenta.
              </p>

              <form id="mv-rec-step1" novalidate>
                <div class="mv-tr-field">
                  <label for="mv-rec-wa" class="mv-tr-label">Tu WhatsApp registrado (10 dígitos)</label>
                  <input id="mv-rec-wa" type="tel" inputmode="numeric" maxlength="15" class="mv-tr-input" placeholder="Ej. 5512345678" required />
                </div>
                <p id="mv-rec-err1" role="alert" hidden class="mv-tr-error"></p>
                <button type="submit" id="mv-rec-btn1" class="mv-tr-submit">
                  CONTINUAR CON MI PREGUNTA DE SEGURIDAD
                </button>
              </form>

              <form id="mv-rec-step2" novalidate hidden>
                <div class="mv-sec-question-box">
                  <div style="font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:#0e8a86;font-weight:700;margin-bottom:4px;" id="mv-rec-saludo"></div>
                  <strong id="mv-rec-pregunta-texto"></strong>
                </div>

                <div class="mv-tr-field">
                  <label for="mv-rec-resp" class="mv-tr-label">Tu respuesta secreta</label>
                  <input id="mv-rec-resp" type="text" class="mv-tr-input" placeholder="Escribe tu respuesta" required />
                </div>

                <div class="mv-tr-field">
                  <label for="mv-rec-newpass" class="mv-tr-label">Nueva contraseña</label>
                  <div class="mv-pass-wrap">
                    <input id="mv-rec-newpass" type="password" minlength="4" maxlength="40" class="mv-tr-input" placeholder="Mínimo 4 caracteres" required />
                    <button type="button" class="mv-pass-toggle" id="mv-rec-toggle">Mostrar</button>
                  </div>
                </div>

                <p id="mv-rec-err2" role="alert" hidden class="mv-tr-error"></p>

                <button type="submit" id="mv-rec-btn2" class="mv-tr-submit">
                  GUARDAR CONTRASEÑA Y ENTRAR
                </button>
              </form>
            </div>
          </div>

          ${bloqueColumnaDerechaEditorial()}
        </div>
      </div>
    `;

    view.querySelector("#mv-rec-back-login").addEventListener("click", () => {
      renderizarContenidoVistaRastreo(view);
    });

    const step1 = view.querySelector("#mv-rec-step1");
    const step2 = view.querySelector("#mv-rec-step2");
    const err1 = view.querySelector("#mv-rec-err1");
    const err2 = view.querySelector("#mv-rec-err2");
    const btn1 = view.querySelector("#mv-rec-btn1");
    const btn2 = view.querySelector("#mv-rec-btn2");
    const newPassInput = view.querySelector("#mv-rec-newpass");

    view.querySelector("#mv-rec-toggle").addEventListener("click", (e) => {
      const esPass = newPassInput.type === "password";
      newPassInput.type = esPass ? "text" : "password";
      e.target.textContent = esPass ? "Ocultar" : "Mostrar";
    });

    step1.addEventListener("submit", async (e) => {
      e.preventDefault();
      err1.hidden = true;
      const tel10 = ultimos10(view.querySelector("#mv-rec-wa").value);
      if (tel10.length !== 10) {
        err1.textContent = "Ingresa tu número de WhatsApp válido de 10 dígitos.";
        err1.hidden = false;
        return;
      }

      btn1.disabled = true;
      btn1.textContent = "Buscando cuenta...";
      try {
        if (window.clienteSupabase) {
          const { data, error } = await window.clienteSupabase.rpc("obtener_pregunta_cliente", {
            p_whatsapp: tel10
          });
          if (error) throw error;
          if (!data || data.ok === false) {
            err1.textContent = (data && data.error) || "No encontramos una cuenta con ese número.";
            err1.hidden = false;
            return;
          }
          telVerificado = tel10;
          nombreCuenta = data.nombre || "Cliente Movika";
          preguntaCuenta = data.pregunta;
        } else {
          const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "{}");
          const local = cuentas[tel10];
          if (!local || !local.pregunta) {
            err1.textContent = "No encontramos una pregunta de seguridad registrada para ese número.";
            err1.hidden = false;
            return;
          }
          telVerificado = tel10;
          nombreCuenta = local.nombre;
          preguntaCuenta = local.pregunta;
        }

        view.querySelector("#mv-rec-saludo").textContent = `Cuenta de ${nombreCuenta}`;
        view.querySelector("#mv-rec-pregunta-texto").textContent = preguntaCuenta;
        step1.hidden = true;
        step2.hidden = false;
        view.querySelector("#mv-rec-resp").focus();
      } catch (err) {
        err1.textContent = (err && err.message) || "No se pudo verificar el número en este momento.";
        err1.hidden = false;
      } finally {
        btn1.disabled = false;
        btn1.textContent = "CONTINUAR CON MI PREGUNTA DE SEGURIDAD";
      }
    });

    step2.addEventListener("submit", async (e) => {
      e.preventDefault();
      err2.hidden = true;
      const resp = (view.querySelector("#mv-rec-resp").value || "").trim();
      const nuevaPass = (newPassInput.value || "").trim();

      if (resp.length < 2) {
        err2.textContent = "Escribe tu respuesta secreta.";
        err2.hidden = false;
        return;
      }
      if (nuevaPass.length < 4) {
        err2.textContent = "La nueva contraseña debe tener al menos 4 caracteres.";
        err2.hidden = false;
        return;
      }

      btn2.disabled = true;
      btn2.textContent = "Actualizando contraseña...";
      try {
        if (window.clienteSupabase) {
          const { data, error } = await window.clienteSupabase.rpc("restablecer_password_cliente", {
            p_whatsapp: telVerificado,
            p_respuesta: resp,
            p_nueva_password: nuevaPass
          });
          if (error) throw error;
          if (!data || data.ok === false) {
            err2.textContent = (data && data.error) || "La respuesta secreta no coincide.";
            err2.hidden = false;
            return;
          }
          nombreCuenta = (data.cuenta && data.cuenta.nombre) || nombreCuenta;
        } else {
          const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "{}");
          const local = cuentas[telVerificado];
          if (!local || (local.respuestaNorm || "") !== resp.toLowerCase()) {
            err2.textContent = "La respuesta secreta no coincide.";
            err2.hidden = false;
            return;
          }
        }

        guardarSesionGlobal({
          nombre: nombreCuenta,
          whatsapp: telVerificado,
          pin: nuevaPass,
          pregunta: preguntaCuenta,
          respuestaNorm: resp.toLowerCase()
        });
        if (window.mvToast) {
          window.mvToast("Contraseña actualizada correctamente.");
        }
        renderizarContenidoVistaRastreo(view);
      } catch (err) {
        err2.textContent = (err && err.message) || "No se pudo actualizar la contraseña.";
        err2.hidden = false;
      } finally {
        btn2.disabled = false;
        btn2.textContent = "GUARDAR CONTRASEÑA Y ENTRAR";
      }
    });
  }

  function renderizarContenidoVistaRastreo(view) {
    const sesion = leerSesionActual();

    if (sesion && ultimos10(sesion.whatsapp || sesion.identificador).length === 10) {
      const tel10 = ultimos10(sesion.whatsapp || sesion.identificador);
      view.innerHTML = `
        <div class="pd-subview-inner">
          <div class="pd-subview-head">
            <div>
              <span class="pd-subview-kicker">HISTORIAL Y SEGUIMIENTO · MOVIKA</span>
              <h2 class="pd-subview-title">MIS PEDIDOS EN PLATA 925</h2>
            </div>
            <button type="button" class="pd-pill-btn" id="mv-track-back-home">&larr; Volver al inicio</button>
          </div>

          <div class="mv-track-layout">
            <aside class="mv-track-profile-box">
              <span class="mv-tr-kicker-aqua"><span class="mv-track-nav-dot"></span>SESIÓN VERIFICADA</span>
              <h3 style="font-family:var(--fuente-serif, Georgia, serif);font-size:1.4rem;font-weight:400;margin:4px 0 6px;color:#111111;">${esc(sesion.nombre)}</h3>
              <p style="font-size:.86rem;color:#525252;margin:0 0 22px;">WhatsApp: <strong style="color:#111111;">${esc(tel10)}</strong></p>
              <div style="display:grid;gap:10px;">
                <button type="button" class="pd-btn-solid" style="width:100%;border-color:#111111;" id="mv-track-refresh">ACTUALIZAR ESTADO</button>
                <button type="button" class="pd-btn-light" style="width:100%;" id="mv-track-logout">CERRAR SESIÓN</button>
              </div>
            </aside>
            <div id="mv-track-orders-container"></div>
          </div>
        </div>
      `;

      view.querySelector("#mv-track-back-home").addEventListener("click", () => {
        ocultarVistaRastreo();
        const logoInicio = document.getElementById("pd-logo-inicio") || document.querySelector("[data-ir-inicio]");
        if (logoInicio) logoInicio.click();
      });

      const listaEl = view.querySelector("#mv-track-orders-container");
      view.querySelector("#mv-track-refresh").addEventListener("click", () => {
        cargarPedidosEnVista(listaEl, sesion);
      });

      view.querySelector("#mv-track-logout").addEventListener("click", () => {
        cerrarSesionGlobal();
        renderizarContenidoVistaRastreo(view);
      });

      cargarPedidosEnVista(listaEl, sesion);
      return;
    }

    let modoRegistro = false;
    const opcionesPreguntas = PREGUNTAS_SEGURIDAD.map(
      (p) => `<option value="${esc(p)}">${esc(p)}</option>`
    ).join("");

    view.innerHTML = `
      <div class="pd-subview-inner">
        <div class="pd-subview-head">
          <div>
            <span class="pd-subview-kicker">ACCESO PRIVADO · SEGUIMIENTO DE COMPRAS</span>
            <h2 class="pd-subview-title">RASTREAR MI PEDIDO</h2>
          </div>
          <button type="button" class="pd-pill-btn" id="mv-track-back-home">&larr; Volver al inicio</button>
        </div>

        <div class="mv-tr-split">
          <div class="mv-tr-panel-form">
            <div>
              <span class="mv-tr-kicker-aqua"><span class="mv-track-nav-dot"></span>PORTAL DE CLIENTES</span>
              <h3 class="mv-tr-panel-heading" id="mv-tr-form-heading">Consulta el estado de tu compra</h3>
              <p class="mv-tr-panel-sub">
                Inicia sesión con tu <strong>WhatsApp</strong> y tu <strong>contraseña</strong> para revisar el progreso de tus piezas y descargar tus comprobantes en PDF.
              </p>

              <div class="mv-tr-tabs">
                <button type="button" class="mv-tr-tab activo" id="mv-tr-tab-login">Iniciar sesión</button>
                <button type="button" class="mv-tr-tab" id="mv-tr-tab-reg">Crear cuenta</button>
              </div>

              <form id="mv-tr-auth-form" novalidate>
                <div class="mv-tr-field" id="mv-tr-grupo-nombre" hidden>
                  <label for="mv-tr-nombre" class="mv-tr-label">Tu nombre completo</label>
                  <input id="mv-tr-nombre" type="text" class="mv-tr-input" placeholder="Ej. Sofía Hernández" />
                </div>

                <div class="mv-tr-field">
                  <label for="mv-tr-wa" class="mv-tr-label">WhatsApp (10 dígitos)</label>
                  <input id="mv-tr-wa" type="tel" inputmode="numeric" maxlength="15" class="mv-tr-input" placeholder="Ej. 5512345678" required />
                </div>

                <div class="mv-tr-field">
                  <label for="mv-tr-pass" class="mv-tr-label">Contraseña</label>
                  <div class="mv-pass-wrap">
                    <input id="mv-tr-pass" type="password" minlength="4" maxlength="40" class="mv-tr-input" placeholder="Tu contraseña" required />
                    <button type="button" class="mv-pass-toggle" id="mv-tr-toggle-pass">Mostrar</button>
                  </div>
                </div>

                <div id="mv-tr-grupo-seguridad" hidden>
                  <div class="mv-tr-field">
                    <label for="mv-tr-pregunta" class="mv-tr-label">Pregunta de seguridad (recuperación 24/7)</label>
                    <select id="mv-tr-pregunta" class="mv-tr-select">
                      ${opcionesPreguntas}
                    </select>
                  </div>
                  <div class="mv-tr-field">
                    <label for="mv-tr-respuesta" class="mv-tr-label">Tu respuesta secreta</label>
                    <input id="mv-tr-respuesta" type="text" class="mv-tr-input" placeholder="Ej. Max" />
                  </div>
                </div>

                <p id="mv-tr-error" role="alert" hidden class="mv-tr-error"></p>

                <button type="submit" id="mv-tr-submit" class="mv-tr-submit">
                  INICIAR SESIÓN Y VER MIS PEDIDOS
                </button>
              </form>
            </div>

            <div style="margin-top:20px;padding-top:16px;border-top:1px solid #f0f0f0;text-align:center;" id="mv-tr-forgot-wrap">
              <button type="button" class="mv-link-btn" id="mv-tr-forgot-btn">
                ¿Olvidaste tu contraseña? Restablécela aquí al instante
              </button>
            </div>
          </div>

          ${bloqueColumnaDerechaEditorial()}
        </div>
      </div>
    `;

    view.querySelector("#mv-track-back-home").addEventListener("click", () => {
      ocultarVistaRastreo();
      const logoInicio = document.getElementById("pd-logo-inicio") || document.querySelector("[data-ir-inicio]");
      if (logoInicio) logoInicio.click();
    });

    view.querySelector("#mv-tr-forgot-btn").addEventListener("click", () => {
      renderizarRecuperarPassword(view);
    });

    const tabLogin = view.querySelector("#mv-tr-tab-login");
    const tabReg = view.querySelector("#mv-tr-tab-reg");
    const headingForm = view.querySelector("#mv-tr-form-heading");
    const grupoNombre = view.querySelector("#mv-tr-grupo-nombre");
    const grupoSeguridad = view.querySelector("#mv-tr-grupo-seguridad");
    const forgotWrap = view.querySelector("#mv-tr-forgot-wrap");
    const submitBtn = view.querySelector("#mv-tr-submit");
    const errEl = view.querySelector("#mv-tr-error");
    const passInput = view.querySelector("#mv-tr-pass");
    const togglePass = view.querySelector("#mv-tr-toggle-pass");

    togglePass.addEventListener("click", () => {
      const esPass = passInput.type === "password";
      passInput.type = esPass ? "text" : "password";
      togglePass.textContent = esPass ? "Ocultar" : "Mostrar";
    });

    function setModo(esReg) {
      modoRegistro = esReg;
      tabLogin.classList.toggle("activo", !esReg);
      tabReg.classList.toggle("activo", esReg);
      headingForm.textContent = esReg ? "Crea tu cuenta personal Movika" : "Consulta el estado de tu compra";
      grupoNombre.hidden = !esReg;
      grupoSeguridad.hidden = !esReg;
      forgotWrap.hidden = esReg;
      submitBtn.textContent = esReg ? "CREAR CUENTA Y VER MIS PEDIDOS" : "INICIAR SESIÓN Y VER MIS PEDIDOS";
      errEl.hidden = true;
    }

    tabLogin.addEventListener("click", () => setModo(false));
    tabReg.addEventListener("click", () => setModo(true));

    view.querySelector("#mv-tr-auth-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.hidden = true;

      const nombre = (view.querySelector("#mv-tr-nombre").value || "").trim();
      const tel10 = ultimos10(view.querySelector("#mv-tr-wa").value);
      const pass = (passInput.value || "").trim();
      const pregunta = (view.querySelector("#mv-tr-pregunta").value || "").trim();
      const respuesta = (view.querySelector("#mv-tr-respuesta").value || "").trim();

      if (tel10.length !== 10) {
        errEl.textContent = "Ingresa tu WhatsApp válido de 10 dígitos.";
        errEl.hidden = false;
        return;
      }
      if (pass.length < 4) {
        errEl.textContent = "La contraseña debe tener al menos 4 caracteres.";
        errEl.hidden = false;
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = modoRegistro ? "Creando cuenta..." : "Verificando acceso...";

      try {
        if (modoRegistro) {
          if (nombre.length < 2) {
            errEl.textContent = "Escribe tu nombre completo para registrarte.";
            errEl.hidden = false;
            return;
          }
          if (respuesta.length < 2) {
            errEl.textContent = "Escribe tu respuesta secreta para poder recuperar tu cuenta si olvidas tu contraseña.";
            errEl.hidden = false;
            return;
          }
          if (window.clienteSupabase) {
            const { data, error } = await window.clienteSupabase.rpc("registrar_cuenta_cliente", {
              p_nombre: nombre,
              p_whatsapp: tel10,
              p_password: pass,
              p_pregunta: pregunta,
              p_respuesta: respuesta
            });
            if (error) throw error;
            if (data && data.ok === false) {
              errEl.textContent = data.error || "No se pudo crear la cuenta.";
              errEl.hidden = false;
              return;
            }
          }
          guardarSesionGlobal({
            nombre,
            whatsapp: tel10,
            pin: pass,
            pregunta,
            respuestaNorm: respuesta.toLowerCase()
          });
          renderizarContenidoVistaRastreo(view);
        } else {
          let nombreCuenta = "";
          if (window.clienteSupabase) {
            const { data, error } = await window.clienteSupabase.rpc("iniciar_sesion_cliente", {
              p_whatsapp: tel10,
              p_password: pass
            });
            if (error) throw error;
            if (data && data.ok === false) {
              errEl.textContent = data.error || "No se pudo iniciar sesión.";
              errEl.hidden = false;
              return;
            }
            nombreCuenta = (data && data.cuenta && data.cuenta.nombre) || "";
          } else {
            const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "{}");
            const local = cuentas[tel10];
            if (!local || local.pin !== pass) {
              errEl.textContent = "Número o contraseña incorrectos.";
              errEl.hidden = false;
              return;
            }
            nombreCuenta = local.nombre;
          }
          guardarSesionGlobal({ nombre: nombreCuenta || "Cliente Movika", whatsapp: tel10, pin: pass });
          renderizarContenidoVistaRastreo(view);
        }
      } catch (err) {
        errEl.textContent = (err && err.message) || "No se pudo conectar en este momento.";
        errEl.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = modoRegistro ? "CREAR CUENTA Y VER MIS PEDIDOS" : "INICIAR SESIÓN Y VER MIS PEDIDOS";
      }
    });
  }

  function abrirVistaRastreo(desdePopState) {
    if (!esVitrina()) return;
    const view = obtenerOCrearVistaRastreo();

    ["vit-home-view", "vit-catalog-view", "vit-pdp-view", "vit-deseos-view", "vit-carrito-view", "vit-cuenta-view"].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) el.hidden = true;
      }
    );

    document.querySelectorAll(".pd-cat-bar .activa, .pd-cat-bar .activo, [data-abrir-cat].activa").forEach((b) => {
      if (b.id !== "mv-track-nav-btn") b.classList.remove("activa", "activo");
    });

    const megaMenu = document.getElementById("pd-mega-menu");
    if (megaMenu) megaMenu.classList.remove("abierto");

    view.hidden = false;
    const navBtn = document.getElementById("mv-track-nav-btn");
    if (navBtn) navBtn.classList.add("activa");

    if (!desdePopState) {
      const base = window.location.pathname + window.location.search;
      window.history.pushState({ vistaVitrina: "rastreo" }, "", base + "#rastreo");
    }

    renderizarContenidoVistaRastreo(view);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.__mvAbrirVistaRastreo = abrirVistaRastreo;

  function montarBotonRastreo() {
    if (!esVitrina() || document.getElementById("mv-track-nav-btn")) return;
    inyectarEstilosRastreo();

    const btn = document.createElement("button");
    btn.id = "mv-track-nav-btn";
    btn.type = "button";
    btn.className = "mv-track-nav-btn";
    btn.innerHTML = '<span class="mv-track-nav-dot"></span><span>Rastrear pedido</span>';
    btn.addEventListener("click", () => abrirVistaRastreo(false));

    const barraCat = document.querySelector(".pd-cat-bar");
    if (barraCat) {
      barraCat.appendChild(btn);
      return;
    }

    const headerActions = document.querySelector("#pd-navbar .pd-nav-actions, #pd-navbar");
    if (headerActions) {
      headerActions.appendChild(btn);
    }
  }

  function initRastreo() {
    if (!esVitrina()) return;
    montarBotonRastreo();

    document.addEventListener(
      "click",
      (e) => {
        if (e.target.closest("#mv-track-nav-btn, #vit-rastreo-view")) return;
        const clicEnNavegacion = e.target.closest(
          "#pd-navbar button, #pd-navbar a, .pd-cat-bar button, .pd-cat-bar a, .pd-footer button, .pd-footer a, [data-ir-inicio], [data-abrir-cat], [data-abrir-pieza]"
        );
        if (clicEnNavegacion) {
          ocultarVistaRastreo();
        }
      },
      true
    );

    window.addEventListener("popstate", (e) => {
      if (e.state && e.state.vistaVitrina === "rastreo") {
        abrirVistaRastreo(true);
      } else {
        ocultarVistaRastreo();
      }
    });

    if (window.location.hash === "#rastreo") {
      setTimeout(() => abrirVistaRastreo(true), 250);
    }

    const obs = new MutationObserver(montarBotonRastreo);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initRastreo, 350));
  } else {
    setTimeout(initRastreo, 350);
  }
})();
