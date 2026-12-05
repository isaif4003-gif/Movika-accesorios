(function () {
  "use strict";

  const WHATSAPP_FALLBACK = "525531190259";

  function formatoMoneda(n) {
    return "$" + Number(n || 0).toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + " MXN";
  }

  function formatoFecha(fechaRaw) {
    try {
      const d = fechaRaw ? new Date(fechaRaw) : new Date();
      if (isNaN(d.getTime())) return String(fechaRaw || "");
      return d.toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      });
    } catch (_) {
      return "";
    }
  }

  function normalizarPartidas(pedido) {
    const raw = pedido.detalles || pedido.productos || pedido.items || "";
    if (Array.isArray(raw)) {
      return raw.map((it) => ({
        concepto: String(it.nombre || it.nombrePieza || it.pieza || "Pieza Plata Ley 925"),
        cantidad: Number(it.cantidad || 1),
        subtotal: Number(it.subtotal ?? (Number(it.precio || 0) * Number(it.cantidad || 1)))
      }));
    }

    const texto = String(raw || "").trim();
    if (texto.startsWith("[")) {
      try {
        const arr = JSON.parse(texto);
        if (Array.isArray(arr) && arr.length) {
          return arr.map((it) => ({
            concepto: String(it.nombre || it.nombrePieza || "Pieza Plata Ley 925"),
            cantidad: Number(it.cantidad || 1),
            subtotal: Number(it.subtotal ?? (Number(it.precio || 0) * Number(it.cantidad || 1)))
          }));
        }
      } catch (_) {}
    }

    const lineas = texto
      .split(/\n+/)
      .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
      .filter(Boolean);

    if (lineas.length > 0) {
      return lineas.map((l, idx) => ({
        concepto: l,
        cantidad: 1,
        subtotal: idx === 0 && lineas.length === 1 ? Number(pedido.total || 0) : null
      }));
    }

    return [{
      concepto: "Joyería en Plata Ley 925 · Movika",
      cantidad: 1,
      subtotal: Number(pedido.total || 0)
    }];
  }

  function generarComprobanteMovikaPDF(pedido, opciones) {
    const opts = opciones || {};
    const jspdfLib = window.jspdf && window.jspdf.jsPDF;
    if (!jspdfLib) {
      if (window.mvToast) window.mvToast("Cargando generador PDF, intenta en un segundo.", "warning");
      return null;
    }

    const folio = String(pedido.folio || ("MV-" + String(pedido.idPedido || pedido.id || "0001").padStart(4, "0")));
    const cliente = String(pedido.cliente || pedido.nombreCliente || "Cliente Movika");
    const whatsapp = String(pedido.whatsapp || pedido.contactoWhatsapp || "");
    const estado = String(pedido.estado || "Confirmado");
    const fecha = formatoFecha(pedido.fecha || pedido.fechaPedido);
    const total = Number(pedido.total || 0);
    const notas = String(pedido.notas || "").trim();
    const partidas = normalizarPartidas(pedido);

    const doc = new jspdfLib({ orientation: "portrait", unit: "mm", format: "letter" });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 18;
    const contentW = pageW - margin * 2;

    // Encabezado boutique
    doc.setFillColor(28, 25, 23);
    doc.rect(0, 0, pageW, 38, "F");

    doc.setFillColor(10, 186, 181);
    doc.rect(0, 38, pageW, 1.5, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("times", "bold");
    doc.setFontSize(22);
    doc.text("M O V I K A", margin, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(214, 211, 209);
    doc.text("JOYERÍA EN PLATA LEY 925  ·  COMPROBANTE DE PEDIDO", margin, 26);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(folio, pageW - margin, 18, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(214, 211, 209);
    doc.text(fecha, pageW - margin, 25, { align: "right" });
    doc.text("Estado: " + estado, pageW - margin, 31, { align: "right" });

    // Datos del cliente y cobertura
    let y = 50;
    doc.setFillColor(250, 249, 246);
    doc.setDrawColor(230, 225, 214);
    doc.roundedRect(margin, y, contentW, 26, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(120, 113, 108);
    doc.text("DATOS DEL CLIENTE", margin + 5, y + 6.5);
    doc.text("COBERTURA DE ENTREGA", pageW / 2 + 4, y + 6.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(28, 25, 23);
    doc.text(cliente, margin + 5, y + 13.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(68, 64, 60);
    doc.text(whatsapp ? "WhatsApp: " + whatsapp : "Contacto directo Movika", margin + 5, y + 19.5);
    doc.text("Área Metropolitana CDMX y Estado de México", pageW / 2 + 4, y + 13.5);
    doc.text("Material: Plata Ley 925 auténtica", pageW / 2 + 4, y + 19.5);

    // Tabla de piezas
    y += 35;
    doc.setFillColor(244, 242, 237);
    doc.rect(margin, y, contentW, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(28, 25, 23);
    doc.text("DESCRIPCIÓN DE LA PIEZA", margin + 4, y + 5.3);
    doc.text("CANT.", pageW - margin - 42, y + 5.3, { align: "center" });
    doc.text("IMPORTE", pageW - margin - 4, y + 5.3, { align: "right" });

    y += 13;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);

    partidas.forEach((p) => {
      const envueltas = doc.splitTextToSize(p.concepto, contentW - 58);
      doc.setTextColor(28, 25, 23);
      doc.text(envueltas, margin + 4, y);
      doc.text(String(p.cantidad), pageW - margin - 42, y, { align: "center" });
      if (p.subtotal !== null && !isNaN(p.subtotal)) {
        doc.text(formatoMoneda(p.subtotal), pageW - margin - 4, y, { align: "right" });
      }
      const altoFila = Math.max(8, envueltas.length * 5 + 3);
      doc.setDrawColor(238, 235, 228);
      doc.line(margin, y + altoFila - 3, pageW - margin, y + altoFila - 3);
      y += altoFila;
    });

    if (notas) {
      y += 2;
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.setTextColor(87, 83, 78);
      const notasLines = doc.splitTextToSize("Nota del pedido: " + notas, contentW - 8);
      doc.text(notasLines, margin + 4, y);
      y += notasLines.length * 4.5 + 3;
    }

    // Total
    y += 4;
    doc.setFillColor(28, 25, 23);
    doc.roundedRect(pageW - margin - 76, y, 76, 12, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    doc.text("TOTAL:", pageW - margin - 71, y + 7.7);
    doc.text(formatoMoneda(total), pageW - margin - 4, y + 7.7, { align: "right" });

    // Bloque de Agradecimiento y Frase Movika (Opcion 2)
    y += 22;
    doc.setFillColor(244, 251, 250);
    doc.setDrawColor(191, 227, 223);
    doc.roundedRect(margin, y, contentW, 24, 2, 2, "FD");

    doc.setFont("times", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(14, 138, 134);
    doc.text("Gracias por preferirnos como tu joyería", pageW / 2, y + 8.5, { align: "center" });

    doc.setFont("times", "italic");
    doc.setFontSize(10.5);
    doc.setTextColor(41, 37, 36);
    doc.text(
      "“Cada joya guarda un momento especial; gracias por permitir que Movika brille contigo.”",
      pageW / 2,
      y + 16.5,
      { align: "center" }
    );

    // Apartado de Cuidados de la Plata Ley 925 (sin garantia)
    y += 32;
    doc.setFillColor(250, 249, 246);
    doc.setDrawColor(230, 225, 214);
    doc.roundedRect(margin, y, contentW, 34, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(28, 25, 23);
    doc.text("CUIDADOS DE TU PLATA LEY 925", margin + 5, y + 7);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.3);
    doc.setTextColor(68, 64, 60);
    doc.text("• Evita el contacto directo con perfumes, cremas, cloro o agua de alberca.", margin + 5, y + 13.5);
    doc.text("• Guarda cada pieza por separado en su bolsita cerrada cuando no la uses.", margin + 5, y + 19.5);
    doc.text("• Límpiala suavemente con un paño seco de microfibra para conservar su brillo natural.", margin + 5, y + 25.5);

    // Pie de documento
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(120, 113, 108);
    doc.text(
      "Movika · Plata Ley 925 · Entregas y envíos en CDMX y Estado de México",
      pageW / 2,
      doc.internal.pageSize.getHeight() - 12,
      { align: "center" }
    );

    const nombreArchivo = `Comprobante-${folio.replace(/[^a-zA-Z0-9\-]/g, "")}.pdf`;
    doc.save(nombreArchivo);

    if (opts.abrirWhatsapp) {
      const telLimpio = whatsapp.replace(/\D/g, "");
      const destino = telLimpio.length === 10 ? "52" + telLimpio : (telLimpio || WHATSAPP_FALLBACK);
      const msg = `Hola ${cliente}, te comparto el comprobante en PDF de tu pedido ${folio} en Movika. ¡Gracias por preferirnos!`;
      if (window.mvToast) {
        window.mvToast(`PDF "${nombreArchivo}" descargado. Adjúntalo en el chat de WhatsApp.`);
      }
      setTimeout(() => {
        window.open(`https://wa.me/${destino}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      }, 450);
    } else if (window.mvToast) {
      window.mvToast(`Comprobante ${nombreArchivo} descargado.`);
    }

    return nombreArchivo;
  }

  window.generarComprobanteMovikaPDF = generarComprobanteMovikaPDF;

  // Inyectar botones de PDF en tarjetas/filas de pedidos del panel de administracion
  async function decorarPedidosAdmin() {
    if (!window.Datos || typeof window.Datos.obtenerPedidos !== "function") return;
    const candidatos = Array.from(document.querySelectorAll("[data-pedido-id], .pedido-card, .tarjeta-pedido, tr"));
    if (!candidatos.length) return;

    let pedidos = [];
    let clientes = [];
    try {
      pedidos = await window.Datos.obtenerPedidos();
      if (typeof window.Datos.obtenerClientes === "function") {
        clientes = await window.Datos.obtenerClientes();
      }
    } catch (_) {
      return;
    }
    if (!Array.isArray(pedidos) || !pedidos.length) return;

    const mapaClientes = new Map(
      (clientes || []).map((c) => [Number(c.idCliente), c])
    );

    pedidos.forEach((ped) => {
      const idPed = Number(ped.idPedido || ped.id);
      if (!idPed) return;

      let contenedor = document.querySelector(`[data-pedido-id="${idPed}"]`);
      if (!contenedor) {
        const folioTexto = "#" + idPed;
        const folioPad = String(idPed).padStart(4, "0");
        contenedor = candidatos.find((el) => {
          if (el.dataset.mvPdfAttached) return false;
          const t = el.textContent || "";
          return (t.includes(folioTexto) || t.includes(folioPad)) &&
            /pendiente|proceso|entregado|listo|cancelado|\$/i.test(t);
        });
      }

      if (!contenedor || contenedor.dataset.mvPdfAttached) return;
      contenedor.dataset.mvPdfAttached = "1";

      const cli = mapaClientes.get(Number(ped.idCliente)) || {};
      const datosPdf = {
        idPedido: idPed,
        folio: "MV-" + String(idPed).padStart(4, "0"),
        cliente: ped.nombreCliente || cli.nombre || "Cliente Movika",
        whatsapp: ped.contactoWhatsapp || cli.contactoWhatsapp || "",
        estado: ped.estado || "Confirmado",
        fecha: ped.fechaPedido || ped.createdAt || new Date().toISOString(),
        total: Number(ped.total || 0),
        detalles: ped.detalles || ped.descripcion || "",
        notas: ped.notas || ""
      };

      const barra = document.createElement("div");
      barra.style.cssText = "display:inline-flex;flex-wrap:wrap;gap:6px;margin-top:8px;";
      barra.innerHTML = `
        <button type="button" class="boton boton-chico mv-btn-pdf" style="font-size:.73rem;">📄 Descargar PDF</button>
        <button type="button" class="boton boton-chico mv-btn-pdf-wa" style="font-size:.73rem;border-color:#0abab5;color:#0e8a86;">📲 PDF + WhatsApp</button>
      `;

      barra.querySelector(".mv-btn-pdf").addEventListener("click", (e) => {
        e.stopPropagation();
        generarComprobanteMovikaPDF(datosPdf, { abrirWhatsapp: false });
      });

      barra.querySelector(".mv-btn-pdf-wa").addEventListener("click", (e) => {
        e.stopPropagation();
        generarComprobanteMovikaPDF(datosPdf, { abrirWhatsapp: true });
      });

      const targetActions = contenedor.querySelector(".acciones, .pedido-acciones, td:last-child") || contenedor;
      targetActions.appendChild(barra);
    });
  }

  function initPdfAdmin() {
    decorarPedidosAdmin();
    const obs = new MutationObserver(() => {
      clearTimeout(window.__mvPdfTimer);
      window.__mvPdfTimer = setTimeout(decorarPedidosAdmin, 250);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initPdfAdmin, 500));
  } else {
    setTimeout(initPdfAdmin, 500);
  }
})();
