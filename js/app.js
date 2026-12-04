/**
 * app.js — Pantallas de la interfaz (Clientes, Catálogo con Fotos, Nuevo Pedido, Pedidos, Métricas y Vitrina Full-Bleed Pandora Style)
 */
(function () {
  "use strict";

  const WHATSAPP_VITRINA = "525531190259";
  const STORAGE_CARRITO = "movika_vitrina_carrito_v1";
  const STORAGE_DESEOS = "movika_vitrina_deseos_v1";

  const FOTOS_JOYERIA = {
    Anillo: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1400&q=85",
    Collar: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1400&q=85",
    Aretes: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1400&q=85",
    Pulsera: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1400&q=85",
    General: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1800&q=85",
  };

  // Segunda fotografía por categoría (vista puesta / detalle) para hover y galería de detalle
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

  // Piezas destacadas de muestra mientras se carga el inventario real en Supabase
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
      nombrePieza: "Collar Medalla Inicial Grabada",
      tipoAccesorio: "Collar",
      precio: 380,
      descripcion: "Cadena fina de eslabón clásico con medalla circular pulida a mano, ideal para grabar iniciales, fechas o símbolos especiales.",
      materialPersonalizable: "Plata 925 / Chapa de Oro 18k",
      esMuestra: true,
    },
    {
      idProducto: "dest-3",
      nombrePieza: "Aretes Broquel Constelación",
      tipoAccesorio: "Aretes",
      precio: 290,
      descripcion: "Par minimalista con micro-circonias engastadas y broche de seguridad cómodo para llevar todo el día.",
      materialPersonalizable: "Plata 925",
      esMuestra: true,
    },
    {
      idProducto: "dest-4",
      nombrePieza: "Pulsera Eslabones Corazón Clásico",
      tipoAccesorio: "Pulsera",
      precio: 490,
      descripcion: "Brazalete articulado con broche de corazón pulido y extensión ajustable, listo para regalar en estuche Movika.",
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
    return /(?:^|[?&])vitrina/i.test(window.location.search || "") || /vitrina/i.test(window.location.hash || "");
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

  // ==================================================================
  // VITRINA PÚBLICA (?vitrina) · STICKY CORTINAS + VISTA DETALLE PIEZA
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
      col1Titulo: "Destacados",
      col1Items: ["Recién llegados", "Piezas más pedidas", "Personalizables a medida", "Regalos por menos de $450"],
      col2Titulo: "Materiales",
      col2Items: ["Plata 925", "Chapa de Oro 18k", "Acero Inoxidable", "Circonia Brillante"],
      card1: { titulo: "Nueva Colección Atelier", tipo: "", foto: FOTOS_JOYERIA.General },
      card2: { titulo: "Anillos de Promesa", tipo: "Anillo", foto: FOTOS_JOYERIA.Anillo },
    },
    Anillo: {
      col1Titulo: "Estilos de Anillos",
      col1Items: ["Anillos Solitarios", "Anillos de Promesa", "Anillos Combinables", "Anillos Minimalistas"],
      col2Titulo: "Metal",
      col2Items: ["Plata 925", "Acabado Oro Rosa", "Chapa de Oro"],
      card1: { titulo: "Brillo en Plata 925", tipo: "Anillo", foto: FOTOS_JOYERIA.Anillo },
      card2: { titulo: "Detalles Eternos", tipo: "", foto: FOTOS_JOYERIA.General },
    },
    Collar: {
      col1Titulo: "Estilos de Collares",
      col1Items: ["Medallas Grabadas", "Iniciales Personalizadas", "Cadenas Ligeras", "Dijes Simbólicos"],
      col2Titulo: "Metal",
      col2Items: ["Plata 925", "Chapa de Oro 18k", "Acero Inoxidable"],
      card1: { titulo: "Collares con Inicial", tipo: "Collar", foto: FOTOS_JOYERIA.Collar },
      card2: { titulo: "Regalos Inolvidables", tipo: "Pulsera", foto: FOTOS_JOYERIA.Pulsera },
    },
    Aretes: {
      col1Titulo: "Estilos de Aretes",
      col1Items: ["Broqueles Sutiles", "Arracadas Clásicas", "Aretes Colgantes", "Sets de Regalo"],
      col2Titulo: "Metal",
      col2Items: ["Plata 925", "Chapa de Oro", "Acabado Perlado"],
      card1: { titulo: "Luz en cada ángulo", tipo: "Aretes", foto: FOTOS_JOYERIA.Aretes },
      card2: { titulo: "Colección Clásica", tipo: "Anillo", foto: FOTOS_JOYERIA.Anillo },
    },
    Pulsera: {
      col1Titulo: "Estilos de Pulseras",
      col1Items: ["Pulseras Ajustables", "Brazaletes para Dijes", "Pulseras Grabadas", "Pulseras en Pareja"],
      col2Titulo: "Metal",
      col2Items: ["Plata 925", "Tejido fino con plata", "Chapa de Oro"],
      card1: { titulo: "Historia en tu muñeca", tipo: "Pulsera", foto: FOTOS_JOYERIA.Pulsera },
      card2: { titulo: "Dijes y Collares", tipo: "Collar", foto: FOTOS_JOYERIA.Collar },
    },
  };

  async function mostrarVitrina(contenedor) {
    const mi = ++vistaActiva;
    document.body.classList.add("modo-vitrina");
    document.title = "MOVIKA · Joyería y Accesorios";

    let filtroActual = "";
    let terminoBusqueda = "";
    let productosReales = [];
    let carrito = leerStorageJSON(STORAGE_CARRITO, []);
    let deseos = leerStorageJSON(STORAGE_DESEOS, []);
    let categoriaHoverSBC = "Anillo";
    let piezaSeleccionadaId = null;

    contenedor.innerHTML = `
      <!-- 1. BARRA SUPERIOR FULL-WIDTH + MEGA MENÚ -->
      <header class="pd-navbar" id="pd-navbar">
        <div class="pd-nav-top">
          <div class="pd-logo-wrap">
            <h1 class="pd-logo" id="pd-logo-home">MOVIKA</h1>
            <span class="pd-logo-badge">ATELIER DE JOYERÍA</span>
          </div>

          <div class="pd-search-box">
            <svg class="pd-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input id="vit-buscar" type="search" autocomplete="off" placeholder="Buscar anillos, collares, plata 925...">
          </div>

          <div class="pd-nav-actions">
            <button type="button" class="pd-icon-btn" id="btn-abrir-deseos" aria-label="Lista de deseos">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.42 5 6.3 5c2.2 0 3.7 1.2 5.7 3.1C14 6.2 15.5 5 17.7 5c3.88 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/>
              </svg>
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
              "Hola Movika Accesorios, me gustaría recibir asesoría sobre sus piezas."
            )}" target="_blank" rel="noopener">
              <span>WhatsApp &nearr;</span>
            </a>
          </div>
        </div>

        <nav class="pd-cat-bar" aria-label="Categorías principales">
          <button type="button" class="pd-cat-link" data-mega="Novedades" data-filtro="">Novedades</button>
          <button type="button" class="pd-cat-link" data-mega="Novedades" data-filtro="">Regalos</button>
          <button type="button" class="pd-cat-link activa" data-filtro="">Todas las joyas</button>
          <button type="button" class="pd-cat-link" data-mega="Anillo" data-filtro="Anillo">Anillos</button>
          <button type="button" class="pd-cat-link" data-mega="Collar" data-filtro="Collar">Collares</button>
          <button type="button" class="pd-cat-link" data-mega="Aretes" data-filtro="Aretes">Aretes</button>
          <button type="button" class="pd-cat-link" data-mega="Pulsera" data-filtro="Pulsera">Pulseras</button>
        </nav>

        <div class="pd-megamenu" id="pd-megamenu" aria-hidden="true"></div>
      </header>

      <!-- VISTA PRINCIPAL DE VITRINA (CORTINAS STICKY + CATÁLOGO) -->
      <main id="vit-home-view">
        <!-- PILA DE PANTALLAS STICKY QUE SE REEMPLAZAN AL BAJAR CON EL MOUSE -->
        <div class="pd-sticky-stack" id="pd-sticky-stack">
          <!-- STAGE 1: HERO FULL-BLEED -->
          <section class="pd-stage pd-stage-1">
            <div class="pd-hero">
              <div class="pd-stage-bg" style="background-image:url('${FOTOS_JOYERIA.General}')"></div>
              <div class="pd-hero-grad"></div>

              <div class="pd-hero-info">
                <span class="pd-hero-kicker">NUEVA COLECCIÓN · HECHO A TU MEDIDA</span>
                <h2 class="pd-hero-title">LA MAGIA DE LOS DETALLES ETERNOS</h2>
                <p class="pd-hero-sub">
                  Joyería artesanal en Plata 925 y acabados finos. Personaliza tu pieza con iniciales, talla o grabado y recíbela lista para regalar.
                </p>
                <div class="pd-hero-btns">
                  <button type="button" class="pd-btn-solid" id="hero-explorar">EXPLORAR COLECCIÓN</button>
                  <button type="button" class="pd-btn-light" id="hero-ver-destacados">TENDENCIAS DEL MOMENTO</button>
                </div>
              </div>

              <div class="pd-hero-gem-dock" title="Arrastra o haz clic en la gema">
                <canvas id="visor-joya-canvas" aria-label="Gema 3D interactiva"></canvas>
                <span>Gema interactiva</span>
              </div>
            </div>
          </section>

          <!-- STAGE 2: BANDA EDITORIAL SPLIT -->
          <section class="pd-stage pd-stage-2">
            <div class="pd-split-band">
              <div class="pd-split-media">
                <img src="${FOTOS_JOYERIA.Pulsera}" alt="Detalles personalizados Movika">
              </div>
              <div class="pd-split-copy">
                <span class="pd-pill-tag">EDICIÓN PERSONALIZADA</span>
                <h2>DETALLES QUE CUENTAN TU HISTORIA</h2>
                <p>
                  Elige el metal, la talla exacta y el grabado especial para esa persona importante. Preparamos cada entrega con empaque de boutique.
                </p>
                <button type="button" class="pd-btn-light" data-ir-tipo="Pulsera">DESCUBRIR PULSERAS</button>
              </div>
            </div>
          </section>

          <!-- STAGE 3: CAMPAÑA ANILLOS -->
          <section class="pd-stage pd-stage-3">
            <article class="pd-campaign-banner">
              <div class="pd-stage-bg" style="background-image:url('${FOTOS_JOYERIA.Anillo}')"></div>
              <div class="pd-campaign-overlay"></div>
              <div class="pd-campaign-content">
                <span>PROMESAS Y COMPROMISO</span>
                <h3>EL AMOR ESTÁ EN LOS DETALLES</h3>
                <button type="button" class="pd-btn-solid" data-ir-tipo="Anillo">VER ANILLOS</button>
              </div>
            </article>
          </section>

          <!-- STAGE 4: CAMPAÑA COLLARES -->
          <section class="pd-stage pd-stage-4">
            <article class="pd-campaign-banner">
              <div class="pd-stage-bg" style="background-image:url('${FOTOS_JOYERIA.Collar}')"></div>
              <div class="pd-campaign-overlay"></div>
              <div class="pd-campaign-content">
                <span>ESENCIA ATEMPORAL</span>
                <h3>NUEVOS REGALOS PARA QUIENES BRILLAN</h3>
                <button type="button" class="pd-btn-solid" data-ir-tipo="Collar">VER COLLARES</button>
              </div>
            </article>
          </section>

          <!-- STAGE 5: COMPRA POR CATEGORÍA -->
          <section class="pd-stage pd-stage-5">
            <div class="pd-shop-by-cat">
              <div class="pd-sbc-menu">
                <span>Compra por categoría</span>
                <div class="pd-sbc-list">
                  <button type="button" class="pd-sbc-item activo" data-sbc-tipo="Anillo">Anillos</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="Collar">Collares</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="Aretes">Aretes</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="Pulsera">Pulseras</button>
                  <button type="button" class="pd-sbc-item" data-sbc-tipo="">Todas las joyas</button>
                </div>
              </div>
              <div class="pd-sbc-gallery">
                <div class="pd-sbc-frame">
                  <img id="pd-sbc-img-main" src="${FOTOS_JOYERIA.Anillo}" alt="Vista previa categoría">
                </div>
                <div class="pd-sbc-frame">
                  <img id="pd-sbc-img-sec" src="${FOTOS_SECUNDARIAS.Anillo}" alt="Detalle joyería">
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- PRODUCTOS DESTACADOS Y CATÁLOGO INTERACTIVO -->
        <section class="pd-products-section" id="vit-catalogo">
          <div class="pd-section-header">
            <div>
              <span style="font-size:0.74rem;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:var(--aqua-oscuro);">
                SELECCIONA UNA PIEZA PARA VER DETALLES Y TALLAS
              </span>
              <h2 id="vit-cat-titulo">TENDENCIAS DEL MOMENTO</h2>
            </div>
            <span id="vit-contador" class="contador"></span>
          </div>

          <div class="pd-filter-pills" id="vit-filtros"></div>
          <div class="pd-products-grid" id="vit-lista"></div>
        </section>
      </main>

      <!-- VISTA INDIVIDUAL DE PIEZA SELECCIONADA (PDP) -->
      <section class="pd-pdp-view" id="vit-pdp-view" hidden></section>

      <!-- FOOTER FULL-WIDTH -->
      <footer class="pd-footer">
        <div class="pd-perks">
          <div class="pd-perk">
            <strong>Entregas seguras</strong>
            <span>Puntos acordados y envíos protegidos</span>
          </div>
          <div class="pd-perk">
            <strong>Personalización a medida</strong>
            <span>Iniciales, grabados y tallas exactas</span>
          </div>
          <div class="pd-perk">
            <strong>Calidad garantizada</strong>
            <span>Plata 925 y acabados seleccionados</span>
          </div>
          <div class="pd-perk">
            <strong>Atención directa</strong>
            <span>Cotización inmediata por WhatsApp</span>
          </div>
        </div>

        <div class="pd-footer-cols">
          <div>
            <h4>Explorar</h4>
            <ul>
              <li><button type="button" data-ir-tipo="">Todas las joyas</button></li>
              <li><button type="button" data-ir-tipo="Anillo">Anillos</button></li>
              <li><button type="button" data-ir-tipo="Collar">Collares</button></li>
              <li><button type="button" data-ir-tipo="Aretes">Aretes</button></li>
              <li><button type="button" data-ir-tipo="Pulsera">Pulseras</button></li>
            </ul>
          </div>
          <div>
            <h4>Tu compra</h4>
            <ul>
              <li><button type="button" id="ft-abrir-carrito">Ver carrito de compras</button></li>
              <li><button type="button" id="ft-abrir-deseos">Lista de deseos</button></li>
              <li><a href="https://wa.me/${WHATSAPP_VITRINA}" target="_blank" rel="noopener">Cotizar pedido especial</a></li>
            </ul>
          </div>
          <div>
            <h4>Servicio al cliente</h4>
            <ul>
              <li>Guía de tallas de anillos</li>
              <li>Cuidado de Plata 925</li>
              <li>Tiempos de elaboración</li>
            </ul>
          </div>
          <div>
            <h4>MOVIKA ATELIER</h4>
            <ul>
              <li>Joyería artesanal contemporánea</li>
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

      <!-- DRAWER LATERAL (CARRITO / LISTA DE DESEOS) -->
      <div class="pd-drawer-backdrop" id="pd-drawer-backdrop"></div>
      <aside class="pd-drawer" id="pd-drawer" aria-hidden="true">
        <div class="pd-drawer-head">
          <h3 id="pd-drawer-title">Tu carrito</h3>
          <button type="button" class="pd-drawer-close" id="pd-drawer-close" aria-label="Cerrar">&times;</button>
        </div>
        <div class="pd-drawer-body" id="pd-drawer-body"></div>
        <div class="pd-drawer-foot" id="pd-drawer-foot" hidden></div>
      </aside>
    `;

    // Ajustar dinámicamente --pd-nav-h para que cada cortina sticky encaje exacto debajo de la barra
    const navbar = document.getElementById("pd-navbar");
    function sincronizarAlturaNavbar() {
      if (!navbar) return;
      document.documentElement.style.setProperty("--pd-nav-h", navbar.offsetHeight + "px");
    }
    sincronizarAlturaNavbar();
    window.addEventListener("resize", sincronizarAlturaNavbar);

    // Zoom suave en cada fondo sticky conforme vas bajando con el ratón
    const stages = Array.from(contenedor.querySelectorAll(".pd-stage"));
    let scrollTicking = false;
    function animarCortinasScroll() {
      scrollTicking = false;
      if (mi !== vistaActiva || piezaSeleccionadaId !== null) return;
      const navH = navbar ? navbar.offsetHeight : 108;
      stages.forEach((st) => {
        const bg = st.querySelector(".pd-stage-bg");
        if (!bg) return;
        const rect = st.getBoundingClientRect();
        const progreso = Math.max(0, Math.min(1, (rect.top - navH) / Math.max(1, window.innerHeight)));
        const escala = 1 + progreso * 0.08;
        bg.style.transform = "scale(" + escala.toFixed(4) + ")";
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
    animarCortinasScroll();

    // Montar Gema 3D en el dock del Hero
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

    function obtenerFotosProducto(pr) {
      const principal = pr.imagenUrl || FOTOS_JOYERIA[pr.tipoAccesorio] || FOTOS_JOYERIA.General;
      const secundaria = FOTOS_SECUNDARIAS[pr.tipoAccesorio] || FOTOS_SECUNDARIAS.General;
      const detalle = FOTOS_JOYERIA.General;
      return { principal, secundaria, detalle };
    }

    function actualizarBadges() {
      const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
      const bCarrito = document.getElementById("badge-carrito");
      const bDeseos = document.getElementById("badge-deseos");
      if (bCarrito) bCarrito.textContent = String(totalItems);
      if (bDeseos) bDeseos.textContent = String(deseos.length);
    }

    function agregarAlCarrito(producto, opciones) {
      const opts = opciones || {};
      const idStr = String(producto.idProducto);
      const notaCompleta = [opts.metal, opts.talla, opts.grabado].filter(Boolean).join(" · ");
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
      guardarStorageJSON(STORAGE_CARRITO, carrito);
      actualizarBadges();
      reaccionar("celebrar");
      abrirDrawer("carrito");
    }

    function alternarDeseo(idProducto) {
      const idStr = String(idProducto);
      const idx = deseos.indexOf(idStr);
      if (idx >= 0) {
        deseos.splice(idx, 1);
      } else {
        deseos.push(idStr);
        reaccionar("rotar", { tema: "rosa" });
      }
      guardarStorageJSON(STORAGE_DESEOS, deseos);
      actualizarBadges();
      pintarProductos();
    }

    // ================================================================
    // VISTA DE DETALLE DE PIEZA SELECCIONADA (PDP)
    // ================================================================
    const homeView = document.getElementById("vit-home-view");
    const pdpView = document.getElementById("vit-pdp-view");

    function cerrarDetallePieza(irAlCatalogo) {
      piezaSeleccionadaId = null;
      pdpView.hidden = true;
      pdpView.innerHTML = "";
      homeView.hidden = false;
      if (irAlCatalogo) {
        const sec = document.getElementById("vit-catalogo");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    function abrirDetallePieza(idProducto) {
      const catalogo = obtenerCatalogoVitrina();
      const pr = catalogo.find((item) => String(item.idProducto) === String(idProducto));
      if (!pr) return;

      piezaSeleccionadaId = String(pr.idProducto);
      const fotos = obtenerFotosProducto(pr);
      const tallas = TALLAS_POR_TIPO[pr.tipoAccesorio] || ["Estándar"];
      const metales = ["Plata 925", "Chapa de Oro 18k", "Acabado Oro Rosa"];
      let metalElegido = metales[0];
      let tallaElegida = tallas[0];

      const relacionados = catalogo
        .filter((item) => String(item.idProducto) !== piezaSeleccionadaId)
        .slice(0, 4);

      homeView.hidden = true;
      pdpView.hidden = false;
      window.scrollTo({ top: 0, behavior: "instant" });
      reaccionar("rotar", { tema: TEMA_POR_TIPO[pr.tipoAccesorio] || "aqua" });

      pdpView.innerHTML = `
        <div class="pd-pdp-topbar">
          <nav class="pd-breadcrumb" aria-label="Ruta de navegación">
            <button type="button" data-pdp-volver="inicio">Inicio</button>
            <span>/</span>
            <button type="button" data-pdp-volver="categoria" data-tipo="${escapar(pr.tipoAccesorio)}">${escapar(
        ETIQUETA_FILTRO[pr.tipoAccesorio] || pr.tipoAccesorio
      )}</button>
            <span>/</span>
            <strong style="color:#111111;">${escapar(pr.nombrePieza)}</strong>
          </nav>

          <button type="button" class="pd-pill-btn" data-pdp-volver="catalogo">&larr; Volver a la colección</button>
        </div>

        <div class="pd-pdp-grid">
          <div class="pd-pdp-gallery">
            <div class="pd-pdp-shot principal">
              <img src="${escapar(fotos.principal)}" alt="${escapar(pr.nombrePieza)}">
            </div>
            <div class="pd-pdp-shot">
              <img src="${escapar(fotos.secundaria)}" alt="${escapar(pr.nombrePieza)} puesta">
            </div>
            <div class="pd-pdp-shot">
              <img src="${escapar(fotos.detalle)}" alt="Detalle de acabado ${escapar(pr.nombrePieza)}">
            </div>
          </div>

          <div class="pd-pdp-info">
            <div>
              <span class="pd-pdp-kicker">${escapar(pr.materialPersonalizable || pr.tipoAccesorio)}</span>
              <h1 class="pd-pdp-title">${escapar(pr.nombrePieza)}</h1>
              <div class="pd-pdp-price" style="margin-top:8px;">${escapar(formatoPesos.format(pr.precio))}</div>
            </div>

            <p class="pd-pdp-desc">
              ${escapar(
                pr.descripcion ||
                  "Pieza de joyería seleccionada por Movika Accesorios, elaborada con atención al detalle y lista para personalizar a tu medida."
              )}
            </p>

            <div class="pd-pdp-block">
              <label>Acabado / Metal</label>
              <div class="pd-pdp-chips" id="pdp-metales">
                ${metales
                  .map(
                    (m, idx) =>
                      '<button type="button" class="pd-chip-opt ' +
                      (idx === 0 ? "activo" : "") +
                      '" data-pdp-metal="' +
                      escapar(m) +
                      '">' +
                      escapar(m) +
                      "</button>"
                  )
                  .join("")}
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
              <label for="pdp-grabado">Personalización o grabado (opcional)</label>
              <input id="pdp-grabado" type="text" class="campo" autocomplete="off"
                     placeholder="Ej. Iniciales A & M, fecha o nota de regalo...">
            </div>

            <div style="display:grid;gap:10px;margin-top:4px;">
              <button type="button" class="pd-btn-solid" id="pdp-btn-agregar" style="width:100%;border-color:#111111;">
                AGREGAR AL CARRITO · ${escapar(formatoPesos.format(pr.precio))}
              </button>
              <button type="button" class="pd-btn-light" id="pdp-btn-wa" style="width:100%;">
                COTIZAR ESTA PIEZA POR WHATSAPP &nearr;
              </button>
            </div>

            <div class="pd-pdp-specs">
              <strong>Detalles de la pieza</strong>
              <ul>
                <li>Categoría: ${escapar(pr.tipoAccesorio)}</li>
                <li>Material base: ${escapar(pr.materialPersonalizable || "Plata 925 y aleación fina")}</li>
                <li>Incluye estuche de regalo y paño limpiador Movika</li>
              </ul>
            </div>

            <div class="pd-pdp-perks">
              <div>&#10003; Entrega segura en punto acordado o envío nacional</div>
              <div>&#10003; Confirmación directa de disponibilidad por WhatsApp</div>
            </div>
          </div>
        </div>

        <div class="pd-related-section">
          <h3>También podría gustarte</h3>
          <div class="pd-products-grid">
            ${relacionados
              .map((rel) => {
                const relFotos = obtenerFotosProducto(rel);
                return `
                  <article class="pd-card">
                    <div class="pd-card-media" data-abrir-pieza="${escapar(String(rel.idProducto))}">
                      <span class="pd-card-tag">${escapar(rel.tipoAccesorio)}</span>
                      <img class="pd-img-main" src="${escapar(relFotos.principal)}" alt="${escapar(rel.nombrePieza)}">
                      <img class="pd-img-alt" src="${escapar(relFotos.secundaria)}" alt="${escapar(rel.nombrePieza)}">
                    </div>
                    <div class="pd-card-body">
                      <div>
                        <div class="pd-card-sub">${escapar(rel.tipoAccesorio)}</div>
                        <h4 class="pd-card-title" data-abrir-pieza="${escapar(String(rel.idProducto))}">${escapar(
                  rel.nombrePieza
                )}</h4>
                      </div>
                      <div>
                        <div class="pd-card-price">${escapar(formatoPesos.format(rel.precio))}</div>
                        <button type="button" class="pd-btn-add" style="width:100%;" data-abrir-pieza="${escapar(
                          String(rel.idProducto)
                        )}">Ver pieza</button>
                      </div>
                    </div>
                  </article>`;
              })
              .join("")}
          </div>
        </div>
      `;

      pdpView.querySelector("#pdp-metales").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-pdp-metal]");
        if (!b) return;
        metalElegido = b.getAttribute("data-pdp-metal");
        pdpView.querySelectorAll("[data-pdp-metal]").forEach((el) => el.classList.toggle("activo", el === b));
      });

      pdpView.querySelector("#pdp-tallas").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-pdp-talla]");
        if (!b) return;
        tallaElegida = b.getAttribute("data-pdp-talla");
        pdpView.querySelectorAll("[data-pdp-talla]").forEach((el) => el.classList.toggle("activo", el === b));
      });

      pdpView.querySelector("#pdp-btn-agregar").addEventListener("click", function () {
        const grabado = (pdpView.querySelector("#pdp-grabado").value || "").trim();
        agregarAlCarrito(pr, { metal: metalElegido, talla: tallaElegida, grabado });
      });

      pdpView.querySelector("#pdp-btn-wa").addEventListener("click", function () {
        const grabado = (pdpView.querySelector("#pdp-grabado").value || "").trim();
        const texto = [
          "Hola Movika Accesorios, me gustaría cotizar esta pieza:",
          "• *Pieza:* " + pr.nombrePieza,
          "• *Metal:* " + metalElegido,
          "• *Talla / Medida:* " + tallaElegida,
          grabado ? "• *Grabado:* " + grabado : "",
          "• *Precio referencia:* " + formatoPesos.format(pr.precio),
        ]
          .filter(Boolean)
          .join("\n");
        window.open("https://wa.me/" + WHATSAPP_VITRINA + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
      });
    }

    // Drawer lateral (Carrito o Lista de Deseos)
    const drawer = document.getElementById("pd-drawer");
    const backdrop = document.getElementById("pd-drawer-backdrop");
    const drawerTitle = document.getElementById("pd-drawer-title");
    const drawerBody = document.getElementById("pd-drawer-body");
    const drawerFoot = document.getElementById("pd-drawer-foot");

    function cerrarDrawer() {
      drawer.classList.remove("abierto");
      backdrop.classList.remove("abierto");
      drawer.setAttribute("aria-hidden", "true");
    }

    function abrirDrawer(modo) {
      drawer.classList.add("abierto");
      backdrop.classList.add("abierto");
      drawer.setAttribute("aria-hidden", "false");
      if (modo === "deseos") pintarDrawerDeseos();
      else pintarDrawerCarrito();
    }

    function pintarDrawerCarrito() {
      drawerTitle.textContent = "Tu carrito (" + carrito.reduce((a, b) => a + b.cantidad, 0) + ")";
      const sugeridos = obtenerCatalogoVitrina().slice(0, 3);

      if (carrito.length === 0) {
        drawerFoot.hidden = true;
        drawerBody.innerHTML = `
          <div class="pd-cart-empty">
            <h4>TU CARRITO ESTÁ VACÍO</h4>
            <p style="font-size:0.86rem;color:#57534e;margin-bottom:18px;">
              Agrega tus piezas favoritas para armar tu cotización y enviarla directo por WhatsApp.
            </p>
            <button type="button" class="pd-btn-light" id="btn-continuar-comprando">CONTINUAR COMPRANDO</button>
          </div>
          <h4 style="font-size:0.76rem;letter-spacing:0.14em;text-transform:uppercase;margin:0 0 14px;">
            Tendencias del momento
          </h4>
          ${sugeridos
            .map((s) => {
              const sf = obtenerFotosProducto(s);
              return `
            <div class="pd-cart-item">
              <img src="${escapar(sf.principal)}" alt="${escapar(s.nombrePieza)}">
              <div>
                <strong style="display:block;font-size:0.9rem;">${escapar(s.nombrePieza)}</strong>
                <span style="display:block;font-size:0.84rem;color:#57534e;margin:3px 0 8px;">${escapar(
                  formatoPesos.format(s.precio)
                )}</span>
                <button type="button" class="pd-btn-add" style="padding:6px 12px;font-size:0.7rem;" data-quick-add="${escapar(
                  String(s.idProducto)
                )}">+ Agregar</button>
              </div>
            </div>`;
            })
            .join("")}
        `;
        return;
      }

      const subtotal = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

      drawerBody.innerHTML = carrito
        .map(
          (item, idx) => `
        <div class="pd-cart-item">
          <img src="${escapar(item.foto)}" alt="${escapar(item.nombrePieza)}">
          <div>
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <strong style="font-size:0.92rem;">${escapar(item.nombrePieza)}</strong>
              <button type="button" data-cart-del="${idx}" style="background:none;border:0;color:#8a837c;cursor:pointer;font-size:0.82rem;">Quitar</button>
            </div>
            <span style="display:block;font-size:0.85rem;font-weight:600;margin-top:2px;">${escapar(
              formatoPesos.format(item.precio * item.cantidad)
            )}</span>
            <input type="text" data-cart-nota="${idx}" value="${escapar(item.personalizacion || "")}"
                   placeholder="Talla, metal o grabado..."
                   style="width:100%;margin-top:8px;padding:6px 10px;border:1px solid #d4d1cc;font-size:0.78rem;">
            <div class="pd-cart-qty">
              <button type="button" data-cart-menos="${idx}">−</button>
              <span>${item.cantidad}</span>
              <button type="button" data-cart-mas="${idx}">+</button>
            </div>
          </div>
        </div>`
        )
        .join("");

      const resumenWa = [
        "Hola Movika Accesorios, me gustaría realizar el siguiente pedido desde la vitrina web:",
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
            (it.personalizacion ? " — Detalle: " + it.personalizacion : "")
        ),
        "",
        "*Total estimado:* " + formatoPesos.format(subtotal),
        "¿Me confirman disponibilidad y tiempos de entrega?",
      ].join("\n");

      drawerFoot.hidden = false;
      drawerFoot.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <span style="font-size:0.84rem;text-transform:uppercase;letter-spacing:0.1em;color:#57534e;">Total estimado</span>
          <strong style="font-family:var(--fuente-serif);font-size:1.6rem;">${escapar(formatoPesos.format(subtotal))}</strong>
        </div>
        <a class="pd-btn-solid" style="width:100%;border-color:#111111;" href="https://wa.me/${WHATSAPP_VITRINA}?text=${encodeURIComponent(
        resumenWa
      )}" target="_blank" rel="noopener">
          PEDIR POR WHATSAPP &nearr;
        </a>
      `;
    }

    function pintarDrawerDeseos() {
      drawerTitle.textContent = "Lista de deseos (" + deseos.length + ")";
      drawerFoot.hidden = true;
      const catalogo = obtenerCatalogoVitrina();
      const guardados = catalogo.filter((p) => deseos.includes(String(p.idProducto)));

      if (guardados.length === 0) {
        drawerBody.innerHTML = `
          <div class="pd-cart-empty">
            <h4>TU LISTA DE DESEOS ESTÁ VACÍA</h4>
            <p style="font-size:0.86rem;color:#57534e;margin-bottom:18px;">
              Pulsa el corazón ♡ en cualquier pieza del catálogo para guardarla aquí.
            </p>
            <button type="button" class="pd-btn-light" id="btn-continuar-comprando">EXPLORAR JOYAS</button>
          </div>`;
        return;
      }

      drawerBody.innerHTML = guardados
        .map((item) => {
          const gf = obtenerFotosProducto(item);
          return `
        <div class="pd-cart-item">
          <img src="${escapar(gf.principal)}" alt="${escapar(item.nombrePieza)}">
          <div>
            <strong style="display:block;font-size:0.92rem;">${escapar(item.nombrePieza)}</strong>
            <span style="display:block;font-size:0.85rem;color:#57534e;margin:4px 0 10px;">${escapar(
              formatoPesos.format(item.precio)
            )}</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="pd-btn-add" style="padding:7px 12px;font-size:0.72rem;" data-quick-add="${escapar(
                String(item.idProducto)
              )}">Mover al carrito</button>
              <button type="button" data-wish-del="${escapar(
                String(item.idProducto)
              )}" style="background:none;border:1px solid #d4d1cc;padding:6px 10px;font-size:0.74rem;cursor:pointer;">Quitar</button>
            </div>
          </div>
        </div>`;
        })
        .join("");
    }

    // Mega-Menú hover en la barra superior
    const megaMenu = document.getElementById("pd-megamenu");

    function abrirMegaMenu(clave) {
      const info = MEGA_MENU_INFO[clave];
      if (!info) {
        megaMenu.classList.remove("abierto");
        return;
      }
      megaMenu.innerHTML = `
        <div class="pd-mega-col">
          <h4>${escapar(info.col1Titulo)}</h4>
          <ul class="pd-mega-lista">
            ${info.col1Items
              .map(
                (txt) =>
                  '<li><button type="button" data-mega-ir="' +
                  escapar(clave === "Novedades" ? "" : clave) +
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
                  '<li><button type="button" data-mega-ir="' +
                  escapar(clave === "Novedades" ? "" : clave) +
                  '">' +
                  escapar(txt) +
                  "</button></li>"
              )
              .join("")}
          </ul>
        </div>
        <div class="pd-mega-cards">
          <div class="pd-mega-card" data-mega-ir="${escapar(info.card1.tipo)}">
            <div class="pd-mega-card-img"><img src="${escapar(info.card1.foto)}" alt="${escapar(info.card1.titulo)}"></div>
            <span>${escapar(info.card1.titulo)} &rarr;</span>
          </div>
          <div class="pd-mega-card" data-mega-ir="${escapar(info.card2.tipo)}">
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

    // Filtros y renderizado de productos
    function pintarFiltros() {
      const opciones = [
        { valor: "", etiqueta: "Todas las joyas" },
        { valor: "Anillo", etiqueta: "Anillos" },
        { valor: "Collar", etiqueta: "Collares" },
        { valor: "Aretes", etiqueta: "Aretes" },
        { valor: "Pulsera", etiqueta: "Pulseras" },
      ];
      document.getElementById("vit-filtros").innerHTML = opciones
        .map(
          (o) =>
            '<button type="button" class="pd-pill-btn ' +
            (o.valor === filtroActual ? "activo" : "") +
            '" data-vit-tipo="' +
            escapar(o.valor) +
            '">' +
            escapar(o.etiqueta) +
            "</button>"
        )
        .join("");

      contenedor.querySelectorAll(".pd-cat-link").forEach((btn) => {
        btn.classList.toggle("activa", (btn.getAttribute("data-filtro") || "") === filtroActual);
      });
    }

    function pintarProductos() {
      const lista = document.getElementById("vit-lista");
      const contador = document.getElementById("vit-contador");
      const tituloCat = document.getElementById("vit-cat-titulo");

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

      tituloCat.textContent = filtroActual
        ? (ETIQUETA_FILTRO[filtroActual] || filtroActual).toUpperCase()
        : "TENDENCIAS DEL MOMENTO";
      contador.textContent = visibles.length === 1 ? "1 pieza" : visibles.length + " piezas";

      if (visibles.length === 0) {
        lista.innerHTML = '<p class="vacio" style="grid-column:1/-1;">No encontramos piezas con esa búsqueda.</p>';
        return;
      }

      lista.innerHTML = visibles
        .map((pr) => {
          const idStr = String(pr.idProducto);
          const fotos = obtenerFotosProducto(pr);
          const esFavorito = deseos.includes(idStr);
          const msgWa = [
            "Hola Movika Accesorios, me interesa esta pieza de la vitrina:",
            "• *Pieza:* " + pr.nombrePieza,
            "• *Categoría:* " + pr.tipoAccesorio,
            "• *Precio:* " + formatoPesos.format(pr.precio),
          ].join("\n");

          return `
            <article class="pd-card">
              <div class="pd-card-media" data-abrir-pieza="${escapar(idStr)}">
                <span class="pd-card-tag">${pr.esMuestra ? "Destacado" : escapar(pr.tipoAccesorio)}</span>
                <button type="button" class="pd-card-wish ${esFavorito ? "guardado" : ""}"
                        data-wish-id="${escapar(idStr)}" aria-label="Guardar en deseos">
                  ${esFavorito ? "♥" : "♡"}
                </button>
                <img class="pd-img-main" src="${escapar(fotos.principal)}" alt="${escapar(pr.nombrePieza)}" loading="lazy">
                <img class="pd-img-alt" src="${escapar(fotos.secundaria)}" alt="${escapar(pr.nombrePieza)} detalle" loading="lazy">
                <span class="pd-card-hover-hint">Ver detalles y tallas &rarr;</span>
              </div>
              <div class="pd-card-body">
                <div>
                  <div class="pd-card-sub">${escapar(pr.materialPersonalizable || pr.tipoAccesorio)}</div>
                  <h3 class="pd-card-title" data-abrir-pieza="${escapar(idStr)}">${escapar(pr.nombrePieza)}</h3>
                  ${pr.descripcion ? '<p class="pd-card-desc">' + escapar(pr.descripcion) + "</p>" : ""}
                </div>
                <div>
                  <div class="pd-card-price">${escapar(formatoPesos.format(pr.precio))}</div>
                  <div class="pd-card-actions">
                    <button type="button" class="pd-btn-add" data-add-id="${escapar(idStr)}">Agregar al carrito</button>
                    <a class="pd-btn-wa" href="https://wa.me/${WHATSAPP_VITRINA}?text=${encodeURIComponent(
            msgWa
          )}" target="_blank" rel="noopener" title="Cotizar directo por WhatsApp">WhatsApp</a>
                  </div>
                </div>
              </div>
            </article>`;
        })
        .join("");
    }

    function seleccionarCategoria(tipo, irAlCatalogo) {
      filtroActual = tipo || "";
      megaMenu.classList.remove("abierto");
      if (piezaSeleccionadaId !== null) {
        cerrarDetallePieza(false);
      }
      reaccionar("rotar", { tema: TEMA_POR_TIPO[filtroActual] || "aqua" });
      pintarFiltros();
      pintarProductos();
      if (irAlCatalogo) {
        const sec = document.getElementById("vit-catalogo");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    // Eventos globales de la vitrina
    contenedor.addEventListener("click", function (e) {
      if (e.target.closest("#pd-logo-home")) {
        seleccionarCategoria("", false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const volverPdp = e.target.closest("[data-pdp-volver]");
      if (volverPdp) {
        const destino = volverPdp.getAttribute("data-pdp-volver");
        if (destino === "categoria") {
          seleccionarCategoria(volverPdp.getAttribute("data-tipo") || "", true);
        } else if (destino === "catalogo") {
          cerrarDetallePieza(true);
        } else {
          cerrarDetallePieza(false);
        }
        return;
      }

      if (e.target.closest("#hero-explorar") || e.target.closest("#hero-ver-destacados")) {
        const sec = document.getElementById("vit-catalogo");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (e.target.closest("#btn-abrir-carrito") || e.target.closest("#ft-abrir-carrito")) {
        abrirDrawer("carrito");
        return;
      }
      if (e.target.closest("#btn-abrir-deseos") || e.target.closest("#ft-abrir-deseos")) {
        abrirDrawer("deseos");
        return;
      }
      if (
        e.target.closest("#pd-drawer-close") ||
        e.target === backdrop ||
        e.target.closest("#btn-continuar-comprando")
      ) {
        cerrarDrawer();
        return;
      }

      // Ignorar botones internos de la tarjeta antes de abrir detalle
      const wishBtn = e.target.closest("[data-wish-id], [data-wish-del]");
      if (wishBtn) {
        e.stopPropagation();
        const id = wishBtn.getAttribute("data-wish-id") || wishBtn.getAttribute("data-wish-del");
        alternarDeseo(id);
        if (wishBtn.hasAttribute("data-wish-del")) pintarDrawerDeseos();
        return;
      }

      const addBtn = e.target.closest("[data-add-id], [data-quick-add]");
      if (addBtn) {
        e.stopPropagation();
        const id = addBtn.getAttribute("data-add-id") || addBtn.getAttribute("data-quick-add");
        const prod = obtenerCatalogoVitrina().find((p) => String(p.idProducto) === String(id));
        if (prod) agregarAlCarrito(prod);
        return;
      }

      const abrirPieza = e.target.closest("[data-abrir-pieza]");
      if (abrirPieza) {
        abrirDetallePieza(abrirPieza.getAttribute("data-abrir-pieza"));
        return;
      }

      const catNav = e.target.closest(".pd-cat-link");
      if (catNav) {
        seleccionarCategoria(catNav.getAttribute("data-filtro") || "", true);
        return;
      }
      const megaBtn = e.target.closest("[data-mega-ir]");
      if (megaBtn) {
        seleccionarCategoria(megaBtn.getAttribute("data-mega-ir") || "", true);
        return;
      }
      const irTipo = e.target.closest("[data-ir-tipo]");
      if (irTipo) {
        seleccionarCategoria(irTipo.getAttribute("data-ir-tipo") || "", true);
        return;
      }
      const pill = e.target.closest("[data-vit-tipo]");
      if (pill) {
        seleccionarCategoria(pill.getAttribute("data-vit-tipo") || "", false);
        return;
      }
      const sbcBtn = e.target.closest("[data-sbc-tipo]");
      if (sbcBtn) {
        seleccionarCategoria(sbcBtn.getAttribute("data-sbc-tipo") || "", true);
        return;
      }

      const btnMas = e.target.closest("[data-cart-mas]");
      if (btnMas) {
        const i = Number(btnMas.getAttribute("data-cart-mas"));
        if (carrito[i]) {
          carrito[i].cantidad += 1;
          guardarStorageJSON(STORAGE_CARRITO, carrito);
          actualizarBadges();
          pintarDrawerCarrito();
        }
        return;
      }

      const btnMenos = e.target.closest("[data-cart-menos]");
      if (btnMenos) {
        const i = Number(btnMenos.getAttribute("data-cart-menos"));
        if (carrito[i]) {
          if (carrito[i].cantidad > 1) carrito[i].cantidad -= 1;
          else carrito.splice(i, 1);
          guardarStorageJSON(STORAGE_CARRITO, carrito);
          actualizarBadges();
          pintarDrawerCarrito();
        }
        return;
      }

      const btnDel = e.target.closest("[data-cart-del]");
      if (btnDel) {
        const i = Number(btnDel.getAttribute("data-cart-del"));
        carrito.splice(i, 1);
        guardarStorageJSON(STORAGE_CARRITO, carrito);
        actualizarBadges();
        pintarDrawerCarrito();
      }
    });

    // Hover en "Compra por categoría" cambia la galería
    contenedor.addEventListener("mouseover", function (e) {
      const sbc = e.target.closest("[data-sbc-tipo]");
      if (!sbc) return;
      const tipo = sbc.getAttribute("data-sbc-tipo") || "";
      if (tipo === categoriaHoverSBC) return;
      categoriaHoverSBC = tipo;
      contenedor.querySelectorAll("[data-sbc-tipo]").forEach((el) => el.classList.toggle("activo", el === sbc));
      const imgMain = document.getElementById("pd-sbc-img-main");
      const imgSec = document.getElementById("pd-sbc-img-sec");
      if (imgMain) imgMain.src = FOTOS_JOYERIA[tipo] || FOTOS_JOYERIA.General;
      if (imgSec) imgSec.src = FOTOS_SECUNDARIAS[tipo] || FOTOS_SECUNDARIAS.General;
    });

    drawerBody.addEventListener("input", function (e) {
      const notaInput = e.target.closest("[data-cart-nota]");
      if (!notaInput) return;
      const i = Number(notaInput.getAttribute("data-cart-nota"));
      if (carrito[i]) {
        carrito[i].personalizacion = notaInput.value;
        guardarStorageJSON(STORAGE_CARRITO, carrito);
      }
    });

    document.getElementById("vit-buscar").addEventListener("input", function (e) {
      terminoBusqueda = e.target.value;
      if (piezaSeleccionadaId !== null) {
        cerrarDetallePieza(true);
      }
      pintarProductos();
    });

    actualizarBadges();
    pintarFiltros();
    pintarProductos();

    try {
      productosReales = (await window.Datos.obtenerProductos()).slice().reverse();
      if (mi !== vistaActiva) return;
      pintarProductos();
    } catch (_) {
      // Mantiene las piezas destacadas de respaldo si falla la conexión
    }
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
    <label for="cli-metal" class="etiqueta">Metal preferido</label>
    <input id="cli-metal" name="metalPreferido" type="text" autocomplete="off"
    placeholder="Ej. Plata 925" class="campo">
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
            c.metalPreferido ? "Metal: " + escapar(c.metalPreferido) : "",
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

        if (!window.confirm("¿Seguro que quieres eliminar este cliente? Sus pedidos entregados se conservarán en el historial.")) {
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
    placeholder="Ej. Anillo luna" class="campo">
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
    <label for="cat-material" class="etiqueta">Material personalizable</label>
    <input id="cat-material" name="materialPersonalizable" type="text" autocomplete="off"
    placeholder="Ej. Plata 925" class="campo">
    </div>

    <div class="grupo">
    <label for="cat-foto" class="etiqueta">Fotografía de la pieza (JPG, PNG o WebP)</label>
    <input id="cat-foto" name="foto" type="file" accept="image/*" class="campo">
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
          const fotoSrc = pr.imagenUrl || FOTOS_JOYERIA[pr.tipoAccesorio] || FOTOS_JOYERIA.General;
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
                <span class="dato">${pr.imagenUrl ? "Foto real" : "Foto de muestra"}</span>
              </p>
            </div>
          </div>
          ${pr.descripcion ? "<p>" + escapar(pr.descripcion) + "</p>" : ""}
          ${pr.materialPersonalizable ? "<p>Material personalizable: " + escapar(pr.materialPersonalizable) + "</p>" : ""}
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
        form.querySelector("#cat-material").value = pieza.materialPersonalizable || "";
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
        if (!window.confirm("¿Seguro que quieres eliminar esta pieza del catálogo? Los pedidos anteriores conservarán sus montos.")) return;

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
        materialPersonalizable: String(f.get("materialPersonalizable") || "").trim(),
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
      const archivoFoto = inputFoto.files && inputFoto.files[0] ? inputFoto.files[0] : null;
      bloquearEnvio(form, true);
      if (archivoFoto) btnGuardar.textContent = "Subiendo fotografía…";

      try {
        let imagenUrlFinal = quitarFotoActual ? "" : imagenUrlActual;
        if (archivoFoto && typeof window.Datos.subirImagenProducto === "function") {
          imagenUrlFinal = await window.Datos.subirImagenProducto(archivoFoto);
        }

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
              ${pa.personalizacion ? '<div class="pers">Personalización: ' + escapar(pa.personalizacion) + "</div>" : ""}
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
        <div class="sub">Nota de remisión y comprobante de pedido</div>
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
                <label for="ped-personalizacion" class="etiqueta">Personalización</label>
                <input id="ped-personalizacion" type="text" autocomplete="off" placeholder="Ej. Inicial A" class="campo">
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
                ${p.personalizacion ? "<span>Personalización: " + escapar(p.personalizacion) + "</span>" : ""}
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
                      ${pa.personalizacion ? "<span>Personalización: " + escapar(pa.personalizacion) + "</span>" : ""}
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

    // Modo Vitrina Pública (?vitrina): no exige sesión ni muestra herramientas internas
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