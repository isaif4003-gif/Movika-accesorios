(function () {
  "use strict";

  function esVitrina() {
    return new URLSearchParams(window.location.search).has("vitrina") ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function inyectarEstilosRastreo() {
    if (document.getElementById("mv-track-css")) return;
    const style = document.createElement("style");
    style.id = "mv-track-css";
    style.textContent = `
      .mv-track-nav-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #faf9f6;
        color: #1c1917;
        border: 1px solid #dfd9ce;
        border-radius: 999px;
        padding: 6px 13px;
        font: 500 .75rem "Plus Jakarta Sans", system-ui, sans-serif;
        letter-spacing: .03em;
        cursor: pointer;
        white-space: nowrap;
        transition: all .2s ease;
      }
      .mv-track-nav-btn:hover {
        border-color: #0abab5;
        background: #f4fbfa;
      }
      .mv-track-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9600;
        background: rgba(20, 18, 16, 0.52);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .mv-track-modal {
        width: 100%;
        max-width: 500px;
        max-height: 86vh;
        background: #ffffff;
        color: #1c1917;
        border: 1px solid #e6e1d6;
        border-radius: 14px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.24);
      }
      .mv-track-head {
        padding: 18px 20px;
        background: #faf9f6;
        border-bottom: 1px solid #ece7dd;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .mv-track-head h3 {
        margin: 0;
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 1.3rem;
        font-weight: 600;
      }
      .mv-track-close {
        background: none;
        border: none;
        font-size: 1.4rem;
        color: #78716c;
        cursor: pointer;
      }
      .mv-track-body {
        padding: 18px 20px 22px;
        overflow-y: auto;
      }
      .mv-track-form {
        display: flex;
        gap: 8px;
        margin-top: 10px;
      }
      .mv-track-input {
        flex: 1;
        min-width: 0;
        border: 1px solid #dcd5c9;
        border-radius: 8px;
        padding: 10px 12px;
        font-size: .88rem;
        outline: none;
      }
      .mv-track-input:focus {
        border-color: #0abab5;
      }
      .mv-track-submit {
        background: #1c1917;
        color: #ffffff;
        border: none;
        border-radius: 8px;
        padding: 0 16px;
        font-size: .78rem;
        font-weight: 600;
        letter-spacing: .04em;
        cursor: pointer;
      }
      .mv-track-submit:hover {
        background: #0e8a86;
      }
      .mv-track-card {
        margin-top: 14px;
        border: 1px solid #e6e1d6;
        border-radius: 12px;
        padding: 14px;
        background: #faf9f6;
      }
      .mv-track-badge {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: .72rem;
        font-weight: 700;
        background: #eef6f5;
        color: #0e8a86;
        border: 1px solid #bfe3df;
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

  function abrirModalRastreo() {
    inyectarEstilosRastreo();
    const prev = document.getElementById("mv-track-backdrop");
    if (prev) prev.remove();

    const backdrop = document.createElement("div");
    backdrop.id = "mv-track-backdrop";
    backdrop.className = "mv-track-backdrop";
    backdrop.innerHTML = `
      <div class="mv-track-modal" role="dialog" aria-modal="true" aria-labelledby="mv-track-title">
        <div class="mv-track-head">
          <h3 id="mv-track-title">Rastrear mi pedido</h3>
          <button type="button" class="mv-track-close" aria-label="Cerrar">&times;</button>
        </div>
        <div class="mv-track-body">
          <p style="margin:0;font-size:.84rem;color:#57534e;line-height:1.5;">
            Ingresa los <strong>10 dígitos de tu WhatsApp</strong> con el que realizaste tu solicitud para consultar el estado de tus piezas en Plata Ley 925.
          </p>
          <form class="mv-track-form" id="mv-track-form">
            <input type="tel" class="mv-track-input" id="mv-track-tel" maxlength="15" placeholder="Ej. 55 1234 5678" required />
            <button type="submit" class="mv-track-submit" id="mv-track-btn">Consultar</button>
          </form>
          <div id="mv-track-results"></div>
        </div>
      </div>
    `;

    const cerrar = () => {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
    };
    const onKey = (e) => { if (e.key === "Escape") cerrar(); };

    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) cerrar(); });
    backdrop.querySelector(".mv-track-close").addEventListener("click", cerrar);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(backdrop);

    const inputTel = backdrop.querySelector("#mv-track-tel");
    const resultsEl = backdrop.querySelector("#mv-track-results");
    const btnSubmit = backdrop.querySelector("#mv-track-btn");
    inputTel.focus();

    backdrop.querySelector("#mv-track-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const digitos = inputTel.value.replace(/\D/g, "").slice(-10);
      if (digitos.length < 10) {
        resultsEl.innerHTML = `<p style="margin-top:14px;font-size:.83rem;color:#b91c1c;">Por favor escribe un número de WhatsApp válido de 10 dígitos.</p>`;
        return;
      }

      btnSubmit.disabled = true;
      btnSubmit.textContent = "Buscando...";
      resultsEl.innerHTML = `<p style="margin-top:14px;font-size:.83rem;color:#78716c;">Consultando pedidos asociados...</p>`;

      try {
        if (!window.clienteSupabase) throw new Error("Sin conexión");
        const { data, error } = await window.clienteSupabase.rpc("rastrear_pedidos_cliente", {
          p_whatsapp: digitos
        });

        if (error) throw error;
        const lista = Array.isArray(data) ? data : [];

        if (!lista.length) {
          resultsEl.innerHTML = `
            <div class="mv-track-card">
              <p style="margin:0;font-size:.84rem;color:#44403c;line-height:1.5;">
                No encontramos pedidos registrados con el número <strong>${esc(digitos)}</strong>. Si acabas de escribirnos por WhatsApp, en breve quedará registrado aquí.
              </p>
            </div>`;
          return;
        }

        resultsEl.innerHTML = "";
        lista.forEach((item) => {
          const paso = calcularProgreso(item.estado);
          const fechaStr = item.fecha
            ? new Date(item.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })
            : "";
          const card = document.createElement("div");
          card.className = "mv-track-card";
          card.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:.92rem;color:#1c1917;">${esc(item.folio)}</strong>
              <span class="mv-track-badge">${esc(item.estado)}</span>
            </div>
            <div style="font-size:.76rem;color:#78716c;margin-top:4px;">
              ${esc(item.cliente)} ${fechaStr ? "· " + esc(fechaStr) : ""}
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:12px 0 8px;">
              <div style="height:4px;border-radius:99px;background:${paso >= 1 ? "#0abab5" : "#e2dcd0"};"></div>
              <div style="height:4px;border-radius:99px;background:${paso >= 2 ? "#0abab5" : "#e2dcd0"};"></div>
              <div style="height:4px;border-radius:99px;background:${paso >= 3 ? "#0abab5" : "#e2dcd0"};"></div>
              <div style="height:4px;border-radius:99px;background:${paso >= 4 ? "#0abab5" : "#e2dcd0"};"></div>
            </div>
            <div style="font-size:.7rem;color:#78716c;display:flex;justify-content:space-between;">
              <span>Recibido</span><span>Preparando</span><span>Listo</span><span>Entregado</span>
            </div>
            ${Number(item.total) > 0 ? `<div style="margin-top:10px;font-size:.86rem;font-weight:700;color:#1c1917;">Total: $${Number(item.total).toLocaleString("es-MX")} MXN</div>` : ""}
            ${item.tipo === "pedido" ? `<button type="button" class="mv-track-submit mv-dl-client-pdf" style="margin-top:10px;padding:7px 12px;font-size:.73rem;">📄 Descargar comprobante PDF</button>` : ""}
          `;

          const btnPdf = card.querySelector(".mv-dl-client-pdf");
          if (btnPdf && typeof window.generarComprobanteMovikaPDF === "function") {
            btnPdf.addEventListener("click", () => {
              window.generarComprobanteMovikaPDF(item, { abrirWhatsapp: false });
            });
          }

          resultsEl.appendChild(card);
        });
      } catch (_) {
        resultsEl.innerHTML = `<p style="margin-top:14px;font-size:.83rem;color:#b91c1c;">No se pudo consultar en este momento. Intenta nuevamente en unos segundos.</p>`;
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.textContent = "Consultar";
      }
    });
  }

  function montarBotonRastreo() {
    if (!esVitrina() || document.getElementById("mv-track-nav-btn")) return;
    inyectarEstilosRastreo();

    const btn = document.createElement("button");
    btn.id = "mv-track-nav-btn";
    btn.type = "button";
    btn.className = "mv-track-nav-btn";
    btn.innerHTML = "<span>📦</span><span>Rastrear pedido</span>";
    btn.addEventListener("click", abrirModalRastreo);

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
    montarBotonRastreo();
    const obs = new MutationObserver(montarBotonRastreo);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initRastreo, 400));
  } else {
    setTimeout(initRastreo, 400);
  }
})();
