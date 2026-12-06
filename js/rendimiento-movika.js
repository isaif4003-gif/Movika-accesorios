(function () {
  "use strict";

  const BUCKET_FOTOS = "productos-movika";
  const CACHE_CATALOGO_KEY = "movika_cache_catalogo_swr_v1";
  const MAX_DIMENSION_PX = 1400;
  const CALIDAD_WEBP = 0.90;

  function esVitrina() {
    return (new URLSearchParams(window.location.search).has("vitrina") || /^\/vitrina(?:\/|$)/i.test(window.location.pathname || "")) ||
      Boolean(document.body && document.body.classList.contains("modo-vitrina"));
  }

  // 1. Conversion a WebP de alta fidelidad (90% calidad, max 1400px)
  function convertirImagenAWebP(fuente) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width || 800;
          let h = img.naturalHeight || img.height || 800;

          if (w > MAX_DIMENSION_PX || h > MAX_DIMENSION_PX) {
            if (w >= h) {
              h = Math.round((h * MAX_DIMENSION_PX) / w);
              w = MAX_DIMENSION_PX;
            } else {
              w = Math.round((w * MAX_DIMENSION_PX) / h);
              h = MAX_DIMENSION_PX;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, w, h);

          canvas.toBlob(
            (blob) => {
              if (!blob) return reject(new Error("No se pudo generar WebP"));
              const reader = new FileReader();
              reader.onloadend = () => resolve({ blob, dataUrl: reader.result });
              reader.readAsDataURL(blob);
            },
            "image/webp",
            CALIDAD_WEBP
          );
        } catch (err) {
          reject(err);
        }
      };

      img.onerror = () => reject(new Error("No se pudo leer la imagen"));

      if (fuente instanceof Blob) {
        const tempReader = new FileReader();
        tempReader.onload = (ev) => { img.src = ev.target.result; };
        tempReader.onerror = reject;
        tempReader.readAsDataURL(fuente);
      } else {
        img.src = String(fuente);
      }
    });
  }

  // 2. Subida a Supabase Storage con respaldo automatico
  async function optimizarYSubirFoto(fuente) {
    const { blob, dataUrl } = await convertirImagenAWebP(fuente);
    const sb = window.clienteSupabase;
    if (!sb || !sb.storage) return dataUrl;

    try {
      const nombreArchivo = `joya-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
      const { error } = await sb.storage
        .from(BUCKET_FOTOS)
        .upload(nombreArchivo, blob, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: true
        });

      if (error) return dataUrl;
      const { data } = sb.storage.from(BUCKET_FOTOS).getPublicUrl(nombreArchivo);
      return (data && data.publicUrl) || dataUrl;
    } catch (_) {
      return dataUrl;
    }
  }

  async function optimizarCampoImagenProducto(prod) {
    if (!prod || typeof prod !== "object") return prod;
    const raw = String(prod.imagenUrl || prod.imagen_url || "").trim();
    if (!raw || !raw.includes("data:image/")) return prod;

    let lista = [];
    let eraJson = false;
    if (raw.startsWith("[")) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          lista = parsed;
          eraJson = true;
        }
      } catch (_) {}
    }
    if (!eraJson) {
      lista = raw.split(/\n+/).map((x) => x.trim()).filter(Boolean);
    }

    const optimizadas = [];
    for (const item of lista) {
      if (item.startsWith("data:image/")) {
        try {
          optimizadas.push(await optimizarYSubirFoto(item));
        } catch (_) {
          optimizadas.push(item);
        }
      } else {
        optimizadas.push(item);
      }
    }

    const valorFinal = eraJson || optimizadas.length > 1
      ? JSON.stringify(optimizadas)
      : (optimizadas[0] || "");

    const copia = { ...prod };
    if ("imagenUrl" in copia) copia.imagenUrl = valorFinal;
    if ("imagen_url" in copia) copia.imagen_url = valorFinal;
    return copia;
  }

  // 3. Cache instantaneo stale-while-revalidate para la vitrina
  function leerCacheCatalogo() {
    try {
      const raw = localStorage.getItem(CACHE_CATALOGO_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function guardarCacheCatalogo(lista) {
    try {
      if (!Array.isArray(lista) || !lista.length) return;
      // Evitar guardar blobs Base64 gigantes en localStorage para no saturar cuota
      const ligera = lista.map((p) => {
        const img = String(p.imagenUrl || "");
        return img.startsWith("data:image/") && img.length > 45000
          ? { ...p, imagenUrl: "" }
          : p;
      });
      localStorage.setItem(CACHE_CATALOGO_KEY, JSON.stringify(ligera));
    } catch (_) {}
  }

  function limpiarCacheCatalogo() {
    try {
      localStorage.removeItem(CACHE_CATALOGO_KEY);
    } catch (_) {}
  }

  function envolverDatosConRendimiento() {
    const D = window.Datos;
    if (!D || D.__mvPerfWrapped) return;
    D.__mvPerfWrapped = true;

    if (typeof D.obtenerProductos === "function") {
      const origObtener = D.obtenerProductos.bind(D);

      D.obtenerProductos = async function (...args) {
        // En Administracion siempre consultar datos frescos en vivo
        if (!esVitrina()) {
          const vivos = await origObtener(...args);
          guardarCacheCatalogo(vivos);
          return vivos;
        }

        const cacheados = leerCacheCatalogo();
        if (cacheados) {
          // Actualizar en segundo plano y refrescar vista si hubo cambios
          origObtener(...args)
            .then((frescos) => {
              if (!Array.isArray(frescos)) return;
              const antes = JSON.stringify(cacheados);
              const ahora = JSON.stringify(frescos);
              guardarCacheCatalogo(frescos);
              if (antes !== ahora) {
                window.dispatchEvent(new CustomEvent("movika:catalogo-actualizado", { detail: frescos }));
              }
            })
            .catch(() => {});
          return cacheados;
        }

        const frescos = await origObtener(...args);
        guardarCacheCatalogo(frescos);
        return frescos;
      };
    }

    // Interceptar guardado y actualizacion de productos para subir fotos en WebP
    ["guardarProducto", "actualizarProducto", "crearProducto"].forEach((metodo) => {
      if (typeof D[metodo] === "function") {
        const origFn = D[metodo].bind(D);
        D[metodo] = async function (...args) {
          if (args[0] && typeof args[0] === "object" && !Array.isArray(args[0])) {
            args[0] = await optimizarCampoImagenProducto(args[0]);
          } else if (args[1] && typeof args[1] === "object") {
            args[1] = await optimizarCampoImagenProducto(args[1]);
          }
          const res = await origFn(...args);
          limpiarCacheCatalogo();
          return res;
        };
      }
    });

    if (typeof D.eliminarProducto === "function") {
      const origDel = D.eliminarProducto.bind(D);
      D.eliminarProducto = async function (...args) {
        const res = await origDel(...args);
        limpiarCacheCatalogo();
        return res;
      };
    }
  }

  // 4. Priorizacion automatica de imagenes en el DOM (LCP + Lazy Loading)
  function optimizarImagenesDOM() {
    const imgs = document.querySelectorAll("img");
    imgs.forEach((img, idx) => {
      if (!img.decoding) img.decoding = "async";
      if (idx < 4) {
        if (!img.getAttribute("fetchpriority")) img.setAttribute("fetchpriority", "high");
      } else if (!img.getAttribute("loading")) {
        img.setAttribute("loading", "lazy");
      }
    });
  }

  window.optimizarYSubirFotoMovika = optimizarYSubirFoto;
  envolverDatosConRendimiento();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      envolverDatosConRendimiento();
      optimizarImagenesDOM();
      const obs = new MutationObserver(optimizarImagenesDOM);
      obs.observe(document.body, { childList: true, subtree: true });
    });
  } else {
    optimizarImagenesDOM();
    const obs = new MutationObserver(optimizarImagenesDOM);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  // 5. Modo Auditoria: desvio total de WhatsApp por sesion (?test_wa=5621024866)
  (function configurarDesvioWhatsAppPrueba() {
    try {
      const params = new URLSearchParams(window.location.search);
      const paramWa = params.get("test_wa");
      if (paramWa === "off" || paramWa === "0") {
        sessionStorage.removeItem("movika_test_wa");
      } else if (paramWa) {
        const digitos = paramWa.replace(/\D/g, "");
        const tel10 = digitos.length >= 10 ? digitos.slice(-10) : "";
        if (tel10.length === 10) {
          sessionStorage.setItem("movika_test_wa", "52" + tel10);
        }
      }

      const testWa = sessionStorage.getItem("movika_test_wa");
      if (!testWa) return;

      const reescribirUrlWa = (url) => {
        const s = String(url || "");
        if (!/(?:wa\.me\/|api\.whatsapp\.com\/send)/i.test(s)) return s;
        return s
          .replace(/(wa\.me\/)\d+/i, "$1" + testWa)
          .replace(/([?&]phone=)\d+/i, "$1" + testWa);
      };

      const origOpen = window.open;
      window.open = function (url, ...rest) {
        return origOpen.call(this, reescribirUrlWa(url), ...rest);
      };

      const origAnchorClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        const href = this.getAttribute("href");
        if (href) {
          const nuevo = reescribirUrlWa(href);
          if (nuevo !== href) this.setAttribute("href", nuevo);
        }
        return origAnchorClick.apply(this, arguments);
      };

      const actualizarEnlacesWa = () => {
        document.querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com/send"]').forEach((a) => {
          const actual = a.getAttribute("href");
          const nuevo = reescribirUrlWa(actual);
          if (nuevo !== actual) a.setAttribute("href", nuevo);
        });
      };

      document.addEventListener("click", (e) => {
        const a = e.target.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com/send"]');
        if (a) a.setAttribute("href", reescribirUrlWa(a.getAttribute("href")));
      }, true);

      const montarIndicadorAuditoria = () => {
        if (!document.body || document.getElementById("mv-audit-wa-pill")) return;
        const pill = document.createElement("div");
        pill.id = "mv-audit-wa-pill";
        pill.style.cssText = [
          "position:fixed", "top:10px", "right:10px", "z-index:99999",
          "background:#111111", "color:#ffffff", "border:1px solid #0abab5",
          "border-radius:999px", "padding:5px 12px", "font:600 11px system-ui,sans-serif",
          "display:inline-flex", "align-items:center", "gap:8px",
          "box-shadow:0 6px 18px rgba(0,0,0,.18)"
        ].join(";");
        pill.innerHTML = `<span>Modo Prueba WA: ${testWa.slice(-10)}</span><button type="button" id="mv-audit-wa-off" style="background:#0abab5;color:#111;border:none;border-radius:999px;padding:2px 8px;font-weight:700;font-size:10px;cursor:pointer;">Salir</button>`;
        document.body.appendChild(pill);
        pill.querySelector("#mv-audit-wa-off").addEventListener("click", () => {
          sessionStorage.removeItem("movika_test_wa");
          pill.remove();
          const u = new URL(window.location.href);
          u.searchParams.delete("test_wa");
          window.location.href = u.toString();
        });
      };

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
          actualizarEnlacesWa();
          montarIndicadorAuditoria();
        });
      } else {
        actualizarEnlacesWa();
        montarIndicadorAuditoria();
      }

      new MutationObserver(actualizarEnlacesWa).observe(document.documentElement, {
        childList: true, subtree: true, attributes: true, attributeFilter: ["href"]
      });
    } catch (_) {}
  })();

})();
