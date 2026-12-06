(function () {
  "use strict";

  const STORAGE_SESION = "movika_vitrina_sesion_v1";
  const STORAGE_CUENTAS = "movika_vitrina_cuentas_v1";
  const WA_FALLBACK = "525531190259";

  function esVitrina() {
    return new URLSearchParams(window.location.search).has("vitrina") ||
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
        deseos: Array.isArray(cuenta.deseos) ? cuenta.deseos : [],
        carrito: Array.isArray(cuenta.carrito) ? cuenta.carrito : []
      };
      localStorage.setItem(STORAGE_SESION, JSON.stringify(obj));
      const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "{}");
      if (cuentas && typeof cuentas === "object" && !Array.isArray(cuentas)) {
        cuentas[tel] = obj;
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
    if (document.getElementById("mv-track-page-css")) return;
    const style = document.createElement("style");
    style.id = "mv-track-page-css";
    style.textContent = `
      .mv-track-nav-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        background: transparent;
        color: #57534e;
        border: none;
        border-left: 1px solid #e2dcd0;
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
      }
      .mv-track-layout {
        display: grid;
        grid-template-columns: 320px minmax(0, 1fr);
        gap: 28px;
        align-items: start;
      }
      .mv-track-profile-box {
        background: #faf9f6;
        border: 1px solid #e6e1d6;
        border-radius: 2px;
        padding: 24px 22px;
      }
      .mv-track-order-card {
        background: #ffffff;
        border: 1px solid #e6e1d6;
        border-radius: 2px;
        padding: 22px;
        margin-bottom: 16px;
      }
      .mv-track-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: .72rem;
        font-weight: 700;
        letter-spacing: .04em;
        background: #eef6f5;
        color: #0e8a86;
        border: 1px solid #bfe3df;
      }
      .mv-pass-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .mv-pass-wrap input {
        padding-right: 72px !important;
      }
      .mv-pass-toggle {
        position: absolute;
        right: 10px;
        background: none;
        border: none;
        font-size: .72rem;
        font-weight: 600;
        color: #57534e;
        cursor: pointer;
      }
      @media (max-width: 860px) {
        .mv-track-layout {
          grid-template-columns: 1fr;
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
    const padre = (cuentaView && cuentaView.parentElement) || (homeView && homeView.parentElement) || document.getElementById("contenido") || document.body;

    view = document.createElement("section");
    view.id = "vit-rastreo-view";
    view.className = "pd-subview";
    view.hidden = true;

    // Insertar ANTES del footer (.pd-footer) para mantener el orden natural de la pagina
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

  async function cargarPedidosEnVista(contenedorLista, sesion) {
    const tel10 = ultimos10(sesion.whatsapp || sesion.identificador);
    contenedorLista.innerHTML = `<p style="font-size:.86rem;color:#78716c;">Consultando tu historial y estado de pedidos...</p>`;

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
            <h3 style="font-family:var(--fuente-serif, Georgia, serif);font-size:1.25rem;font-weight:400;margin:0 0 8px;">Aún no tienes pedidos registrados</h3>
            <p style="margin:0 0 18px;font-size:.86rem;color:#57534e;line-height:1.6;">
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
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <span style="font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:#78716c;">Folio de seguimiento</span>
              <h3 style="font-family:var(--fuente-serif, Georgia, serif);font-size:1.3rem;font-weight:400;margin:2px 0 0;color:#1c1917;">${esc(item.folio)}</h3>
            </div>
            <span class="mv-track-badge">${esc(item.estado)}</span>
          </div>

          ${fechaStr ? `<div style="font-size:.78rem;color:#78716c;margin-top:6px;">Fecha: ${esc(fechaStr)}</div>` : ""}

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:16px 0 8px;">
            <div style="height:4px;background:${paso >= 1 ? "#0abab5" : "#e2dcd0"};"></div>
            <div style="height:4px;background:${paso >= 2 ? "#0abab5" : "#e2dcd0"};"></div>
            <div style="height:4px;background:${paso >= 3 ? "#0abab5" : "#e2dcd0"};"></div>
            <div style="height:4px;background:${paso >= 4 ? "#0abab5" : "#e2dcd0"};"></div>
          </div>
          <div style="font-size:.72rem;color:#57534e;display:flex;justify-content:space-between;margin-bottom:14px;">
            <span>1. Recibido</span>
            <span>2. Preparando</span>
            <span>3. Listo para entrega</span>
            <span>4. Entregado</span>
          </div>

          <div style="padding-top:12px;border-top:1px solid #ece7dd;font-size:.85rem;color:#292524;line-height:1.55;">
            <strong>Detalle:</strong> ${esc(item.detalles || "Piezas en Plata Ley 925")}
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px;">
            ${Number(item.total) > 0 ? `<strong style="font-size:1rem;color:#111111;">Total: $${Number(item.total).toLocaleString("es-MX")} MXN</strong>` : `<span></span>`}
            ${
              item.tipo === "pedido"
                ? `<button type="button" class="pd-btn-solid mv-dl-client-pdf" style="border-color:#111111;padding:9px 14px;font-size:.73rem;">DESCARGAR COMPROBANTE PDF</button>`
                : `<span style="font-size:.76rem;color:#78716c;">En validación de disponibilidad por WhatsApp</span>`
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
          <p style="margin:0;font-size:.85rem;color:#b91c1c;">No se pudo consultar tu historial en este momento. Intenta actualizar en unos segundos.</p>
        </div>
      `;
    }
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
              <span style="font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:#78716c;">Sesión verificada</span>
              <h3 style="font-family:var(--fuente-serif, Georgia, serif);font-size:1.3rem;font-weight:400;margin:6px 0 4px;">${esc(sesion.nombre)}</h3>
              <p style="font-size:.84rem;color:#57534e;margin:0 0 18px;">WhatsApp: <strong>${esc(tel10)}</strong></p>
              <div style="display:grid;gap:9px;">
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
    view.innerHTML = `
      <div class="pd-subview-inner">
        <div class="pd-subview-head">
          <div>
            <span class="pd-subview-kicker">ACCESO PRIVADO · SEGUIMIENTO DE COMPRAS</span>
            <h2 class="pd-subview-title">RASTREAR MI PEDIDO</h2>
          </div>
          <button type="button" class="pd-pill-btn" id="mv-track-back-home">&larr; Volver al inicio</button>
        </div>

        <div class="pd-account-card">
          <p style="font-size:.85rem;color:#57534e;line-height:1.55;margin:0 0 16px;">
            Inicia sesión con tu <strong>WhatsApp</strong> y tu <strong>contraseña</strong> para consultar el estado de tus pedidos y descargar tus comprobantes en PDF. Si es tu primera vez, crea tu cuenta aquí mismo.
          </p>

          <div class="pd-account-tabs">
            <button type="button" class="pd-pill-btn activo" id="mv-tr-tab-login">Iniciar sesión</button>
            <button type="button" class="pd-pill-btn" id="mv-tr-tab-reg">Crear cuenta</button>
          </div>

          <form id="mv-tr-auth-form" class="formulario" novalidate>
            <div class="grupo" id="mv-tr-grupo-nombre" hidden>
              <label for="mv-tr-nombre" class="etiqueta">Tu nombre completo</label>
              <input id="mv-tr-nombre" type="text" class="campo" placeholder="Ej. Sofía Hernández" />
            </div>

            <div class="grupo">
              <label for="mv-tr-wa" class="etiqueta">WhatsApp (10 dígitos)</label>
              <input id="mv-tr-wa" type="tel" inputmode="numeric" maxlength="15" class="campo" placeholder="Ej. 5512345678" required />
            </div>

            <div class="grupo">
              <label for="mv-tr-pass" class="etiqueta">Contraseña</label>
              <div class="mv-pass-wrap">
                <input id="mv-tr-pass" type="password" minlength="4" maxlength="40" class="campo" placeholder="Tu contraseña" required />
                <button type="button" class="mv-pass-toggle" id="mv-tr-toggle-pass">Mostrar</button>
              </div>
            </div>

            <p id="mv-tr-error" role="alert" hidden class="mensaje mensaje-error"></p>

            <button type="submit" id="mv-tr-submit" class="pd-btn-solid" style="width:100%;border-color:#111111;margin-top:8px;">
              INICIAR SESIÓN Y VER MIS PEDIDOS
            </button>
          </form>

          <div style="margin-top:16px;text-align:center;">
            <a href="https://wa.me/${WA_FALLBACK}?text=${encodeURIComponent("Hola Movika, olvidé la contraseña de mi cuenta para revisar mi pedido. ¿Me apoyas a restablecerla?")}"
               target="_blank" rel="noopener" style="font-size:.76rem;color:#57534e;text-decoration:underline;">
              ¿Olvidaste tu contraseña? Solicitar apoyo por WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;

    view.querySelector("#mv-track-back-home").addEventListener("click", () => {
      ocultarVistaRastreo();
      const logoInicio = document.getElementById("pd-logo-inicio") || document.querySelector("[data-ir-inicio]");
      if (logoInicio) logoInicio.click();
    });

    const tabLogin = view.querySelector("#mv-tr-tab-login");
    const tabReg = view.querySelector("#mv-tr-tab-reg");
    const grupoNombre = view.querySelector("#mv-tr-grupo-nombre");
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
      grupoNombre.hidden = !esReg;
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
          if (window.clienteSupabase) {
            const { data, error } = await window.clienteSupabase.rpc("registrar_cuenta_cliente", {
              p_nombre: nombre,
              p_whatsapp: tel10,
              p_password: pass
            });
            if (error) throw error;
            if (data && data.ok === false) {
              errEl.textContent = data.error || "No se pudo crear la cuenta.";
              errEl.hidden = false;
              return;
            }
          }
          guardarSesionGlobal({ nombre, whatsapp: tel10, pin: pass });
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

    // Quitar subrayado activo de las categorias mientras Rastreo este abierto
    document.querySelectorAll(".pd-cat-bar .activa, .pd-cat-bar .activo, [data-abrir-cat].activa").forEach((b) => { if (b.id !== "mv-track-nav-btn") b.classList.remove("activa", "activo"); });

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

    // Ocultar vista rastreo y quitar subrayado activo al seleccionar cualquier otra opcion de navegacion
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
