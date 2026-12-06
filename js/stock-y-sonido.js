(function () {
  "use strict";

  let audioCtx = null;
  let tituloOriginal = document.title || "Movika · Plata Ley 925";
  let pendientesSinVer = 0;

  function desbloquearAudio() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (_) {}
  }

  function reproducirTimbreMovika() {
    try {
      desbloquearAudio();
      if (!audioCtx) return;
      const ahora = audioCtx.currentTime;

      [659.25, 987.77].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ahora + idx * 0.14);

        gain.gain.setValueAtTime(0.001, ahora + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.14, ahora + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, ahora + idx * 0.14 + 0.55);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(ahora + idx * 0.14);
        osc.stop(ahora + idx * 0.14 + 0.58);
      });
    } catch (_) {}
  }

  function actualizarTituloPestana() {
    if (pendientesSinVer > 0) {
      document.title = `(${pendientesSinVer}) Movika · Nuevo pre-cliente`;
    } else {
      document.title = tituloOriginal;
    }
  }

  function iniciarAlertaSonoraAdmin() {
    const esVitrina = (new URLSearchParams(window.location.search).has("vitrina") || /^\/vitrina(?:\/|$)/i.test(window.location.pathname || "")) ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
    if (esVitrina) return;

    document.addEventListener("pointerdown", desbloquearAudio, { once: true });
    window.addEventListener("focus", () => {
      if (pendientesSinVer > 0) {
        pendientesSinVer = 0;
        actualizarTituloPestana();
      }
    });

    const conectarCanal = () => {
      const sb = window.clienteSupabase;
      if (!sb || window.__mvSoundChannelOk) return;
      window.__mvSoundChannelOk = true;

      sb.channel("movika-sonido-preclientes")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "solicitudes_vitrina" },
          (payload) => {
            reproducirTimbreMovika();
            pendientesSinVer += 1;
            actualizarTituloPestana();
            const nombre = payload?.new?.nombre || "Nuevo cliente";
            if (window.mvToast) {
              window.mvToast(`Nueva solicitud de "${nombre}" recibida desde la vitrina.`);
            }
          }
        )
        .subscribe();
    };

    conectarCanal();
    setTimeout(conectarCanal, 1500);
  }

  // Validacion de stock en vivo antes de confirmar pedido por WhatsApp en vitrina
  async function verificarStockCarrito() {
    const sb = window.clienteSupabase;
    if (!sb) return { ok: true };

    let carrito = [];
    for (const key of Object.keys(localStorage)) {
      if (/carrito|cart|movika/i.test(key)) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || "null");
          if (Array.isArray(parsed) && parsed.length && (parsed[0].nombrePieza || parsed[0].nombre || parsed[0].idProducto || parsed[0].id)) {
            carrito = parsed;
            break;
          }
        } catch (_) {}
      }
    }

    if (!carrito.length) return { ok: true };

    const { data: productos, error } = await sb.from("productos").select("id, nombre_pieza, stock");
    if (error || !Array.isArray(productos)) return { ok: true };

    const agotadas = [];
    carrito.forEach((item) => {
      const idItem = Number(item.idProducto || item.id);
      const nomItem = String(item.nombrePieza || item.nombre || "").toLowerCase().trim();
      const cantPedida = Number(item.cantidad || 1);

      const real = productos.find((p) =>
        (idItem && Number(p.id) === idItem) ||
        (nomItem && String(p.nombre_pieza || "").toLowerCase().trim() === nomItem)
      );

      if (real && Number(real.stock ?? 1) < cantPedida) {
        agotadas.push(real.nombre_pieza || item.nombrePieza || "Una pieza");
      }
    });

    if (agotadas.length > 0) {
      return {
        ok: false,
        mensaje: `Lo sentimos, "${agotadas.join(", ")}" ya no cuenta con existencias suficientes en este momento. Actualiza tu carrito para continuar.`
      };
    }

    return { ok: true };
  }

  function iniciarValidacionStockVitrina() {
    document.addEventListener(
      "click",
      async (e) => {
        const btn = e.target.closest("button, a");
        if (!btn || btn.dataset.mvStockChecked === "1") return;

        const texto = (btn.textContent || "").toLowerCase();
        const esBotonCierreCarrito =
          btn.id === "preperfil-enviar" ||
          (/whatsapp|confirmar pedido|enviar pedido/.test(texto) && btn.closest("#vit-carrito-drawer, #mv-preperfil-modal, [id*='carrito']"));

        if (!esBotonCierreCarrito) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        const check = await verificarStockCarrito();
        if (!check.ok) {
          if (window.mvToast) window.mvToast(check.mensaje, "warning", 5200);
          return;
        }

        btn.dataset.mvStockChecked = "1";
        btn.click();
        setTimeout(() => { delete btn.dataset.mvStockChecked; }, 800);
      },
      true
    );
  }

  function initFinal() {
    iniciarAlertaSonoraAdmin();
    iniciarValidacionStockVitrina();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFinal);
  } else {
    initFinal();
  }
})();
