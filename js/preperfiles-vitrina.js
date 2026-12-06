(function () {
  "use strict";

  const STORAGE_CUENTAS = "movika_vitrina_cuentas_v1";
  const STORAGE_SESION = "movika_vitrina_sesion_v1";
  const STORAGE_CARRITO = "movika_vitrina_carrito_invitado_v1";
  const WA_DEFAULT = "525531190259";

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

  function formatoMXN(n) {
    return "$" + Number(n || 0).toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + " MXN";
  }

  function leerSesionYCarrito() {
    let sesion = null;
    let cuentaActiva = null;
    try {
      sesion = JSON.parse(localStorage.getItem(STORAGE_SESION) || "null");
      const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "[]");
      if (sesion && sesion.identificador && Array.isArray(cuentas)) {
        cuentaActiva = cuentas.find((c) => c.identificador === sesion.identificador) || sesion;
      }
    } catch (_) {}

    let items = [];
    if (cuentaActiva && Array.isArray(cuentaActiva.carrito) && cuentaActiva.carrito.length) {
      items = cuentaActiva.carrito;
    } else {
      try {
        const inv = JSON.parse(localStorage.getItem(STORAGE_CARRITO) || "[]");
        if (Array.isArray(inv)) items = inv;
      } catch (_) {}
    }

    return { cuentaActiva, items };
  }

  function normalizarItemsCarrito(rawItems) {
    return (rawItems || []).map((it) => {
      const cantidad = Math.max(1, Number(it.cantidad || 1));
      const precioUnitario = Number(it.precio || it.precioUnitario || 0);
      return {
        idProducto: it.idProducto || it.id || null,
        nombrePieza: it.nombrePieza || it.nombre || "Pieza Movika",
        cantidad,
        precioUnitario,
        subtotal: cantidad * precioUnitario,
        personalizacion: it.talla || it.personalizacion || ""
      };
    });
  }

  async function registrarPreperfilEnNube(payload) {
    const sb = window.clienteSupabase;
    if (!sb) throw new Error("No hay conexión con Supabase.");
    const { error } = await sb.from("solicitudes_vitrina").insert({
      nombre: payload.nombre.trim(),
      contacto_whatsapp: ultimos10(payload.whatsapp),
      identificador_vitrina: payload.identificadorVitrina || "",
      es_cuenta_vitrina: Boolean(payload.esCuentaVitrina),
      items: payload.items,
      resumen_texto: payload.resumenTexto || "",
      total: Number(payload.total || 0),
      estado: "por_confirmar"
    });
    if (error) throw error;
  }

  function inyectarEstilosPreperfil() {
    if (document.getElementById("mv-preperfil-css")) return;
    const style = document.createElement("style");
    style.id = "mv-preperfil-css";
    style.textContent = `
      .mv-pre-backdrop {
        position: fixed; inset: 0; z-index: 160;
        background: rgba(17, 17, 17, 0.45);
        display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .mv-pre-card {
        width: 100%; max-width: 410px; background: #ffffff;
        border: 1px solid #e5e5e5; padding: 26px 24px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
      }
      .mv-pre-kicker {
        font-size: .66rem; letter-spacing: .16em; text-transform: uppercase;
        color: #737373; margin: 0 0 6px;
      }
      .mv-pre-title {
        font-family: Georgia, serif; font-size: 1.25rem; font-weight: 400;
        color: #111111; margin: 0 0 8px;
      }
      .mv-pre-desc {
        font-size: .83rem; color: #525252; line-height: 1.5; margin: 0 0 16px;
      }
      .mv-pre-field { margin-bottom: 12px; }
      .mv-pre-field label {
        display: block; font-size: .7rem; letter-spacing: .12em;
        text-transform: uppercase; color: #262626; font-weight: 600; margin-bottom: 5px;
      }
      .mv-pre-field input {
        width: 100%; box-sizing: border-box; padding: 10px 12px;
        border: 1px solid #d4d4d4; font-size: .88rem; color: #111111; outline: none;
      }
      .mv-pre-field input:focus { border-color: #111111; }
      .mv-pre-err {
        color: #b91c1c; font-size: .78rem; margin: 0 0 10px; display: none;
      }
      .mv-pre-submit {
        width: 100%; padding: 11px 14px; background: #111111; color: #ffffff;
        border: 1px solid #111111; font-size: .74rem; font-weight: 700;
        letter-spacing: .14em; text-transform: uppercase; cursor: pointer;
      }
      .mv-pre-submit:disabled { opacity: .55; cursor: wait; }
      .mv-pre-links {
        margin-top: 14px; display: flex; justify-content: space-between; gap: 8px;
        font-size: .75rem;
      }
      .mv-pre-link {
        background: none; border: none; padding: 0; color: #525252;
        text-decoration: underline; cursor: pointer;
      }
      .mv-pre-link:hover { color: #111111; }
      .mv-home-alert {
        display: flex; align-items: center; justify-content: space-between;
        gap: 14px; flex-wrap: wrap;
        background: #fffbeb; border: 1px solid #f59e0b; border-left: 5px solid #d97706;
        border-radius: 12px; padding: 14px 18px; margin-bottom: 18px;
        box-shadow: 0 6px 20px rgba(217, 119, 6, 0.08);
      }
      .mv-home-alert-info { display: flex; align-items: center; gap: 12px; }
      .mv-home-alert-dot {
        width: 11px; height: 11px; border-radius: 999px; background: #d97706;
        box-shadow: 0 0 0 4px rgba(217, 119, 6, 0.2); flex-shrink: 0;
      }
      .mv-home-alert-btn {
        padding: 8px 14px; border-radius: 8px; background: #111111; color: #ffffff;
        border: 1px solid #111111; font-size: .78rem; font-weight: 600; cursor: pointer;
      }
      .mv-adm-inbox {
        background: #ffffff; border: 1px solid #e5e5e5; border-radius: 14px;
        padding: 18px 20px; margin-bottom: 20px;
      }
      .mv-adm-head {
        display: flex; align-items: center; justify-content: space-between;
        gap: 12px; margin-bottom: 14px; flex-wrap: wrap;
      }
      .mv-adm-title {
        font-family: Georgia, serif; font-size: 1.12rem; color: #111111; margin: 0;
        display: flex; align-items: center; gap: 8px;
      }
      .mv-adm-badge {
        font-family: sans-serif; font-size: .7rem; font-weight: 700;
        background: #d97706; color: #ffffff; padding: 2px 9px; border-radius: 999px;
      }
      .mv-adm-badge.cero { background: #525252; }
      .mv-adm-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px;
      }
      .mv-adm-card {
        border: 1px solid #e5e5e5; border-radius: 10px; padding: 14px; background: #fafafa;
        display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
      }
      .mv-adm-tag {
        display: inline-block; font-size: .66rem; font-weight: 700;
        letter-spacing: .08em; text-transform: uppercase;
        padding: 2px 8px; border-radius: 4px; margin-right: 6px;
      }
      .mv-adm-tag.existente { background: #dcfce7; color: #166534; }
      .mv-adm-tag.nuevo { background: #fef3c7; color: #92400e; }
      .mv-adm-tag.vitrina { background: #e0f2fe; color: #075985; }
      .mv-adm-actions { display: flex; gap: 8px; margin-top: 6px; }
      .mv-adm-btn-ok {
        flex: 1; padding: 8px 10px; border-radius: 6px; background: #111111; color: #ffffff;
        border: 1px solid #111111; font-size: .74rem; font-weight: 600; cursor: pointer;
      }
      .mv-adm-btn-del {
        padding: 8px 11px; border-radius: 6px; background: #ffffff; color: #b91c1c;
        border: 1px solid #fca5a5; font-size: .74rem; font-weight: 600; cursor: pointer;
      }
      
      .mv-global-strip {
        display: flex; align-items: center; justify-content: space-between;
        gap: 12px; flex-wrap: wrap;
        background: #fffbeb; border: 1px solid #f59e0b; border-left: 4px solid #d97706;
        border-radius: 10px; padding: 9px 14px; margin-bottom: 14px;
        box-shadow: 0 4px 14px rgba(217, 119, 6, 0.08);
      }
      .mv-global-strip-left {
        display: flex; align-items: center; gap: 9px; font-size: .81rem; color: #78350f;
      }
      .mv-global-strip-btn {
        padding: 5px 11px; border-radius: 7px; background: #111111; color: #ffffff;
        border: 1px solid #111111; font-size: .73rem; font-weight: 600; cursor: pointer;
      }

      .mv-nav-pill {
        margin-left: auto; background: #d97706; color: #ffffff;
        font-size: .66rem; font-weight: 700; padding: 1px 7px; border-radius: 999px;
      }
    `;
    document.head.appendChild(style);
  }

  function construirUrlWa(hrefOriginal, nombreCliente, items, total) {
    const mNum = String(hrefOriginal || "").match(/wa\.me\/(\d+)/);
    const num = mNum ? mNum[1] : WA_DEFAULT;
    const lineas = items.map(
      (i) => `• ${i.cantidad}x ${i.nombrePieza}${i.personalizacion ? " (" + i.personalizacion + ")" : ""} - ${formatoMXN(i.subtotal)}`
    );
    const texto =
      `Hola Movika Accesorios, soy ${nombreCliente}. Me gustaría confirmar disponibilidad de mi pedido:\n\n` +
      (lineas.length ? lineas.join("\n") + `\n\nTotal estimado: ${formatoMXN(total)}` : "Me interesa completar mi carrito.");
    return `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;
  }

  function mostrarModalPreperfil(hrefWa, sesionDatos) {
    inyectarEstilosPreperfil();
    const prev = document.getElementById("mv-pre-modal");
    if (prev) prev.remove();

    const { cuentaActiva, items: rawItems } = sesionDatos;
    const items = normalizarItemsCarrito(rawItems);
    const total = items.reduce((acc, x) => acc + x.subtotal, 0);

    const nombreDefault = cuentaActiva && cuentaActiva.nombre ? cuentaActiva.nombre : "";
    const telDefault = cuentaActiva && ultimos10(cuentaActiva.identificador).length === 10
      ? ultimos10(cuentaActiva.identificador)
      : "";

    const modal = document.createElement("div");
    modal.id = "mv-pre-modal";
    modal.className = "mv-pre-backdrop";
    modal.innerHTML = `
      <div class="mv-pre-card" role="dialog" aria-label="Confirmar solicitud por WhatsApp">
        <p class="mv-pre-kicker">Pedido Vitrina · Movika</p>
        <h3 class="mv-pre-title">Datos para apartar tu pieza</h3>
        <p class="mv-pre-desc">
          Déjanos tu nombre y WhatsApp para preparar tu pedido y confirmar disponibilidad sin necesidad de crear contraseña.
        </p>
        <form id="mv-pre-form">
          <div class="mv-pre-field">
            <label for="mv-pre-nombre">Nombre completo *</label>
            <input id="mv-pre-nombre" type="text" required placeholder="Ej. Sofía Hernández" value="${esc(nombreDefault)}" />
          </div>
          <div class="mv-pre-field">
            <label for="mv-pre-wa">WhatsApp (10 dígitos) *</label>
            <input id="mv-pre-wa" type="tel" inputmode="numeric" required placeholder="Ej. 5512345678" value="${esc(telDefault)}" />
          </div>
          <p class="mv-pre-err" id="mv-pre-err"></p>
          <button type="submit" class="mv-pre-submit" id="mv-pre-submit">Confirmar y abrir WhatsApp</button>
        </form>
        <div class="mv-pre-links">
          <button type="button" class="mv-pre-link" id="mv-pre-login">¿Ya tienes cuenta? Inicia sesión</button>
          <button type="button" class="mv-pre-link" id="mv-pre-cancel">Cancelar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const errEl = modal.querySelector("#mv-pre-err");
    const submitBtn = modal.querySelector("#mv-pre-submit");

    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.id === "mv-pre-cancel") modal.remove();
    });

    modal.querySelector("#mv-pre-login").addEventListener("click", () => {
      modal.remove();
      const loginBtn = Array.from(document.querySelectorAll("header a, header button")).find((el) =>
        /iniciar sesion|cuenta|mi cuenta/i.test(el.textContent || "")
      );
      if (loginBtn) loginBtn.click();
    });

    modal.querySelector("#mv-pre-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.style.display = "none";
      const nombre = modal.querySelector("#mv-pre-nombre").value.trim();
      const wa10 = ultimos10(modal.querySelector("#mv-pre-wa").value);

      if (nombre.length < 2) {
        errEl.textContent = "Escribe tu nombre para identificar tu pedido.";
        errEl.style.display = "block";
        return;
      }
      if (wa10.length !== 10) {
        errEl.textContent = "Ingresa un número de WhatsApp válido de 10 dígitos.";
        errEl.style.display = "block";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Registrando solicitud...";

      const resumenTexto = items.length
        ? items.map((i) => `${i.cantidad}x ${i.nombrePieza}`).join(", ")
        : "Solicitud desde carrito vitrina";

      try {
        await registrarPreperfilEnNube({
          nombre,
          whatsapp: wa10,
          identificadorVitrina: cuentaActiva ? cuentaActiva.identificador : "",
          esCuentaVitrina: Boolean(cuentaActiva),
          items,
          resumenTexto,
          total
        });
      } catch (_) {}

      const urlFinal = construirUrlWa(hrefWa, nombre, items, total);
      modal.remove();
      window.open(urlFinal, "_blank", "noopener");
    });
  }

  function iniciarInterceptorVitrina() {
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[href*='wa.me/'], button");
      if (!link || link.closest("#mv-pre-modal, #mv-chat-panel, header")) return;

      const href = link.getAttribute("href") || "";
      const txt = (link.textContent || "").toLowerCase();
      const dentroDeCarrito = Boolean(link.closest("[class*='carrito'], [id*='carrito'], aside, dialog"));
      const esCheckoutWa =
        (href.includes("wa.me/") && (dentroDeCarrito || decodeURIComponent(href).toLowerCase().includes("pedido"))) ||
        (dentroDeCarrito && txt.includes("whatsapp"));

      if (!esCheckoutWa) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      const sesionDatos = leerSesionYCarrito();
      const { cuentaActiva, items: rawItems } = sesionDatos;
      const items = normalizarItemsCarrito(rawItems);
      const total = items.reduce((acc, x) => acc + x.subtotal, 0);
      const waCuenta = cuentaActiva ? ultimos10(cuentaActiva.identificador) : "";

      if (cuentaActiva && cuentaActiva.nombre && waCuenta.length === 10) {
        const resumenTexto = items.length
          ? items.map((i) => `${i.cantidad}x ${i.nombrePieza}`).join(", ")
          : "Solicitud desde cuenta vitrina";

        registrarPreperfilEnNube({
          nombre: cuentaActiva.nombre,
          whatsapp: waCuenta,
          identificadorVitrina: cuentaActiva.identificador,
          esCuentaVitrina: true,
          items,
          resumenTexto,
          total
        }).catch(() => {});

        const urlFinal = construirUrlWa(href, cuentaActiva.nombre, items, total);
        window.open(urlFinal, "_blank", "noopener");
        return;
      }

      mostrarModalPreperfil(href, sesionDatos);
    }, true);
  }

  function navegarASeccionClientes() {
    const btnMenu =
      document.querySelector('#menu [data-vista="clientes"], aside [data-vista="clientes"], [data-ir="clientes"]') ||
      Array.from(document.querySelectorAll("#menu button, aside button, aside a, nav button, nav a")).find(
        (el) => /clientes/i.test(el.textContent || "")
      );
    if (btnMenu) {
      btnMenu.click();
      const sidebar = document.getElementById("barra-lateral");
      if (sidebar) sidebar.classList.remove("abierta");
      return;
    }
    if (window.UI && typeof window.UI.navegar === "function") {
      window.UI.navegar("clientes");
    }
  }

  function actualizarBadgeSidebar(cantidad) {
    const navClientes = document.querySelector('#menu [data-vista="clientes"], aside [data-vista="clientes"]') || Array.from(document.querySelectorAll("#menu button, aside button, aside a, nav button, nav a")).find((el) => /clientes/i.test(el.textContent || ""));
    if (!navClientes) return;
    let pill = navClientes.querySelector(".mv-nav-pill");
    if (cantidad > 0) {
      if (!pill) {
        pill = document.createElement("span");
        pill.className = "mv-nav-pill";
        navClientes.appendChild(pill);
      }
      pill.textContent = `+${cantidad}`;
      pill.title = `${cantidad} pre-cliente(s) por confirmar`;
    } else if (pill) {
      pill.remove();
    }
  }

  async function consultarSolicitudesPendientes() {
    if (!window.clienteSupabase) return null;
    const { data, error } = await window.clienteSupabase
      .from("solicitudes_vitrina")
      .select("*")
      .eq("estado", "por_confirmar")
      .order("creado_en", { ascending: false });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  }

  async function renderizarBandejaAdmin(contenedorDestino, modoVista, forzarConsulta) {
    if (!contenedorDestino || !window.clienteSupabase) return;
    inyectarEstilosPreperfil();

    const boxId = modoVista === "inicio" ? "mv-inicio-preperfiles" : "mv-admin-preperfiles";
    let box = document.getElementById(boxId);
    if (!box) {
      box = document.createElement("section");
      box.id = boxId;
      contenedorDestino.prepend(box);
    }

    if (forzarConsulta || !box.dataset.cargadoInicial) {
      box.dataset.cargadoInicial = "1";
    }

    try {
      const clientesPromise = window.Datos && typeof window.Datos.obtenerClientes === "function"
        ? window.Datos.obtenerClientes().catch(() => [])
        : Promise.resolve([]);

      const [lista, clientesOficiales] = await Promise.all([
        consultarSolicitudesPendientes(),
        clientesPromise
      ]);

      if (!lista) return;
      actualizarBadgeSidebar(lista.length);

      const alertaHtml = lista.length > 0
        ? `<div class="mv-home-alert" role="status">
            <div class="mv-home-alert-info">
              <span class="mv-home-alert-dot"></span>
              <div>
                <strong style="font-size:.9rem;color:#78350f;">
                  ¡Aviso! Tienes ${lista.length} ${lista.length === 1 ? "posible cliente nuevo" : "posibles clientes nuevos"} desde la vitrina
                </strong>
                <div style="font-size:.78rem;color:#92400e;margin-top:2px;">
                  ${esc(lista.map((s) => s.nombre).join(", "))} — Confírmalos para darlos de alta o bórralos si no concretaron.
                </div>
              </div>
            </div>
            ${
              modoVista === "inicio"
                ? `<button type="button" class="mv-home-alert-btn" id="mv-go-clientes-btn">Ir a Clientes</button>`
                : ""
            }
          </div>`
        : "";

      box.innerHTML = `
        ${alertaHtml}
        <div class="mv-adm-inbox">
          <div class="mv-adm-head">
            <h3 class="mv-adm-title">
              Pre-clientes por confirmar (Vitrina)
              <span class="mv-adm-badge ${lista.length === 0 ? "cero" : ""}">${lista.length}</span>
            </h3>
            <button type="button" class="boton boton-chico" id="mv-adm-refresh-${modoVista}">Actualizar</button>
          </div>
          ${
            lista.length === 0
              ? `<p style="font-size:.83rem;color:#737373;margin:0;">Sin pre-clientes pendientes. Cuando alguien envíe su carrito por WhatsApp aparecerá aquí.</p>`
              : `<div class="mv-adm-grid" id="mv-adm-grid-${modoVista}"></div>`
          }
        </div>
      `;

      const goBtn = box.querySelector("#mv-go-clientes-btn");
      if (goBtn) {
        goBtn.addEventListener("click", navegarASeccionClientes);
      }

      box.querySelector(`#mv-adm-refresh-${modoVista}`).addEventListener("click", () =>
        renderizarBandejaAdmin(contenedorDestino, modoVista, true)
      );
      if (!lista.length) return;

      const grid = box.querySelector(`#mv-adm-grid-${modoVista}`);
      lista.forEach((sol) => {
        const wa10 = ultimos10(sol.contacto_whatsapp);
        const yaEsCliente = (clientesOficiales || []).find((c) => ultimos10(c.contactoWhatsapp) === wa10);
        const items = Array.isArray(sol.items) ? sol.items : [];
        const detallePiezas = items.length
          ? items.map((i) => `${i.cantidad}× ${esc(i.nombrePieza)}`).join("<br>")
          : esc(sol.resumen_texto || "Consulta desde vitrina");

        const card = document.createElement("article");
        card.className = "mv-adm-card";
        card.innerHTML = `
          <div>
            <div style="margin-bottom:6px;">
              ${
                yaEsCliente
                  ? `<span class="mv-adm-tag existente">Cliente ya registrado</span>`
                  : `<span class="mv-adm-tag nuevo">Posible cliente</span>`
              }
              ${sol.es_cuenta_vitrina ? `<span class="mv-adm-tag vitrina">Cuenta Vitrina</span>` : ""}
            </div>
            <strong style="font-size:.95rem;color:#111;">${esc(sol.nombre)}</strong>
            <div style="font-size:.8rem;color:#525252;margin-top:2px;">WhatsApp: <strong>${esc(sol.contacto_whatsapp)}</strong></div>
            <div style="font-size:.8rem;color:#262626;margin-top:8px;padding-top:8px;border-top:1px solid #e5e5e5;">
              ${detallePiezas}
            </div>
            <div style="font-size:.82rem;font-weight:700;color:#111;margin-top:6px;">
              Total estimado: ${esc(formatoMXN(sol.total))}
            </div>
          </div>
          <div class="mv-adm-actions">
            <button type="button" class="mv-adm-btn-ok" data-confirmar="${sol.id}">
              ${yaEsCliente ? "Confirmar pedido" : "Confirmar y dar de alta"}
            </button>
            <button type="button" class="mv-adm-btn-del" data-borrar="${sol.id}">Borrar</button>
          </div>
        `;

        card.querySelector("[data-confirmar]").addEventListener("click", async (ev) => {
          const btn = ev.currentTarget;
          btn.disabled = true;
          btn.textContent = "Procesando...";
          try {
            let clienteDestino = yaEsCliente;
            if (!clienteDestino) {
              clienteDestino = await window.Datos.guardarCliente({
                nombre: sol.nombre,
                contactoWhatsapp: wa10,
                metalPreferido: "Plata 925",
                talla: "",
                fechaImportante: "",
                notasPreferencias: "Confirmado desde solicitud de Vitrina Web"
              });
            }

            let idPedidoCreado = null;
            if (items.length && typeof window.Datos.guardarPedido === "function") {
              const productosCat = await window.Datos.obtenerProductos();
              const partidasValidas = items
                .map((it) => {
                  const prod = productosCat.find(
                    (p) => Number(p.idProducto) === Number(it.idProducto) ||
                      p.nombrePieza.toLowerCase() === String(it.nombrePieza || "").toLowerCase()
                  );
                  if (!prod) return null;
                  const cant = Math.max(1, Number(it.cantidad || 1));
                  const pu = Number(prod.precio || it.precioUnitario || 0);
                  return {
                    idProducto: prod.idProducto,
                    cantidad: cant,
                    precioUnitario: pu,
                    subtotal: cant * pu,
                    personalizacion: it.personalizacion || ""
                  };
                })
                .filter(Boolean);

              if (partidasValidas.length) {
                const compromiso = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
                const totalReal = partidasValidas.reduce((s, x) => s + x.subtotal, 0);
                const pedidoNuevo = await window.Datos.guardarPedido(
                  {
                    idCliente: clienteDestino.idCliente,
                    fechaCompromiso: compromiso,
                    estado: window.Datos.ESTADOS.PENDIENTE,
                    puntoEntrega: "Por acordar por WhatsApp",
                    total: totalReal
                  },
                  partidasValidas
                );
                if (pedidoNuevo) idPedidoCreado = pedidoNuevo.idPedido;
              }
            }

            await window.clienteSupabase
              .from("solicitudes_vitrina")
              .update({
                estado: "confirmado",
                id_cliente_vinculado: clienteDestino.idCliente,
                id_pedido_generado: idPedidoCreado
              })
              .eq("id", sol.id);

            renderizarBandejaAdmin(contenedorDestino, modoVista, true);
          } catch (err) {
            btn.disabled = false;
            btn.textContent = "Reintentar";
            alert(err && err.message ? err.message : "No se pudo confirmar la solicitud.");
          }
        });

        card.querySelector("[data-borrar]").addEventListener("click", async (ev) => {
          const btn = ev.currentTarget;
          const seguro = await window.mvConfirm({
            titulo: "Descartar pre-cliente",
            mensaje: `¿Deseas eliminar la solicitud de "${sol.nombre}"? Quedará guardada en el historial de eliminados.`,
            textoConfirmar: "Eliminar",
            peligroso: true
          });
          if (!seguro) return;
          btn.disabled = true;
          if (typeof window.__mvRegistrarClienteEliminado === "function") {
            await window.__mvRegistrarClienteEliminado({
              nombre: sol.nombre,
              contacto_whatsapp: sol.contacto_whatsapp,
              origen: "Pre-cliente vitrina"
            });
          }
          await window.clienteSupabase.from("solicitudes_vitrina").delete().eq("id", sol.id);
          renderizarBandejaAdmin(contenedorDestino, modoVista, true);
        });

        grid.appendChild(card);
      });
    } catch (e) {
      box.innerHTML = `<div class="mv-adm-inbox"><p style="font-size:.82rem;color:#b91c1c;margin:0;">Error al cargar pre-clientes: ${esc(e.message || e)}</p></div>`;
    }
  }


  async function actualizarBarraGlobalOtrasVistas() {
    if (!window.clienteSupabase) return;
    const enInicioOClientes = Boolean(
      document.getElementById("cli-nombre") ||
      (document.body && (document.body.textContent || "").includes("Alta joyería con precisión artesanal"))
    );
    const barExistente = document.getElementById("mv-global-preclientes-bar");
    if (enInicioOClientes) {
      if (barExistente) barExistente.remove();
      return;
    }

    try {
      const lista = await consultarSolicitudesPendientes();
      if (!lista) return;
      actualizarBadgeSidebar(lista.length);

      if (lista.length === 0) {
        if (barExistente) barExistente.remove();
        return;
      }

      inyectarEstilosPreperfil();
      const workspace = document.querySelector(".workspace");
      const mainContenido = document.getElementById("contenido") || document.querySelector("main");
      let bar = document.getElementById("mv-global-preclientes-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "mv-global-preclientes-bar";
        bar.className = "mv-global-strip";
        bar.style.cssText = "width:100%;box-sizing:border-box;margin:14px 0 0;border-radius:10px;";
        if (workspace && mainContenido) {
          workspace.insertBefore(bar, mainContenido);
        } else {
          (mainContenido || document.body).prepend(bar);
        }
      }

      const nombres = lista.slice(0, 3).map((s) => s.nombre).join(", ") + (lista.length > 3 ? "..." : "");
      bar.innerHTML = `
        <div class="mv-global-strip-left">
          <span class="mv-home-alert-dot"></span>
          <span>
            <strong>${lista.length} ${lista.length === 1 ? "pre-cliente por confirmar" : "pre-clientes por confirmar"}</strong>
            (${esc(nombres)})
          </span>
        </div>
        <button type="button" class="mv-global-strip-btn" id="mv-global-go-clientes">Revisar pre-clientes →</button>
      `;

      bar.querySelector("#mv-global-go-clientes").addEventListener("click", navegarASeccionClientes);
    } catch (_) {}
  }
  window.__mvActualizarBarraGlobalAdmin = actualizarBarraGlobalOtrasVistas;

  function iniciarBandejaAdmin() {
    let ultimoModoDetectado = "";
    let reintentosSupabase = 0;

    const revisarPantalla = () => {
      if (!window.clienteSupabase) {
        if (reintentosSupabase < 40) {
          reintentosSupabase++;
          setTimeout(revisarPantalla, 250);
        }
        return;
      }

      const inputNombre = document.getElementById("cli-nombre");
      if (inputNombre) {
        const contClientes = inputNombre.closest("main, .contenido, #app, body") || inputNombre.parentElement;
        const esNuevaMontura = !document.getElementById("mv-admin-preperfiles");
        if (contClientes && (esNuevaMontura || ultimoModoDetectado !== "clientes")) {
          ultimoModoDetectado = "clientes";
          renderizarBandejaAdmin(contClientes, "clientes", true);
        }
        return;
      }

      const textoBody = document.body ? document.body.textContent || "" : "";
      if (textoBody.includes("Alta joyería con precisión artesanal")) {
        const mainArea = document.querySelector("main") ||
          Array.from(document.querySelectorAll("div, section")).find((el) =>
            (el.textContent || "").includes("Alta joyería con precisión artesanal") &&
            (el.textContent || "").includes("CARTERA")
          );
        const esNuevaMontura = !document.getElementById("mv-inicio-preperfiles");
        if (mainArea && (esNuevaMontura || ultimoModoDetectado !== "inicio")) {
          ultimoModoDetectado = "inicio";
          renderizarBandejaAdmin(mainArea, "inicio", true);
        }
        return;
      }

      ultimoModoDetectado = "otra";
      actualizarBarraGlobalOtrasVistas();
    };

    const obs = new MutationObserver(() => {
      clearTimeout(revisarPantalla._t);
      revisarPantalla._t = setTimeout(revisarPantalla, 120);
    });
    obs.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("hashchange", revisarPantalla);
    window.addEventListener("popstate", revisarPantalla);
    setTimeout(revisarPantalla, 200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      if (esVitrina()) iniciarInterceptorVitrina();
      else iniciarBandejaAdmin();
    });
  } else {
    if (esVitrina()) iniciarInterceptorVitrina();
    else { iniciarBandejaAdmin(); setTimeout(actualizarBarraGlobalOtrasVistas, 350); }
  }
})();
