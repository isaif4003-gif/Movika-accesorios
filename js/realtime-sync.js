(function () {
  "use strict";

  const STORAGE_CUENTAS = "movika_vitrina_cuentas_v1";
  const STORAGE_SESION = "movika_vitrina_sesion_v1";
  const STORAGE_CARRITO = "movika_vitrina_carrito_invitado_v1";

  function esVitrina() {
    return (new URLSearchParams(window.location.search).has("vitrina") || /^\/vitrina(?:\/|$)/i.test(window.location.pathname || "")) ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  function norm(s) {
    return String(s || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().trim();
  }

  function mostrarAvisoSuave(mensaje) {
    let toast = document.getElementById("mv-realtime-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "mv-realtime-toast";
      toast.style.cssText =
        "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:180;" +
        "background:#111111;color:#ffffff;padding:10px 18px;border-radius:999px;" +
        "font-size:.78rem;letter-spacing:.03em;box-shadow:0 12px 30px rgba(0,0,0,.22);" +
        "opacity:0;transition:opacity .25s ease;pointer-events:none;";
      document.body.appendChild(toast);
    }
    toast.textContent = mensaje;
    toast.style.opacity = "1";
    clearTimeout(mostrarAvisoSuave._t);
    mostrarAvisoSuave._t = setTimeout(() => { toast.style.opacity = "0"; }, 3400);
  }

  // ------------------------------------------------------------------
  // 1. MODO ADMINISTRACIÓN: refresco automático de pre-clientes
  // ------------------------------------------------------------------
  function refrescarBandejasAdmin() {
    const btnInicio = document.getElementById("mv-adm-refresh-inicio");
    if (btnInicio) btnInicio.click();

    const btnClientes = document.getElementById("mv-adm-refresh-clientes");
    if (btnClientes) btnClientes.click();
    if (typeof window.__mvActualizarBarraGlobalAdmin === "function") window.__mvActualizarBarraGlobalAdmin();

    if (!btnInicio && !btnClientes && window.clienteSupabase) {
      window.clienteSupabase
        .from("solicitudes_vitrina")
        .select("id", { count: "exact", head: true })
        .eq("estado", "por_confirmar")
        .then(({ count }) => {
          const navClientes = Array.from(document.querySelectorAll("aside button, aside a, nav button, nav a")).find(
            (el) => /\bclientes\b/i.test(el.textContent || "")
          );
          if (!navClientes) return;
          let pill = navClientes.querySelector(".mv-nav-pill");
          const total = Number(count || 0);
          if (total > 0) {
            if (!pill) {
              pill = document.createElement("span");
              pill.className = "mv-nav-pill";
              pill.style.cssText =
                "margin-left:auto;background:#d97706;color:#fff;font-size:.66rem;font-weight:700;padding:1px 7px;border-radius:999px;";
              navClientes.appendChild(pill);
            }
            pill.textContent = `+${total}`;
          } else if (pill) {
            pill.remove();
          }
        })
        .catch(() => {});
    }
  }

  function iniciarRealtimeAdmin(sb) {
    sb.channel("mv-admin-solicitudes-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "solicitudes_vitrina" },
        (payload) => {
          refrescarBandejasAdmin();
          if (payload && payload.eventType === "INSERT" && payload.new) {
            mostrarAvisoSuave(`Nuevo pre-cliente desde vitrina: ${payload.new.nombre || "Prospecto"}`);
          }
        }
      )
      .subscribe();

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refrescarBandejasAdmin();
    });

    setInterval(refrescarBandejasAdmin, 15000);
  }

  // ------------------------------------------------------------------
  // 2. MODO VITRINA: limpieza de caché y actualización de precios al vuelo
  // ------------------------------------------------------------------
  async function sincronizarCatalogoYCarritoVitrina(sb, huboCambioEnVivo) {
    try {
      const { data: rows, error } = await sb.from("productos").select("*");
      if (error || !Array.isArray(rows)) return;

      const porId = new Map();
      const porNombre = new Map();
      rows.forEach((r) => {
        const precioNum = Number(r.precio_venta ?? r.precioVenta ?? r.precio ?? 0);
        const nombre = r.nombre_pieza || r.nombrePieza || r.nombre || "";
        const item = {
          id: r.id,
          nombre,
          precio: precioNum,
          imagen: r.imagen_url || r.imagenUrl || r.imagen || ""
        };
        if (r.id !== undefined && r.id !== null) porId.set(String(r.id), item);
        if (nombre) porNombre.set(norm(nombre), item);
      });

      // Actualizar precios guardados en carrito de invitado y cuenta vitrina para evitar cobros viejos
      let precioAjustadoEnCarrito = false;
      try {
        const inv = JSON.parse(localStorage.getItem(STORAGE_CARRITO) || "[]");
        if (Array.isArray(inv) && inv.length) {
          inv.forEach((it) => {
            const match = porId.get(String(it.idProducto || it.id)) || porNombre.get(norm(it.nombrePieza || it.nombre));
            if (match && match.precio > 0 && Number(it.precio) !== match.precio) {
              it.precio = match.precio;
              precioAjustadoEnCarrito = true;
            }
          });
          if (precioAjustadoEnCarrito) {
            localStorage.setItem(STORAGE_CARRITO, JSON.stringify(inv));
          }
        }
      } catch (_) {}

      try {
        const sesion = JSON.parse(localStorage.getItem(STORAGE_SESION) || "null");
        const cuentas = JSON.parse(localStorage.getItem(STORAGE_CUENTAS) || "[]");
        if (sesion && sesion.identificador && Array.isArray(cuentas)) {
          let cambioCuenta = false;
          cuentas.forEach((c) => {
            if (c.identificador === sesion.identificador && Array.isArray(c.carrito)) {
              c.carrito.forEach((it) => {
                const match = porId.get(String(it.idProducto || it.id)) || porNombre.get(norm(it.nombrePieza || it.nombre));
                if (match && match.precio > 0 && Number(it.precio) !== match.precio) {
                  it.precio = match.precio;
                  cambioCuenta = true;
                  precioAjustadoEnCarrito = true;
                }
              });
            }
          });
          if (cambioCuenta) {
            localStorage.setItem(STORAGE_CUENTAS, JSON.stringify(cuentas));
          }
        }
      } catch (_) {}

      // Actualizar precios visibles en tarjetas del catálogo sin recargar toda la pantalla
      document.querySelectorAll("[data-pieza-id], [data-id], .producto-card, .pieza-card, article, div").forEach((card) => {
        if (card.closest("#mv-spot-drawer, #mv-chat-panel, header, footer")) return;
        const r = card.getBoundingClientRect();
        if (r.width < 150 || r.width > 450 || !card.querySelector("img")) return;

        const rawId = card.dataset.piezaId || card.dataset.id;
        let match = rawId ? porId.get(String(rawId)) : null;
        if (!match) {
          const txtCard = norm(card.textContent);
          for (const [k, val] of porNombre.entries()) {
            if (k.length >= 4 && txtCard.includes(k)) {
              match = val;
              break;
            }
          }
        }
        if (!match || !match.precio) return;

        const precioFormateado = "$" + match.precio.toLocaleString("es-MX", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });

        card.querySelectorAll("span, p, div, strong").forEach((nodo) => {
          if (nodo.children.length > 0) return;
          const t = (nodo.textContent || "").trim();
          if (/^\$\s*[\d,.]+(\s*MXN)?$/i.test(t) && !t.includes(precioFormateado)) {
            nodo.textContent = /MXN/i.test(t) ? `${precioFormateado} MXN` : precioFormateado;
          }
        });
      });

      // Si el buscador está abierto, forzar que vuelva a consultar los datos frescos
      const drawerInput = document.getElementById("mv-drawer-input");
      if (drawerInput && document.getElementById("mv-spot-drawer")?.classList.contains("abierto")) {
        drawerInput.dispatchEvent(new Event("input", { bubbles: true }));
      }

      if (huboCambioEnVivo) {
        mostrarAvisoSuave(
          precioAjustadoEnCarrito
            ? "Catálogo y precios de tu carrito actualizados en vivo"
            : "Catálogo actualizado en vivo"
        );
      }
    } catch (_) {}
  }

  function iniciarRealtimeVitrina(sb) {
    sb.channel("mv-vitrina-productos-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "productos" },
        () => {
          window.__mvForzarRecargaCatalogo = true; sincronizarCatalogoYCarritoVitrina(sb, true);
        }
      )
      .subscribe();

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        sincronizarCatalogoYCarritoVitrina(sb, false);
      }
    });
  }

  function arrancarSync() {
    const sb = window.clienteSupabase;
    if (!sb) {
      setTimeout(arrancarSync, 400);
      return;
    }
    if (esVitrina()) iniciarRealtimeVitrina(sb);
    else iniciarRealtimeAdmin(sb);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancarSync);
  } else {
    arrancarSync();
  }
})();
