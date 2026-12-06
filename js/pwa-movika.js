(function () {
  "use strict";

  const SW_URL = "/sw.js";
  const KEY_ULTIMO_PEDIDO = "movika_admin_last_pedido_id_v1";
  const KEY_ULTIMO_CLIENTE = "movika_admin_last_cliente_id_v1";
  let deferredInstallPrompt = null;
  let swRegistration = null;

  function esVitrina() {
    return (new URLSearchParams(window.location.search).has("vitrina") || /^\/vitrina(?:\/|$)/i.test(window.location.pathname || "")) ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function esStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }

  function esIOS() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent || "");
  }

  // 1. Registrar Service Worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(SW_URL)
        .then((reg) => { swRegistration = reg; })
        .catch(() => {});
    });
  }

  // 2. Capturar evento nativo de instalacion (Android / Chrome / Edge)
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    actualizarBarraPwa();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    const bar = document.getElementById("mv-pwa-bar");
    if (bar) bar.remove();
    if (window.mvToast) {
      window.mvToast(esVitrina()
        ? "App Movika Accesorios instalada correctamente."
        : "App Movika Admin instalada correctamente.");
    }
  });

  // 3. Tono suave de aviso en Movika Admin
  function reproducirTimbreAdmin() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const ahora = ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ahora + i * 0.14);
        gain.gain.setValueAtTime(0.001, ahora + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.12, ahora + i * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ahora + i * 0.14 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ahora + i * 0.14);
        osc.stop(ahora + i * 0.14 + 0.36);
      });
    } catch (_) {}
  }

  // 4. Disparar notificacion nativa en el dispositivo de la duena
  async function notificarDuenaPedidoNuevo(titulo, cuerpo, tag) {
    reproducirTimbreAdmin();
    if (window.mvToast) {
      window.mvToast(`${titulo}: ${cuerpo}`, "info", 6500);
    }

    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const opciones = {
      body: cuerpo,
      icon: "/icons/admin-192.png",
      badge: "/icons/admin-192.png",
      tag: tag || "movika-nuevo-pedido",
      renotify: true,
      vibrate: [180, 90, 180],
      data: { url: "/admin" }
    };

    try {
      const reg = swRegistration || (navigator.serviceWorker && await navigator.serviceWorker.getRegistration());
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(titulo, opciones);
      } else {
        new Notification(titulo, opciones);
      }
    } catch (_) {}
  }

  // 5. Escucha en tiempo real (Supabase Realtime + respaldo cada 20s) solo en Admin
  function iniciarMonitorPedidosAdmin() {
    if (esVitrina()) return;
    const sb = window.clienteSupabase;
    if (!sb) return;

    const anunciados = new Set();
    const registrarAviso = (clave, titulo, cuerpo) => {
      if (anunciados.has(clave)) return;
      anunciados.add(clave);
      notificarDuenaPedidoNuevo(titulo, cuerpo, clave);
    };

    // Suscripcion Realtime inmediata
    try {
      sb.channel("movika-admin-push-live")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "pedidos" }, (payload) => {
          const p = payload && payload.new;
          if (!p) return;
          const folio = p.folio || `#${p.id}`;
          const total = Number(p.total || 0);
          registrarAviso(
            `ped-${p.id}`,
            `Nuevo pedido recibido (${folio})`,
            total > 0 ? `Monto: $${total.toLocaleString("es-MX")} MXN · Revisa el panel.` : "Revisa los detalles en el panel."
          );
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "clientes" }, (payload) => {
          const c = payload && payload.new;
          if (!c) return;
          const nombre = c.nombre || "Cliente vitrina";
          registrarAviso(
            `cli-${c.id}`,
            "Nueva solicitud desde la vitrina",
            `${nombre} envió una solicitud de piezas.`
          );
        })
        .subscribe();
    } catch (_) {}

    // Respaldo de verificacion silenciosa cada 20 segundos
    const verificarNuevosRegistros = async () => {
      try {
        const [{ data: peds }, { data: clis }] = await Promise.all([
          sb.from("pedidos").select("id, folio, total").order("id", { ascending: false }).limit(1),
          sb.from("clientes").select("id, nombre").order("id", { ascending: false }).limit(1)
        ]);

        if (Array.isArray(peds) && peds[0]) {
          const maxId = Number(peds[0].id || 0);
          const prevId = Number(sessionStorage.getItem(KEY_ULTIMO_PEDIDO) || 0);
          if (prevId > 0 && maxId > prevId) {
            const p = peds[0];
            registrarAviso(
              `ped-${p.id}`,
              `Nuevo pedido recibido (${p.folio || "#" + p.id})`,
              Number(p.total) > 0 ? `Total: $${Number(p.total).toLocaleString("es-MX")} MXN` : "Nuevo pedido listo para gestionar."
            );
          }
          if (maxId > 0) sessionStorage.setItem(KEY_ULTIMO_PEDIDO, String(maxId));
        }

        if (Array.isArray(clis) && clis[0]) {
          const maxCli = Number(clis[0].id || 0);
          const prevCli = Number(sessionStorage.getItem(KEY_ULTIMO_CLIENTE) || 0);
          if (prevCli > 0 && maxCli > prevCli) {
            registrarAviso(
              `cli-${clis[0].id}`,
              "Nueva solicitud desde la vitrina",
              `${clis[0].nombre || "Cliente"} registró una solicitud de compra.`
            );
          }
          if (maxCli > 0) sessionStorage.setItem(KEY_ULTIMO_CLIENTE, String(maxCli));
        }
      } catch (_) {}
    };

    verificarNuevosRegistros();
    setInterval(verificarNuevosRegistros, 20000);
  }

  // 6. Barra discreta para instalar App y activar notificaciones en Admin
  function actualizarBarraPwa() {
    if (!document.body) return;
    const vit = esVitrina();
    const instalada = esStandalone();
    const permisoNotif = (!vit && "Notification" in window) ? Notification.permission : "granted";

    const necesitaInstall = !instalada && (Boolean(deferredInstallPrompt) || esIOS());
    const necesitaPermiso = !vit && permisoNotif === "default";

    let bar = document.getElementById("mv-pwa-bar");
    if (!necesitaInstall && !necesitaPermiso) {
      if (bar) bar.remove();
      return;
    }

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "mv-pwa-bar";
      bar.style.cssText = [
        "position:fixed", "right:18px", "bottom:18px", "z-index:119",
        "background:#ffffff", "color:#1c1917", "border:1px solid #e2dcd0",
        "border-left:3px solid #0abab5", "border-radius:10px",
        "padding:9px 12px", "display:inline-flex", "align-items:center", "gap:8px",
        "box-shadow:0 12px 30px rgba(28,25,23,.11)",
        "font:500 12px 'Plus Jakarta Sans',system-ui,sans-serif"
      ].join(";");
      document.body.appendChild(bar);
    }

    const botones = [];
    if (necesitaPermiso) {
      botones.push(`<button type="button" id="mv-pwa-notif-btn" style="background:#f4f0e8;color:#1c1917;border:1px solid #cfc6b6;border-radius:6px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">Activar alertas</button>`);
    }
    if (necesitaInstall) {
      const labelApp = vit ? "Instalar App Movika" : "Instalar Movika Admin";
      botones.push(`<button type="button" id="mv-pwa-install-btn" style="background:#1c1917;color:#ffffff;border:none;border-radius:6px;padding:6px 11px;font-size:11px;font-weight:700;cursor:pointer;">${labelApp}</button>`);
    }
    botones.push(`<button type="button" id="mv-pwa-close-btn" aria-label="Cerrar" style="background:none;border:none;color:#78716c;font-size:15px;cursor:pointer;padding:0 3px;">&times;</button>`);

    bar.innerHTML = botones.join("");

    const btnNotif = bar.querySelector("#mv-pwa-notif-btn");
    if (btnNotif) {
      btnNotif.addEventListener("click", async () => {
        try {
          const res = await Notification.requestPermission();
          if (res === "granted") {
            notificarDuenaPedidoNuevo(
              "Alertas activadas en Movika Admin",
              "Recibirás un aviso aquí cada vez que llegue un pedido nuevo.",
              "movika-test-notif"
            );
          } else if (window.mvToast) {
            window.mvToast("Permiso de notificaciones bloqueado en el navegador.", "warning");
          }
          actualizarBarraPwa();
        } catch (_) {}
      });
    }

    const btnInstall = bar.querySelector("#mv-pwa-install-btn");
    if (btnInstall) {
      btnInstall.addEventListener("click", async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice.catch(() => {});
          deferredInstallPrompt = null;
          actualizarBarraPwa();
        } else if (esIOS()) {
          const nombreApp = vit ? "Movika" : "Movika Admin";
          if (window.mvToast) {
            window.mvToast(`En Safari pulsa Compartir (cuadro con flecha) y luego "Agregar a pantalla de inicio" para instalar ${nombreApp}.`, "info", 7000);
          }
        }
      });
    }

    bar.querySelector("#mv-pwa-close-btn").addEventListener("click", () => bar.remove());
  }

  function initPwa() {
    // Blindar modo vitrina cuando se abre desde la App instalada de Clientes
    if (esStandalone() && esVitrina()) {
      document.querySelectorAll("[data-ir-admin], .btn-ir-admin").forEach((el) => el.remove());
    }
    actualizarBarraPwa();
    iniciarMonitorPedidosAdmin();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initPwa, 450));
  } else {
    setTimeout(initPwa, 450);
  }
})();
