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
        padding: 24px;
        background-color: #f3efe8;
        background-image:
          linear-gradient(135deg, rgba(250, 249, 246, 0.72) 0%, rgba(243, 239, 232, 0.58) 50%, rgba(20, 20, 20, 0.28) 100%),
          url("https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1920&q=80");
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
        color: #141414;
      }

      .mvk-auth-tarjeta {
        position: relative;
        width: 100%;
        max-width: 440px;
        padding: 38px 34px 30px;
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(255, 255, 255, 0.85);
        box-shadow: 0 26px 64px rgba(20, 20, 20, 0.18);
        animation: mvkAuthEntrada 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      }

      @keyframes mvkAuthEntrada {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: translateY(0); }
      }

      .mvk-auth-joya-box {
        display: flex;
        justify-content: center;
        margin-bottom: 6px;
      }

      #mvk-login-joya {
        width: 78px;
        height: 78px;
        cursor: pointer;
      }

      .mvk-auth-marca {
        text-align: center;
        margin: 0 0 4px;
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 2.35rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        color: #141414;
        line-height: 1.05;
      }

      .mvk-auth-sub {
        text-align: center;
        margin: 0 0 24px;
        font-size: 0.78rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #6b655e;
      }

      .mvk-auth-grupo {
        margin-bottom: 16px;
      }

      .mvk-auth-label {
        display: block;
        margin-bottom: 6px;
        font-size: 0.76rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: #141414;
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
        border-radius: 8px;
        border: 1px solid #d6cfc2;
        background: rgba(250, 249, 246, 0.9);
        color: #141414;
        font-family: inherit;
        font-size: 0.92rem;
        outline: none;
        transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s;
      }

      .mvk-auth-input:focus {
        background: #ffffff;
        border-color: #0abab5;
        box-shadow: 0 0 0 3px rgba(10, 186, 181, 0.16);
      }

      .mvk-auth-ver-pass {
        position: absolute;
        right: 10px;
        background: transparent;
        border: none;
        color: #57534e;
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
        padding: 4px 6px;
      }

      .mvk-auth-ver-pass:hover {
        color: #089691;
      }

      .mvk-auth-error {
        margin: 0 0 14px;
        padding: 10px 12px;
        border-radius: 8px;
        background: #fff1f2;
        border: 1px solid #fecdd3;
        color: #be123c;
        font-size: 0.84rem;
      }

      .mvk-auth-btn {
        width: 100%;
        padding: 12px 16px;
        border: 1px solid #141414;
        border-radius: 8px;
        background: #141414;
        color: #ffffff;
        font-family: inherit;
        font-size: 0.86rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        cursor: pointer;
        transition: background-color 0.22s, border-color 0.22s, transform 0.15s;
      }

      .mvk-auth-btn:hover:not(:disabled) {
        background: #089691;
        border-color: #089691;
        transform: translateY(-1px);
      }

      .mvk-auth-btn:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .mvk-auth-pie {
        margin-top: 20px;
        padding-top: 12px;
        border-top: 1px solid #e7e2d8;
        text-align: center;
        font-size: 0.7rem;
        letter-spacing: 0.1em;
        color: #8a837c;
      }

      .mvk-sesion-box {
        margin-top: 4px;
        padding-top: 10px;
        border-top: 1px solid #e7e2d8;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .mvk-sesion-correo {
        font-size: 0.74rem;
        color: #57534e;
        word-break: break-all;
      }

      .mvk-sesion-salir {
        width: 100%;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid #fecdd3;
        background: #fff1f2;
        color: #be123c;
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s;
      }

      .mvk-sesion-salir:hover {
        background: #ffe4e6;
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
          <div class="mvk-auth-joya-box">
            <canvas id="mvk-login-joya" width="78" height="78" aria-hidden="true"></canvas>
          </div>

          <h2 id="mvk-login-titulo" class="mvk-auth-marca">MOVIKA</h2>
          <p class="mvk-auth-sub">Acceso Privado · Atelier de Joyería</p>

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

            <button type="submit" id="mvk-login-btn" class="mvk-auth-btn">Entrar al Atelier</button>
          </form>

          <div class="mvk-auth-pie">MOVIKA ACCESORIOS &middot; CONEXIÓN SEGURA</div>
        </div>
      `;

      document.body.appendChild(capa);

      const loginJoya = capa.querySelector("#mvk-login-joya");
      if (loginJoya && global.UI && typeof global.UI.montarJoyaEnCanvas === "function") {
        global.UI.montarJoyaEnCanvas(loginJoya, { mini: true, tema: "aqua" });
      }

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
          if (global.UI && global.UI.reaccionar3D) global.UI.reaccionar3D("alerta");
          (!email ? inputCorreo : inputPass).focus();
          return;
        }

        btnEntrar.disabled = true;
        btnEntrar.textContent = "Verificando…";

        try {
          const res = await cliente.auth.signInWithPassword({ email, password });
          if (res.error) throw res.error;
          capa.remove();
          alternarAppVisible(true);
          if (global.UI && global.UI.reaccionar3D) global.UI.reaccionar3D("celebrar", { tema: "aqua" });
          resolver(res.data.session);
        } catch (err) {
          btnEntrar.disabled = false;
          btnEntrar.textContent = "Entrar al Atelier";
          if (global.UI && global.UI.reaccionar3D) global.UI.reaccionar3D("alerta");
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