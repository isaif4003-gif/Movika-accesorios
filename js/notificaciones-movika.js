(function () {
  "use strict";

  function inyectarEstilosNotificaciones() {
    if (document.getElementById("mv-notify-css")) return;
    const style = document.createElement("style");
    style.id = "mv-notify-css";
    style.textContent = `
      .mv-toast-stack {
        position: fixed;
        top: 18px;
        right: 18px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: min(380px, calc(100vw - 28px));
        pointer-events: none;
      }
      .mv-toast-card {
        pointer-events: auto;
        display: flex;
        align-items: flex-start;
        gap: 11px;
        background: #ffffff;
        color: #1c1917;
        border: 1px solid #e6e1d6;
        border-left: 4px solid #0abab5;
        border-radius: 12px;
        padding: 13px 15px;
        box-shadow: 0 16px 38px rgba(28, 25, 23, 0.14);
        font: 400 .84rem/1.45 "Plus Jakarta Sans", system-ui, sans-serif;
        animation: mvToastIn .26s cubic-bezier(.22, 1, .36, 1) both;
      }
      .mv-toast-card.error {
        border-left-color: #b91c1c;
      }
      .mv-toast-card.warning {
        border-left-color: #d97706;
      }
      .mv-toast-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: #0abab5;
        margin-top: 5px;
        flex-shrink: 0;
      }
      .mv-toast-card.error .mv-toast-dot { background: #b91c1c; }
      .mv-toast-card.warning .mv-toast-dot { background: #d97706; }
      .mv-toast-text {
        flex: 1;
        min-width: 0;
        word-break: break-word;
      }
      .mv-toast-close {
        background: none;
        border: none;
        color: #78716c;
        font-size: 1.15rem;
        line-height: 1;
        cursor: pointer;
        padding: 0 2px;
      }
      .mv-toast-close:hover { color: #1c1917; }

      .mv-confirm-backdrop {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(24, 22, 20, 0.42);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        animation: mvFadeIn .2s ease both;
      }
      .mv-confirm-box {
        width: 100%;
        max-width: 400px;
        background: #ffffff;
        border: 1px solid #e6e1d6;
        border-radius: 14px;
        padding: 24px 22px 20px;
        box-shadow: 0 24px 60px rgba(24, 22, 20, 0.22);
        animation: mvModalScale .24s cubic-bezier(.22, 1, .36, 1) both;
      }
      .mv-confirm-kicker {
        font-size: .65rem;
        letter-spacing: .16em;
        text-transform: uppercase;
        color: #78716c;
        margin: 0 0 6px;
      }
      .mv-confirm-title {
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 1.28rem;
        font-weight: 600;
        color: #1c1917;
        margin: 0 0 8px;
      }
      .mv-confirm-msg {
        font-size: .85rem;
        line-height: 1.5;
        color: #57534e;
        margin: 0 0 20px;
      }
      .mv-confirm-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
      }
      .mv-confirm-btn {
        padding: 9px 16px;
        border-radius: 8px;
        font-size: .78rem;
        font-weight: 600;
        letter-spacing: .04em;
        cursor: pointer;
        transition: all .2s ease;
      }
      .mv-confirm-btn.cancel {
        background: #faf9f6;
        color: #292524;
        border: 1px solid #dcd5c9;
      }
      .mv-confirm-btn.cancel:hover {
        background: #f0ece4;
        border-color: #1c1917;
      }
      .mv-confirm-btn.ok {
        background: #1c1917;
        color: #ffffff;
        border: 1px solid #1c1917;
      }
      .mv-confirm-btn.ok:hover {
        background: #0e8a86;
        border-color: #0e8a86;
      }
      .mv-confirm-btn.danger {
        background: #b91c1c;
        color: #ffffff;
        border: 1px solid #b91c1c;
      }
      .mv-confirm-btn.danger:hover {
        background: #991b1b;
        border-color: #991b1b;
      }

      @keyframes mvToastIn {
        from { opacity: 0; transform: translateY(-10px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes mvFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes mvModalScale {
        from { opacity: 0; transform: translateY(8px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @media (max-width: 480px) {
        .mv-toast-stack {
          left: 14px;
          right: 14px;
          max-width: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function obtenerContenedorToasts() {
    inyectarEstilosNotificaciones();
    let stack = document.getElementById("mv-toast-stack");
    if (!stack && document.body) {
      stack = document.createElement("div");
      stack.id = "mv-toast-stack";
      stack.className = "mv-toast-stack";
      document.body.appendChild(stack);
    }
    return stack;
  }

  function mvToast(mensaje, tipo, duracion) {
    const texto = String(mensaje || "").trim();
    if (!texto) return;
    const nivel = tipo || (/error|no se pudo|inv[aá]lid|faltan|rechaz/i.test(texto) ? "error" : "info");
    const ms = Number(duracion || 3800);

    const montar = () => {
      const stack = obtenerContenedorToasts();
      if (!stack) return;
      const card = document.createElement("div");
      card.className = `mv-toast-card ${nivel}`;
      card.setAttribute("role", "status");

      const dot = document.createElement("span");
      dot.className = "mv-toast-dot";

      const span = document.createElement("div");
      span.className = "mv-toast-text";
      span.textContent = texto;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mv-toast-close";
      btn.setAttribute("aria-label", "Cerrar aviso");
      btn.innerHTML = "&times;";

      const cerrar = () => {
        card.style.opacity = "0";
        card.style.transform = "translateY(-6px)";
        card.style.transition = "opacity .2s ease, transform .2s ease";
        setTimeout(() => card.remove(), 210);
      };

      btn.addEventListener("click", cerrar);
      card.append(dot, span, btn);
      stack.appendChild(card);
      setTimeout(cerrar, ms);
    };

    if (document.body) montar();
    else document.addEventListener("DOMContentLoaded", montar, { once: true });
  }

  function mvConfirm(opciones) {
    const cfg = typeof opciones === "string"
      ? { mensaje: opciones }
      : (opciones || {});

    const titulo = cfg.titulo || "Confirmar acción";
    const mensaje = cfg.mensaje || "¿Deseas continuar con esta acción?";
    const esPeligroso = cfg.peligroso !== undefined
      ? Boolean(cfg.peligroso)
      : /elimin|borrar|quitar|vaciar|descartar/i.test(`${titulo} ${mensaje}`);
    const textoConfirmar = cfg.textoConfirmar || (esPeligroso ? "Sí, eliminar" : "Confirmar");
    const textoCancelar = cfg.textoCancelar || "Cancelar";

    return new Promise((resolve) => {
      inyectarEstilosNotificaciones();
      const prev = document.getElementById("mv-confirm-modal");
      if (prev) prev.remove();

      const backdrop = document.createElement("div");
      backdrop.id = "mv-confirm-modal";
      backdrop.className = "mv-confirm-backdrop";
      backdrop.innerHTML = `
        <div class="mv-confirm-box" role="dialog" aria-modal="true" aria-labelledby="mv-cfm-title">
          <p class="mv-confirm-kicker">Movika · Confirmación</p>
          <h3 class="mv-confirm-title" id="mv-cfm-title"></h3>
          <p class="mv-confirm-msg" id="mv-cfm-msg"></p>
          <div class="mv-confirm-actions">
            <button type="button" class="mv-confirm-btn cancel" id="mv-cfm-cancel"></button>
            <button type="button" class="mv-confirm-btn ${esPeligroso ? "danger" : "ok"}" id="mv-cfm-ok"></button>
          </div>
        </div>
      `;

      backdrop.querySelector("#mv-cfm-title").textContent = titulo;
      backdrop.querySelector("#mv-cfm-msg").textContent = mensaje;
      backdrop.querySelector("#mv-cfm-cancel").textContent = textoCancelar;
      backdrop.querySelector("#mv-cfm-ok").textContent = textoConfirmar;

      let resuelto = false;
      const finalizar = (valor) => {
        if (resuelto) return;
        resuelto = true;
        document.removeEventListener("keydown", onKey);
        backdrop.remove();
        resolve(valor);
      };

      const onKey = (e) => {
        if (e.key === "Escape") finalizar(false);
      };

      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) finalizar(false);
      });
      backdrop.querySelector("#mv-cfm-cancel").addEventListener("click", () => finalizar(false));
      backdrop.querySelector("#mv-cfm-ok").addEventListener("click", () => finalizar(true));
      document.addEventListener("keydown", onKey);

      document.body.appendChild(backdrop);
      backdrop.querySelector("#mv-cfm-ok").focus();
    });
  }

  window.mvToast = mvToast;
  window.mvConfirm = mvConfirm;
  window.alert = function (msg) {
    mvToast(msg);
  };
})();
