(function (global) {
  "use strict";

  const ESTILOS_ID = "movika-acceso-estilos";

  function inyectarEstilosAcceso() {
    if (document.getElementById(ESTILOS_ID)) return;
    const style = document.createElement("style");
    style.id = ESTILOS_ID;
    style.textContent = `
      .mvk-auth-capa {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: radial-gradient(circle at 50% 45%, rgba(0, 170, 233, 0.08), rgba(5, 8, 15, 0.72) 70%);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
        color: #f4f5f7;
      }

      .mvk-auth-tarjeta {
        position: relative;
        width: 100%;
        max-width: 410px;
        padding: 32px 28px 26px;
        border-radius: 16px;
        background: rgba(10, 15, 26, 0.84);
        border: 1px solid rgba(0, 170, 233, 0.34);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72), 0 0 36px rgba(0, 170, 233, 0.14);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        animation: mvkAuthEntrada 0.35s ease-out;
      }

      @keyframes mvkAuthEntrada {
        from { opacity: 0; transform: translateY(12px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }

      .mvk-auth-esquina {
        position: absolute;
        width: 10px;
        height: 10px;
        border-color: #00aae9;
        border-style: solid;
        pointer-events: none;
      }
      .mvk-auth-esquina.tl { top: -1px; left: -1px; border-width: 2px 0 0 2px; border-top-left-radius: 16px; }
      .mvk-auth-esquina.tr { top: -1px; right: -1px; border-width: 2px 2px 0 0; border-top-right-radius: 16px; }
      .mvk-auth-esquina.bl { bottom: -1px; left: -1px; border-width: 0 0 2px 2px; border-bottom-left-radius: 16px; }
      .mvk-auth-esquina.br { bottom: -1px; right: -1px; border-width: 0 2px 2px 0; border-bottom-right-radius: 16px; }

      .mvk-auth-badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(0, 170, 233, 0.12);
        border: 1px solid rgba(0, 170, 233, 0.3);
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        letter-spacing: 0.08em;
        color: #7dd3fc;
        margin-bottom: 14px;
      }

      .mvk-auth-pulso {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #00aae9;
        box-shadow: 0 0 10px #00aae9;
      }

      .mvk-auth-marca {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0 0 4px;
        font-family: "Space Grotesk", sans-serif;
        font-size: 28px;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: #ffffff;
      }

      .mvk-auth-ver {
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        font-weight: 600;
        padding: 3px 7px;
        border-radius: 6px;
        background: rgba(0, 170, 233, 0.18);
        border: 1px solid rgba(0, 170, 233, 0.4);
        color: #38bdf8;
      }

      .mvk-auth-sub {
        margin: 0 0 22px;
        font-size: 13px;
        color: #94a3b8;
      }

      .mvk-auth-grupo {
        margin-bottom: 16px;
      }

      .mvk-auth-label {
        display: block;
        margin-bottom: 6px;
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #cbd5e1;
      }

      .mvk-auth-input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }

      .mvk-auth-input {
        width: 100%;
        box-sizing: border-box;
        padding: 11px 14px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.24);
        background: rgba(15, 23, 42, 0.85);
        color: #f8fafc;
        font-family: inherit;
        font-size: 14px;
        outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
      }

      .mvk-auth-input:focus {
        border-color: #00aae9;
        box-shadow: 0 0 0 3px rgba(0, 170, 233, 0.2);
      }

      .mvk-auth-ver-pass {
        position: absolute;
        right: 10px;
        background: transparent;
        border: none;
        color: #94a3b8;
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        cursor: pointer;
        padding: 4px 6px;
      }

      .mvk-auth-ver-pass:hover {
        color: #38bdf8;
      }

      .mvk-auth-error {
        margin: 0 0 14px;
        padding: 10px 12px;
        border-radius: 9px;
        background: rgba(239, 68, 68, 0.14);
        border: 1px solid rgba(239, 68, 68, 0.42);
        color: #fecaca;
        font-size: 13px;
      }

      .mvk-auth-btn {
        width: 100%;
        padding: 12px 16px;
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #00aae9, #0284c7);
        color: #ffffff;
        font-family: "Space Grotesk", sans-serif;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.03em;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(0, 170, 233, 0.3);
        transition: transform 0.15s, box-shadow 0.2s, opacity 0.2s;
      }

      .mvk-auth-btn:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 12px 26px rgba(0, 170, 233, 0.42);
      }

      .mvk-auth-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .mvk-auth-pie {
        margin-top: 18px;
        padding-top: 12px;
        border-top: 1px solid rgba(148, 163, 184, 0.15);
        text-align: center;
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        color: #64748b;
      }

      .mvk-sesion-box {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid rgba(148, 163, 184, 0.16);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .mvk-sesion-correo {
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        color: #94a3b8;
        word-break: break-all;
      }

      .mvk-sesion-salir {
        width: 100%;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid rgba(239, 68, 68, 0.38);
        background: rgba(239, 68, 68, 0.12);
        color: #fca5a5;
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s, border-color 0.2s;
      }

      .mvk-sesion-salir:hover {
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(239, 68, 68, 0.6);
      }
    `;
    document.head.appendChild(style);
  }

  function alternarAppVisible(visible) {
    const shell = document.querySelector(".app-shell");
    if (shell) {
      shell.style.visibility = visible ? "visible" : "hidden";
      shell.style.pointerEvents = visible ? "auto" : "none";
    }
  }

  function pedirInicioDeSesion(cliente) {
    inyectarEstilosAcceso();
    alternarAppVisible(false);

    return new Promise(function (resolver) {
      const anterior = document.getElementById("movika-login-capa");
      if (anterior) anterior.remove();

      const capa = document.createElement("div");
      capa.id = "movika-login-capa";
      capa.className = "mvk-auth-capa";
      capa.innerHTML = `
        <div class="mvk-auth-tarjeta" role="dialog" aria-modal="true" aria-labelledby="mvk-login-titulo">
          <span class="mvk-auth-esquina tl"></span>
          <span class="mvk-auth-esquina tr"></span>
          <span class="mvk-auth-esquina bl"></span>
          <span class="mvk-auth-esquina br"></span>

          <div class="mvk-auth-badge">
            <span class="mvk-auth-pulso"></span>
            <span>ATELIER // ACCESO EN VIVO</span>
          </div>

          <h2 id="mvk-login-titulo" class="mvk-auth-marca">
            MOVIKA <span class="mvk-auth-ver">3D.02</span>
          </h2>
          <p class="mvk-auth-sub">Inicia sesión para gestionar catálogo, clientes y pedidos.</p>

          <form id="mvk-login-form" autocomplete="off" novalidate>
            <div class="mvk-auth-grupo">
              <label for="mvk-login-correo" class="mvk-auth-label">Correo electrónico</label>
              <input id="mvk-login-correo" name="correo" type="email" autocomplete="off"
                     placeholder="admin@movika.com" class="mvk-auth-input" required>
            </div>

            <div class="mvk-auth-grupo">
              <label for="mvk-login-pass" class="mvk-auth-label">Contraseña</label>
              <div class="mvk-auth-input-wrap">
                <input id="mvk-login-pass" name="pass" type="password" autocomplete="new-password"
                       placeholder="••••••••••••" class="mvk-auth-input" style="padding-right: 68px;" required>
                <button type="button" id="mvk-toggle-pass" class="mvk-auth-ver-pass">Ver</button>
              </div>
            </div>

            <p id="mvk-login-error" class="mvk-auth-error" role="alert" hidden></p>

            <button type="submit" id="mvk-login-btn" class="mvk-auth-btn">Entrar al sistema</button>
          </form>

          <div class="mvk-auth-pie">MOVIKA ACCESORIOS &middot; CONEXIÓN CIFRADA</div>
        </div>
      `;

      document.body.appendChild(capa);

      const form = capa.querySelector("#mvk-login-form");
      const inputCorreo = capa.querySelector("#mvk-login-correo");
      const inputPass = capa.querySelector("#mvk-login-pass");
      const btnVer = capa.querySelector("#mvk-toggle-pass");
      const cajaError = capa.querySelector("#mvk-login-error");
      const btnEntrar = capa.querySelector("#mvk-login-btn");

      btnVer.addEventListener("click", function () {
        const oculto = inputPass.type === "password";
        inputPass.type = oculto ? "text" : "password";
        btnVer.textContent = oculto ? "Ocultar" : "Ver";
      });

      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        cajaError.hidden = true;

        const email = inputCorreo.value.trim();
        const password = inputPass.value;

        if (!email || !password) {
          cajaError.textContent = "Escribe tu correo y contraseña.";
          cajaError.hidden = false;
          (!email ? inputCorreo : inputPass).focus();
          return;
        }

        btnEntrar.disabled = true;
        btnEntrar.textContent = "Verificando…";

        try {
          const res = await cliente.auth.signInWithPassword({ email, password });
          if (res.error) {
            throw res.error;
          }
          capa.remove();
          alternarAppVisible(true);
          resolver(res.data.session);
        } catch (err) {
          btnEntrar.disabled = false;
          btnEntrar.textContent = "Entrar al sistema";
          cajaError.textContent =
            err && err.message === "Invalid login credentials"
              ? "Correo o contraseña incorrectos."
              : (err && err.message) || "No se pudo iniciar sesión.";
          cajaError.hidden = false;
          inputPass.focus();
        }
      });

      inputCorreo.focus();
    });
  }

  function mostrarBarraDeSesion(cliente, correo) {
    inyectarEstilosAcceso();
    const existente = document.getElementById("movika-sesion-box");
    if (existente) existente.remove();

    const caja = document.createElement("div");
    caja.id = "movika-sesion-box";
    caja.className = "mvk-sesion-box";
    caja.innerHTML = `
      <span class="mvk-sesion-correo">${correo || "Administrador activo"}</span>
      <button type="button" id="movika-btn-salir" class="mvk-sesion-salir">Cerrar sesión</button>
    `;

    const pieSidebar = document.querySelector(".sidebar-pie");
    if (pieSidebar) {
      pieSidebar.appendChild(caja);
    } else {
      caja.style.position = "fixed";
      caja.style.top = "12px";
      caja.style.right = "12px";
      caja.style.zIndex = "900";
      document.body.appendChild(caja);
    }

    caja.querySelector("#movika-btn-salir").addEventListener("click", async function () {
      const btn = this;
      btn.disabled = true;
      btn.textContent = "Saliendo…";
      try {
        await cliente.auth.signOut();
      } finally {
        global.location.reload();
      }
    });
  }

  async function exigirSesion() {
    const cliente = global.clienteSupabase;
    if (!cliente) throw new Error("No hay conexión con Supabase configurada.");

    let yaRecargando = false;
    let habiaSesion = false;
    const recargar = function () {
      if (yaRecargando || !habiaSesion) return;
      const ahora = Date.now();
      const ultima = Number(sessionStorage.getItem("movika_ultima_recarga") || 0);
      if (ahora - ultima < 5000) return;
      sessionStorage.setItem("movika_ultima_recarga", String(ahora));
      yaRecargando = true;
      global.location.reload();
    };

    cliente.auth.onAuthStateChange(function (evento) {
      if (evento === "SIGNED_IN") habiaSesion = true;
      if (evento === "SIGNED_OUT" && habiaSesion) recargar();
    });

    global.addEventListener("movika:sesion-expirada", async function () {
      if (yaRecargando || !habiaSesion) return;
      try {
        await cliente.auth.signOut();
      } finally {
        recargar();
      }
    });

    const actual = await cliente.auth.getSession();
    let sesion = actual && actual.data && actual.data.session;
    if (!sesion) {
      sesion = await pedirInicioDeSesion(cliente);
    } else {
      alternarAppVisible(true);
    }
    habiaSesion = true;
    mostrarBarraDeSesion(cliente, sesion.user && sesion.user.email);
    return sesion;
  }

  global.Acceso = { exigirSesion };
})(typeof window !== "undefined" ? window : globalThis);