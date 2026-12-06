/**
 * app.js — Pantallas de la interfaz (Clientes, Catálogo con Fotos, Nuevo Pedido, Pedidos, Métricas y Vitrina Full-Bleed)
 */
(function () {
  "use strict";

  const WHATSAPP_VITRINA = "525531190259";
  const STORAGE_CUENTAS = "movika_vitrina_cuentas_v1";
  const STORAGE_SESION_ACTUAL = "movika_vitrina_sesion_v1";
  const STORAGE_CARRITO_INVITADO = "movika_vitrina_carrito_invitado_v1";

  const FOTOS_JOYERIA = {
    Anillo: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1400&q=85",
    Collar: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1400&q=85",
    Aretes: "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1400&q=85",
    Pulsera: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1400&q=85",
    General: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1800&q=85",
  };

  const FOTOS_SECUNDARIAS = {
    Anillo: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1400&q=85",
    Collar: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=85",
    Aretes: "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1400&q=85",
    Pulsera: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1400&q=85",
    General: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=85",
  };

  const TALLAS_POR_TIPO = {
    Anillo: ["Talla 5", "Talla 6", "Talla 7", "Talla 8", "Talla 9"],
    Collar: ["40 cm", "45 cm", "50 cm", "55 cm"],
    Pulsera: ["17 cm", "18 cm", "19 cm", "20 cm Ajustable"],
    Aretes: ["Par estándar"],
  };

  // Piezas destacadas en Plata 925
  const PRODUCTOS_DESTACADOS_MUESTRA = [
    {
      idProducto: "dest-1",
      nombrePieza: "Anillo Destello Solitario Plata 925",
      tipoAccesorio: "Anillo",
      precio: 420,
      descripcion: "Aro delicado elaborado en Plata 925 con circonia central corte brillante y engaste de cuatro uñas que maximiza la luz.",
      materialPersonalizable: "Plata 925 · Tallas 5 a 9",
      esMuestra: true,
    },
    {
      idProducto: "dest-2",
      nombrePieza: "Collar Luna y Estrellas Plata 925",
      tipoAccesorio: "Collar",
      precio: 380,
      descripcion: "Cadena fina de eslabón clásico en Plata 925 con dije circular celestial pulido a mano, ideal para uso diario o regalo.",
      materialPersonalizable: "Plata 925 · 40 a 55 cm",
      esMuestra: true,
    },
    {
      idProducto: "dest-3",
      nombrePieza: "Aretes Broquel Constelación Plata 925",
      tipoAccesorio: "Aretes",
      precio: 290,
      descripcion: "Par minimalista elaborado en Plata 925 con micro-circonias engastadas y broche de seguridad cómodo para llevar todo el día.",
      materialPersonalizable: "Plata 925",
      esMuestra: true,
    },
    {
      idProducto: "dest-4",
      nombrePieza: "Pulsera Eslabones Corazón Clásico Plata 925",
      tipoAccesorio: "Pulsera",
      precio: 490,
      descripcion: "Brazalete articulado en Plata 925 con broche de corazón pulido y extensión ajustable, con opción de bolsa de regalo Movika.",
      materialPersonalizable: "Plata 925 · 17 a 20 cm",
      esMuestra: true,
    },
  ];

  // ------------------------------------------------------------------
  // Utilidades de interfaz
  // ------------------------------------------------------------------

  function escapar(texto) {
    return String(texto ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatearFecha(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? m[3] + "/" + m[2] + "/" + m[1] : "";
  }

  function reaccionar(tipo, detalle) {
    if (window.UI && typeof window.UI.reaccionar3D === "function") {
      window.UI.reaccionar3D(tipo, detalle);
    }
  }

  function crearMensajero(cajaError, cajaExito) {
    return function (caja, texto) {
      cajaError.hidden = true;
      cajaExito.hidden = true;
      if (texto) {
        caja.textContent = texto;
        caja.hidden = false;
        if (caja === cajaError) reaccionar("alerta");
      }
    };
  }

  let vistaActiva = 0;

  function mensajeDeError(error) {
    return (error && error.message) || "Ocurrió un error inesperado.";
  }

  function mostrarCargando(contenedor) {
    contenedor.innerHTML = '<section class="panel"><p class="vacio" id="cargando">Cargando…</p></section>';
  }

  function mostrarErrorDeCarga(contenedor, error, reintentar) {
    contenedor.innerHTML =
      '<section class="panel"><h2>No se pudo cargar</h2>' +
      '<p id="err-carga" role="alert" class="mensaje mensaje-error"></p>' +
      '<div class="acciones"><button type="button" class="boton" data-accion="reintentar">Reintentar</button></div></section>';
    contenedor.querySelector("#err-carga").textContent = mensajeDeError(error);
    contenedor.querySelector('[data-accion="reintentar"]').addEventListener("click", reintentar);
  }

  function bloquearEnvio(form, bloqueado) {
    const boton = form.querySelector('button[type="submit"]');
    if (boton) boton.disabled = bloqueado;
  }

  function normalizarBusqueda(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function esModoVitrina() {
    return /(?:^|[?&])vitrina/i.test(window.location.search || "") || /vitrina/i.test(window.location.hash || "") || /^\/vitrina(?:\/|$)/i.test(window.location.pathname || "");
  }

  function leerStorageJSON(clave, respaldo) {
    try {
      const raw = window.localStorage.getItem(clave);
      return raw ? JSON.parse(raw) : respaldo;
    } catch (_) {
      return respaldo;
    }
  }

  function guardarStorageJSON(clave, valor) {
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
    } catch (_) {}
  }

  function inyectarEstilosVitrinaExtra() {
    if (document.getElementById("movika-vitrina-extra-css")) return;
    const style = document.createElement("style");
    style.id = "movika-vitrina-extra-css";
    style.textContent = `
      /* Menú superior: solo se remarca en negro el elemento sobre el que pasas o el activo */
      .pd-cat-link {
        position: relative;
        color: #57534e !important;
        border-bottom: 2px solid transparent !important;
        transition: color 0.16s ease, border-color 0.16s ease;
      }
      .pd-cat-link:hover,
      .pd-cat-link:focus-visible {
        color: #111111 !important;
        border-bottom-color: #111111 !important;
      }
      .pd-cat-link.activa {
        color: #111111 !important;
        border-bottom-color: #111111 !important;
        font-weight: 700;
      }
      .pd-cat-bar:hover .pd-cat-link.activa:not(:hover) {
        color: #57534e !important;
        border-bottom-color: transparent !important;
      }

      /* Subvistas dedicadas de pantalla completa (Catálogo, Lista de deseos, Carrito, Cuenta) */
      .pd-subview {
        min-height: calc(100vh - var(--pd-nav-h, 108px));
        background: #ffffff;
        padding: clamp(24px, 4vw, 48px) clamp(18px, 5vw, 64px) 72px;
      }
      .pd-subview-inner {
        max-width: 1320px;
        margin: 0 auto;
      }
      .pd-subview-head {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-end;
        gap: 16px;
        padding-bottom: 20px;
        margin-bottom: 28px;
        border-bottom: 1px solid #e7e2d8;
      }
      .pd-subview-kicker {
        display: block;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--aqua-oscuro, #0e7490);
        margin-bottom: 6px;
      }
      .pd-subview-title {
        font-family: var(--fuente-serif, Georgia, serif);
        font-size: clamp(1.7rem, 3.2vw, 2.5rem);
        letter-spacing: 0.04em;
        margin: 0;
        color: #111111;
      }

      /* Etiqueta flotante de pieza en imágenes del escaparate */
      .pd-stage-piece-badge {
        position: absolute;
        bottom: 22px;
        right: 24px;
        z-index: 4;
        background: rgba(255, 255, 255, 0.94);
        color: #111111;
        padding: 10px 16px;
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        border: 1px solid rgba(17, 17, 17, 0.14);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
        transition: transform 0.2s ease, background 0.2s ease;
      }
      .pd-stage-piece-badge:hover {
        transform: translateY(-2px);
        background: #ffffff;
      }
      .pd-sbc-frame {
        position: relative;
      }
      .pd-sbc-caption {
        position: absolute;
        left: 14px;
        right: 14px;
        bottom: 14px;
        background: rgba(255, 255, 255, 0.94);
        color: #111111;
        padding: 10px 14px;
        font-size: 0.8rem;
        font-weight: 600;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }

      /* Layout de Carrito completo */
      .pd-full-cart-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.6fr) minmax(290px, 1fr);
        gap: 32px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .pd-full-cart-grid {
          grid-template-columns: 1fr;
        }
      }
      .pd-cart-summary-card {
        background: #faf9f6;
        border: 1px solid #e7e2d8;
        padding: 26px;
        position: sticky;
        top: calc(var(--pd-nav-h, 108px) + 20px);
      }
      .pd-account-card {
        max-width: 480px;
        margin: 12px auto 0;
        background: #faf9f6;
        border: 1px solid #e7e2d8;
        padding: clamp(24px, 4vw, 36px);
      }
      .pd-account-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 20px;
      }
    `;
    document.head.appendChild(style);
  }

  // ==================================================================
  // VITRINA PÚBLICA (?vitrina) · VISTAS SEPARADAS + CUENTA CLIENTE
  // ==================================================================

  const TEMA_POR_TIPO = {
    "": "aqua",
    Anillo: "aqua",
    Aretes: "plata",
    Collar: "oro",
    Pulsera: "rosa",
  };

  const MEGA_MENU_INFO = {
    Novedades: {
      col1Titulo: "Curaduría del Taller",
      col1Items: ["Nuevos ingresos", "Piezas de autor", "Listos para regalar", "Detalles por menos de $450"],
      col2Titulo: "Calidad Plata 925",
      col2Items: ["Plata Ley 925 Verificada", "Pulido Espejo a Mano", "Engaste con Circonia"],
      card1: { titulo: "Colección Taller Plata 925", tipo: "", navKey: "todas", foto: FOTOS_JOYERIA.General },
      card2: { titulo: "Sortijas y Anillos", tipo: "Anillo", navKey: "Anillo", foto: FOTOS_JOYERIA.Anillo },
    },
    Anillo: {
      col1Titulo: "Diseños de Anillos",
      col1Items: ["Anillos Solitarios", "Aros Minimalistas", "Anillos Combinables", "Sortijas con Circonia"],
      col2Titulo: "Calidad Plata 925",
      col2Items: ["Plata Ley 925 Verificada", "Engaste con Circonia", "Pulido Espejo a Mano"],
      card1: { titulo: "Sortijas en Plata 925", tipo: "Anillo", navKey: "Anillo", foto: FOTOS_JOYERIA.Anillo },
      card2: { titulo: "Explorar todo el catálogo", tipo: "", navKey: "todas", foto: FOTOS_JOYERIA.General },
    },
    Collar: {
      col1Titulo: "Diseños de Collares",
      col1Items: ["Cadenas Finas", "Dijes Celestiales", "Collares Minimalistas", "Sets con Bolsa de Regalo"],
      col2Titulo: "Calidad Plata 925",
      col2Items: ["Plata Ley 925 Verificada", "Engaste con Circonia", "Pulido Espejo a Mano"],
      card1: { titulo: "Collares Plata 925", tipo: "Collar", navKey: "Collar", foto: FOTOS_JOYERIA.Collar },
      card2: { titulo: "Pulseras Plata 925", tipo: "Pulsera", navKey: "Pulsera", foto: FOTOS_JOYERIA.Pulsera },
    },
    Aretes: {
      col1Titulo: "Diseños de Aretes",
      col1Items: ["Broqueles Sutiles", "Arracadas Clásicas", "Aretes Colgantes", "Sets con Bolsa de Regalo"],
      col2Titulo: "Calidad Plata 925",
      col2Items: ["Plata Ley 925 Verificada", "Engaste con Circonia", "Pulido Espejo a Mano"],
      card1: { titulo: "Destellos en Plata 925", tipo: "Aretes", navKey: "Aretes", foto: FOTOS_JOYERIA.Aretes },
      card2: { titulo: "Anillos Plata 925", tipo: "Anillo", navKey: "Anillo", foto: FOTOS_JOYERIA.Anillo },
    },
    Pulsera: {
      col1Titulo: "Diseños de Pulseras",
      col1Items: ["Pulseras Ajustables", "Eslabones Clásicos", "Brazaletes Minimalistas", "Pulseras para Compartir"],
      col2Titulo: "Calidad Plata 925",
      col2Items: ["Plata Ley 925 Verificada", "Engaste con Circonia", "Pulido Espejo a Mano"],
      card1: { titulo: "Pulseras en Plata 925", tipo: "Pulsera", navKey: "Pulsera", foto: FOTOS_JOYERIA.Pulsera },
      card2: { titulo: "Collares Plata 925", tipo: "Collar", navKey: "Collar", foto: FOTOS_JOYERIA.Collar },
    },
  };

  async function mostrarVitrina(contenedor) {
    const mi = ++vistaActiva;
    document.body.classList.add("modo-vitrina");
    document.title = "MOVIKA · Joyería en Plata 925";
    inyectarEstilosVitrinaExtra();
    if (!window.__movikaImgFallbackInit) {
      window.__movikaImgFallbackInit = true;
      document.addEventListener("error", function (ev) {
        const img = ev.target;
        if (!img || img.tagName !== "IMG" || img.dataset.movikaFallback) return;
        img.dataset.movikaFallback = "1";
        img.src = FOTOS_JOYERIA.General;
      }, true);
    }

    let filtroActual = "";
    let navKeyActual = "";
    let terminoBusqueda = "";
    let productosReales = [];
    let categoriaHoverSBC = "Anillo";
    let vistaActual = "inicio"; // "inicio" | "catalogo" | "pieza" | "deseos" | "carrito" | "cuenta"
    let piezaSeleccionadaId = null;
    let pendienteDeseoId = null;
    let scrollPrevioHome = 0;

    // Gestión de cuentas de cliente para conservar Lista de deseos por persona
    let usuarioActual = leerStorageJSON(STORAGE_SESION_ACTUAL, null);
    let carrito = usuarioActual
      ? Array.isArray(usuarioActual.carrito)
        ? usuarioActual.carrito
        : []
      : leerStorageJSON(STORAGE_CARRITO_INVITADO, []);
    let deseos = usuarioActual && Array.isArray(usuarioActual.deseos) ? usuarioActual.deseos : [];

    function normalizarIdentificadorCuenta(idRaw) {
      return String(idRaw || "").trim().toLowerCase();
    }

    async function sincronizarCuentaNube(cuenta) {
      if (!cuenta || !cuenta.identificador) return;
      try {
        if (window.Datos && typeof window.Datos.guardarCuentaVitrina === "function") {
          await window.Datos.guardarCuentaVitrina(cuenta);
        }
      } catch (_) {
        // Mantiene respaldo local si la tabla opcional aún no existe en Supabase
      }
    }

    async function cargarCuentaNube(identificador, pin) {
      try {
        if (window.Datos && typeof window.Datos.obtenerCuentaVitrina === "function") {
          return await window.Datos.obtenerCuentaVitrina(identificador, pin);
        }
      } catch (_) {}
      return null;
    }

    function persistirEstadoUsuario() {
      if (usuarioActual) {
        usuarioActual.deseos = deseos.slice();
        usuarioActual.carrito = carrito.slice();
        guardarStorageJSON(STORAGE_SESION_ACTUAL, usuarioActual);
        const cuentas = leerStorageJSON(STORAGE_CUENTAS, {});
        cuentas[usuarioActual.identificador] = usuarioActual;
        guardarStorageJSON(STORAGE_CUENTAS, cuentas);
        sincronizarCuentaNube(usuarioActual);
      } else {
        guardarStorageJSON(STORAGE_CARRITO_INVITADO, carrito);
      }
    }

    const urlBaseVitrina = /^\/vitrina/i.test(window.location.pathname) ? (window.location.pathname + window.location.search) : (window.location.pathname + (window.location.search || "?vitrina"));
    if (!window.history.state || !window.history.state.vistaVitrina) {
      window.history.replaceState({ vistaVitrina: "inicio" }, "", urlBaseVitrina);
    }

    contenedor.innerHTML = `
      <!-- 1. BARRA SUPERIOR FULL-WIDTH + MEGA MENÚ -->
      <header class="pd-navbar" id="pd-navbar">
        <div class="pd-nav-top">
          <div class="pd-logo-wrap">
            <h1 class="pd-logo" id="pd-logo-home">MOVIKA</h1>
            <span class="pd-logo-badge">PLATA LEY 925 · JOYERÍA ARTESANAL</span>
          </div>

          <div class="pd-search-box">
            <svg class="pd-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input id="vit-buscar" type="search" autocomplete="off" placeholder="Busca anillos, collares, aretes o pulseras en Plata 925...">
          </div>

          <div class="pd-nav-actions">
            <button type="button" class="pd-icon-btn" id="btn-abrir-cuenta" aria-label="Mi cuenta">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="12" cy="8" r="4"/>
                <path d="M4 20c1.8-3.6 5-5 8-5s6.2 1.4 8 5"/>
              </svg>
              <span id="label-cuenta">Iniciar sesión</span>
            </button>

            <button type="button" class="pd-icon-btn" id="btn-abrir-deseos" aria-label="Lista de deseos">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.42 5 6.3 5c2.2 0 3.7 1.2 5.7 3.1C14 6.2 15.5 5 17.7 5c3.88 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/>
              </svg>
              <span>Deseos</span>
              <span class="pd-badge-count" id="badge-deseos">0</span>
            </button>

            <button type="button" class="pd-icon-btn" id="btn-abrir-carrito" aria-label="Carrito de compras">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M6 7h12l1 13H5L6 7z"/>
                <path d="M9 7V5a3 3 0 0 1 6 0v2"/>
              </svg>
              <span>Carrito</span>
              <span class="pd-badge-count aqua" id="badge-carrito">0</span>
            </button>

            <a class="pd-icon-btn" href="https://wa.me/${WHATSAPP_VITRINA}?text=${encodeURIComponent(
              "Hola Movika Accesorios, me gustaría recibir asesoría sobre sus piezas en Plata 925."
            )}" target="_blank" rel="noopener">
              <span>WhatsApp &nearr;</span>
            </a>
          </div>
        </div>

        <nav class="pd-cat-bar" aria-label="Categorías principales">
          <button type="button" class="pd-cat-link" data-nav-key="novedades" data-mega="Novedades" data-filtro="">Novedades</button>
          <button type="button" class="pd-cat-link" data-nav-key="regalos" data-mega="Novedades" data-filtro="">Regalos</button>
          <button type="button" class="pd-cat-link" data-nav-key="todas" data-filtro="">Todas las joyas</button>
          <button type="button" class="pd-cat-link" data-nav-key="Anillo" data-mega="Anillo" data-filtro="Anillo">Anillos</button>
          <button type="button" class="pd-cat-link" data-nav-key="Collar" data-mega="Collar" data-filtro="Collar">Collares</button>
          <button type="button" class="pd-cat-link" data-nav-key="Aretes" data-mega="Aretes" data-filtro="Aretes">Aretes</button>
          <button type="button" class="pd-cat-link" data-nav-key="Pulsera" data-mega="Pulsera" data-filtro="Pulsera">Pulseras</button>
        </nav>

        <div class="pd-megamenu" id="pd-megamenu" aria-hidden="true"></div>
      </header>

      <!-- VISTA 1: PÁGINA INICIAL (SOLO LO DESTACADO Y ESCAPARATE VISUAL) -->
      <main id="vit-home-view">
        <div class="pd-sticky-stack" id="pd-sticky-stack">
          <!-- STAGE 1: HERO FULL-BLEED -->
          <section class="pd-stage pd-stage-1">
            <div class="pd-hero" id="stage-card-hero" style="cursor:pointer;">
              <div class="pd-stage-bg" id="stage-bg-hero" style="background-image:url('${FOTOS_JOYERIA.General}')"></div>
              <div class="pd-hero-grad"></div>

              <div class="pd-hero-info">
                <span class="pd-hero-kicker">JOYERÍA ARTESANAL · PLATA LEY 925</span>
                <h2 class="pd-hero-title">BRILLO SERENO QUE ACOMPAÑA CADA DÍA</h2>
                <p class="pd-hero-sub">
                  Piezas seleccionadas en Plata 925 con acabado fino. Explora cada diseño, elige tu medida y coordina tu entrega personal por WhatsApp.
                </p>
                <div class="pd-hero-btns">
                  <button type="button" class="pd-btn-solid" id="hero-ver-pieza">VER PIEZA DESTACADA</button>
                  <button type="button" class="pd-btn-light" id="hero-explorar-catalogo">EXPLORAR COLECCIÓN</button>
                </div>
              </div>

              <span class="pd-stage-piece-badge" id="stage-badge-hero">Ver pieza destacada &rarr;</span>

              <div class="pd-hero-gem-dock" title="Arrastra o haz clic en la gema">
                <canvas id="visor-joya-canvas" aria-label="Gema 3D interactiva"></canvas>
                <span>Gema interactiva</span>
              </div>
            </div>
          </section>

          <!-- STAGE 2: PULSERAS -->
          <section class="pd-stage pd-stage-2">
            <div class="pd-split-band">
              <div class="pd-split-media" id="stage-card-Pulsera" style="cursor:pointer;position:relative;" title="Ver esta pulsera">
                <img id="stage-img-Pulsera" src="${FOTOS_JOYERIA.Pulsera}" alt="Pulsera Plata 925 Movika">
                <span class="pd-stage-piece-badge" id="stage-badge-Pulsera">Ver pulsera &rarr;</span>
              </div>
              <div class="pd-split-copy">
                <span class="pd-pill-tag">PLATA 925 · PULSERAS</span>
                <h2>MOVIMIENTO SUTIL EN CADA PULSO</h2>
                <p>
                  Eslabones ligeros y broches seguros trabajados en Plata 925. Si deseas obsequiarla, incluimos bolsa de regalo Movika y tarjeta con tu dedicatoria.
                </p>
                <div style="display:flex;flex-wrap:wrap;gap:12px;">
                  <button type="button" class="pd-btn-solid" id="stage-btn-pieza-Pulsera" style="border-color:#111111;">VER ESTA PULSERA</button>
                  <button type="button" class="pd-btn-light" data-abrir-cat="Pulsera" data-nav="Pulsera">TODAS LAS PULSERAS</button>
                </div>
              </div>
            </div>
          </section>

          <!-- STAGE 3: ANILLOS -->
          <section class="pd-stage pd-stage-3">
            <article class="pd-campaign-banner" id="stage-card-Anillo" style="cursor:pointer;" title="Ver este anillo">
              <div class="pd-stage-bg" id="stage-bg-Anillo" style="background-image:url('${FOTOS_JOYERIA.Anillo}')"></div>
              <div class="pd-campaign-overlay"></div>
              <div class="pd-campaign-content">
                <span>AROS Y SORTIJAS · PLATA 925</span>
                <h3>LÍNEAS LIMPIAS CON CARÁCTER PROPIO</h3>
                <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
                  <button type="button" class="pd-btn-solid" id="stage-btn-pieza-Anillo">VER ESTE ANILLO</button>
                  <button type="button" class="pd-btn-light" data-abrir-cat="Anillo" data-nav="Anillo">VER TODOS LOS ANILLOS</button>
                </div>
              </div>
              <span class="pd-stage-piece-badge" id="stage-badge-Anillo">Ver anillo &rarr;</span>
            </article>
          </section>

          <!-- STAGE 4: COLLARES -->
          <section class="pd-stage pd-stage-4">
            <article class="pd-campaign-banner" id="stage-card-Collar" style="cursor:pointer;" title="Ver este collar">
              <div class="pd-stage-bg" id="stage-bg-Collar" style="background-image:url('${FOTOS_JOYERIA.Collar}')"></div>
              <div class="pd-campaign-overlay"></div>
              <div class="pd-campaign-content">
                <span>DIJES Y CADENAS · PLATA 925</span>
                <h3>DESTELLOS QUE ILUMINAN SIN EXCESOS</h3>
                <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
                  <button type="button" class="pd-btn-solid" id="stage-btn-pieza-Collar">VER ESTE COLLAR</button>
                  <button type="button" class="pd-btn-light" data-abrir-cat="Collar" data-nav="Collar">VER TODOS LOS COLLARES</button>
                </div>
              </div>
              <span class="pd-stage-piece-badge" id="stage-badge-Collar">Ver collar &rarr;</span>
            </article>
          </section>

          <!-- STAGE 5: COMPRA POR CATEGORÍA -->
          <section class="pd-stage pd-stage-5">
            <div class="pd-shop-by-cat">
              <div class="pd-sbc-menu">
                <span>Explora por categoría</span>
                <div class="pd-sbc-list">
                  <button type="button" class="pd-sbc-item activo" data-sbc-tipo="Anillo">Anillos</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="Collar">Collares</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="Aretes">Aretes</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="Pulsera">Pulseras</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="">Todas las joyas</button>
                </div>
              </div>
              <div class="pd-sbc-gallery">
                <div class="pd-sbc-frame" id="pd-sbc-frame-1" style="cursor:pointer;" title="Ver esta pieza">
                  <img id="pd-sbc-img-main" src="${FOTOS_JOYERIA.Anillo}" alt="Pieza destacada 1">
                  <div class="pd-sbc-caption">
                    <span id="pd-sbc-cap-1">Ver pieza</span>
                    <span>&rarr;</span>
                  </div>
                </div>
                <div class="pd-sbc-frame" id="pd-sbc-frame-2" style="cursor:pointer;" title="Ver esta pieza">
                  <img id="pd-sbc-img-sec" src="${FOTOS_SECUNDARIAS.Anillo}" alt="Pieza destacada 2">
                  <div class="pd-sbc-caption">
                    <span id="pd-sbc-cap-2">Ver pieza</span>
                    <span>&rarr;</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- SOLO 4 PIEZAS DESTACADAS EN INICIO (SIN CATÁLOGO COMPLETO ABAJO) -->
        <section class="pd-products-section" id="vit-destacados-home">
          <div class="pd-section-header">
            <div>
              <span style="font-size:0.74rem;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:var(--aqua-oscuro);">
                CURADURÍA DEL TALLER · PLATA 925
              </span>
              <h2>PIEZAS DESTACADAS</h2>
            </div>
            <button type="button" class="pd-pill-btn activo" data-abrir-cat="" data-nav="todas">Ver catálogo completo &rarr;</button>
          </div>
          <div class="pd-products-grid" id="vit-destacados-grid"></div>
        </section>
      </main>

      <!-- VISTA 2: CATÁLOGO COMPLETO POR CATEGORÍA (APARTADO INDEPENDIENTE) -->
      <section class="pd-subview" id="vit-catalog-view" hidden>
        <div class="pd-subview-inner">
          <div class="pd-subview-head">
            <div>
              <nav class="pd-breadcrumb" aria-label="Ruta del catálogo" style="margin-bottom:10px;">
                <button type="button" data-ir-inicio>Inicio</button>
                <span>/</span>
                <strong id="cat-view-crumb" style="color:#111111;">Catálogo Plata 925</strong>
              </nav>
              <span class="pd-subview-kicker">COLECCIÓN PLATA 925 AUTÉNTICA</span>
              <h2 class="pd-subview-title" id="vit-cat-titulo">TODAS LAS JOYAS</h2>
            </div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
              <span id="vit-contador" class="contador"></span>
              <button type="button" class="pd-pill-btn" data-ir-inicio>&larr; Volver al inicio</button>
            </div>
          </div>

          <div class="pd-filter-pills" id="vit-filtros" style="margin-bottom:26px;"></div>
          <div class="pd-products-grid" id="vit-lista"></div>
        </div>
      </section>

      <!-- VISTA 3: DETALLE DE PIEZA SELECCIONADA (PDP) -->
      <section class="pd-pdp-view" id="vit-pdp-view" hidden></section>

      <!-- VISTA 4: LISTA DE DESEOS (ESPACIO COMPLETO DEDICADO) -->
      <section class="pd-subview" id="vit-deseos-view" hidden></section>

      <!-- VISTA 5: CARRITO DE COMPRAS (ESPACIO COMPLETO DEDICADO) -->
      <section class="pd-subview" id="vit-carrito-view" hidden></section>

      <!-- VISTA 6: CUENTA / INICIO DE SESIÓN DEL CLIENTE -->
      <section class="pd-subview" id="vit-cuenta-view" hidden></section>

      <!-- FOOTER FULL-WIDTH -->
      <footer class="pd-footer">
        <div class="pd-perks">
          <div class="pd-perk">
            <strong>Puntos de encuentro</strong>
            <span>Entregas personales en puntos seguros y acordados</span>
          </div>
          <div class="pd-perk">
            <strong>Presentación de regalo</strong>
            <span>Incluye bolsa de regalo Movika y nota personalizada</span>
          </div>
          <div class="pd-perk">
            <strong>Plata Ley 925</strong>
            <span>Piezas verificadas en Plata 925 con acabado duradero</span>
          </div>
          <div class="pd-perk">
            <strong>Trato directo</strong>
            <span>Asesoría y confirmación personalizada por WhatsApp</span>
          </div>
        </div>

        <div class="pd-footer-cols">
          <div>
            <h4>Explorar</h4>
            <ul>
              <li><button type="button" data-abrir-cat="" data-nav="todas">Todas las joyas</button></li>
              <li><button type="button" data-abrir-cat="Anillo" data-nav="Anillo">Anillos</button></li>
              <li><button type="button" data-abrir-cat="Collar" data-nav="Collar">Collares</button></li>
              <li><button type="button" data-abrir-cat="Aretes" data-nav="Aretes">Aretes</button></li>
              <li><button type="button" data-abrir-cat="Pulsera" data-nav="Pulsera">Pulseras</button></li>
            </ul>
          </div>
          <div>
            <h4>Tu compra</h4>
            <ul>
              <li><button type="button" id="ft-abrir-carrito">Ver carrito de compras</button></li>
              <li><button type="button" id="ft-abrir-deseos">Lista de deseos</button></li>
              <li><button type="button" id="ft-abrir-cuenta">Mi cuenta Movika</button></li>
            </ul>
          </div>
          <div>
            <h4>Servicio al cliente</h4>
            <ul>
              <li>Guía de tallas de anillos</li>
              <li>Cuidado de Plata 925</li>
              <li>Puntos de entrega acordados</li>
            </ul>
          </div>
          <div>
            <h4>MOVIKA ATELIER</h4>
            <ul>
              <li>Joyería artesanal en Plata 925</li>
              <li>WhatsApp: 55 3119 0259</li>
              <li>Cuautitlán · CDMX y Área Metropolitana</li>
            </ul>
          </div>
        </div>

        <div class="pd-footer-bottom">
          <strong>MOVIKA ACCESORIOS</strong>
          <span>© ${new Date().getFullYear()} Movika Accesorios · Todos los derechos reservados.</span>
        </div>
      </footer>
    `;

    const navbar = document.getElementById("pd-navbar");
    function sincronizarAlturaNavbar() {
      if (!navbar) return;
      document.documentElement.style.setProperty("--pd-nav-h", navbar.offsetHeight + "px");
    }
    sincronizarAlturaNavbar();
    window.addEventListener("resize", sincronizarAlturaNavbar);

    // Zoom y paralaje suave en cada cortina e imagen del inicio (PC y movil)
    const stages = Array.from(contenedor.querySelectorAll(".pd-stage"));
    let scrollTicking = false;
    function animarCortinasScroll() {
      scrollTicking = false;
      if (mi !== vistaActiva || vistaActual !== "inicio") return;
      const navH = navbar ? navbar.offsetHeight : 108;
      const esMovil = window.innerWidth <= 900;
      const vh = Math.max(1, window.innerHeight - navH);

      stages.forEach((st) => {
        const rect = st.getBoundingClientRect();
        const progreso = Math.max(-0.6, Math.min(1, (rect.top - navH) / vh));

        const bg = st.querySelector(".pd-stage-bg");
        if (bg) {
          const escala = esMovil ? (1.05 + Math.abs(progreso) * 0.11) : (1 + Math.max(0, progreso) * 0.08);
          const desplazaY = esMovil ? (progreso * -26).toFixed(1) : "0";
          bg.style.transform = "translate3d(0, " + desplazaY + "px, 0) scale(" + escala.toFixed(4) + ")";
        }

        const fotosInternas = st.querySelectorAll(".pd-split-media img, .pd-sbc-frame img");
        fotosInternas.forEach((img) => {
          const rectImg = img.getBoundingClientRect();
          const progImg = Math.max(-1, Math.min(1, (rectImg.top - navH) / vh));
          const escImg = esMovil ? (1.06 + Math.abs(progImg) * 0.09) : (1 + Math.max(0, progImg) * 0.05);
          const yImg = esMovil ? (progImg * -18).toFixed(1) : "0";
          img.style.transform = "translate3d(0, " + yImg + "px, 0) scale(" + escImg.toFixed(4) + ")";
        });
      });
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(animarCortinasScroll);
        }
      },
      { passive: true }
    );
    window.addEventListener("touchmove", animarCortinasScroll, { passive: true });
    animarCortinasScroll();

    const visor = document.getElementById("visor-joya-canvas");
    if (visor && window.UI && window.UI.montarJoyaEnCanvas) {
      window.UI.montarJoyaEnCanvas(visor, { mini: false, tema: "aqua" });
    }

    function obtenerCatalogoVitrina() {
      if (productosReales.length >= 4) return productosReales;
      const nombresReales = new Set(productosReales.map((p) => normalizarBusqueda(p.nombrePieza)));
      const extras = PRODUCTOS_DESTACADOS_MUESTRA.filter(
        (m) => !nombresReales.has(normalizarBusqueda(m.nombrePieza))
      );
      return productosReales.concat(extras);
    }

    function extraerListaFotos(pr) {
      const raw = String((pr && pr.imagenUrl) || "").trim();
      if (raw) {
        let urls = [];
        if (raw.startsWith("[")) {
          try {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) urls = arr.map((u) => String(u || "").trim()).filter(Boolean);
          } catch (_) {}
        }
        if (urls.length === 0) {
          urls = raw.split(/\s*\|\s*|\n+/).map((u) => u.trim()).filter(Boolean);
        }
        if (urls.length > 0) return urls;
      }
      return [FOTOS_JOYERIA[pr && pr.tipoAccesorio] || FOTOS_JOYERIA.General];
    }

    function obtenerFotosProducto(pr) {
      const lista = extraerListaFotos(pr);
      return {
        lista,
        principal: lista[0],
        secundaria: lista[1] || "",
        detalle: lista[2] || "",
      };
    }

    function obtenerPiezaPorCategoria(tipo, indice) {
      const cat = obtenerCatalogoVitrina();
      const filtrados = tipo ? cat.filter((p) => p.tipoAccesorio === tipo) : cat;
      const lista = filtrados.length > 0 ? filtrados : cat;
      return lista[indice % lista.length] || cat[0];
    }

    // Vincular cada imagen del escaparate inicial a su pieza exacta
    function actualizarEscaparateInicial() {
      const pHero =
        productosReales.find((p) => p.imagenUrl) || obtenerPiezaPorCategoria("Collar", 0);
      const pPulsera = obtenerPiezaPorCategoria("Pulsera", 0);
      const pAnillo = obtenerPiezaPorCategoria("Anillo", 0);
      const pCollar = obtenerPiezaPorCategoria("Collar", 0);

      const mapaStages = [
        { key: "hero", pieza: pHero, bgId: "stage-bg-hero", badgeId: "stage-badge-hero", cardId: "stage-card-hero" },
        { key: "Pulsera", pieza: pPulsera, imgId: "stage-img-Pulsera", badgeId: "stage-badge-Pulsera", cardId: "stage-card-Pulsera" },
        { key: "Anillo", pieza: pAnillo, bgId: "stage-bg-Anillo", badgeId: "stage-badge-Anillo", cardId: "stage-card-Anillo" },
        { key: "Collar", pieza: pCollar, bgId: "stage-bg-Collar", badgeId: "stage-badge-Collar", cardId: "stage-card-Collar" },
      ];

      const fotosBaseStages = {
        hero: FOTOS_JOYERIA.General,
        Pulsera: FOTOS_JOYERIA.Pulsera,
        Anillo: FOTOS_JOYERIA.Anillo,
        Collar: FOTOS_JOYERIA.Collar,
      };
      mapaStages.forEach((st) => {
        if (!st.pieza) return;
        const card = document.getElementById(st.cardId);
        const badge = document.getElementById(st.badgeId);
        if (card) card.setAttribute("data-pieza-directa", String(st.pieza.idProducto));
        if (badge) badge.textContent = st.pieza.nombrePieza + " · " + formatoPesos.format(st.pieza.precio) + " →";
        if (st.bgId) {
          const bgEl = document.getElementById(st.bgId);
          if (bgEl) bgEl.style.backgroundImage = "url('" + fotosBaseStages[st.key] + "')";
        }
        if (st.imgId) {
          const imgEl = document.getElementById(st.imgId);
          if (imgEl) imgEl.src = fotosBaseStages[st.key];
        }
      });

      const btnHeroPieza = document.getElementById("hero-ver-pieza");
      if (btnHeroPieza && pHero) {
        btnHeroPieza.setAttribute("data-pieza-directa", String(pHero.idProducto));
      }
      ["Pulsera", "Anillo", "Collar"].forEach((t) => {
        const btn = document.getElementById("stage-btn-pieza-" + t);
        const p = t === "Pulsera" ? pPulsera : t === "Anillo" ? pAnillo : pCollar;
        if (btn && p) btn.setAttribute("data-pieza-directa", String(p.idProducto));
      });

      actualizarGaleriaSBC(categoriaHoverSBC);
    }

    function actualizarGaleriaSBC(tipo) {
      const p1 = obtenerPiezaPorCategoria(tipo, 0);
      const p2 = obtenerPiezaPorCategoria(tipo, 1);
      const f1 = document.getElementById("pd-sbc-frame-1");
      const f2 = document.getElementById("pd-sbc-frame-2");
      const img1 = document.getElementById("pd-sbc-img-main");
      const img2 = document.getElementById("pd-sbc-img-sec");
      const cap1 = document.getElementById("pd-sbc-cap-1");
      const cap2 = document.getElementById("pd-sbc-cap-2");

      if (p1 && f1 && img1 && cap1) {
        const fotos1 = obtenerFotosProducto(p1);
        f1.hidden = false;
        f1.setAttribute("data-pieza-directa", String(p1.idProducto));
        img1.src = fotos1.principal;
        cap1.textContent = p1.nombrePieza + " · " + formatoPesos.format(p1.precio);
      }
      if (p2 && f2 && img2 && cap2) {
        const fotos1 = p1 ? obtenerFotosProducto(p1) : { lista: [] };
        const fotos2 = obtenerFotosProducto(p2);
        const mismaPieza = String(p2.idProducto) === String(p1 && p1.idProducto);
        if (mismaPieza && fotos1.lista.length > 1) {
          f2.hidden = false;
          f2.setAttribute("data-pieza-directa", String(p1.idProducto));
          img2.src = fotos1.lista[1];
          cap2.textContent = p1.nombrePieza + " · Vista detalle";
        } else if (!mismaPieza) {
          f2.hidden = false;
          f2.setAttribute("data-pieza-directa", String(p2.idProducto));
          img2.src = fotos2.principal;
          cap2.textContent = p2.nombrePieza + " · " + formatoPesos.format(p2.precio);
        } else {
          f2.hidden = true;
        }
      }
    }

    function actualizarCabeceraUsuario() {
      const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
      const bCarrito = document.getElementById("badge-carrito");
      const bDeseos = document.getElementById("badge-deseos");
      const lblCuenta = document.getElementById("label-cuenta");
      if (bCarrito) bCarrito.textContent = String(totalItems);
      if (bDeseos) bDeseos.textContent = String(usuarioActual ? deseos.length : 0);
      if (lblCuenta) {
        lblCuenta.textContent = usuarioActual ? usuarioActual.nombre.split(" ")[0] : "Iniciar sesión";
      }
    }

    function actualizarMenuActivo() {
      contenedor.querySelectorAll(".pd-cat-link").forEach((btn) => {
        const key = btn.getAttribute("data-nav-key") || "";
        btn.classList.toggle("activa", vistaActual === "catalogo" && key === navKeyActual);
      });
    }

    // Control central de vistas (solo una vista visible a la vez)
    const homeView = document.getElementById("vit-home-view");
    const catalogView = document.getElementById("vit-catalog-view");
    const pdpView = document.getElementById("vit-pdp-view");
    const deseosView = document.getElementById("vit-deseos-view");
    const carritoView = document.getElementById("vit-carrito-view");
    const cuentaView = document.getElementById("vit-cuenta-view");

    function mostrarSoloVista(nombre) {
      vistaActual = nombre;
      homeView.hidden = nombre !== "inicio";
      catalogView.hidden = nombre !== "catalogo";
      pdpView.hidden = nombre !== "pieza";
      deseosView.hidden = nombre !== "deseos";
      carritoView.hidden = nombre !== "carrito";
      cuentaView.hidden = nombre !== "cuenta";
      megaMenu.classList.remove("abierto");
      actualizarMenuActivo();
    }

    function irAInicio(desdePopState) {
      if (vistaActual === "inicio") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      piezaSeleccionadaId = null;
      navKeyActual = "";
      mostrarSoloVista("inicio");
      if (!desdePopState) {
        window.history.pushState({ vistaVitrina: "inicio" }, "", urlBaseVitrina);
      }
      if (desdePopState && scrollPrevioHome > 0) {
        window.scrollTo({ top: scrollPrevioHome, behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }

    function abrirCatalogo(tipo, navKey, desdePopState) {
      if (vistaActual === "inicio") {
        scrollPrevioHome = window.scrollY || 0;
      }
      piezaSeleccionadaId = null;
      filtroActual = tipo || "";
      navKeyActual = navKey || (filtroActual ? filtroActual : "todas");
      mostrarSoloVista("catalogo");
      reaccionar("rotar", { tema: TEMA_POR_TIPO[filtroActual] || "aqua" });

      if (!desdePopState) {
        window.history.pushState(
          { vistaVitrina: "catalogo", filtro: filtroActual, navKey: navKeyActual },
          "",
          urlBaseVitrina + "#coleccion-" + encodeURIComponent(navKeyActual)
        );
      }

      pintarFiltrosCatalogo();
      pintarProductosCatalogo();
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    function agregarAlCarrito(producto, opciones) {
      const opts = opciones || {};
      const idStr = String(producto.idProducto);
      const detalleRegalo = opts.esRegalo
        ? "Para regalo (incluye bolsa de regalo)" + (opts.notaRegalo ? " · Nota: " + opts.notaRegalo : "")
        : "";
      const notaCompleta = ["Plata 925", opts.talla, detalleRegalo].filter(Boolean).join(" · ");

      const existente = carrito.find(
        (item) => String(item.idProducto) === idStr && (item.personalizacion || "") === notaCompleta
      );
      if (existente) {
        existente.cantidad += 1;
      } else {
        const fotos = obtenerFotosProducto(producto);
        carrito.push({
          idProducto: idStr,
          nombrePieza: producto.nombrePieza,
          tipoAccesorio: producto.tipoAccesorio,
          precio: Number(producto.precio),
          foto: fotos.principal,
          cantidad: 1,
          personalizacion: notaCompleta,
        });
      }
      persistirEstadoUsuario();
      actualizarCabeceraUsuario();
      reaccionar("celebrar");
      abrirVistaCarrito();
    }

    function alternarDeseo(idProducto) {
      const idStr = String(idProducto);
      if (!usuarioActual) {
        pendienteDeseoId = idStr;
        abrirVistaCuenta("Inicia sesión o crea tu cuenta para guardar piezas en tu Lista de deseos y conservarlas siempre.");
        return;
      }
      const idx = deseos.indexOf(idStr);
      if (idx >= 0) {
        deseos.splice(idx, 1);
      } else {
        deseos.push(idStr);
        reaccionar("rotar", { tema: "rosa" });
      }
      persistirEstadoUsuario();
      actualizarCabeceraUsuario();
      pintarDestacadosHome();
      if (vistaActual === "catalogo") pintarProductosCatalogo();
      if (vistaActual === "deseos") pintarVistaDeseos();
    }

    // ================================================================
    // RENDER TARJETA REUTILIZABLE
    // ================================================================
    function renderTarjetaPieza(pr) {
      const idStr = String(pr.idProducto);
      const fotos = obtenerFotosProducto(pr);
      const esFavorito = Boolean(usuarioActual && deseos.includes(idStr));
      const msgWa = [
        "Hola Movika Accesorios, me interesa esta pieza en Plata 925:",
        "• *Pieza:* " + pr.nombrePieza,
        "• *Categoría:* " + pr.tipoAccesorio,
        "• *Precio:* " + formatoPesos.format(pr.precio),
      ].join("\n");

      return `
        <article class="pd-card">
          <div class="pd-card-media ${fotos.secundaria ? "" : "sin-alt"}" data-abrir-pieza="${escapar(idStr)}">
            <span class="pd-card-tag">${pr.esMuestra ? "Plata 925" : escapar(pr.tipoAccesorio)}</span>
            <button type="button" class="pd-card-wish ${esFavorito ? "guardado" : ""}"
                    data-wish-id="${escapar(idStr)}" aria-label="Guardar en lista de deseos"
                    title="${usuarioActual ? "Guardar en deseos" : "Inicia sesión para guardar en deseos"}">
              ${esFavorito ? "♥" : "♡"}
            </button>
            <img class="pd-img-main" src="${escapar(fotos.principal)}" alt="${escapar(pr.nombrePieza)}" loading="lazy">
            ${fotos.secundaria ? '<img class="pd-img-alt" src="' + escapar(fotos.secundaria) + '" alt="' + escapar(pr.nombrePieza) + ' detalle" loading="lazy">' : ""}
            <span class="pd-card-hover-hint">Ver detalles y tallas &rarr;</span>
          </div>
          <div class="pd-card-body">
            <div>
              <div class="pd-card-sub">${escapar(pr.materialPersonalizable || "Plata 925 · " + pr.tipoAccesorio)}</div>
              <h3 class="pd-card-title" data-abrir-pieza="${escapar(idStr)}">${escapar(pr.nombrePieza)}</h3>
              ${pr.descripcion ? '<p class="pd-card-desc">' + escapar(pr.descripcion) + "</p>" : ""}
            </div>
            <div>
              <div class="pd-card-price">${escapar(formatoPesos.format(pr.precio))}</div>
              <div class="pd-card-actions">
                <button type="button" class="pd-btn-add" data-add-id="${escapar(idStr)}">Agregar al carrito</button>
                <a class="pd-btn-wa" href="https://wa.me/${WHATSAPP_VITRINA}?text=${encodeURIComponent(
        msgWa
      )}" target="_blank" rel="noopener" title="Pedir directo por WhatsApp">WhatsApp</a>
              </div>
            </div>
          </div>
        </article>`;
    }

    function pintarDestacadosHome() {
      const grid = document.getElementById("vit-destacados-grid");
      if (!grid) return;
      const destacados = obtenerCatalogoVitrina().slice(0, 4);
      grid.innerHTML = destacados.map(renderTarjetaPieza).join("");
    }

    function pintarFiltrosCatalogo() {
      const opciones = [
        { valor: "", nav: "todas", etiqueta: "Todas las joyas" },
        { valor: "Anillo", nav: "Anillo", etiqueta: "Anillos" },
        { valor: "Collar", nav: "Collar", etiqueta: "Collares" },
        { valor: "Aretes", nav: "Aretes", etiqueta: "Aretes" },
        { valor: "Pulsera", nav: "Pulsera", etiqueta: "Pulseras" },
      ];
      document.getElementById("vit-filtros").innerHTML = opciones
        .map(
          (o) =>
            '<button type="button" class="pd-pill-btn ' +
            (o.valor === filtroActual ? "activo" : "") +
            '" data-vit-tipo="' +
            escapar(o.valor) +
            '" data-vit-nav="' +
            escapar(o.nav) +
            '">' +
            escapar(o.etiqueta) +
            "</button>"
        )
        .join("");
    }

    function pintarProductosCatalogo() {
      const lista = document.getElementById("vit-lista");
      const contador = document.getElementById("vit-contador");
      const tituloCat = document.getElementById("vit-cat-titulo");
      const crumb = document.getElementById("cat-view-crumb");

      const base = obtenerCatalogoVitrina();
      const porTipo =
        filtroActual === "" ? base : window.Logica.filtrarProductosPorTipo(base, filtroActual);
      const q = normalizarBusqueda(terminoBusqueda);
      const visibles = q
        ? porTipo.filter((pr) =>
            normalizarBusqueda(
              [pr.nombrePieza, pr.tipoAccesorio, pr.descripcion, pr.materialPersonalizable].join(" ")
            ).includes(q)
          )
        : porTipo;

      const nombreSeccion =
        navKeyActual === "novedades"
          ? "Novedades en Plata 925"
          : navKeyActual === "regalos"
          ? "Especial Regalos Plata 925"
          : filtroActual
          ? ETIQUETA_FILTRO[filtroActual] || filtroActual
          : "Todas las joyas";

      tituloCat.textContent = nombreSeccion.toUpperCase();
      if (crumb) crumb.textContent = nombreSeccion;
      contador.textContent = visibles.length === 1 ? "1 pieza" : visibles.length + " piezas";

      if (visibles.length === 0) {
        lista.innerHTML = '<p class="vacio" style="grid-column:1/-1;">No encontramos piezas con esa búsqueda.</p>';
        return;
      }

      lista.innerHTML = visibles.map(renderTarjetaPieza).join("");
    }

    // ================================================================
    // VISTA DETALLE DE PIEZA SELECCIONADA (PDP)
    // ================================================================
    function abrirDetallePieza(idProducto, desdePopState) {
      const catalogo = obtenerCatalogoVitrina();
      const pr = catalogo.find((item) => String(item.idProducto) === String(idProducto));
      if (!pr) return;

      if (vistaActual === "inicio") {
        scrollPrevioHome = window.scrollY || 0;
      }
      piezaSeleccionadaId = String(pr.idProducto);
      mostrarSoloVista("pieza");

      if (!desdePopState) {
        window.history.pushState(
          { vistaVitrina: "pieza", idProducto: piezaSeleccionadaId },
          "",
          urlBaseVitrina + "#pieza-" + encodeURIComponent(piezaSeleccionadaId)
        );
      }

      const fotos = obtenerFotosProducto(pr);
      const tallas = TALLAS_POR_TIPO[pr.tipoAccesorio] || ["Estándar"];
      let tallaElegida = tallas[0];
      let esRegalo = false;
      const esFavorito = Boolean(usuarioActual && deseos.includes(piezaSeleccionadaId));

      const relacionados = catalogo
        .filter((item) => String(item.idProducto) !== piezaSeleccionadaId)
        .slice(0, 4);

      window.scrollTo({ top: 0, behavior: "instant" });
      reaccionar("rotar", { tema: TEMA_POR_TIPO[pr.tipoAccesorio] || "aqua" });

      pdpView.innerHTML = `
        <div class="pd-pdp-topbar">
          <nav class="pd-breadcrumb" aria-label="Ruta de navegación">
            <button type="button" data-ir-inicio>Inicio</button>
            <span>/</span>
            <button type="button" data-abrir-cat="${escapar(pr.tipoAccesorio)}" data-nav="${escapar(pr.tipoAccesorio)}">${escapar(
        ETIQUETA_FILTRO[pr.tipoAccesorio] || pr.tipoAccesorio
      )}</button>
            <span>/</span>
            <strong style="color:#111111;">${escapar(pr.nombrePieza)}</strong>
          </nav>

          <button type="button" class="pd-pill-btn" data-ir-inicio>&larr; Volver al inicio</button>
        </div>

        <div class="pd-pdp-grid">
          <div class="pd-pdp-gallery ${fotos.lista.length === 1 ? "una-foto" : fotos.lista.length === 2 ? "dos-fotos" : ""}">
            ${fotos.lista
              .map(
                (urlFoto, idx) => `
              <div class="pd-pdp-shot ${idx === 0 ? "principal" : ""}">
                <img src="${escapar(urlFoto)}" alt="${escapar(pr.nombrePieza)} vista ${idx + 1}">
              </div>`
              )
              .join("")}
          </div>

          <div class="pd-pdp-info">
            <div>
              <span class="pd-pdp-kicker">PLATA 925 AUTÉNTICA · ${escapar(pr.tipoAccesorio)}</span>
              <h1 class="pd-pdp-title">${escapar(pr.nombrePieza)}</h1>
              <div class="pd-pdp-price" style="margin-top:8px;">${escapar(formatoPesos.format(pr.precio))}</div>
            </div>

            <p class="pd-pdp-desc">
              ${escapar(
                pr.descripcion ||
                  "Pieza de joyería elaborada en Plata 925 seleccionada por Movika Accesorios, lista para coordinar tu entrega en punto de encuentro."
              )}
            </p>

            <div class="pd-pdp-block">
              <label>Material</label>
              <div class="pd-pdp-chips">
                <span class="pd-chip-opt activo" style="cursor:default;">Plata 925</span>
              </div>
            </div>

            <div class="pd-pdp-block">
              <label>${pr.tipoAccesorio === "Anillo" ? "Selecciona tu talla" : "Medida / Presentación"}</label>
              <div class="pd-pdp-chips" id="pdp-tallas">
                ${tallas
                  .map(
                    (t, idx) =>
                      '<button type="button" class="pd-chip-opt ' +
                      (idx === 0 ? "activo" : "") +
                      '" data-pdp-talla="' +
                      escapar(t) +
                      '">' +
                      escapar(t) +
                      "</button>"
                  )
                  .join("")}
              </div>
            </div>

            <div class="pd-pdp-block">
              <label>Presentación</label>
              <div class="pd-pdp-chips" id="pdp-regalo-opciones">
                <button type="button" class="pd-chip-opt activo" data-pdp-regalo="no">Estándar (para mí)</button>
                <button type="button" class="pd-chip-opt" data-pdp-regalo="si">Es para regalo (+ bolsa de regalo)</button>
              </div>
              <div id="pdp-regalo-nota-wrap" hidden style="margin-top:12px;">
                <label for="pdp-nota-regalo">Nota para la tarjeta de regalo (opcional)</label>
                <input id="pdp-nota-regalo" type="text" class="campo" autocomplete="off"
                       placeholder="Ej. ¡Feliz cumpleaños! Con mucho cariño...">
                <span style="display:block;font-size:0.78rem;color:#57534e;margin-top:6px;">
                  Incluye bolsa de regalo Movika (no incluye caja ni paño).
                </span>
              </div>
            </div>

            <div style="display:grid;gap:10px;margin-top:4px;">
              <button type="button" class="pd-btn-solid" id="pdp-btn-agregar" style="width:100%;border-color:#111111;">
                AGREGAR AL CARRITO · ${escapar(formatoPesos.format(pr.precio))}
              </button>
              <button type="button" class="pd-btn-light" id="pdp-btn-deseo" style="width:100%;">
                ${esFavorito ? "♥ GUARDADO EN LISTA DE DESEOS" : "♡ GUARDAR EN LISTA DE DESEOS"}
              </button>
              <button type="button" class="pd-btn-light" id="pdp-btn-wa" style="width:100%;">
                PEDIR ESTA PIEZA POR WHATSAPP &nearr;
              </button>
            </div>

            <div class="pd-pdp-specs">
              <strong>Detalles de la pieza</strong>
              <ul>
                <li>Categoría: ${escapar(pr.tipoAccesorio)}</li>
                <li>Material: Plata 925 auténtica</li>
                <li>Si es para regalo, incluye bolsa de regalo Movika (no incluye caja ni paño)</li>
              </ul>
            </div>

            <div class="pd-pdp-perks">
              <div>&#10003; Entrega personal en punto de encuentro acordado (sin envíos)</div>
              <div>&#10003; Confirmación de disponibilidad y cita directamente por WhatsApp</div>
            </div>
          </div>
        </div>

        <div class="pd-related-section">
          <h3>También podría gustarte</h3>
          <div class="pd-products-grid">
            ${relacionados.map(renderTarjetaPieza).join("")}
          </div>
        </div>
      `;

      pdpView.querySelector("#pdp-tallas").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-pdp-talla]");
        if (!b) return;
        tallaElegida = b.getAttribute("data-pdp-talla");
        pdpView.querySelectorAll("[data-pdp-talla]").forEach((el) => el.classList.toggle("activo", el === b));
      });

      const notaRegaloWrap = pdpView.querySelector("#pdp-regalo-nota-wrap");
      pdpView.querySelector("#pdp-regalo-opciones").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-pdp-regalo]");
        if (!b) return;
        esRegalo = b.getAttribute("data-pdp-regalo") === "si";
        pdpView.querySelectorAll("[data-pdp-regalo]").forEach((el) => el.classList.toggle("activo", el === b));
        notaRegaloWrap.hidden = !esRegalo;
        if (esRegalo) {
          const inp = pdpView.querySelector("#pdp-nota-regalo");
          if (inp) inp.focus();
        }
      });

      pdpView.querySelector("#pdp-btn-agregar").addEventListener("click", function () {
        const notaRegalo = esRegalo ? (pdpView.querySelector("#pdp-nota-regalo").value || "").trim() : "";
        agregarAlCarrito(pr, { talla: tallaElegida, esRegalo, notaRegalo });
      });

      pdpView.querySelector("#pdp-btn-deseo").addEventListener("click", function () {
        alternarDeseo(pr.idProducto);
        if (usuarioActual) {
          const guardadoAhora = deseos.includes(String(pr.idProducto));
          pdpView.querySelector("#pdp-btn-deseo").textContent = guardadoAhora
            ? "♥ GUARDADO EN LISTA DE DESEOS"
            : "♡ GUARDAR EN LISTA DE DESEOS";
        }
      });

      pdpView.querySelector("#pdp-btn-wa").addEventListener("click", function () {
        const notaRegalo = esRegalo ? (pdpView.querySelector("#pdp-nota-regalo").value || "").trim() : "";
        const texto = [
          "Hola Movika Accesorios, me interesa esta pieza en Plata 925:",
          "• *Pieza:* " + pr.nombrePieza,
          "• *Material:* Plata 925",
          "• *Talla / Medida:* " + tallaElegida,
          esRegalo ? "• *Presentación:* Para regalo (incluir bolsa de regalo)" : "",
          notaRegalo ? "• *Nota de regalo:* " + notaRegalo : "",
          "• *Precio:* " + formatoPesos.format(pr.precio),
          "¿En qué punto de encuentro podemos coordinar la entrega?",
        ]
          .filter(Boolean)
          .join("\n");
        window.open("https://wa.me/" + WHATSAPP_VITRINA + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
      });
    }

    // ================================================================
    // VISTA 4: LISTA DE DESEOS (ESPACIO DEDICADO DE PANTALLA COMPLETA)
    // ================================================================
    function pintarVistaDeseos() {
      if (!usuarioActual) {
        abrirVistaCuenta("Inicia sesión para ver y guardar tu Lista de deseos personal en Movika.");
        return;
      }

      const catalogo = obtenerCatalogoVitrina();
      const guardados = catalogo.filter((p) => deseos.includes(String(p.idProducto)));

      deseosView.innerHTML = `
        <div class="pd-subview-inner">
          <div class="pd-subview-head">
            <div>
              <span class="pd-subview-kicker">CUENTA DE ${escapar(usuarioActual.nombre)}</span>
              <h2 class="pd-subview-title">TU LISTA DE DESEOS (${guardados.length})</h2>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="pd-pill-btn" data-abrir-cat="" data-nav="todas">Explorar catálogo</button>
              <button type="button" class="pd-pill-btn" data-ir-inicio>&larr; Volver al inicio</button>
            </div>
          </div>

          ${
            guardados.length === 0
              ? `<div style="text-align:center;padding:56px 20px;background:#faf9f6;border:1px solid #e7e2d8;">
                  <h3 style="font-family:var(--fuente-serif);font-size:1.4rem;margin:0 0 10px;">AÚN NO TIENES PIEZAS GUARDADAS</h3>
                  <p style="color:#57534e;max-width:460px;margin:0 auto 22px;">
                    Pulsa el corazón ♡ en cualquier anillo, collar, aretes o pulsera de Plata 925 y quedará guardado en tu cuenta.
                  </p>
                  <button type="button" class="pd-btn-solid" style="border-color:#111111;" data-abrir-cat="" data-nav="todas">
                    VER PIEZAS EN PLATA 925
                  </button>
                </div>`
              : `<div class="pd-products-grid">
                  ${guardados
                    .map((item) => {
                      const gf = obtenerFotosProducto(item);
                      return `
                        <article class="pd-card">
                          <div class="pd-card-media" data-abrir-pieza="${escapar(String(item.idProducto))}">
                            <span class="pd-card-tag">Plata 925</span>
                            <button type="button" class="pd-card-wish guardado" data-wish-id="${escapar(
                              String(item.idProducto)
                            )}" title="Quitar de deseos">♥</button>
                            <img class="pd-img-main" src="${escapar(gf.principal)}" alt="${escapar(item.nombrePieza)}">
                            <img class="pd-img-alt" src="${escapar(gf.secundaria)}" alt="${escapar(item.nombrePieza)}">
                          </div>
                          <div class="pd-card-body">
                            <div>
                              <div class="pd-card-sub">${escapar(item.tipoAccesorio)} · Plata 925</div>
                              <h3 class="pd-card-title" data-abrir-pieza="${escapar(String(item.idProducto))}">${escapar(
                        item.nombrePieza
                      )}</h3>
                            </div>
                            <div>
                              <div class="pd-card-price">${escapar(formatoPesos.format(item.precio))}</div>
                              <div class="pd-card-actions">
                                <button type="button" class="pd-btn-add" data-add-id="${escapar(
                                  String(item.idProducto)
                                )}">Pasar al carrito</button>
                                <button type="button" class="pd-btn-wa" data-wish-id="${escapar(
                                  String(item.idProducto)
                                )}">Quitar</button>
                              </div>
                            </div>
                          </div>
                        </article>`;
                    })
                    .join("")}
                </div>`
          }
        </div>
      `;
    }

    function abrirVistaDeseos(desdePopState) {
      if (!usuarioActual) {
        abrirVistaCuenta("Inicia sesión o regístrate para usar tu Lista de deseos personal.");
        return;
      }
      if (vistaActual === "inicio") scrollPrevioHome = window.scrollY || 0;
      mostrarSoloVista("deseos");
      if (!desdePopState) {
        window.history.pushState({ vistaVitrina: "deseos" }, "", urlBaseVitrina + "#deseos");
      }
      pintarVistaDeseos();
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    // ================================================================
    // VISTA 5: CARRITO DE COMPRAS (ESPACIO DEDICADO DE PANTALLA COMPLETA)
    // ================================================================
    function pintarVistaCarrito() {
      const totalItems = carrito.reduce((a, b) => a + b.cantidad, 0);
      const subtotal = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
      const sugeridos = obtenerCatalogoVitrina().slice(0, 4);

      if (carrito.length === 0) {
        carritoView.innerHTML = `
          <div class="pd-subview-inner">
            <div class="pd-subview-head">
              <div>
                <span class="pd-subview-kicker">TU SELECCIÓN MOVIKA</span>
                <h2 class="pd-subview-title">TU CARRITO (0)</h2>
              </div>
              <button type="button" class="pd-pill-btn" data-ir-inicio>&larr; Volver al inicio</button>
            </div>

            <div style="text-align:center;padding:52px 20px;background:#faf9f6;border:1px solid #e7e2d8;margin-bottom:44px;">
              <h3 style="font-family:var(--fuente-serif);font-size:1.45rem;margin:0 0 10px;">TU CARRITO ESTÁ VACÍO</h3>
              <p style="color:#57534e;max-width:460px;margin:0 auto 22px;">
                Agrega tus piezas favoritas en Plata 925, indica si son para regalo y envía tu pedido directo por WhatsApp.
              </p>
              <button type="button" class="pd-btn-solid" style="border-color:#111111;" data-abrir-cat="" data-nav="todas">
                EXPLORAR COLECCIÓN
              </button>
            </div>

            <h3 style="font-family:var(--fuente-serif);font-size:1.35rem;margin:0 0 20px;">Piezas sugeridas en Plata 925</h3>
            <div class="pd-products-grid">
              ${sugeridos.map(renderTarjetaPieza).join("")}
            </div>
          </div>
        `;
        return;
      }

      const resumenWa = [
        "Hola Movika Accesorios, me gustaría realizar el siguiente pedido en Plata 925:",
        usuarioActual ? "• *Cliente:* " + usuarioActual.nombre : "",
        "",
        ...carrito.map(
          (it) =>
            "• " +
            it.cantidad +
            "x *" +
            it.nombrePieza +
            "* (" +
            formatoPesos.format(it.precio * it.cantidad) +
            ")" +
            (it.personalizacion ? " — " + it.personalizacion : "")
        ),
        "",
        "*Total estimado:* " + formatoPesos.format(subtotal),
        "¿Me confirman disponibilidad y punto de encuentro para la entrega?",
      ]
        .filter((l, i, arr) => !(l === "" && arr[i - 1] === ""))
        .join("\n");

      carritoView.innerHTML = `
        <div class="pd-subview-inner">
          <div class="pd-subview-head">
            <div>
              <span class="pd-subview-kicker">RESUMEN DE COMPRA · PLATA 925</span>
              <h2 class="pd-subview-title">TU CARRITO (${totalItems})</h2>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="pd-pill-btn" data-abrir-cat="" data-nav="todas">Seguir agregando piezas</button>
              <button type="button" class="pd-pill-btn" data-ir-inicio>&larr; Volver al inicio</button>
            </div>
          </div>

          <div class="pd-full-cart-grid">
            <div>
              ${carrito
                .map(
                  (item, idx) => `
                  <div class="pd-cart-item" style="padding:18px;border:1px solid #e7e2d8;margin-bottom:14px;background:#ffffff;">
                    <img src="${escapar(item.foto)}" alt="${escapar(item.nombrePieza)}" style="width:92px;height:92px;">
                    <div>
                      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;">
                        <strong style="font-size:1.02rem;cursor:pointer;" data-abrir-pieza="${escapar(
                          String(item.idProducto)
                        )}">${escapar(item.nombrePieza)}</strong>
                        <button type="button" data-cart-del="${idx}" style="background:none;border:0;color:#8a837c;cursor:pointer;font-size:0.84rem;">Eliminar</button>
                      </div>
                      <span style="display:block;font-size:0.95rem;font-weight:700;margin-top:4px;">${escapar(
                        formatoPesos.format(item.precio * item.cantidad)
                      )}</span>
                      <label style="display:block;font-size:0.75rem;color:#57534e;margin-top:10px;">Talla / Nota de regalo:</label>
                      <input type="text" data-cart-nota="${idx}" value="${escapar(item.personalizacion || "")}"
                             placeholder="Ej. Talla 7 · Para regalo con bolsa"
                             style="width:100%;margin-top:4px;padding:8px 10px;border:1px solid #d4d1cc;font-size:0.84rem;">
                      <div class="pd-cart-qty" style="margin-top:12px;">
                        <button type="button" data-cart-menos="${idx}">−</button>
                        <span>${item.cantidad}</span>
                        <button type="button" data-cart-mas="${idx}">+</button>
                      </div>
                    </div>
                  </div>`
                )
                .join("")}
            </div>

            <aside class="pd-cart-summary-card">
              <h3 style="font-family:var(--fuente-serif);font-size:1.35rem;margin:0 0 16px;">Resumen del pedido</h3>
              <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:0.92rem;color:#57534e;">
                <span>Piezas seleccionadas</span>
                <span>${totalItems}</span>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:14px;font-size:0.92rem;color:#57534e;">
                <span>Entrega</span>
                <span>Punto de encuentro acordado</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid #d4d1cc;margin-bottom:20px;">
                <span style="font-size:0.85rem;text-transform:uppercase;letter-spacing:0.1em;font-weight:700;">Total estimado</span>
                <strong style="font-family:var(--fuente-serif);font-size:1.75rem;">${escapar(
                  formatoPesos.format(subtotal)
                )}</strong>
              </div>
              <a class="pd-btn-solid" style="width:100%;border-color:#111111;" href="https://wa.me/${WHATSAPP_VITRINA}?text=${encodeURIComponent(
        resumenWa
      )}" target="_blank" rel="noopener">
                CONFIRMAR POR WHATSAPP &nearr;
              </a>
            </aside>
          </div>
        </div>
      `;
    }

    function abrirVistaCarrito(desdePopState) {
      if (vistaActual === "inicio") scrollPrevioHome = window.scrollY || 0;
      mostrarSoloVista("carrito");
      if (!desdePopState) {
        window.history.pushState({ vistaVitrina: "carrito" }, "", urlBaseVitrina + "#carrito");
      }
      pintarVistaCarrito();
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    // ================================================================
    // VISTA 6: MI CUENTA / INICIO DE SESIÓN PARA LISTA DE DESEOS
    // ================================================================
    function abrirVistaCuenta(avisoTexto, desdePopState) {
      if (vistaActual === "inicio") scrollPrevioHome = window.scrollY || 0;
      mostrarSoloVista("cuenta");
      if (!desdePopState) {
        window.history.pushState({ vistaVitrina: "cuenta" }, "", urlBaseVitrina + "#cuenta");
      }
      window.scrollTo({ top: 0, behavior: "instant" });

      if (usuarioActual) {
        cuentaView.innerHTML = `
          <div class="pd-subview-inner">
            <div class="pd-subview-head">
              <div>
                <span class="pd-subview-kicker">SESIÓN ACTIVA</span>
                <h2 class="pd-subview-title">HOLA, ${escapar(usuarioActual.nombre.toUpperCase())}</h2>
              </div>
              <button type="button" class="pd-pill-btn" data-ir-inicio>&larr; Volver al inicio</button>
            </div>

            <div class="pd-account-card">
              <p style="margin:0 0 8px;font-size:0.92rem;color:#57534e;">Cuenta vinculada:</p>
              <strong style="display:block;font-size:1.05rem;margin-bottom:18px;">${escapar(
                usuarioActual.identificador
              )}</strong>
              <p style="font-size:0.88rem;color:#57534e;margin-bottom:22px;">
                Tu Lista de deseos (${deseos.length} ${deseos.length === 1 ? "pieza" : "piezas"}) y tu carrito están guardados en esta cuenta.
              </p>
              <div style="display:grid;gap:10px;">
                <button type="button" class="pd-btn-solid" style="width:100%;border-color:#111111;" onclick="if(window.__mvAbrirVistaRastreo)window.__mvAbrirVistaRastreo();">MIS PEDIDOS Y RASTREO</button>
                <button type="button" class="pd-btn-light" style="width:100%;" id="acc-ir-deseos">
                  VER MI LISTA DE DESEOS (${deseos.length})
                </button>
                <button type="button" class="pd-btn-light" style="width:100%;" id="acc-cerrar-sesion">
                  CERRAR SESIÓN
                </button>
              </div>
            </div>
          </div>
        `;

        cuentaView.querySelector("#acc-ir-deseos").addEventListener("click", function () {
          abrirVistaDeseos();
        });
        cuentaView.querySelector("#acc-cerrar-sesion").addEventListener("click", function () {
          usuarioActual = null;
          deseos = [];
          carrito = leerStorageJSON(STORAGE_CARRITO_INVITADO, []);
          window.localStorage.removeItem(STORAGE_SESION_ACTUAL);
          actualizarCabeceraUsuario();
          pintarDestacadosHome();
          irAInicio();
        });
        return;
      }

      let modoRegistro = false;
      cuentaView.innerHTML = `
        <div class="pd-subview-inner">
          <div class="pd-subview-head">
            <div>
              <span class="pd-subview-kicker">CUENTA PERSONAL MOVIKA</span>
              <h2 class="pd-subview-title">TU CUENTA · DESEOS Y CARRITO</h2>
            </div>
            <button type="button" class="pd-pill-btn" data-ir-inicio>&larr; Volver al inicio</button>
          </div>

          <div class="pd-account-card">
            ${
              avisoTexto
                ? '<p class="mensaje mensaje-exito" style="margin-bottom:16px;">' + escapar(avisoTexto) + "</p>"
                : ""
            }
            <div class="pd-account-tabs">
              <button type="button" class="pd-pill-btn activo" id="tab-acc-login">Iniciar sesión</button>
              <button type="button" class="pd-pill-btn" id="tab-acc-reg">Crear cuenta</button>
            </div>

            <form id="acc-form" class="formulario" novalidate>
              <div class="grupo" id="acc-nombre-grupo" hidden>
                <label for="acc-nombre" class="etiqueta">Tu nombre</label>
                <input id="acc-nombre" type="text" class="campo" placeholder="Ej. Sofía Hernández">
              </div>

              <div class="grupo">
                <label for="acc-id" class="etiqueta">WhatsApp (10 dígitos)</label>
                <input id="acc-id" type="tel" inputmode="numeric" maxlength="15" class="campo" placeholder="Ej. 5512345678">
              </div>

              <div class="grupo">
                <label for="acc-pin" class="etiqueta">Contraseña</label>
                <input id="acc-pin" type="password" minlength="4" maxlength="40" class="campo" placeholder="Tu contraseña (mínimo 4 caracteres)">
              </div>

              <div id="acc-seguridad-grupo" hidden>
                <div class="grupo">
                  <label for="acc-pregunta" class="etiqueta">Pregunta de seguridad</label>
                  <select id="acc-pregunta" class="campo">
                    <option value="¿Cuál es el nombre de tu primera mascota?">¿Cuál es el nombre de tu primera mascota?</option>
                    <option value="¿Cuál es tu color favorito?">¿Cuál es tu color favorito?</option>
                    <option value="¿En qué ciudad naciste?">¿En qué ciudad naciste?</option>
                    <option value="¿Cuál es el segundo nombre de tu mamá?">¿Cuál es el segundo nombre de tu mamá?</option>
                    <option value="¿Cuál es tu comida favorita?">¿Cuál es tu comida favorita?</option>
                  </select>
                </div>
                <div class="grupo">
                  <label for="acc-respuesta" class="etiqueta">Tu respuesta secreta</label>
                  <input id="acc-respuesta" type="text" class="campo" placeholder="Ej. Max">
                </div>
              </div>

              <p id="acc-error" role="alert" hidden class="mensaje mensaje-error"></p>

              <button type="submit" id="acc-submit" class="pd-btn-solid" style="width:100%;border-color:#111111;margin-top:8px;">
                ENTRAR A MI CUENTA
              </button>
            </form>
          </div>
        </div>
      `;

      const tabLogin = cuentaView.querySelector("#tab-acc-login");
      const tabReg = cuentaView.querySelector("#tab-acc-reg");
      const grupoNombre = cuentaView.querySelector("#acc-nombre-grupo");
      const btnSubmit = cuentaView.querySelector("#acc-submit");
      const errBox = cuentaView.querySelector("#acc-error");

      function setModo(esReg) {
        modoRegistro = esReg;
        tabLogin.classList.toggle("activo", !esReg);
        tabReg.classList.toggle("activo", esReg);
        grupoNombre.hidden = !esReg;
        const gSeg = cuentaView.querySelector('#acc-seguridad-grupo');
        if (gSeg) gSeg.hidden = !esReg;
        btnSubmit.textContent = esReg ? "CREAR CUENTA Y GUARDAR DATOS" : "ENTRAR A MI CUENTA";
        errBox.hidden = true;
      }

      tabLogin.addEventListener("click", () => setModo(false));
      tabReg.addEventListener("click", () => setModo(true));

      cuentaView.querySelector("#acc-form").addEventListener("submit", async function (ev) {
        ev.preventDefault();
        errBox.hidden = true;

        const nombre = (cuentaView.querySelector("#acc-nombre").value || "").trim();
        const rawDigits = (cuentaView.querySelector("#acc-id").value || "").replace(/\D/g, "");
        const identificador = rawDigits.length >= 10 ? rawDigits.slice(-10) : "";
        const pin = (cuentaView.querySelector("#acc-pin").value || "").trim();
        const preguntaSeg = (cuentaView.querySelector("#acc-pregunta")?.value || "").trim();
        const respuestaSeg = (cuentaView.querySelector("#acc-respuesta")?.value || "").trim();

        if (identificador.length !== 10) {
          errBox.textContent = "Ingresa tu número de WhatsApp válido de 10 dígitos.";
          errBox.hidden = false;
          return;
        }
        if (pin.length < 4) {
          errBox.textContent = "Escribe una contraseña de al menos 4 caracteres.";
          errBox.hidden = false;
          return;
        }

        btnSubmit.disabled = true;
        const cuentasLocales = leerStorageJSON(STORAGE_CUENTAS, {});
        let cuentaNube = null;
        try {
          cuentaNube = await cargarCuentaNube(identificador, pin);
        } catch (_) {}
        let cuentaEncontrada = cuentaNube || cuentasLocales[identificador] || null;

        if (modoRegistro) {
          if (nombre.length < 2) {
            btnSubmit.disabled = false;
            errBox.textContent = "Escribe tu nombre completo para crear tu cuenta.";
            errBox.hidden = false;
            return;
          }
          if (respuestaSeg.length < 2) {
            btnSubmit.disabled = false;
            errBox.textContent = "Escribe una respuesta secreta para recuperar tu contraseña si la olvidas.";
            errBox.hidden = false;
            return;
          }
          if (window.clienteSupabase) {
            try {
              const { data: rpcReg } = await window.clienteSupabase.rpc("registrar_cuenta_cliente", {
                p_nombre: nombre,
                p_whatsapp: identificador,
                p_password: pin,
                p_pregunta: preguntaSeg,
                p_respuesta: respuestaSeg
              });
              if (rpcReg && rpcReg.ok === false) {
                btnSubmit.disabled = false;
                errBox.textContent = rpcReg.error || "No se pudo crear la cuenta.";
                errBox.hidden = false;
                return;
              }
            } catch (_) {}
          }
          usuarioActual = {
            identificador,
            whatsapp: identificador,
            nombre,
            pin,
            deseos: cuentaEncontrada ? cuentaEncontrada.deseos || [] : [],
            carrito: cuentaEncontrada ? cuentaEncontrada.carrito || [] : [],
          };
        } else {
          let loginRpcOk = false;
          let nombreRpc = "";
          if (window.clienteSupabase) {
            try {
              const { data: rpcLog } = await window.clienteSupabase.rpc("iniciar_sesion_cliente", {
                p_whatsapp: identificador,
                p_password: pin
              });
              if (rpcLog && rpcLog.ok) {
                loginRpcOk = true;
                nombreRpc = (rpcLog.cuenta && rpcLog.cuenta.nombre) || "";
              } else if (rpcLog && rpcLog.ok === false && !cuentaEncontrada) {
                btnSubmit.disabled = false;
                errBox.textContent = rpcLog.error || "Datos incorrectos.";
                errBox.hidden = false;
                return;
              }
            } catch (_) {}
          }

          if (!loginRpcOk && !cuentaEncontrada) {
            btnSubmit.disabled = false;
            setModo(true);
            errBox.textContent = "No encontramos una cuenta con ese WhatsApp. Escribe tu nombre arriba para registrarte.";
            errBox.hidden = false;
            cuentaView.querySelector("#acc-nombre").focus();
            return;
          }
          if (!loginRpcOk && cuentaEncontrada && cuentaEncontrada.pin !== pin) {
            btnSubmit.disabled = false;
            errBox.textContent = "Contraseña incorrecta. Inténtalo de nuevo.";
            errBox.hidden = false;
            return;
          }
          usuarioActual = cuentaEncontrada || {
            identificador,
            whatsapp: identificador,
            nombre: nombreRpc || "Cliente Movika",
            pin,
            deseos: [],
            carrito: []
          };
          if (nombreRpc) usuarioActual.nombre = nombreRpc;
        }
        btnSubmit.disabled = false;

        deseos = Array.isArray(usuarioActual.deseos) ? usuarioActual.deseos.slice() : [];
        if (pendienteDeseoId && !deseos.includes(pendienteDeseoId)) {
          deseos.push(pendienteDeseoId);
        }
        pendienteDeseoId = null;

        // Combinar carrito guardado en Supabase con piezas agregadas antes de iniciar sesión
        const carritoNube = Array.isArray(usuarioActual.carrito) ? usuarioActual.carrito.slice() : [];
        const carritoInvitado = Array.isArray(carrito) ? carrito.slice() : [];
        const carritoCombinado = carritoNube.slice();
        carritoInvitado.forEach((itemInv) => {
          const claveInv = [
            itemInv.idProducto,
            itemInv.talla || "",
            itemInv.nota || itemInv.detalle || itemInv.personalizacion || "",
          ].join("::");
          const existente = carritoCombinado.find(
            (it) =>
              [
                it.idProducto,
                it.talla || "",
                it.nota || it.detalle || it.personalizacion || "",
              ].join("::") === claveInv
          );
          if (existente) {
            existente.cantidad = Number(existente.cantidad || 1) + Number(itemInv.cantidad || 1);
          } else {
            carritoCombinado.push({ ...itemInv });
          }
        });
        carrito = carritoCombinado;
        window.localStorage.removeItem(STORAGE_CARRITO_INVITADO);

        persistirEstadoUsuario();
        actualizarCabeceraUsuario();
        pintarDestacadosHome();
        reaccionar("celebrar");
        abrirVistaDeseos();
      });
    }

    // Escuchar botón Atrás del navegador / mouse / tablet
    window.addEventListener("popstate", function (ev) {
      if (mi !== vistaActiva) return;
      const st = ev.state || { vistaVitrina: "inicio" };
      if (st.vistaVitrina === "pieza" && st.idProducto) {
        abrirDetallePieza(st.idProducto, true);
      } else if (st.vistaVitrina === "catalogo") {
        abrirCatalogo(st.filtro || "", st.navKey || "todas", true);
      } else if (st.vistaVitrina === "deseos") {
        abrirVistaDeseos(true);
      } else if (st.vistaVitrina === "carrito") {
        abrirVistaCarrito(true);
      } else if (st.vistaVitrina === "cuenta") {
        abrirVistaCuenta("", true);
      } else {
        irAInicio(true);
      }
    });

    // Mega-Menú hover en la barra superior
    const megaMenu = document.getElementById("pd-megamenu");

    function abrirMegaMenu(clave) {
      const info = MEGA_MENU_INFO[clave];
      if (!info) {
        megaMenu.classList.remove("abierto");
        return;
      }
      const navDestino = clave === "Novedades" ? "novedades" : clave;
      const filtroDestino = clave === "Novedades" ? "" : clave;

      megaMenu.innerHTML = `
        <div class="pd-mega-col">
          <h4>${escapar(info.col1Titulo)}</h4>
          <ul class="pd-mega-lista">
            ${info.col1Items
              .map(
                (txt) =>
                  '<li><button type="button" data-abrir-cat="' +
                  escapar(filtroDestino) +
                  '" data-nav="' +
                  escapar(navDestino) +
                  '">' +
                  escapar(txt) +
                  "</button></li>"
              )
              .join("")}
          </ul>
        </div>
        <div class="pd-mega-col">
          <h4>${escapar(info.col2Titulo)}</h4>
          <ul class="pd-mega-lista">
            ${info.col2Items
              .map(
                (txt) =>
                  '<li><button type="button" data-abrir-cat="' +
                  escapar(filtroDestino) +
                  '" data-nav="' +
                  escapar(navDestino) +
                  '">' +
                  escapar(txt) +
                  "</button></li>"
              )
              .join("")}
          </ul>
        </div>
        <div class="pd-mega-cards">
          <div class="pd-mega-card" data-abrir-cat="${escapar(info.card1.tipo)}" data-nav="${escapar(info.card1.navKey)}">
            <div class="pd-mega-card-img"><img src="${escapar(info.card1.foto)}" alt="${escapar(info.card1.titulo)}"></div>
            <span>${escapar(info.card1.titulo)} &rarr;</span>
          </div>
          <div class="pd-mega-card" data-abrir-cat="${escapar(info.card2.tipo)}" data-nav="${escapar(info.card2.navKey)}">
            <div class="pd-mega-card-img"><img src="${escapar(info.card2.foto)}" alt="${escapar(info.card2.titulo)}"></div>
            <span>${escapar(info.card2.titulo)} &rarr;</span>
          </div>
        </div>
      `;
      megaMenu.classList.add("abierto");
      megaMenu.setAttribute("aria-hidden", "false");
    }

    navbar.addEventListener("mouseover", function (e) {
      const link = e.target.closest("[data-mega]");
      if (link) abrirMegaMenu(link.getAttribute("data-mega"));
    });

    navbar.addEventListener("mouseleave", function () {
      megaMenu.classList.remove("abierto");
      megaMenu.setAttribute("aria-hidden", "true");
    });

    // Eventos globales de la vitrina
    contenedor.addEventListener("click", function (e) {
      if (e.target.closest("#pd-logo-home") || e.target.closest("[data-ir-inicio]")) {
        irAInicio(false);
        return;
      }

      if (e.target.closest("#hero-explorar-catalogo")) {
        abrirCatalogo("", "todas");
        return;
      }

      if (e.target.closest("#btn-abrir-cuenta") || e.target.closest("#ft-abrir-cuenta")) {
        abrirVistaCuenta("");
        return;
      }

      if (e.target.closest("#btn-abrir-deseos") || e.target.closest("#ft-abrir-deseos")) {
        abrirVistaDeseos();
        return;
      }

      if (e.target.closest("#btn-abrir-carrito") || e.target.closest("#ft-abrir-carrito")) {
        abrirVistaCarrito();
        return;
      }

      const wishBtn = e.target.closest("[data-wish-id]");
      if (wishBtn) {
        e.stopPropagation();
        alternarDeseo(wishBtn.getAttribute("data-wish-id"));
        return;
      }

      const addBtn = e.target.closest("[data-add-id]");
      if (addBtn) {
        e.stopPropagation();
        const id = addBtn.getAttribute("data-add-id");
        const prod = obtenerCatalogoVitrina().find((p) => String(p.idProducto) === String(id));
        if (prod) agregarAlCarrito(prod);
        return;
      }

      // Abrir catálogo desde menú superior, botones "Ver todos" o footer
      const catNav = e.target.closest(".pd-cat-link");
      if (catNav) {
        abrirCatalogo(catNav.getAttribute("data-filtro") || "", catNav.getAttribute("data-nav-key") || "todas");
        return;
      }

      const abrirCat = e.target.closest("[data-abrir-cat]");
      if (abrirCat) {
        e.stopPropagation();
        abrirCatalogo(abrirCat.getAttribute("data-abrir-cat") || "", abrirCat.getAttribute("data-nav") || "todas");
        return;
      }

      const sbcBtn = e.target.closest("[data-sbc-tipo]");
      if (sbcBtn) {
        const t = sbcBtn.getAttribute("data-sbc-tipo") || "";
        abrirCatalogo(t, t || "todas");
        return;
      }

      const pill = e.target.closest("[data-vit-tipo]");
      if (pill) {
        abrirCatalogo(pill.getAttribute("data-vit-tipo") || "", pill.getAttribute("data-vit-nav") || "todas");
        return;
      }

      // Clic en cualquier imagen del escaparate o tarjeta -> abre ESA pieza exacta
      const piezaDirecta = e.target.closest("[data-pieza-directa], [data-abrir-pieza]");
      if (piezaDirecta && !e.target.closest(".pd-hero-gem-dock")) {
        const idPieza =
          piezaDirecta.getAttribute("data-pieza-directa") || piezaDirecta.getAttribute("data-abrir-pieza");
        if (idPieza) abrirDetallePieza(idPieza);
        return;
      }

      // Controles de cantidad en vista Carrito
      const btnMas = e.target.closest("[data-cart-mas]");
      if (btnMas) {
        const i = Number(btnMas.getAttribute("data-cart-mas"));
        if (carrito[i]) {
          carrito[i].cantidad += 1;
          persistirEstadoUsuario();
          actualizarCabeceraUsuario();
          pintarVistaCarrito();
        }
        return;
      }

      const btnMenos = e.target.closest("[data-cart-menos]");
      if (btnMenos) {
        const i = Number(btnMenos.getAttribute("data-cart-menos"));
        if (carrito[i]) {
          if (carrito[i].cantidad > 1) carrito[i].cantidad -= 1;
          else carrito.splice(i, 1);
          persistirEstadoUsuario();
          actualizarCabeceraUsuario();
          pintarVistaCarrito();
        }
        return;
      }

      const btnDel = e.target.closest("[data-cart-del]");
      if (btnDel) {
        const i = Number(btnDel.getAttribute("data-cart-del"));
        carrito.splice(i, 1);
        persistirEstadoUsuario();
        actualizarCabeceraUsuario();
        pintarVistaCarrito();
      }
    });

    // Hover en "Compra por categoría" cambia las 2 piezas de vista previa
    contenedor.addEventListener("mouseover", function (e) {
      const sbc = e.target.closest("[data-sbc-tipo]");
      if (!sbc) return;
      const tipo = sbc.getAttribute("data-sbc-tipo") || "";
      if (tipo === categoriaHoverSBC) return;
      categoriaHoverSBC = tipo;
      contenedor.querySelectorAll("[data-sbc-tipo]").forEach((el) => el.classList.toggle("activo", el === sbc));
      actualizarGaleriaSBC(tipo);
    });

    carritoView.addEventListener("input", function (e) {
      const notaInput = e.target.closest("[data-cart-nota]");
      if (!notaInput) return;
      const i = Number(notaInput.getAttribute("data-cart-nota"));
      if (carrito[i]) {
        carrito[i].personalizacion = notaInput.value;
        persistirEstadoUsuario();
      }
    });

    document.getElementById("vit-buscar").addEventListener("input", function (e) {
      terminoBusqueda = e.target.value;
      if (vistaActual !== "catalogo") {
        abrirCatalogo("", "todas");
      } else {
        pintarProductosCatalogo();
      }
    });

    actualizarCabeceraUsuario();
    actualizarMenuActivo();
    actualizarEscaparateInicial();
    pintarDestacadosHome();

    try {
      productosReales = (await window.Datos.obtenerProductos()).slice().reverse();
      if (mi !== vistaActiva) return;
      actualizarEscaparateInicial();
      pintarDestacadosHome();
      if (vistaActual === "catalogo") pintarProductosCatalogo();
    } catch (_) {}
  }

  // ==================================================================
  // PANTALLA: CLIENTES (Tarea 4 · RF1)
  // ==================================================================

  async function mostrarClientes(contenedor) {
    const mi = ++vistaActiva;
    let terminoBusqueda = "";

    contenedor.innerHTML = `
    <section class="panel" aria-labelledby="cli-titulo">
    <h2 id="cli-titulo">Registrar cliente</h2>
    <form id="cli-form" class="formulario" novalidate>
    <div class="grupo">
    <label for="cli-nombre" class="etiqueta">Nombre <span class="obligatorio">*</span></label>
    <input id="cli-nombre" name="nombre" type="text" autocomplete="off" class="campo">
    </div>

    <div class="grupo">
    <label for="cli-whatsapp" class="etiqueta">WhatsApp <span class="obligatorio">*</span></label>
    <input id="cli-whatsapp" name="contactoWhatsapp" type="tel" inputmode="tel"
    autocomplete="off" placeholder="Ej. 5512345678" class="campo">
    </div>

    <div class="grupo fila-doble">
    <div>
    <label for="cli-metal" class="etiqueta">Material preferido</label>
    <input id="cli-metal" name="metalPreferido" type="text" autocomplete="off"
    value="Plata 925" placeholder="Ej. Plata 925" class="campo">
    </div>
    <div>
    <label for="cli-talla" class="etiqueta">Talla</label>
    <input id="cli-talla" name="talla" type="text" autocomplete="off"
    placeholder="Ej. 7" class="campo">
    </div>
    </div>

    <div class="grupo">
    <label for="cli-fecha" class="etiqueta">Fecha importante</label>
    <input id="cli-fecha" name="fechaImportante" type="date" class="campo">
    </div>

    <div class="grupo">
    <label for="cli-notas" class="etiqueta">Notas y preferencias</label>
    <textarea id="cli-notas" name="notasPreferencias" rows="3" class="campo"></textarea>
    </div>

    <p id="cli-error" role="alert" hidden class="mensaje mensaje-error"></p>
    <p id="cli-exito" role="status" hidden class="mensaje mensaje-exito"></p>

    <div class="acciones">
    <button type="submit" class="boton">Guardar cliente</button>
    </div>
    </form>
    </section>

    <section class="panel" aria-labelledby="cli-lista-titulo">
    <div class="encabezado-lista">
    <h2 id="cli-lista-titulo">Clientes registrados</h2>
    <span id="cli-contador" class="contador"></span>
    </div>
    <div class="barra-busqueda">
    <input id="cli-buscar" type="search" autocomplete="off"
    placeholder="Buscar por nombre, WhatsApp, metal o talla..." class="campo">
    </div>
    <div id="cli-lista" class="lista"></div>
    </section>`;

    const form = contenedor.querySelector("#cli-form");
    const mostrarMensaje = crearMensajero(
      contenedor.querySelector("#cli-error"),
      contenedor.querySelector("#cli-exito")
    );

    async function pintarLista() {
      const lista = contenedor.querySelector("#cli-lista");
      const contador = contenedor.querySelector("#cli-contador");
      let todos;
      try {
        todos = (await window.Datos.obtenerClientes()).reverse();
      } catch (error) {
        if (mi !== vistaActiva) return;
        contador.textContent = "";
        lista.innerHTML = '<p class="mensaje mensaje-error" role="alert" id="cli-error-carga"></p>';
        lista.querySelector("#cli-error-carga").textContent = mensajeDeError(error);
        return;
      }
      if (mi !== vistaActiva) return;

      const q = normalizarBusqueda(terminoBusqueda);
      const clientes = q
        ? todos.filter((c) => {
            const bolsa = normalizarBusqueda(
              [c.nombre, c.contactoWhatsapp, c.metalPreferido, c.talla, c.notasPreferencias].join(" ")
            );
            return bolsa.includes(q);
          })
        : todos;

      if (q && todos.length > 0) {
        contador.textContent = clientes.length + " de " + todos.length;
      } else {
        contador.textContent = clientes.length === 1 ? "1 cliente" : clientes.length + " clientes";
      }

      if (clientes.length === 0) {
        lista.innerHTML =
          '<p class="vacio">' +
          (todos.length === 0
            ? "Todavía no hay clientes registrados."
            : "Ningún cliente coincide con tu búsqueda.") +
          "</p>";
        return;
      }

      lista.innerHTML = clientes
        .map((c) => {
          const datos = [
            c.metalPreferido ? "Material: " + escapar(c.metalPreferido) : "",
            c.talla ? "Talla: " + escapar(c.talla) : "",
            c.fechaImportante ? "Fecha importante: " + formatearFecha(c.fechaImportante) : "",
          ].filter(Boolean);

          const telWa = window.Logica.normalizarTelefonoMx(c.contactoWhatsapp);

          return `
          <article class="ficha">
          <h3>${escapar(c.nombre)}</h3>
          <p>WhatsApp: ${escapar(c.contactoWhatsapp)}</p>
          ${
            datos.length
              ? '<p class="datos">' + datos.map((d) => '<span class="dato">' + d + "</span>").join("") + "</p>"
              : ""
          }
          ${c.notasPreferencias ? "<p>" + escapar(c.notasPreferencias) + "</p>" : ""}
          <div class="acciones">
            ${
              telWa
                ? '<a class="boton boton-chico" href="https://wa.me/' + telWa + '" target="_blank" rel="noopener">WhatsApp</a>'
                : ""
            }
            <button type="button" class="boton boton-chico" data-eliminar-cliente="${c.idCliente}">Eliminar</button>
          </div>
          </article>`;
        })
        .join("");
    }

    contenedor.querySelector("#cli-buscar").addEventListener("input", function (evento) {
      terminoBusqueda = evento.target.value;
      pintarLista();
    });

    form.addEventListener("submit", async function (evento) {
      evento.preventDefault();

      const f = new FormData(form);
      const cliente = {
        nombre: String(f.get("nombre") || "").trim(),
        contactoWhatsapp: String(f.get("contactoWhatsapp") || "").trim(),
        metalPreferido: String(f.get("metalPreferido") || "").trim(),
        talla: String(f.get("talla") || "").trim(),
        fechaImportante: String(f.get("fechaImportante") || ""),
        notasPreferencias: String(f.get("notasPreferencias") || "").trim(),
      };

      const resultado = window.Logica.validarCliente(cliente);
      if (!resultado.valida) {
        mostrarMensaje(contenedor.querySelector("#cli-error"), resultado.mensaje);
        const campoConError = cliente.nombre === "" ? "#cli-nombre" : "#cli-whatsapp";
        contenedor.querySelector(campoConError).focus();
        return;
      }

      bloquearEnvio(form, true);
      try {
        await window.Datos.guardarCliente(cliente);
      } catch (error) {
        bloquearEnvio(form, false);
        if (mi === vistaActiva) mostrarMensaje(contenedor.querySelector("#cli-error"), mensajeDeError(error));
        return;
      }
      bloquearEnvio(form, false);
      if (mi !== vistaActiva) return;
      form.reset();
      form.querySelector("#cli-metal").value = "Plata 925";
      reaccionar("celebrar");
      mostrarMensaje(contenedor.querySelector("#cli-exito"), "Cliente guardado: " + cliente.nombre + ".");
      await pintarLista();
      if (mi !== vistaActiva) return;
      contenedor.querySelector("#cli-nombre").focus();
    });

    contenedor.querySelector("#cli-lista").addEventListener("click", async function (evento) {
      const btn = evento.target.closest("button[data-eliminar-cliente]");
      if (!btn) return;
      const id = Number(btn.getAttribute("data-eliminar-cliente"));

      btn.disabled = true;
      try {
        const pedidos = await window.Datos.obtenerPedidos();
        const check = window.Logica.puedeEliminarCliente(id, pedidos);
        if (!check.ok) {
          btn.disabled = false;
          if (mi === vistaActiva) mostrarMensaje(contenedor.querySelector("#cli-error"), check.mensaje);
          return;
        }

        if (!(await window.mvConfirm("¿Seguro que quieres eliminar este cliente? Sus pedidos entregados se conservarán en el historial."))) {
          btn.disabled = false;
          return;
        }

        await window.Datos.eliminarCliente(id);
        if (mi !== vistaActiva) return;
        reaccionar("rotar");
        mostrarMensaje(contenedor.querySelector("#cli-exito"), "Cliente eliminado.");
        await pintarLista();
      } catch (error) {
        btn.disabled = false;
        if (mi === vistaActiva) mostrarMensaje(contenedor.querySelector("#cli-error"), mensajeDeError(error));
      }
    });

    pintarLista();
  }

  // ==================================================================
  // PANTALLA: CATÁLOGO DE ACCESORIOS (Tarea 5 · RF2 + Subida de Fotos)
  // ==================================================================

  const ETIQUETA_FILTRO = { Anillo: "Anillos", Aretes: "Aretes", Collar: "Collares", Pulsera: "Pulseras" };

  const formatoPesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

  async function mostrarCatalogo(contenedor) {
    const mi = ++vistaActiva;
    const tipos = window.Logica.TIPOS_ACCESORIO;
    let filtroActual = "";
    let terminoBusqueda = "";
    let editandoId = null;
    let imagenUrlActual = "";
    let quitarFotoActual = false;
    let urlPreviewTemporal = "";

    contenedor.innerHTML = `
    <section class="panel" aria-labelledby="cat-titulo">
    <h2 id="cat-titulo">Registrar pieza</h2>
    <form id="cat-form" class="formulario" novalidate>
    <div class="grupo">
    <label for="cat-nombre" class="etiqueta">Nombre de la pieza <span class="obligatorio">*</span></label>
    <input id="cat-nombre" name="nombrePieza" type="text" autocomplete="off"
    placeholder="Ej. Collar luna Plata 925" class="campo">
    </div>

    <div class="grupo fila-doble">
    <div>
    <label for="cat-tipo" class="etiqueta">Tipo <span class="obligatorio">*</span></label>
    <select id="cat-tipo" name="tipoAccesorio" class="campo">
    <option value="">Selecciona</option>
    ${tipos.map((t) => '<option value="' + escapar(t) + '">' + escapar(t) + "</option>").join("")}
    </select>
    </div>
    <div>
    <label for="cat-precio" class="etiqueta">Precio (MXN) <span class="obligatorio">*</span></label>
    <input id="cat-precio" name="precio" type="number" min="0" step="0.01" inputmode="decimal"
    placeholder="Ej. 350" class="campo">
    </div>
    </div>

    <div class="grupo">
    <label for="cat-descripcion" class="etiqueta">Descripción</label>
    <textarea id="cat-descripcion" name="descripcion" rows="3" class="campo"></textarea>
    </div>

    <div class="grupo">
    <label for="cat-material" class="etiqueta">Material</label>
    <input id="cat-material" name="materialPersonalizable" type="text" autocomplete="off"
    value="Plata 925" placeholder="Plata 925" class="campo">
    </div>

    <div class="grupo">
    <label for="cat-foto" class="etiqueta">Fotografía de la pieza (JPG, PNG o WebP)</label>
    <input id="cat-foto" name="foto" type="file" accept="image/*" class="campo" multiple>
    <div id="cat-foto-preview-wrap" hidden style="display:none;margin-top:10px;align-items:center;gap:12px;">
      <img id="cat-foto-preview" src="" alt="Vista previa de la pieza"
           style="width:76px;height:76px;object-fit:cover;border-radius:8px;border:1px solid #d4d1cc;">
      <div style="font-size:0.84rem;color:#57534e;">
        <div id="cat-foto-nombre">Fotografía seleccionada</div>
        <button type="button" id="cat-quitar-foto" class="boton boton-chico" style="margin-top:6px;">Quitar foto</button>
      </div>
    </div>
    </div>

    <p id="cat-error" role="alert" hidden class="mensaje mensaje-error"></p>
    <p id="cat-exito" role="status" hidden class="mensaje mensaje-exito"></p>

    <div class="acciones">
    <button type="button" id="cat-cancelar-edicion" class="boton boton-chico" hidden>Cancelar edición</button>
    <button type="submit" id="cat-btn-guardar" class="boton">Guardar pieza</button>
    </div>
    </form>
    </section>

    <section class="panel" aria-labelledby="cat-lista-titulo">
    <div class="encabezado-lista">
    <h2 id="cat-lista-titulo">Piezas del catálogo</h2>
    <span id="cat-contador" class="contador"></span>
    </div>
    <div class="barra-busqueda">
    <input id="cat-buscar" type="search" autocomplete="off"
    placeholder="Buscar pieza por nombre, descripción o material..." class="campo">
    </div>
    <div id="cat-filtros" class="filtros" role="group" aria-label="Filtrar por tipo"></div>
    <div id="cat-lista" class="lista"></div>
    </section>`;

    const form = contenedor.querySelector("#cat-form");
    const inputFoto = form.querySelector("#cat-foto");
    const previewWrap = form.querySelector("#cat-foto-preview-wrap");
    const previewImg = form.querySelector("#cat-foto-preview");
    const previewNombre = form.querySelector("#cat-foto-nombre");
    const btnGuardar = form.querySelector("#cat-btn-guardar");
    const mostrarMensaje = crearMensajero(
      contenedor.querySelector("#cat-error"),
      contenedor.querySelector("#cat-exito")
    );

    function limpiarUrlTemporal() {
      if (urlPreviewTemporal) {
        URL.revokeObjectURL(urlPreviewTemporal);
        urlPreviewTemporal = "";
      }
    }

    function actualizarVistaPreviaFoto(src, etiqueta) {
      if (src) {
        previewImg.src = src;
        previewNombre.textContent = etiqueta || "Fotografía lista";
        previewWrap.hidden = false;
        previewWrap.style.display = "flex";
      } else {
        previewImg.src = "";
        previewWrap.hidden = true;
        previewWrap.style.display = "none";
      }
    }

    inputFoto.addEventListener("change", function () {
      limpiarUrlTemporal();
      const archivo = inputFoto.files && inputFoto.files[0];
      if (archivo) {
        quitarFotoActual = false;
        urlPreviewTemporal = URL.createObjectURL(archivo);
        actualizarVistaPreviaFoto(urlPreviewTemporal, archivo.name);
      } else if (imagenUrlActual && !quitarFotoActual) {
        actualizarVistaPreviaFoto(imagenUrlActual, "Fotografía actual guardada");
      } else {
        actualizarVistaPreviaFoto("", "");
      }
    });

    form.querySelector("#cat-quitar-foto").addEventListener("click", function () {
      limpiarUrlTemporal();
      inputFoto.value = "";
      imagenUrlActual = "";
      quitarFotoActual = true;
      actualizarVistaPreviaFoto("", "");
    });

    function salirModoEdicion() {
      editandoId = null;
      imagenUrlActual = "";
      quitarFotoActual = false;
      limpiarUrlTemporal();
      form.reset();
      form.querySelector("#cat-material").value = "Plata 925";
      actualizarVistaPreviaFoto("", "");
      contenedor.querySelector("#cat-titulo").textContent = "Registrar pieza";
      btnGuardar.textContent = "Guardar pieza";
      contenedor.querySelector("#cat-cancelar-edicion").hidden = true;
    }

    function pintarFiltros() {
      const opciones = [{ valor: "", etiqueta: "Todos" }].concat(
        tipos.map((t) => ({ valor: t, etiqueta: ETIQUETA_FILTRO[t] || t }))
      );
      contenedor.querySelector("#cat-filtros").innerHTML = opciones
        .map(
          (o) =>
            '<button type="button" class="boton boton-chico" data-tipo="' + escapar(o.valor) + '"' +
            ' aria-pressed="' + (o.valor === filtroActual) + '">' + escapar(o.etiqueta) + "</button>"
        )
        .join("");
    }

    async function pintarLista() {
      const lista = contenedor.querySelector("#cat-lista");
      const contador = contenedor.querySelector("#cat-contador");
      let todos;
      try {
        todos = await window.Datos.obtenerProductos();
      } catch (error) {
        if (mi !== vistaActiva) return;
        contador.textContent = "";
        lista.innerHTML = '<p class="mensaje mensaje-error" role="alert" id="cat-error-carga"></p>';
        lista.querySelector("#cat-error-carga").textContent = mensajeDeError(error);
        return;
      }
      if (mi !== vistaActiva) return;

      const porTipo =
        filtroActual === "" ? todos : window.Logica.filtrarProductosPorTipo(todos, filtroActual);

      const q = normalizarBusqueda(terminoBusqueda);
      const productos = (
        q
          ? porTipo.filter((pr) => {
              const bolsa = normalizarBusqueda(
                [pr.nombrePieza, pr.tipoAccesorio, pr.descripcion, pr.materialPersonalizable].join(" ")
              );
              return bolsa.includes(q);
            })
          : porTipo
      )
        .slice()
        .reverse();

      if ((q || filtroActual !== "") && todos.length > 0) {
        contador.textContent = productos.length + " de " + todos.length;
      } else {
        contador.textContent = productos.length === 1 ? "1 pieza" : productos.length + " piezas";
      }

      if (productos.length === 0) {
        lista.innerHTML =
          '<p class="vacio">' +
          (todos.length === 0
            ? "El catálogo está vacío. Registra la primera pieza."
            : "No hay piezas que coincidan con el filtro o búsqueda.") +
          "</p>";
        return;
      }

      lista.innerHTML = productos
        .map((pr) => {
          const listaFotosAdmin = String(pr.imagenUrl || "").split(/\s*\|\s*|\n+/).map((u) => u.trim()).filter(Boolean);
          const fotoSrc = listaFotosAdmin[0] || FOTOS_JOYERIA[pr.tipoAccesorio] || FOTOS_JOYERIA.General;
          return `
          <article class="ficha">
          <div style="display:flex;gap:14px;align-items:flex-start;">
            <img src="${escapar(fotoSrc)}" alt="${escapar(pr.nombrePieza)}"
                 style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid #e7e2d8;flex-shrink:0;">
            <div style="flex:1;min-width:0;">
              <h3>${escapar(pr.nombrePieza)}</h3>
              <p class="precio">${escapar(formatoPesos.format(pr.precio))}</p>
              <p class="datos">
                <span class="dato">${escapar(pr.tipoAccesorio)}</span>
                <span class="dato">${listaFotosAdmin.length > 1 ? listaFotosAdmin.length + " fotos reales" : listaFotosAdmin.length === 1 ? "Foto real" : "Foto de muestra"}</span>
              </p>
            </div>
          </div>
          ${pr.descripcion ? "<p>" + escapar(pr.descripcion) + "</p>" : ""}
          ${pr.materialPersonalizable ? "<p>Material: " + escapar(pr.materialPersonalizable) + "</p>" : ""}
          <div class="acciones">
            <button type="button" class="boton boton-chico" data-editar-producto="${pr.idProducto}">Editar</button>
            <button type="button" class="boton boton-chico" data-eliminar-producto="${pr.idProducto}">Eliminar</button>
          </div>
          </article>`;
        })
        .join("");
    }

    contenedor.querySelector("#cat-buscar").addEventListener("input", function (evento) {
      terminoBusqueda = evento.target.value;
      pintarLista();
    });

    contenedor.querySelector("#cat-filtros").addEventListener("click", function (evento) {
      const boton = evento.target.closest("button[data-tipo]");
      if (!boton) return;
      filtroActual = boton.getAttribute("data-tipo");
      reaccionar("rotar", { tema: TEMA_POR_TIPO[filtroActual] || "aqua" });
      pintarFiltros();
      pintarLista();
    });

    contenedor.querySelector("#cat-cancelar-edicion").addEventListener("click", function () {
      salirModoEdicion();
      mostrarMensaje(null, "");
    });

    contenedor.querySelector("#cat-lista").addEventListener("click", async function (evento) {
      const btnEditar = evento.target.closest("button[data-editar-producto]");
      if (btnEditar) {
        const id = Number(btnEditar.getAttribute("data-editar-producto"));
        let pieza;
        try {
          pieza = await window.Datos.obtenerProductoPorId(id);
        } catch (error) {
          if (mi === vistaActiva) mostrarMensaje(contenedor.querySelector("#cat-error"), mensajeDeError(error));
          return;
        }
        if (!pieza || mi !== vistaActiva) return;

        editandoId = id;
        imagenUrlActual = pieza.imagenUrl || "";
        quitarFotoActual = false;
        limpiarUrlTemporal();
        inputFoto.value = "";

        form.querySelector("#cat-nombre").value = pieza.nombrePieza;
        form.querySelector("#cat-tipo").value = pieza.tipoAccesorio;
        form.querySelector("#cat-precio").value = pieza.precio;
        form.querySelector("#cat-descripcion").value = pieza.descripcion || "";
        form.querySelector("#cat-material").value = pieza.materialPersonalizable || "Plata 925";
        actualizarVistaPreviaFoto(imagenUrlActual, "Fotografía actual guardada");

        contenedor.querySelector("#cat-titulo").textContent = "Editar pieza #" + id;
        btnGuardar.textContent = "Actualizar pieza";
        contenedor.querySelector("#cat-cancelar-edicion").hidden = false;
        mostrarMensaje(null, "");
        form.scrollIntoView({ behavior: "smooth", block: "nearest" });
        form.querySelector("#cat-nombre").focus();
        return;
      }

      const btnEliminar = evento.target.closest("button[data-eliminar-producto]");
      if (btnEliminar) {
        const id = Number(btnEliminar.getAttribute("data-eliminar-producto"));
        if (!(await window.mvConfirm("¿Seguro que quieres eliminar esta pieza del catálogo? Los pedidos anteriores conservarán sus montos."))) return;

        btnEliminar.disabled = true;
        try {
          await window.Datos.eliminarProducto(id);
          if (mi !== vistaActiva) return;
          if (editandoId === id) salirModoEdicion();
          reaccionar("rotar");
          mostrarMensaje(contenedor.querySelector("#cat-exito"), "Pieza eliminada del catálogo.");
          await pintarLista();
        } catch (error) {
          btnEliminar.disabled = false;
          if (mi === vistaActiva) mostrarMensaje(contenedor.querySelector("#cat-error"), mensajeDeError(error));
        }
      }
    });

    form.addEventListener("submit", async function (evento) {
      evento.preventDefault();

      const f = new FormData(form);
      const producto = {
        nombrePieza: String(f.get("nombrePieza") || "").trim(),
        tipoAccesorio: String(f.get("tipoAccesorio") || ""),
        precio: String(f.get("precio") || "").trim(),
        descripcion: String(f.get("descripcion") || "").trim(),
        materialPersonalizable: String(f.get("materialPersonalizable") || "").trim() || "Plata 925",
      };

      const resultado = window.Logica.validarProducto(producto);
      if (!resultado.valida) {
        mostrarMensaje(contenedor.querySelector("#cat-error"), resultado.mensaje);
        let campo = "#cat-precio";
        if (producto.nombrePieza === "") campo = "#cat-nombre";
        else if (!tipos.includes(producto.tipoAccesorio)) campo = "#cat-tipo";
        contenedor.querySelector(campo).focus();
        return;
      }

      const eraEdicion = editandoId !== null;
      const archivosFotos = inputFoto.files ? Array.from(inputFoto.files) : [];
      bloquearEnvio(form, true);
      if (archivosFotos.length > 0) {
        btnGuardar.textContent =
          archivosFotos.length === 1
            ? "Subiendo fotografía…"
            : "Subiendo " + archivosFotos.length + " fotografías…";
      }

      try {
        const urlsPrevias = quitarFotoActual
          ? []
          : String(imagenUrlActual || "")
              .split(/\s*\|\s*|\n+/)
              .map((u) => u.trim())
              .filter(Boolean);
        const urlsSubidas = [];
        if (archivosFotos.length > 0 && typeof window.Datos.subirImagenProducto === "function") {
          for (const arch of archivosFotos) {
            const u = await window.Datos.subirImagenProducto(arch);
            if (u) urlsSubidas.push(u);
          }
        }
        const imagenUrlFinal = urlsPrevias.concat(urlsSubidas).join(" | ");

        if (eraEdicion) {
          await window.Datos.actualizarProducto({
            ...producto,
            idProducto: editandoId,
            precio: Number(producto.precio),
            imagenUrl: imagenUrlFinal,
          });
        } else {
          await window.Datos.guardarProducto({
            ...producto,
            precio: Number(producto.precio),
            imagenUrl: imagenUrlFinal,
          });
        }
      } catch (error) {
        bloquearEnvio(form, false);
        btnGuardar.textContent = eraEdicion ? "Actualizar pieza" : "Guardar pieza";
        if (mi === vistaActiva) mostrarMensaje(contenedor.querySelector("#cat-error"), mensajeDeError(error));
        return;
      }
      bloquearEnvio(form, false);
      if (mi !== vistaActiva) return;

      salirModoEdicion();
      if (filtroActual !== "" && filtroActual !== producto.tipoAccesorio) filtroActual = "";
      reaccionar("celebrar", { tema: TEMA_POR_TIPO[producto.tipoAccesorio] || "aqua" });
      mostrarMensaje(
        contenedor.querySelector("#cat-exito"),
        (eraEdicion ? "Pieza actualizada: " : "Pieza guardada: ") + producto.nombrePieza + "."
      );
      pintarFiltros();
      await pintarLista();
      if (mi !== vistaActiva) return;
      contenedor.querySelector("#cat-nombre").focus();
    });

    pintarFiltros();
    pintarLista();
  }

  // ==================================================================
  // UTILIDADES FASE 3: WhatsApp y Nota de Remisión PDF
  // ==================================================================

  function abrirWhatsAppPedido(pedido, cliente, partidas, productos, alFallo) {
    const telefono = window.Logica.normalizarTelefonoMx(cliente && cliente.contactoWhatsapp);
    if (!telefono) {
      if (alFallo) alFallo("El cliente no tiene un número de WhatsApp válido (mínimo 10 dígitos).");
      return;
    }
    reaccionar("celebrar");
    const texto = window.Logica.generarTextoTicketWhatsApp(pedido, cliente, partidas, productos);
    const url = "https://wa.me/" + telefono + "?text=" + encodeURIComponent(texto);
    window.open(url, "_blank", "noopener");
  }

  function abrirComprobantePDF(pedido, cliente, partidas, productos) {
    const filas = partidas
      .map((pa) => {
        const prod = pa.idProducto
          ? productos.find((x) => Number(x.idProducto) === Number(pa.idProducto))
          : null;
        const nombre = prod ? prod.nombrePieza : pa.nombre || "Pieza descontinuada";
        const sub = pa.subtotal !== undefined ? Number(pa.subtotal) : pa.cantidad * pa.precioUnitario;
        return `
          <tr>
            <td>
              <strong>${escapar(nombre)}</strong>
              ${pa.personalizacion ? '<div class="pers">Detalle / Regalo: ' + escapar(pa.personalizacion) + "</div>" : ""}
            </td>
            <td class="num">${pa.cantidad}</td>
            <td class="num">${escapar(formatoPesos.format(pa.precioUnitario))}</td>
            <td class="num">${escapar(formatoPesos.format(sub))}</td>
          </tr>`;
      })
      .join("");

    const win = window.open("", "_blank");
    if (!win) {
      window.alert("Tu navegador bloqueó la ventana emergente. Permite ventanas emergentes para generar el PDF.");
      return;
    }

    win.document.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Nota Pedido #${pedido.idPedido} - Movika Accesorios</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #141414; margin: 0; padding: 28px; background: #faf9f6; }
    .hoja { max-width: 680px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 8px; border: 1px solid #e7e2d8; }
    .barra-imprimir { max-width: 680px; margin: 0 auto 14px; display: flex; justify-content: flex-end; gap: 10px; }
    .btn-print { background: #141414; color: #fff; border: none; padding: 10px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; }
    .encabezado { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #141414; padding-bottom: 14px; margin-bottom: 20px; }
    .marca { font-size: 22px; font-weight: 800; letter-spacing: 0.14em; margin: 0; }
    .sub { font-size: 12px; color: #57534e; margin-top: 2px; }
    .folio { text-align: right; }
    .folio strong { font-size: 18px; display: block; }
    .grid-datos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; margin-bottom: 22px; font-size: 14px; }
    .grid-datos span { color: #8a837c; display: block; font-size: 12px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px; }
    th { text-align: left; border-bottom: 1px solid #a8a29e; padding: 8px 6px; font-size: 12px; text-transform: uppercase; color: #57534e; }
    td { border-bottom: 1px solid #e7e2d8; padding: 10px 6px; vertical-align: top; }
    .num { text-align: right; white-space: nowrap; }
    .pers { font-size: 12px; color: #57534e; margin-top: 3px; }
    .total-caja { text-align: right; font-size: 18px; font-weight: 700; margin-top: 8px; }
    .pie { margin-top: 30px; padding-top: 12px; border-top: 1px dashed #a8a29e; font-size: 12px; color: #57534e; text-align: center; }
    @media print {
      body { background: #fff; padding: 0; }
      .hoja { border: none; padding: 0; max-width: 100%; }
      .barra-imprimir { display: none; }
    }
  </style>
</head>
<body>
  <div class="barra-imprimir">
    <button class="btn-print" onclick="window.print()">Guardar como PDF / Imprimir</button>
  </div>
  <div class="hoja">
    <div class="encabezado">
      <div>
        <h1 class="marca">MOVIKA ACCESORIOS</h1>
        <div class="sub">Nota de remisión y comprobante de pedido · Plata 925</div>
      </div>
      <div class="folio">
        <strong>Pedido #${pedido.idPedido}</strong>
        <div class="sub">Estado: ${escapar(pedido.estado)}</div>
      </div>
    </div>
    <div class="grid-datos">
      <div><span>Cliente</span><strong>${escapar(cliente ? cliente.nombre : "Cliente eliminado")}</strong></div>
      <div><span>WhatsApp</span><strong>${escapar(cliente ? cliente.contactoWhatsapp : "—")}</strong></div>
      <div><span>Punto de entrega</span><strong>${escapar(pedido.puntoEntrega)}</strong></div>
      <div><span>Fecha de compromiso</span><strong>${formatearFecha(pedido.fechaCompromiso)}</strong></div>
    </div>
    <table>
      <thead>
        <tr><th>Pieza</th><th class="num">Cant.</th><th class="num">Precio</th><th class="num">Subtotal</th></tr>
      </thead>
      <tbody>${filas}</tbody>
    </table>
    <div class="total-caja">Total: ${escapar(formatoPesos.format(pedido.total))}</div>
    <div class="pie">Gracias por elegir Movika Accesorios · Conserva esta nota como comprobante de tu pedido.</div>
  </div>
  <script>window.onload = function () { setTimeout(function () { window.print(); }, 250); };<\/script>
</body>
</html>`);
    win.document.close();
  }

  // ==================================================================
  // PANTALLA: NUEVO PEDIDO (Tarea 6 · RF3)
  // ==================================================================

  async function mostrarNuevoPedido(contenedor) {
    const mi = ++vistaActiva;
    mostrarCargando(contenedor);

    let clientes, productos, pedidosPrevios;
    try {
      [clientes, productos, pedidosPrevios] = await Promise.all([
        window.Datos.obtenerClientes(),
        window.Datos.obtenerProductos(),
        window.Datos.obtenerPedidos(),
      ]);
    } catch (error) {
      if (mi !== vistaActiva) return;
      mostrarErrorDeCarga(contenedor, error, function () {
        mostrarNuevoPedido(contenedor);
      });
      return;
    }
    if (mi !== vistaActiva) return;

    if (clientes.length === 0 || productos.length === 0) {
      let guia = "";
      if (clientes.length === 0) {
        guia +=
          '<p class="vacio">Primero registra al menos un cliente.</p>' +
          '<div class="acciones"><button type="button" class="boton" data-ir="clientes">Ir a Clientes</button></div>';
      }
      if (productos.length === 0) {
        guia +=
          '<p class="vacio">Primero registra al menos una pieza en el catálogo.</p>' +
          '<div class="acciones"><button type="button" class="boton" data-ir="catalogo">Ir al Catálogo</button></div>';
      }
      contenedor.innerHTML = '<section class="panel"><h2>Nuevo pedido</h2>' + guia + "</section>";
      contenedor.querySelectorAll("[data-ir]").forEach(function (boton) {
        boton.addEventListener("click", function () {
          window.UI.mostrar(boton.getAttribute("data-ir"));
        });
      });
      return;
    }

    const puntosUsados = Array.from(new Set(pedidosPrevios.map((p) => p.puntoEntrega).filter(Boolean)));
    let partidas = [];

    contenedor.innerHTML = `
      <section class="panel" aria-labelledby="ped-titulo">
        <h2 id="ped-titulo">Nuevo pedido</h2>
        <form id="ped-form" class="formulario" novalidate>
          <div class="grupo">
            <label for="ped-cliente" class="etiqueta">Cliente <span class="obligatorio">*</span></label>
            <select id="ped-cliente" name="idCliente" class="campo">
              <option value="">Selecciona</option>
              ${clientes
                .map((c) => '<option value="' + c.idCliente + '">' + escapar(c.nombre) + "</option>")
                .join("")}
            </select>
          </div>

          <div class="caja">
            <p class="etiqueta">Piezas del pedido <span class="obligatorio">*</span></p>

            <div class="grupo">
              <label for="ped-producto" class="etiqueta">Pieza</label>
              <select id="ped-producto" class="campo">
                <option value="">Selecciona</option>
                ${productos
                  .map(
                    (pr) =>
                      '<option value="' + pr.idProducto + '">' +
                      escapar(pr.nombrePieza + " · " + pr.tipoAccesorio + " · " + formatoPesos.format(pr.precio)) +
                      "</option>"
                  )
                  .join("")}
              </select>
            </div>

            <div class="grupo fila-doble">
              <div>
                <label for="ped-cantidad" class="etiqueta">Cantidad</label>
                <input id="ped-cantidad" type="number" min="1" step="1" value="1" inputmode="numeric" class="campo">
              </div>
              <div>
                <label for="ped-personalizacion" class="etiqueta">Talla o nota de regalo</label>
                <input id="ped-personalizacion" type="text" autocomplete="off" placeholder="Ej. Talla 7 · Para regalo con bolsa" class="campo">
              </div>
            </div>

            <p id="ped-error-pieza" role="alert" hidden class="mensaje mensaje-error"></p>
            <div class="acciones">
              <button type="button" id="ped-agregar" class="boton boton-chico">Agregar pieza</button>
            </div>

            <div id="ped-carrito" class="carrito"></div>
            <p id="ped-total" class="total"></p>
          </div>

          <div class="grupo">
            <label for="ped-entrega" class="etiqueta">Punto de entrega <span class="obligatorio">*</span></label>
            <input id="ped-entrega" name="puntoEntrega" type="text" autocomplete="off" list="ped-puntos"
                   placeholder="Ej. Metro Cuautitlán" class="campo">
            <datalist id="ped-puntos">
              ${puntosUsados.map((x) => '<option value="' + escapar(x) + '"></option>').join("")}
            </datalist>
          </div>

          <div class="grupo">
            <label for="ped-fecha" class="etiqueta">Fecha de compromiso <span class="obligatorio">*</span></label>
            <input id="ped-fecha" name="fechaCompromiso" type="date" min="${window.Logica.fechaDeHoy()}" class="campo">
          </div>

          <p id="ped-error" role="alert" hidden class="mensaje mensaje-error"></p>
          <p id="ped-exito" role="status" hidden class="mensaje mensaje-exito"></p>
          <div id="ped-post-acciones" class="filtros" hidden></div>

          <div class="acciones">
            <button type="submit" class="boton">Crear pedido</button>
          </div>
        </form>
      </section>`;

    const form = contenedor.querySelector("#ped-form");
    const errorPieza = contenedor.querySelector("#ped-error-pieza");
    const cajaPost = contenedor.querySelector("#ped-post-acciones");
    const mostrarMensaje = crearMensajero(
      contenedor.querySelector("#ped-error"),
      contenedor.querySelector("#ped-exito")
    );

    function pintarCarrito() {
      const carrito = contenedor.querySelector("#ped-carrito");
      const total = contenedor.querySelector("#ped-total");

      if (partidas.length === 0) {
        carrito.innerHTML = '<p class="vacio">Todavía no hay piezas en el pedido.</p>';
        total.textContent = "";
        return;
      }

      carrito.innerHTML = partidas
        .map(function (p, i) {
          const subtotal = window.Logica.calcularTotal([p]);
          return `
            <div class="linea">
              <div class="info">
                <strong>${escapar(p.nombre)}</strong>
                <span>${p.cantidad} × ${escapar(formatoPesos.format(p.precioUnitario))} = ${escapar(formatoPesos.format(subtotal))}</span>
                ${p.personalizacion ? "<span>Detalle / Regalo: " + escapar(p.personalizacion) + "</span>" : ""}
              </div>
              <button type="button" class="boton boton-chico" data-quitar="${i}">Quitar</button>
            </div>`;
        })
        .join("");

      total.textContent = "Total: " + formatoPesos.format(window.Logica.calcularTotal(partidas));
    }

    function agregarPieza() {
      const selector = contenedor.querySelector("#ped-producto");
      const cantidad = contenedor.querySelector("#ped-cantidad");
      const personalizacion = contenedor.querySelector("#ped-personalizacion");

      const resultado = window.Logica.validarPartida({ idProducto: selector.value, cantidad: cantidad.value });
      if (!resultado.valida) {
        errorPieza.textContent = resultado.mensaje;
        errorPieza.hidden = false;
        reaccionar("alerta");
        (resultado.campo === "cantidad" ? cantidad : selector).focus();
        return;
      }
      errorPieza.hidden = true;

      const producto = productos.find((pr) => pr.idProducto === Number(selector.value));
      const texto = personalizacion.value.trim();
      const existente = partidas.find(
        (p) => p.idProducto === producto.idProducto && p.personalizacion.toLowerCase() === texto.toLowerCase()
      );

      if (existente) {
        existente.cantidad += Number(cantidad.value);
      } else {
        partidas.push({
          idProducto: producto.idProducto,
          nombre: producto.nombrePieza,
          cantidad: Number(cantidad.value),
          precioUnitario: producto.precio,
          personalizacion: texto,
        });
      }

      reaccionar("rotar");
      selector.value = "";
      cantidad.value = "1";
      personalizacion.value = "";
      mostrarMensaje(null, "");
      cajaPost.hidden = true;
      pintarCarrito();
    }

    contenedor.querySelector("#ped-agregar").addEventListener("click", agregarPieza);

    ["#ped-cantidad", "#ped-personalizacion"].forEach(function (selector) {
      contenedor.querySelector(selector).addEventListener("keydown", function (evento) {
        if (evento.key === "Enter") {
          evento.preventDefault();
          agregarPieza();
        }
      });
    });

    contenedor.querySelector("#ped-carrito").addEventListener("click", function (evento) {
      const boton = evento.target.closest("button[data-quitar]");
      if (!boton) return;
      partidas.splice(Number(boton.getAttribute("data-quitar")), 1);
      pintarCarrito();
    });

    form.addEventListener("submit", async function (evento) {
      evento.preventDefault();

      const f = new FormData(form);
      const resultado = window.Logica.armarPedido({
        idCliente: String(f.get("idCliente") || ""),
        partidas: partidas,
        puntoEntrega: String(f.get("puntoEntrega") || ""),
        fechaCompromiso: String(f.get("fechaCompromiso") || ""),
        fechaCreacion: window.Logica.fechaDeHoy(),
      });

      if (!resultado.ok) {
        mostrarMensaje(contenedor.querySelector("#ped-error"), resultado.mensaje);
        const campos = {
          idCliente: "#ped-cliente",
          partidas: "#ped-producto",
          puntoEntrega: "#ped-entrega",
          fechaCompromiso: "#ped-fecha",
        };
        contenedor.querySelector(campos[resultado.campo] || "#ped-cliente").focus();
        return;
      }

      let guardado;
      bloquearEnvio(form, true);
      try {
        guardado = await window.Datos.guardarPedido(resultado.pedido, resultado.partidas);
      } catch (error) {
        bloquearEnvio(form, false);
        if (mi === vistaActiva) mostrarMensaje(contenedor.querySelector("#ped-error"), mensajeDeError(error));
        return;
      }
      bloquearEnvio(form, false);
      if (mi !== vistaActiva) return;

      const cliente = clientes.find((c) => c.idCliente === guardado.idCliente);
      const partidasGuardadas = resultado.partidas;

      partidas = [];
      form.reset();
      pintarCarrito();
      reaccionar("celebrar", { tema: "oro" });
      mostrarMensaje(
        contenedor.querySelector("#ped-exito"),
        "Pedido #" + guardado.idPedido + " creado para " + (cliente ? cliente.nombre : "el cliente") +
          ". Total: " + formatoPesos.format(guardado.total) + ". Estado: " + guardado.estado + "."
      );

      cajaPost.hidden = false;
      cajaPost.innerHTML =
        '<button type="button" class="boton boton-chico" id="ped-btn-wa">Enviar ticket por WhatsApp</button>' +
        '<button type="button" class="boton boton-chico" id="ped-btn-pdf">Nota PDF / Imprimir</button>';
      cajaPost.querySelector("#ped-btn-wa").onclick = function () {
        abrirWhatsAppPedido(guardado, cliente, partidasGuardadas, productos, function (msg) {
          mostrarMensaje(contenedor.querySelector("#ped-error"), msg);
        });
      };
      cajaPost.querySelector("#ped-btn-pdf").onclick = function () {
        abrirComprobantePDF(guardado, cliente, partidasGuardadas, productos);
      };

      contenedor.querySelector("#ped-cliente").focus();
    });

    pintarCarrito();
  }

  // ==================================================================
  // PANTALLA: PEDIDOS — lista y DETALLE (Tareas 7 y 8)
  // ==================================================================

  const ETIQUETAS_ACCION = {
    iniciarPreparacion: "Iniciar preparación",
    registrarEntrega: "Registrar entrega",
    cancelar: "Cancelar pedido",
    modificarFecha: "Modificar fecha de compromiso",
  };

  function claseEstado(estado) {
    return "estado-" + String(estado || "").toLowerCase().replace(/\s+/g, "-");
  }

  function mostrarPedidos(contenedor) {
    mostrarListaPedidos(contenedor);
  }

  let filtrosPedidos = { estado: "", idCliente: "", soloAtrasados: false };

  function textoPedidos(n) {
    return n === 1 ? "1 pedido" : n + " pedidos";
  }

  function textoAtrasados(n) {
    return n === 1 ? "1 atrasado" : n + " atrasados";
  }

  async function mostrarListaPedidos(contenedor) {
    const mi = ++vistaActiva;
    mostrarCargando(contenedor);

    let todos, clientes;
    try {
      [todos, clientes] = await Promise.all([window.Datos.obtenerPedidos(), window.Datos.obtenerClientes()]);
    } catch (error) {
      if (mi !== vistaActiva) return;
      mostrarErrorDeCarga(contenedor, error, function () {
        mostrarListaPedidos(contenedor);
      });
      return;
    }
    if (mi !== vistaActiva) return;

    if (todos.length === 0) {
      contenedor.innerHTML = `
        <div id="lst-raiz">
          <section class="panel">
            <h2>Pedidos</h2>
            <p class="vacio">Todavía no hay pedidos. Crea el primero en "Nuevo pedido".</p>
            <div class="acciones"><button type="button" class="boton" data-ir="pedido">Ir a Nuevo pedido</button></div>
          </section>
        </div>`;
      contenedor.querySelector("#lst-raiz").addEventListener("click", function (evento) {
        const ir = evento.target.closest("button[data-ir]");
        if (ir) window.UI.mostrar(ir.getAttribute("data-ir"));
      });
      return;
    }

    const nombreCliente = (id) => {
      if (id === null || id === undefined || Number(id) === 0) return "Cliente eliminado";
      const c = clientes.find((x) => x.idCliente === Number(id));
      return c ? c.nombre : "Cliente eliminado";
    };

    contenedor.innerHTML = `
      <div id="lst-raiz">
        <section class="panel" aria-labelledby="lst-titulo">
          <div class="encabezado-lista">
            <h2 id="lst-titulo">Pedidos</h2>
            <span id="lst-contador" class="contador"></span>
          </div>

          <div class="grupo fila-doble">
            <div>
              <label for="lst-estado" class="etiqueta">Estado</label>
              <select id="lst-estado" class="campo">
                <option value="">Todos</option>
                ${window.Logica.ESTADOS_PEDIDO.map((e) => '<option value="' + escapar(e) + '">' + escapar(e) + "</option>").join("")}
              </select>
            </div>
            <div>
              <label for="lst-cliente" class="etiqueta">Cliente</label>
              <select id="lst-cliente" class="campo">
                <option value="">Todos</option>
                ${clientes.map((c) => '<option value="' + c.idCliente + '">' + escapar(c.nombre) + "</option>").join("")}
              </select>
            </div>
          </div>

          <div class="grupo">
            <label class="casilla"><input type="checkbox" id="lst-atrasados"> Solo pedidos atrasados</label>
          </div>
          <div class="acciones">
            <button type="button" class="boton boton-chico" data-accion="limpiar">Limpiar filtros</button>
          </div>
        </section>

        <div id="lst-resultados"></div>
      </div>`;

    const raiz = contenedor.querySelector("#lst-raiz");
    const selEstado = raiz.querySelector("#lst-estado");
    const selCliente = raiz.querySelector("#lst-cliente");
    const casillaAtrasados = raiz.querySelector("#lst-atrasados");

    selEstado.value = filtrosPedidos.estado;
    selCliente.value = String(filtrosPedidos.idCliente);
    casillaAtrasados.checked = filtrosPedidos.soloAtrasados;

    function filaPedido(p, hoy, conEntrega) {
      const atrasado = window.Logica.esAtrasado(p, hoy);
      const dias = window.Logica.diasDeRetraso(p, hoy);
      return `
        <tr class="${atrasado ? "atrasado" : ""}">
          <td data-label="Pedido">#${p.idPedido}</td>
          <td data-label="Cliente">${escapar(nombreCliente(p.idCliente))}</td>
          <td data-label="Estado">
            <span class="etiquetas">
              <span class="dato ${claseEstado(p.estado)}">${escapar(p.estado)}</span>
              ${atrasado ? '<span class="dato atrasado-etiqueta">Atrasado · ' + dias + (dias === 1 ? " día" : " días") + "</span>" : ""}
            </span>
          </td>
          ${
            conEntrega
              ? '<td data-label="Entrega">' + escapar(p.puntoEntrega) + "</td>"
              : '<td data-label="Compromiso">' + formatearFecha(p.fechaCompromiso) + "</td>"
          }
          <td data-label="Total">${escapar(formatoPesos.format(p.total))}</td>
          <td data-label="Detalle"><button type="button" class="boton boton-chico" data-ver="${p.idPedido}">Ver detalle</button></td>
        </tr>`;
    }

    function tabla(pedidos, hoy, conEntrega) {
      return `
        <div class="tabla-envoltura">
          <table class="tabla-pedidos">
            <thead>
              <tr>
                <th>Pedido</th><th>Cliente</th><th>Estado</th>
                ${conEntrega ? "<th>Entrega</th>" : "<th>Compromiso</th>"}<th>Total</th><th>Detalle</th>
              </tr>
            </thead>
            <tbody>${pedidos.map((p) => filaPedido(p, hoy, conEntrega)).join("")}</tbody>
          </table>
        </div>`;
    }

    function pintarResultados() {
      const hoy = window.Logica.fechaDeHoy();
      const visibles = window.Logica.filtrarPedidos(todos, {
        estado: filtrosPedidos.estado,
        idCliente: filtrosPedidos.idCliente,
        soloAtrasados: filtrosPedidos.soloAtrasados,
        hoy: hoy,
      });
      const ordenados = window.Logica.ordenarPedidos(visibles, hoy);
      const porEntregar = ordenados.filter((p) => p.estado === "Pendiente" || p.estado === "En proceso");
      const cerrados = ordenados.filter((p) => p.estado === "Entregado" || p.estado === "Cancelado");
      const nAtrasados = porEntregar.filter((p) => window.Logica.esAtrasado(p, hoy)).length;

      raiz.querySelector("#lst-contador").textContent = textoPedidos(visibles.length);

      let html = "";

      if (visibles.length === 0) {
        html = '<section class="panel"><p class="vacio" id="lst-sin-resultados">No hay pedidos con estos filtros.</p></section>';
      } else {
        if (nAtrasados > 0) {
          html +=
            '<p id="lst-aviso" role="status" class="mensaje mensaje-error">Atención: ' +
            (nAtrasados === 1 ? "hay 1 pedido atrasado" : "hay " + nAtrasados + " pedidos atrasados") +
            ". Aparecen primero y resaltados.</p>";
        }

        window.Logica.agruparPorPuntoEntrega(porEntregar, hoy).forEach(function (g) {
          html += `
            <section class="panel grupo-entrega" aria-label="Entrega: ${escapar(g.puntoEntrega)}">
              <div class="encabezado-lista">
                <h2>${escapar(g.puntoEntrega)}</h2>
                <span class="contador">${textoPedidos(g.total)}${g.atrasados ? " · " + textoAtrasados(g.atrasados) : ""}</span>
              </div>
              ${tabla(g.pedidos, hoy, false)}
            </section>`;
        });

        if (cerrados.length > 0) {
          html += `
            <section class="panel grupo-cerrados" aria-label="Entregados y cancelados">
              <div class="encabezado-lista">
                <h2>Entregados y cancelados</h2>
                <span class="contador">${textoPedidos(cerrados.length)}</span>
              </div>
              ${tabla(cerrados, hoy, true)}
            </section>`;
        }
      }

      raiz.querySelector("#lst-resultados").innerHTML = html;
    }

    selEstado.addEventListener("change", function () {
      filtrosPedidos.estado = selEstado.value;
      pintarResultados();
    });
    selCliente.addEventListener("change", function () {
      filtrosPedidos.idCliente = selCliente.value;
      pintarResultados();
    });
    casillaAtrasados.addEventListener("change", function () {
      filtrosPedidos.soloAtrasados = casillaAtrasados.checked;
      pintarResultados();
    });

    raiz.addEventListener("click", function (evento) {
      const ver = evento.target.closest("button[data-ver]");
      if (ver) {
        mostrarDetallePedido(contenedor, Number(ver.getAttribute("data-ver")));
        return;
      }
      if (evento.target.closest('button[data-accion="limpiar"]')) {
        filtrosPedidos = { estado: "", idCliente: "", soloAtrasados: false };
        selEstado.value = "";
        selCliente.value = "";
        casillaAtrasados.checked = false;
        pintarResultados();
      }
    });

    pintarResultados();
  }

  async function mostrarDetallePedido(contenedor, idPedido, aviso) {
    const mi = ++vistaActiva;
    mostrarCargando(contenedor);

    let pedido, cliente, partidas, productos;
    try {
      pedido = await window.Datos.obtenerPedidoPorId(idPedido);
      if (pedido) {
        const tieneCliente = pedido.idCliente !== null && pedido.idCliente !== undefined && Number(pedido.idCliente) !== 0;
        [cliente, partidas, productos] = await Promise.all([
          tieneCliente ? window.Datos.obtenerClientePorId(pedido.idCliente) : Promise.resolve(null),
          window.Datos.obtenerPartidasDePedido(pedido.idPedido),
          window.Datos.obtenerProductos(),
        ]);
      }
    } catch (error) {
      if (mi !== vistaActiva) return;
      mostrarErrorDeCarga(contenedor, error, function () {
        mostrarDetallePedido(contenedor, idPedido, aviso);
      });
      return;
    }
    if (mi !== vistaActiva) return;

    if (!pedido) {
      contenedor.innerHTML = `
        <div id="det-raiz">
          <section class="panel">
            <h2>Pedido no encontrado</h2>
            <div class="acciones"><button type="button" class="boton" data-accion="volver">Volver a la lista</button></div>
          </section>
        </div>`;
      contenedor.querySelector("#det-raiz").addEventListener("click", function (evento) {
        if (evento.target.closest('button[data-accion="volver"]')) mostrarListaPedidos(contenedor);
      });
      return;
    }

    const acciones = window.Logica.accionesDisponibles(pedido);

    contenedor.innerHTML = `
      <div id="det-raiz">
        <section class="panel" aria-labelledby="det-titulo">
          <div class="encabezado-lista">
            <h2 id="det-titulo">Pedido #${pedido.idPedido}</h2>
            <span>
              <span id="det-estado" class="dato ${claseEstado(pedido.estado)}">${escapar(pedido.estado)}</span>
              ${
                window.Logica.esAtrasado(pedido)
                  ? '<span id="det-atrasado" class="dato atrasado-etiqueta">Atrasado · ' + window.Logica.diasDeRetraso(pedido) +
                    (window.Logica.diasDeRetraso(pedido) === 1 ? " día" : " días") + "</span>"
                  : ""
              }
            </span>
          </div>
          <p>Cliente: ${escapar(cliente ? cliente.nombre : "Cliente eliminado")}${
            cliente ? " · WhatsApp: " + escapar(cliente.contactoWhatsapp) : ""
          }</p>
          <p>Punto de entrega: ${escapar(pedido.puntoEntrega)}</p>
          <p>Creado: ${formatearFecha(String(pedido.fechaCreacion).slice(0, 10))} · Compromiso: <span id="det-compromiso">${formatearFecha(pedido.fechaCompromiso)}</span></p>
          ${
            pedido.estado === "Cancelado"
              ? '<p id="det-motivo" class="mensaje mensaje-error">Motivo de la cancelación: ' + escapar(pedido.motivoCancelacion) + "</p>"
              : ""
          }
        </section>

        <section class="panel" aria-labelledby="det-piezas-titulo">
          <h2 id="det-piezas-titulo">Piezas</h2>
          <div class="carrito">
            ${partidas
              .map((pa) => {
                const producto = pa.idProducto
                  ? productos.find((x) => Number(x.idProducto) === Number(pa.idProducto))
                  : null;
                return `
                  <div class="linea">
                    <div class="info">
                      <strong>${escapar(producto ? producto.nombrePieza : "Pieza descontinuada")}</strong>
                      <span>${pa.cantidad} × ${escapar(formatoPesos.format(pa.precioUnitario))} = ${escapar(formatoPesos.format(pa.subtotal))}</span>
                      ${pa.personalizacion ? "<span>Detalle / Regalo: " + escapar(pa.personalizacion) + "</span>" : ""}
                    </div>
                  </div>`;
              })
              .join("")}
          </div>
          <p class="total">Total: ${escapar(formatoPesos.format(pedido.total))}</p>
        </section>

        <section class="panel" aria-labelledby="det-comp-titulo">
          <h2 id="det-comp-titulo">Comprobante y contacto</h2>
          <div class="filtros">
            <button type="button" class="boton boton-chico" data-accion="enviarWhatsApp">Enviar ticket por WhatsApp</button>
            <button type="button" class="boton boton-chico" data-accion="copiarTicket">Copiar resumen</button>
            <button type="button" class="boton boton-chico" data-accion="imprimirPDF">Nota PDF / Imprimir</button>
          </div>
        </section>

        <section class="panel" aria-labelledby="det-acciones-titulo">
          <h2 id="det-acciones-titulo">Acciones</h2>
          <p id="det-error" role="alert" hidden class="mensaje mensaje-error"></p>
          <p id="det-exito" role="status" hidden class="mensaje mensaje-exito"></p>
          ${
            acciones.length === 0
              ? '<p id="det-cerrado" class="vacio">Este pedido está cerrado: ya no admite cambios.</p>'
              : '<div id="det-acciones" class="filtros">' +
                acciones
                  .map((a) => '<button type="button" class="boton boton-chico" data-accion="' + a + '">' + ETIQUETAS_ACCION[a] + "</button>")
                  .join("") +
                "</div>"
          }
          <div id="det-formulario"></div>
          <div class="acciones">
            <button type="button" class="boton boton-chico" data-accion="volver">Volver a la lista</button>
          </div>
        </section>
      </div>`;

    const raiz = contenedor.querySelector("#det-raiz");
    const cajaError = raiz.querySelector("#det-error");
    const cajaExito = raiz.querySelector("#det-exito");
    const zonaFormulario = raiz.querySelector("#det-formulario");
    const mostrarMensaje = crearMensajero(cajaError, cajaExito);

    if (aviso && aviso.exito) {
      mostrarMensaje(cajaExito, aviso.exito);
      reaccionar("celebrar");
    }

    let ocupado = false;
    async function guardarYRefrescar(resultado) {
      ocupado = true;
      try {
        await window.Datos.actualizarPedido(resultado.pedido, { estadoAnterior: pedido.estado });
      } catch (error) {
        ocupado = false;
        if (mi === vistaActiva) mostrarMensaje(cajaError, mensajeDeError(error));
        return;
      }
      ocupado = false;
      if (mi !== vistaActiva) return;
      await mostrarDetallePedido(contenedor, pedido.idPedido, { exito: resultado.mensaje });
    }

    function abrirFormulario(accion) {
      mostrarMensaje(null, "");
      if (accion === "cancelar") {
        zonaFormulario.innerHTML = `
          <div class="caja">
            <label for="det-motivo-texto" class="etiqueta">Motivo de la cancelación <span class="obligatorio">*</span></label>
            <textarea id="det-motivo-texto" rows="3" class="campo"></textarea>
            <div class="acciones">
              <button type="button" class="boton boton-chico" data-accion="confirmarCancelacion">Confirmar cancelación</button>
              <button type="button" class="boton boton-chico" data-accion="cerrarFormulario">No cancelar</button>
            </div>
          </div>`;
        zonaFormulario.querySelector("#det-motivo-texto").focus();
      } else {
        zonaFormulario.innerHTML = `
          <div class="caja">
            <label for="det-fecha-nueva" class="etiqueta">Nueva fecha de compromiso <span class="obligatorio">*</span></label>
            <input id="det-fecha-nueva" type="date" value="${escapar(pedido.fechaCompromiso)}" class="campo">
            <div class="acciones">
              <button type="button" class="boton boton-chico" data-accion="confirmarFecha">Guardar fecha</button>
              <button type="button" class="boton boton-chico" data-accion="cerrarFormulario">Cerrar</button>
            </div>
          </div>`;
        zonaFormulario.querySelector("#det-fecha-nueva").focus();
      }
    }

    raiz.addEventListener("click", function (evento) {
      const boton = evento.target.closest("button[data-accion]");
      if (!boton || ocupado) return;
      const accion = boton.getAttribute("data-accion");

      if (accion === "volver") {
        mostrarListaPedidos(contenedor);
      } else if (accion === "enviarWhatsApp") {
        abrirWhatsAppPedido(pedido, cliente, partidas, productos, function (msg) {
          mostrarMensaje(cajaError, msg);
        });
      } else if (accion === "copiarTicket") {
        const texto = window.Logica.generarTextoTicketWhatsApp(pedido, cliente, partidas, productos);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(texto).then(function () {
            mostrarMensaje(cajaExito, "Resumen del pedido copiado al portapapeles.");
          });
        } else {
          mostrarMensaje(cajaError, "No se pudo copiar automáticamente en este navegador.");
        }
      } else if (accion === "imprimirPDF") {
        abrirComprobantePDF(pedido, cliente, partidas, productos);
      } else if (accion === "iniciarPreparacion" || accion === "registrarEntrega") {
        const destino = accion === "iniciarPreparacion" ? "En proceso" : "Entregado";
        const resultado = window.Logica.cambiarEstadoPedido(pedido, destino);
        if (resultado.ok) guardarYRefrescar(resultado);
        else mostrarMensaje(cajaError, resultado.mensaje);
      } else if (accion === "cancelar" || accion === "modificarFecha") {
        abrirFormulario(accion);
      } else if (accion === "cerrarFormulario") {
        zonaFormulario.innerHTML = "";
        mostrarMensaje(null, "");
      } else if (accion === "confirmarCancelacion") {
        const campo = zonaFormulario.querySelector("#det-motivo-texto");
        const resultado = window.Logica.cancelarPedido(pedido, campo.value);
        if (resultado.ok) {
          guardarYRefrescar(resultado);
        } else {
          mostrarMensaje(cajaError, resultado.mensaje);
          campo.focus();
        }
      } else if (accion === "confirmarFecha") {
        const campo = zonaFormulario.querySelector("#det-fecha-nueva");
        const resultado = window.Logica.modificarFechaCompromiso(pedido, campo.value);
        if (resultado.ok) {
          guardarYRefrescar(resultado);
        } else {
          mostrarMensaje(cajaError, resultado.mensaje);
          campo.focus();
        }
      }
    });
  }

  // ==================================================================
  // PANTALLA: MÉTRICAS DE VENTAS (Fase 3)
  // ==================================================================

  async function mostrarMetricas(contenedor) {
    const mi = ++vistaActiva;
    mostrarCargando(contenedor);

    let pedidos, productos;
    try {
      [pedidos, productos] = await Promise.all([
        window.Datos.obtenerPedidos(),
        window.Datos.obtenerProductos(),
      ]);
      const listasPartidas = await Promise.all(
        pedidos.map((p) => window.Datos.obtenerPartidasDePedido(p.idPedido))
      );
      if (mi !== vistaActiva) return;

      const todasPartidas = listasPartidas.flat();
      const m = window.Logica.calcularMetricasVentas(pedidos, todasPartidas, productos);

      contenedor.innerHTML = `
        <section class="panel" aria-labelledby="met-titulo">
          <div class="encabezado-lista">
            <h2 id="met-titulo">Métricas de ventas</h2>
            <span class="contador">${pedidos.length} pedidos totales</span>
          </div>
          <div class="lista">
            <article class="ficha">
              <h3>Ingresos cobrados</h3>
              <p class="precio">${escapar(formatoPesos.format(m.ingresosCobrados))}</p>
              <p>${m.pedidosEntregados} ${m.pedidosEntregados === 1 ? "pedido entregado" : "pedidos entregados"}</p>
            </article>
            <article class="ficha">
              <h3>Por cobrar (en curso)</h3>
              <p class="precio">${escapar(formatoPesos.format(m.ventasEnCurso))}</p>
              <p>${m.pedidosActivos} ${m.pedidosActivos === 1 ? "pedido activo" : "pedidos activos"}</p>
            </article>
            <article class="ficha">
              <h3>Ticket promedio</h3>
              <p class="precio">${escapar(formatoPesos.format(m.ticketPromedio))}</p>
              <p>Promedio por pedido entregado</p>
            </article>
            <article class="ficha">
              <h3>Pedidos cancelados</h3>
              <p class="precio">${m.pedidosCancelados}</p>
              <p>Excluidos de ingresos</p>
            </article>
          </div>
        </section>

        <section class="panel" aria-labelledby="met-piezas-titulo">
          <div class="encabezado-lista">
            <h2 id="met-piezas-titulo">Piezas más vendidas</h2>
            <span class="contador">${m.topPiezas.length} modelos</span>
          </div>
          ${
            m.topPiezas.length === 0
              ? '<p class="vacio">Aún no hay piezas vendidas en pedidos activos o entregados.</p>'
              : '<div class="tabla-envoltura"><table class="tabla-pedidos"><thead><tr><th>Pieza</th><th>Tipo</th><th>Unidades</th><th>Ingresos</th></tr></thead><tbody>' +
                m.topPiezas
                  .map(
                    (item) => `
                  <tr>
                    <td data-label="Pieza"><strong>${escapar(item.nombre)}</strong></td>
                    <td data-label="Tipo">${escapar(item.tipo || "—")}</td>
                    <td data-label="Unidades">${item.unidades}</td>
                    <td data-label="Ingresos">${escapar(formatoPesos.format(item.ingresos))}</td>
                  </tr>`
                  )
                  .join("") +
                "</tbody></table></div>"
          }
        </section>

        <section class="panel" aria-labelledby="met-puntos-titulo">
          <div class="encabezado-lista">
            <h2 id="met-puntos-titulo">Puntos de entrega frecuentes</h2>
            <span class="contador">${m.topPuntos.length} ubicaciones</span>
          </div>
          ${
            m.topPuntos.length === 0
              ? '<p class="vacio">Sin entregas registradas todavía.</p>'
              : '<div class="lista">' +
                m.topPuntos
                  .map(
                    (pt) => `
                  <div class="linea">
                    <div class="info">
                      <strong>${escapar(pt.punto)}</strong>
                      <span>${pt.pedidos} ${pt.pedidos === 1 ? "pedido" : "pedidos"} · ${escapar(formatoPesos.format(pt.ingresos))}</span>
                    </div>
                  </div>`
                  )
                  .join("") +
                "</div>"
          }
        </section>`;
    } catch (error) {
      if (mi !== vistaActiva) return;
      mostrarErrorDeCarga(contenedor, error, function () {
        mostrarMetricas(contenedor);
      });
    }
  }

  // ==================================================================
  // REGISTRO DE PANTALLAS Y ARRANQUE
  // ==================================================================

  function mostrarErrorGeneral(texto) {
    const c = document.getElementById("contenido");
    if (!c) return;
    c.innerHTML = '<section class="panel"><h2>Error</h2><p class="mensaje mensaje-error" role="alert" id="error-general"></p></section>';
    c.querySelector("#error-general").textContent = texto;
  }

  async function arrancar() {
    if (!window.UI || !window.Logica) {
      mostrarErrorGeneral("No se cargaron ui-pixel.js o logica.js. Revisa el orden de los scripts en index.html.");
      return;
    }
    if (window.ERROR_NUBE) {
      mostrarErrorGeneral(window.ERROR_NUBE);
      return;
    }
    if (!window.Datos) {
      mostrarErrorGeneral("No se cargó datos.js. Revisa el orden de los scripts en index.html.");
      return;
    }

    if (esModoVitrina()) {
      try {
        await window.Datos.inicializarDatos();
      } catch (error) {
        mostrarErrorGeneral(mensajeDeError(error));
        return;
      }
      await mostrarVitrina(document.getElementById("contenido"));
      return;
    }

    if (window.Datos.esNube) {
      if (!window.Acceso) {
        mostrarErrorGeneral("No se cargó acceso.js. Revisa el orden de los scripts en index.html.");
        return;
      }
      try {
        await window.Acceso.exigirSesion();
      } catch (error) {
        mostrarErrorGeneral(mensajeDeError(error));
        return;
      }
    }

    try {
      await window.Datos.inicializarDatos();
    } catch (error) {
      mostrarErrorGeneral(mensajeDeError(error));
      return;
    }

    if (window.Datos.esNube) {
      const estadoPie = document.querySelector(".estado-sistema span:last-child");
      if (estadoPie) estadoPie.textContent = "Nube Supabase activa";
    }

    window.UI.registrarVista("clientes", mostrarClientes);
    window.UI.registrarVista("catalogo", mostrarCatalogo);
    window.UI.registrarVista("pedido", mostrarNuevoPedido);
    window.UI.registrarVista("pedidos", mostrarPedidos);
    window.UI.registrarVista("metricas", mostrarMetricas);

    window.UI.mostrarInicio();
  }

  arrancar();
})();