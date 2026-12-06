(function () {
  "use strict";

  function esVitrina() {
    return (new URLSearchParams(window.location.search).has("vitrina") || /^\/vitrina(?:\/|$)/i.test(window.location.pathname || "")) ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function inyectarEstilosLegal() {
    if (document.getElementById("mv-legal-css")) return;
    const style = document.createElement("style");
    style.id = "mv-legal-css";
    style.textContent = `
      .mv-legal-bar {
        margin-top: 26px;
        padding-top: 18px;
        border-top: 1px solid rgba(255, 255, 255, 0.14);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        font-size: 0.76rem;
        color: #a8a29e;
      }
      .mv-legal-links {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
      }
      .mv-legal-link {
        background: none;
        border: none;
        padding: 0;
        color: #e7e5e4;
        font: inherit;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
        transition: color 0.2s ease;
      }
      .mv-legal-link:hover {
        color: #0abab5;
      }
      .mv-legal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9500;
        background: rgba(20, 18, 16, 0.55);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .mv-legal-modal {
        width: 100%;
        max-width: 620px;
        max-height: 84vh;
        background: #ffffff;
        color: #1c1917;
        border: 1px solid #e6e1d6;
        border-radius: 14px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
      }
      .mv-legal-head {
        padding: 18px 22px;
        background: #faf9f6;
        border-bottom: 1px solid #ece7dd;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .mv-legal-head h3 {
        margin: 0;
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 1.32rem;
        font-weight: 600;
        color: #1c1917;
      }
      .mv-legal-close {
        background: none;
        border: none;
        font-size: 1.4rem;
        line-height: 1;
        color: #78716c;
        cursor: pointer;
      }
      .mv-legal-close:hover { color: #1c1917; }
      .mv-legal-body {
        padding: 20px 22px 24px;
        overflow-y: auto;
        font-size: 0.85rem;
        line-height: 1.62;
        color: #44403c;
      }
      .mv-legal-body h4 {
        margin: 16px 0 6px;
        font-size: 0.9rem;
        font-weight: 700;
        color: #1c1917;
      }
      .mv-legal-body h4:first-child { margin-top: 0; }
      .mv-legal-body p { margin: 0 0 10px; }
    `;
    document.head.appendChild(style);
  }

  const DOCUMENTOS = {
    privacidad: {
      titulo: "Aviso de Privacidad Integral · Movika",
      html: `
        <h4>1. Responsable del tratamiento de tus datos</h4>
        <p><strong>Movika</strong>, boutique de joyería en Plata Ley 925 con operación en Cuautitlán, Estado de México y Área Metropolitana de la CDMX, es responsable del uso y protección de los datos personales que nos proporcionas a través de nuestra vitrina digital.</p>
        <h4>2. Datos personales que recabamos</h4>
        <p>Para gestionar tus solicitudes de apartado, compras y entregas personales únicamente solicitamos tu <strong>nombre o alias</strong>, <strong>número de contacto de WhatsApp</strong> y el detalle de las piezas o medidas seleccionadas. No recabamos datos bancarios ni contraseñas en este sitio.</p>
        <h4>3. Finalidades del tratamiento</h4>
        <p>Tus datos se utilizan exclusivamente para: confirmar disponibilidad de piezas en Plata Ley 925, coordinar puntos de entrega o envíos dentro de CDMX y Estado de México, dar seguimiento a tu pedido y brindarte atención personalizada por WhatsApp.</p>
        <h4>4. Transferencia y resguardo de información</h4>
        <p>Movika no vende, alquila ni comparte tus datos personales con terceros ajenos a la operación de entrega de tu pedido. La información se resguarda con controles de acceso restringido.</p>
        <h4>5. Derechos ARCO y contacto</h4>
        <p>En cualquier momento puedes solicitar el acceso, rectificación, cancelación u oposición (Derechos ARCO) respecto a tus datos enviándonos un mensaje directo a nuestro canal oficial de WhatsApp indicando tu nombre y número registrado.</p>
      `
    },
    terminos: {
      titulo: "Términos y Condiciones de Compra · Movika",
      html: `
        <h4>1. Autenticidad del material</h4>
        <p>Todas las piezas comercializadas por <strong>Movika</strong> están elaboradas en <strong>Plata Ley 925</strong> auténtica. Cada joya se revisa cuidadosamente antes de su entrega y se presenta lista para obsequio.</p>
        <h4>2. Alcance de personalización</h4>
        <p>No realizamos grabados de nombres, fechas ni fabricación de diseños especiales desde cero. Únicamente contamos con modelos de collares o piezas con iniciales o letras sujetos a disponibilidad de inventario.</p>
        <h4>3. Cobertura de entregas y envíos</h4>
        <p>Las entregas personales sin costo se realizan en puntos céntricos acordados en la zona de Cuautitlán y alrededores. Los envíos aplican <strong>únicamente dentro del Área Metropolitana de la Ciudad de México (CDMX) y el Estado de México (Edomex)</strong>.</p>
        <h4>4. Precios, apartados y disponibilidad</h4>
        <p>Todos los precios están expresados en Pesos Mexicanos (MXN). El envío de tu lista desde la vitrina hacia WhatsApp inicia la confirmación de existencias y el acuerdo de pago y punto de entrega.</p>
        <h4>5. Revisión al recibir y cuidados de la pieza</h4>
        <p>Te invitamos a revisar tu joya al momento de la entrega. Debido a la naturaleza del metal precioso, no ofrecemos pólizas de garantía posteriores a la entrega; junto con tu nota de compra recibirás la guía de cuidados para conservar el brillo natural de tu Plata Ley 925.</p>
      `
    }
  };

  function abrirModalLegal(clave) {
    const doc = DOCUMENTOS[clave];
    if (!doc) return;
    inyectarEstilosLegal();
    const prev = document.getElementById("mv-legal-backdrop");
    if (prev) prev.remove();

    const backdrop = document.createElement("div");
    backdrop.id = "mv-legal-backdrop";
    backdrop.className = "mv-legal-backdrop";
    backdrop.innerHTML = `
      <div class="mv-legal-modal" role="dialog" aria-modal="true" aria-labelledby="mv-legal-title">
        <div class="mv-legal-head">
          <h3 id="mv-legal-title">${doc.titulo}</h3>
          <button type="button" class="mv-legal-close" aria-label="Cerrar">&times;</button>
        </div>
        <div class="mv-legal-body">${doc.html}</div>
      </div>
    `;

    const cerrar = () => {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
    };
    const onKey = (e) => { if (e.key === "Escape") cerrar(); };

    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) cerrar(); });
    backdrop.querySelector(".mv-legal-close").addEventListener("click", cerrar);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(backdrop);
  }

  function montarBarraLegal() {
    if (!esVitrina()) return;
    const footer = document.querySelector(".pd-footer");
    if (!footer || footer.querySelector(".mv-legal-bar")) return;

    inyectarEstilosLegal();
    const bar = document.createElement("div");
    bar.className = "mv-legal-bar";
    bar.innerHTML = `
      <span>© ${new Date().getFullYear()} Movika · Plata Ley 925 · Cobertura en CDMX y Estado de México</span>
      <div class="mv-legal-links">
        <button type="button" class="mv-legal-link" data-legal="privacidad">Aviso de Privacidad</button>
        <button type="button" class="mv-legal-link" data-legal="terminos">Términos y Condiciones</button>
      </div>
    `;
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-legal]");
      if (btn) abrirModalLegal(btn.dataset.legal);
    });
    footer.appendChild(bar);
  }

  function initLegal() {
    montarBarraLegal();
    const obs = new MutationObserver(montarBarraLegal);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initLegal, 350));
  } else {
    setTimeout(initLegal, 350);
  }
})();
