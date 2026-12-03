/**
 * app.js — Pantallas de la interfaz (Clientes, Catálogo, Nuevo Pedido, Pedidos, Métricas y Vitrina Pandora Parallax)
 */
(function () {
  "use strict";

  const WHATSAPP_VITRINA = "525531190259";

  const FOTOS_JOYERIA = {
    Anillo: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80",
    Collar: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=80",
    Aretes: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=80",
    Pulsera: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=80",
    General: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80",
  };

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

  // ==================================================================
  // FASE 4: VITRINA PÚBLICA (?vitrina) — Parallax Estilo Pandora + WhatsApp
  // ==================================================================

  const TEMA_POR_TIPO = {
    "": "aqua",
    Anillo: "aqua",
    Aretes: "plata",
    Collar: "oro",
    Pulsera: "rosa",
  };

  const CAPITULOS_LOOKBOOK = [
    {
      tipo: "Anillo",
      num: "01 · PROMESAS Y DETALLES",
      titulo: "Anillos con brillo propio",
      texto: "Diseños delicados y piezas simbólicas elaboradas a tu talla en Plata 925 y acabados finos.",
      foto: FOTOS_JOYERIA.Anillo,
    },
    {
      tipo: "Collar",
      num: "02 · ESENCIA ATEMPORAL",
      titulo: "Collares y dijes personalizados",
      texto: "Iniciales, medallas y cadenas ligeras pensadas para acompañarte todos los días o regalar.",
      foto: FOTOS_JOYERIA.Collar,
    },
    {
      tipo: "Aretes",
      num: "03 · LUZ EN CADA ÁNGULO",
      titulo: "Aretes y broqueles sutiles",
      texto: "Siluetas minimalistas y destellos discretos que iluminan cualquier ocasión especial.",
      foto: FOTOS_JOYERIA.Aretes,
    },
    {
      tipo: "Pulsera",
      num: "04 · HISTORIA EN TU MUÑECA",
      titulo: "Pulseras y brazaletes a medida",
      texto: "Piezas ajustables y combinables con grabados o dijes seleccionados especialmente para ti.",
      foto: FOTOS_JOYERIA.Pulsera,
    },
  ];

  async function mostrarVitrina(contenedor) {
    const mi = ++vistaActiva;
    document.body.classList.add("modo-vitrina");
    document.title = "MOVIKA · Colección de Joyería";

    const tipos = window.Logica.TIPOS_ACCESORIO;
    let filtroActual = "";
    let terminoBusqueda = "";
    let productosCache = [];
    let capituloActivo = 0;

    contenedor.innerHTML = `
      <header class="vitrina-header">
        <div>
          <h1 class="vitrina-marca">MOVIKA</h1>
          <span class="vitrina-sub">ATELIER DE JOYERÍA · COLECCIÓN EN VIVO</span>
        </div>
        <div class="acciones" style="margin:0;">
          <a class="boton boton-chico" href="#vit-catalogo">Explorar piezas</a>
          <a class="boton" href="https://wa.me/${WHATSAPP_VITRINA}?text=${encodeURIComponent(
            "Hola Movika Accesorios, me gustaría información sobre sus piezas disponibles."
          )}" target="_blank" rel="noopener">Cotizar por WhatsApp &nearr;</a>
        </div>
      </header>

      <section class="pandora-hero" id="pandora-hero" aria-label="Colección destacada">
        <div class="pandora-hero-bg" id="pandora-hero-bg" aria-hidden="true"></div>
        <div class="pandora-hero-velo" aria-hidden="true"></div>

        <div class="pandora-hero-contenido">
          <span class="eyebrow"><span class="pulso-aqua"></span> PIEZAS ARTESANALES Y PERSONALIZABLES</span>
          <h2 class="escaparate-titulo">Detalles eternos hechos a tu medida.</h2>
          <p class="escaparate-desc">
            Desliza para descubrir nuestras líneas de joyería. Cada pieza puede personalizarse y cotizarse al instante por WhatsApp.
          </p>
          <div id="vit-filtros" class="escaparate-controles" role="group" aria-label="Categorías"></div>
        </div>

        <div class="pandora-hero-visor">
          <canvas id="visor-joya-canvas" aria-label="Gema 3D interactiva"></canvas>
          <span class="visor-pie-nota">Arrastra o toca la gema · Cambia de tono según categoría</span>
        </div>
      </section>

      <section class="pandora-lookbook" id="pandora-lookbook" aria-label="Inspiración por categoría">
        <div class="lookbook-visual-sticky">
          ${CAPITULOS_LOOKBOOK.map(
            (cap, idx) =>
              '<img src="' + escapar(cap.foto) + '" alt="' + escapar(cap.titulo) + '"' +
              ' class="lookbook-foto ' + (idx === 0 ? "activa" : "") + '" data-lookbook-img="' + idx + '">'
          ).join("")}
          <div class="lookbook-etiqueta-flotante">
            <div>
              <span id="lb-tag-num">${CAPITULOS_LOOKBOOK[0].num}</span>
              <strong id="lb-tag-titulo">${CAPITULOS_LOOKBOOK[0].titulo}</strong>
            </div>
            <button type="button" class="boton boton-chico" id="lb-btn-ver">Ver línea &darr;</button>
          </div>
        </div>

        <div class="lookbook-capitulos">
          <div class="lookbook-intro">
            <h2>Explora cada colección al deslizar</h2>
            <p>Baja con tu ratón para recorrer nuestras cuatro líneas o pulsa una tarjeta para filtrar el catálogo.</p>
          </div>

          ${CAPITULOS_LOOKBOOK.map(
            (cap, idx) => `
            <article class="lookbook-paso ${idx === 0 ? "activo" : ""}" data-lookbook-paso="${idx}" data-tipo="${escapar(cap.tipo)}">
              <div class="lookbook-paso-top">
                <span class="lookbook-num">${escapar(cap.num)}</span>
                <span class="joya-tipo">${escapar(cap.tipo)}</span>
              </div>
              <h3>${escapar(cap.titulo)}</h3>
              <p>${escapar(cap.texto)}</p>
              <span class="boton boton-chico">Filtrar ${escapar(ETIQUETA_FILTRO[cap.tipo] || cap.tipo)} &rarr;</span>
            </article>`
          ).join("")}
        </div>
      </section>

      <section class="panel" id="vit-catalogo" aria-labelledby="vit-cat-titulo">
        <div class="encabezado-lista">
          <h2 id="vit-cat-titulo">Piezas disponibles</h2>
          <span id="vit-contador" class="contador"></span>
        </div>
        <div class="barra-busqueda">
          <input id="vit-buscar" type="search" autocomplete="off"
                 placeholder="Buscar pieza por nombre, descripción o material (ej. Plata 925)..." class="campo">
        </div>
        <div id="vit-lista" class="vitrina-grid"></div>
      </section>
    `;

    const visor = document.getElementById("visor-joya-canvas");
    if (visor && window.UI && window.UI.montarJoyaEnCanvas) {
      window.UI.montarJoyaEnCanvas(visor, { mini: false, tema: "aqua" });
    }

    function activarCapituloLookbook(indice) {
      if (indice === capituloActivo || !CAPITULOS_LOOKBOOK[indice]) return;
      capituloActivo = indice;
      const cap = CAPITULOS_LOOKBOOK[indice];

      contenedor.querySelectorAll("[data-lookbook-img]").forEach((img, idx) => {
        img.classList.toggle("activa", idx === indice);
      });
      contenedor.querySelectorAll("[data-lookbook-paso]").forEach((paso, idx) => {
        paso.classList.toggle("activo", idx === indice);
      });

      const tagNum = contenedor.querySelector("#lb-tag-num");
      const tagTitulo = contenedor.querySelector("#lb-tag-titulo");
      if (tagNum) tagNum.textContent = cap.num;
      if (tagTitulo) tagTitulo.textContent = cap.titulo;
      reaccionar("rotar", { tema: TEMA_POR_TIPO[cap.tipo] || "aqua" });
    }

    // Motor suave de movimiento Parallax al bajar con el ratón
    let tickingScroll = false;
    function actualizarParallaxAlBajar() {
      tickingScroll = false;
      if (mi !== vistaActiva) return;

      const hero = document.getElementById("pandora-hero");
      const heroBg = document.getElementById("pandora-hero-bg");
      if (hero && heroBg) {
        const rect = hero.getBoundingClientRect();
        const desplazamiento = Math.max(-180, Math.min(180, -rect.top * 0.34));
        heroBg.style.transform = "translate3d(0, " + desplazamiento.toFixed(1) + "px, 0) scale(1.08)";
      }

      // Detectar qué capítulo del lookbook está en el centro de la pantalla al hacer scroll
      const pasos = contenedor.querySelectorAll("[data-lookbook-paso]");
      const centroPantalla = window.innerHeight * 0.48;
      let mejorIdx = capituloActivo;
      let menorDistancia = Infinity;

      pasos.forEach((paso, idx) => {
        const r = paso.getBoundingClientRect();
        if (r.bottom > 80 && r.top < window.innerHeight - 80) {
          const centroPaso = r.top + r.height * 0.5;
          const dist = Math.abs(centroPaso - centroPantalla);
          if (dist < menorDistancia) {
            menorDistancia = dist;
            mejorIdx = idx;
          }
        }
      });

      if (mejorIdx !== capituloActivo) {
        activarCapituloLookbook(mejorIdx);
      }

      // Parallax vertical sutil en la fotografía sticky activa
      const fotoActiva = contenedor.querySelector(".lookbook-foto.activa");
      const lookbook = document.getElementById("pandora-lookbook");
      if (fotoActiva && lookbook) {
        const rl = lookbook.getBoundingClientRect();
        const progreso = Math.max(-1, Math.min(1, rl.top / window.innerHeight));
        fotoActiva.style.transform = "translate3d(0, " + (progreso * 22).toFixed(1) + "px, 0) scale(1.04)";
      }
    }

    function alHacerScroll() {
      if (!tickingScroll) {
        tickingScroll = true;
        requestAnimationFrame(actualizarParallaxAlBajar);
      }
    }

    window.addEventListener("scroll", alHacerScroll, { passive: true });
    actualizarParallaxAlBajar();

    function pintarFiltros() {
      const opciones = [{ valor: "", etiqueta: "Todas las piezas" }].concat(
        tipos.map((t) => ({ valor: t, etiqueta: ETIQUETA_FILTRO[t] || t }))
      );
      contenedor.querySelector("#vit-filtros").innerHTML = opciones
        .map(
          (o) =>
            '<button type="button" class="boton boton-chico" data-vit-tipo="' + escapar(o.valor) + '"' +
            ' aria-pressed="' + (o.valor === filtroActual) + '">' + escapar(o.etiqueta) + "</button>"
        )
        .join("");
    }

    function pintarProductos() {
      const lista = contenedor.querySelector("#vit-lista");
      const contador = contenedor.querySelector("#vit-contador");

      const porTipo =
        filtroActual === "" ? productosCache : window.Logica.filtrarProductosPorTipo(productosCache, filtroActual);
      const q = normalizarBusqueda(terminoBusqueda);
      const visibles = (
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

      contador.textContent = visibles.length === 1 ? "1 pieza" : visibles.length + " piezas";

      if (visibles.length === 0) {
        lista.innerHTML =
          '<p class="vacio">' +
          (productosCache.length === 0
            ? "Estamos preparando nuevas piezas para la colección. Contáctanos por WhatsApp."
            : "No encontramos piezas con ese filtro o búsqueda.") +
          "</p>";
        return;
      }

      lista.innerHTML = visibles
        .map((pr) => {
          const foto = FOTOS_JOYERIA[pr.tipoAccesorio] || FOTOS_JOYERIA.General;
          const mensaje = [
            "Hola Movika Accesorios, me interesa cotizar esta pieza del catálogo:",
            "",
            "• *Pieza:* " + pr.nombrePieza,
            "• *Categoría:* " + pr.tipoAccesorio,
            "• *Precio de referencia:* " + formatoPesos.format(pr.precio),
            pr.materialPersonalizable ? "• *Material:* " + pr.materialPersonalizable : "",
            "",
            "¿Tienen disponibilidad o tiempos de entrega?",
          ]
            .filter(Boolean)
            .join("\n");

          const urlWa = "https://wa.me/" + WHATSAPP_VITRINA + "?text=" + encodeURIComponent(mensaje);

          return `
            <article class="joya-card">
              <div class="joya-media">
                <img src="${escapar(foto)}" alt="${escapar(pr.nombrePieza)}" loading="lazy">
              </div>
              <div class="joya-cuerpo">
                <div>
                  <div class="joya-top">
                    <span class="joya-tipo">${escapar(pr.tipoAccesorio)}</span>
                    ${pr.materialPersonalizable ? '<span class="joya-material">' + escapar(pr.materialPersonalizable) + "</span>" : ""}
                  </div>
                  <h3 class="joya-nombre">${escapar(pr.nombrePieza)}</h3>
                  ${pr.descripcion ? '<p class="joya-desc">' + escapar(pr.descripcion) + "</p>" : ""}
                </div>
                <div class="joya-pie">
                  <span class="joya-precio">${escapar(formatoPesos.format(pr.precio))}</span>
                  <a class="boton boton-chico" data-cotizar="1" href="${urlWa}" target="_blank" rel="noopener">
                    Cotizar por WhatsApp
                  </a>
                </div>
              </div>
            </article>`;
        })
        .join("");
    }

    function seleccionarCategoriaVitrina(tipo, desplazarse) {
      filtroActual = tipo;
      reaccionar("rotar", { tema: TEMA_POR_TIPO[filtroActual] || "aqua" });
      pintarFiltros();
      pintarProductos();
      if (desplazarse) {
        const secCatalogo = document.getElementById("vit-catalogo");
        if (secCatalogo) secCatalogo.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    contenedor.querySelector("#vit-filtros").addEventListener("click", function (evento) {
      const btn = evento.target.closest("button[data-vit-tipo]");
      if (!btn) return;
      seleccionarCategoriaVitrina(btn.getAttribute("data-vit-tipo"), true);
    });

    contenedor.querySelector("#pandora-lookbook").addEventListener("click", function (evento) {
      const btnVer = evento.target.closest("#lb-btn-ver");
      if (btnVer) {
        const cap = CAPITULOS_LOOKBOOK[capituloActivo];
        seleccionarCategoriaVitrina(cap ? cap.tipo : "", true);
        return;
      }
      const paso = evento.target.closest("[data-lookbook-paso]");
      if (paso) {
        const idx = Number(paso.getAttribute("data-lookbook-paso"));
        activarCapituloLookbook(idx);
        seleccionarCategoriaVitrina(paso.getAttribute("data-tipo") || "", true);
      }
    });

    contenedor.querySelector("#vit-buscar").addEventListener("input", function (evento) {
      terminoBusqueda = evento.target.value;
      pintarProductos();
    });

    contenedor.querySelector("#vit-lista").addEventListener("click", function (evento) {
      if (evento.target.closest("a[data-cotizar]")) {
        reaccionar("celebrar");
      }
    });

    pintarFiltros();

    try {
      productosCache = await window.Datos.obtenerProductos();
      if (mi !== vistaActiva) return;
      pintarProductos();
    } catch (error) {
      if (mi !== vistaActiva) return;
      contenedor.querySelector("#vit-lista").innerHTML =
        '<p class="mensaje mensaje-error" role="alert">' + escapar(mensajeDeError(error)) + "</p>";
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
  // PANTALLA: CATÁLOGO DE ACCESORIOS (Tarea 5 · RF2)
  // ==================================================================

  const ETIQUETA_FILTRO = { Anillo: "Anillos", Aretes: "Aretes", Collar: "Collares", Pulsera: "Pulseras" };

  const formatoPesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

  async function mostrarCatalogo(contenedor) {
    const mi = ++vistaActiva;
    const tipos = window.Logica.TIPOS_ACCESORIO;
    let filtroActual = "";
    let terminoBusqueda = "";
    let editandoId = null;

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
    const mostrarMensaje = crearMensajero(
      contenedor.querySelector("#cat-error"),
      contenedor.querySelector("#cat-exito")
    );

    function salirModoEdicion() {
      editandoId = null;
      form.reset();
      contenedor.querySelector("#cat-titulo").textContent = "Registrar pieza";
      contenedor.querySelector("#cat-btn-guardar").textContent = "Guardar pieza";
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
        .map(
          (pr) => `
          <article class="ficha">
          <h3>${escapar(pr.nombrePieza)}</h3>
          <p class="precio">${escapar(formatoPesos.format(pr.precio))}</p>
          <p class="datos"><span class="dato">${escapar(pr.tipoAccesorio)}</span></p>
          ${pr.descripcion ? "<p>" + escapar(pr.descripcion) + "</p>" : ""}
          ${pr.materialPersonalizable ? "<p>Material personalizable: " + escapar(pr.materialPersonalizable) + "</p>" : ""}
          <div class="acciones">
            <button type="button" class="boton boton-chico" data-editar-producto="${pr.idProducto}">Editar</button>
            <button type="button" class="boton boton-chico" data-eliminar-producto="${pr.idProducto}">Eliminar</button>
          </div>
          </article>`
        )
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
        form.querySelector("#cat-nombre").value = pieza.nombrePieza;
        form.querySelector("#cat-tipo").value = pieza.tipoAccesorio;
        form.querySelector("#cat-precio").value = pieza.precio;
        form.querySelector("#cat-descripcion").value = pieza.descripcion || "";
        form.querySelector("#cat-material").value = pieza.materialPersonalizable || "";

        contenedor.querySelector("#cat-titulo").textContent = "Editar pieza #" + id;
        contenedor.querySelector("#cat-btn-guardar").textContent = "Actualizar pieza";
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
      bloquearEnvio(form, true);
      try {
        if (eraEdicion) {
          await window.Datos.actualizarProducto({
            ...producto,
            idProducto: editandoId,
            precio: Number(producto.precio),
          });
        } else {
          await window.Datos.guardarProducto({ ...producto, precio: Number(producto.precio) });
        }
      } catch (error) {
        bloquearEnvio(form, false);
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