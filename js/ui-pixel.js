(function (global) {
  "use strict";

  const ICONOS = {
    inicio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    clientes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    catalogo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>',
    pedido: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>',
    pedidos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    metricas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
    alerta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  };

  const secciones = [
    { clave: "clientes", titulo: "Clientes", codigo: "01", detalle: "Directorio, tallas y metales" },
    { clave: "catalogo", titulo: "Catálogo", codigo: "02", detalle: "Piezas, precios y materiales" },
    { clave: "pedido", titulo: "Nuevo pedido", codigo: "03", detalle: "Armar orden y entrega" },
    { clave: "pedidos", titulo: "Pedidos", codigo: "04", detalle: "Estados y fechas límite" },
    { clave: "metricas", titulo: "Métricas", codigo: "05", detalle: "Ingresos y piezas top" },
  ];

  const vistas = {};
  const menu = document.getElementById("menu");
  const contenido = document.getElementById("contenido");
  const sidebar = document.getElementById("barra-lateral");
  const btnMenuMovil = document.getElementById("btn-menu-movil");

  if (btnMenuMovil && sidebar) {
    btnMenuMovil.addEventListener("click", function () {
      sidebar.classList.toggle("abierta");
    });
  }

  function cerrarSidebarMovil() {
    if (sidebar) sidebar.classList.remove("abierta");
  }

  // ------------------------------------------------------------------
  // Motor 3D de Alta Joyería: Diamante Talla Brillante Facetado
  // ------------------------------------------------------------------
  const PALETAS_GEMA = {
    aqua: { base: [10, 186, 181], luz: [215, 252, 250], borde: "rgba(255,255,255,0.72)", aura: "rgba(10,186,181,0.18)" },
    oro: { base: [204, 164, 92], luz: [255, 248, 225], borde: "rgba(255,250,235,0.78)", aura: "rgba(204,164,92,0.20)" },
    rosa: { base: [216, 152, 138], luz: [255, 240, 236], borde: "rgba(255,245,242,0.75)", aura: "rgba(216,152,138,0.20)" },
    plata: { base: [148, 163, 184], luz: [248, 250, 252], borde: "rgba(255,255,255,0.85)", aura: "rgba(148,163,184,0.18)" },
    alerta: { base: [225, 29, 72], luz: [255, 228, 230], borde: "rgba(255,255,255,0.7)", aura: "rgba(225,29,72,0.18)" },
  };

  function crearInstanciaJoya3D(canvas, opciones) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext("2d");
    const opts = opciones || {};
    const esMini = !!opts.mini;

    let paletaActual = PALETAS_GEMA[opts.tema || "aqua"] || PALETAS_GEMA.aqua;
    let ancho = 0;
    let alto = 0;
    let anguloY = 0.4;
    let anguloX = 0.28;
    let velExtraY = 0;
    let sacudida = 0;
    let pulsoDestello = 0;
    let arrastrando = false;
    let ultimoX = 0;
    let ultimoY = 0;
    let activo = true;

    // Geometría de Diamante Talla Brillante (Mesa octogonal + Corona + Filetín + Pabellón)
    const LADOS = 8;
    const vertices = [];
    const rMesa = 0.48;
    const yMesa = -0.52;
    const rFiletin = 1.0;
    const yFiletin = -0.14;
    const yCulet = 1.02;

    // 0: centro mesa
    vertices.push({ x: 0, y: yMesa, z: 0 });
    // 1..8: corona superior
    for (let i = 0; i < LADOS; i++) {
      const a = (i / LADOS) * Math.PI * 2;
      vertices.push({ x: Math.cos(a) * rMesa, y: yMesa, z: Math.sin(a) * rMesa });
    }
    // 9..16: filetín (girdle)
    for (let i = 0; i < LADOS; i++) {
      const a = ((i + 0.5) / LADOS) * Math.PI * 2;
      vertices.push({ x: Math.cos(a) * rFiletin, y: yFiletin, z: Math.sin(a) * rFiletin });
    }
    // 17: punta inferior (culet)
    vertices.push({ x: 0, y: yCulet, z: 0 });

    const caras = [];
    for (let i = 0; i < LADOS; i++) {
      const sig = (i + 1) % LADOS;
      const c1 = 1 + i;
      const c2 = 1 + sig;
      const g1 = 9 + i;
      const g2 = 9 + sig;
      // Faceta de mesa
      caras.push([0, c1, c2]);
      // Facetas de corona
      caras.push([c1, g1, c2]);
      caras.push([c2, g1, g2]);
      // Facetas de pabellón
      caras.push([g1, 17, g2]);
    }

    const destellos = Array.from({ length: esMini ? 6 : 16 }, function (_, idx) {
      const a = (idx / (esMini ? 6 : 16)) * Math.PI * 2;
      return {
        angulo: a,
        radio: 1.28 + (idx % 3) * 0.16,
        y: ((idx % 5) - 2) * 0.25,
        tam: esMini ? 1.5 : 2.2,
      };
    });

    function ajustarTamano() {
      const rect = canvas.getBoundingClientRect();
      ancho = Math.max(rect.width || canvas.width || 52, 40);
      alto = Math.max(rect.height || canvas.height || 52, 40);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    ajustarTamano();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(ajustarTamano).observe(canvas);
    } else {
      window.addEventListener("resize", ajustarTamano);
    }

    canvas.addEventListener("pointerdown", function (e) {
      arrastrando = true;
      ultimoX = e.clientX;
      ultimoY = e.clientY;
    });
    window.addEventListener("pointermove", function (e) {
      if (!arrastrando) return;
      const dx = e.clientX - ultimoX;
      const dy = e.clientY - ultimoY;
      ultimoX = e.clientX;
      ultimoY = e.clientY;
      anguloY += dx * 0.015;
      anguloX = Math.max(-0.85, Math.min(0.85, anguloX + dy * 0.012));
    });
    window.addEventListener("pointerup", function () {
      arrastrando = false;
    });
    canvas.addEventListener("click", function () {
      reaccionar("celebrar");
    });

    function rotarPunto(p, cosY, sinY, cosX, sinX) {
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.z * cosY + p.x * sinY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;
      return { x: x1, y: y2, z: z2 };
    }

    function dibujarEstrella(cx, cy, r, alpha) {
      if (alpha <= 0.05) return;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, " + alpha.toFixed(2) + ")";
      ctx.lineWidth = esMini ? 1 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();
      ctx.restore();
    }

    function cuadro() {
      if (!activo || !document.body.contains(canvas)) return;
      ctx.clearRect(0, 0, ancho, alto);

      if (!arrastrando) {
        anguloY += 0.008 + velExtraY;
      }
      velExtraY *= 0.92;
      pulsoDestello *= 0.93;
      sacudida *= 0.85;

      const offsetSacudida = Math.sin(sacudida * 28) * sacudida * 9;
      const cx = ancho * 0.5 + offsetSacudida;
      const cy = alto * 0.52;
      const escalaBase = Math.min(ancho, alto) * (esMini ? 0.36 : 0.34) * (1 + pulsoDestello * 0.08);

      // Aura suave detrás de la joya
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, escalaBase * 1.45);
      grad.addColorStop(0, paletaActual.aura);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, escalaBase * 1.45, 0, Math.PI * 2);
      ctx.fill();

      const cosY = Math.cos(anguloY);
      const sinY = Math.sin(anguloY);
      const cosX = Math.cos(anguloX);
      const sinX = Math.sin(anguloX);

      const rotados = vertices.map((v) => rotarPunto(v, cosY, sinY, cosX, sinX));
      const proyectados = rotados.map((p) => {
        const persp = 3.4 / (3.4 + p.z);
        return {
          sx: cx + p.x * escalaBase * persp,
          sy: cy + p.y * escalaBase * persp,
          z: p.z,
        };
      });

      // Ordenar caras de atrás hacia adelante
      const carasOrdenadas = caras
        .map((indices) => {
          const p0 = rotados[indices[0]];
          const p1 = rotados[indices[1]];
          const p2 = rotados[indices[2]];
          const ux = p1.x - p0.x, uy = p1.y - p0.y, uz = p1.z - p0.z;
          const vx = p2.x - p0.x, vy = p2.y - p0.y, vz = p2.z - p0.z;
          const nx = uy * vz - uz * vy;
          const ny = uz * vx - ux * vz;
          const nz = ux * vy - uy * vx;
          const len = Math.hypot(nx, ny, nz) || 1;
          const luz = (nx / len) * 0.35 + (ny / len) * -0.65 + (nz / len) * 0.67;
          const zProm = (p0.z + p1.z + p2.z) / 3;
          return { indices, luz, zProm };
        })
        .sort((a, b) => b.zProm - a.zProm);

      carasOrdenadas.forEach((c) => {
        const factor = Math.max(0, Math.min(1, (c.luz + 0.8) / 1.7 + pulsoDestello * 0.25));
        const r = Math.round(paletaActual.base[0] + (paletaActual.luz[0] - paletaActual.base[0]) * factor);
        const g = Math.round(paletaActual.base[1] + (paletaActual.luz[1] - paletaActual.base[1]) * factor);
        const b = Math.round(paletaActual.base[2] + (paletaActual.luz[2] - paletaActual.base[2]) * factor);

        const a = proyectados[c.indices[0]];
        const bPt = proyectados[c.indices[1]];
        const d = proyectados[c.indices[2]];

        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(bPt.sx, bPt.sy);
        ctx.lineTo(d.sx, d.sy);
        ctx.closePath();

        ctx.fillStyle = "rgba(" + r + "," + g + "," + b + ",0.84)";
        ctx.fill();
        ctx.lineWidth = esMini ? 0.65 : 0.9;
        ctx.strokeStyle = paletaActual.borde;
        ctx.stroke();
      });

      // Destellos orbitales finos
      destellos.forEach((st, i) => {
        const a = st.angulo + anguloY * 0.7;
        const px = cx + Math.cos(a) * escalaBase * st.radio;
        const py = cy + st.y * escalaBase + Math.sin(a * 2 + i) * 5;
        const brillo = 0.35 + Math.max(0, Math.sin(anguloY * 2 + i)) * 0.6 + pulsoDestello * 0.4;
        dibujarEstrella(px, py, st.tam + pulsoDestello * 3, Math.min(1, brillo));
      });

      requestAnimationFrame(cuadro);
    }

    function reaccionar(tipo, detalle) {
      const info = detalle || {};
      if (info.tema && PALETAS_GEMA[info.tema]) {
        paletaActual = PALETAS_GEMA[info.tema];
      }
      if (tipo === "celebrar") {
        velExtraY = 0.24;
        pulsoDestello = 1;
      } else if (tipo === "rotar") {
        velExtraY = 0.14;
        pulsoDestello = 0.45;
      } else if (tipo === "alerta") {
        sacudida = 1;
        const anterior = paletaActual;
        paletaActual = PALETAS_GEMA.alerta;
        setTimeout(function () {
          paletaActual = anterior;
        }, 700);
      }
    }

    requestAnimationFrame(cuadro);
    return { reaccionar };
  }

  const instancias3D = [];

  function montarJoyaEnCanvas(canvas, opciones) {
    if (!canvas || canvas.dataset.joyaLista) return;
    canvas.dataset.joyaLista = "1";
    const inst = crearInstanciaJoya3D(canvas, opciones);
    if (inst) instancias3D.push(inst);
  }

  function reaccionar3D(tipo, detalle) {
    for (let i = instancias3D.length - 1; i >= 0; i--) {
      instancias3D[i].reaccionar(tipo, detalle);
    }
  }

  // Montar emblema permanente de la barra lateral
  const emblemaCanvas = document.getElementById("emblema-3d");
  if (emblemaCanvas) {
    montarJoyaEnCanvas(emblemaCanvas, { mini: true, tema: "aqua" });
  }

  // ------------------------------------------------------------------
  // Animaciones escalonadas de aparición
  // ------------------------------------------------------------------
  function animarElementos(raiz) {
    const objetivos = raiz.querySelectorAll(".panel, .ficha, .linea, .tarjeta-metrica, .acceso-directo, .joya-card");
    objetivos.forEach(function (el, idx) {
      if (el.dataset.animado) return;
      el.dataset.animado = "1";
      el.style.animationDelay = Math.min(idx * 45, 360) + "ms";
      el.classList.add("animar-entrada");
    });
  }

  if (contenido && typeof MutationObserver !== "undefined") {
    const observador = new MutationObserver(function () {
      animarElementos(contenido);
      const visor = document.getElementById("visor-joya-canvas");
      if (visor) montarJoyaEnCanvas(visor, { mini: false, tema: "aqua" });
    });
    observador.observe(contenido, { childList: true, subtree: true });
  }

  function marcarActivo(clave) {
    menu.querySelectorAll("button").forEach(function (b) {
      if (b.dataset.clave === clave) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
  }

  async function cargarResumenInicio() {
    const contMetricas = document.getElementById("inicio-metricas");
    if (!contMetricas || !global.Datos || !global.Logica) return;

    try {
      const [clientes, productos, pedidos] = await Promise.all([
        global.Datos.obtenerClientes(),
        global.Datos.obtenerProductos(),
        global.Datos.obtenerPedidos(),
      ]);

      const hoy = global.Logica.fechaDeHoy();
      const activos = pedidos.filter((p) => p.estado === "Pendiente" || p.estado === "En proceso");
      const atrasados = activos.filter((p) => global.Logica.esAtrasado(p, hoy));

      const tarjetas = [
        {
          codigo: "CARTERA",
          valor: clientes.length,
          pie: clientes.length === 1 ? "Cliente registrado" : "Clientes registrados",
          icono: ICONOS.clientes,
          alerta: false,
          ir: "clientes",
        },
        {
          codigo: "COLECCIÓN",
          valor: productos.length,
          pie: productos.length === 1 ? "Pieza en catálogo" : "Piezas en catálogo",
          icono: ICONOS.catalogo,
          alerta: false,
          ir: "catalogo",
        },
        {
          codigo: "EN CURSO",
          valor: activos.length,
          pie: activos.length === 1 ? "Pedido activo" : "Pedidos activos",
          icono: ICONOS.pedidos,
          alerta: false,
          ir: "pedidos",
        },
        {
          codigo: "ENTREGAS",
          valor: atrasados.length,
          pie: atrasados.length > 0 ? "Requieren atención" : "Todas a tiempo",
          icono: ICONOS.alerta,
          alerta: atrasados.length > 0,
          ir: "pedidos",
        },
      ];

      contMetricas.innerHTML = tarjetas
        .map(
          (t) => `
        <button type="button" class="tarjeta-metrica ${t.alerta ? "metrica-alerta" : ""}" data-ir="${t.ir}">
          <div class="metrica-top">
            <span class="metrica-etiqueta">${t.codigo}</span>
            <span class="metrica-icono">${t.icono}</span>
          </div>
          <strong class="metrica-valor">${String(t.valor).padStart(2, "0")}</strong>
          <span class="metrica-pie">${t.pie}</span>
        </button>`
        )
        .join("");

      contMetricas.querySelectorAll("[data-ir]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          mostrar(btn.getAttribute("data-ir"));
        });
      });

      animarElementos(contMetricas);
    } catch (e) {
      contMetricas.innerHTML = "";
    }
  }

  function mostrarInicio() {
    marcarActivo("inicio");
    cerrarSidebarMovil();
    reaccionar3D("rotar", { tema: "aqua" });

    contenido.innerHTML = `
      <div class="hud-inicio">
        <section class="escaparate-hero" aria-label="Bienvenida Atelier Movika">
          <div class="escaparate-texto">
            <span class="eyebrow"><span class="pulso-aqua"></span> ATELIER MOVIKA · EDICIÓN DIGITAL</span>
            <h2 class="escaparate-titulo">Alta joyería con precisión artesanal.</h2>
            <p class="escaparate-desc">
              Gestiona tu colección, personalizaciones, entregas y comprobantes desde un espacio limpio y sincronizado.
            </p>
            <div class="escaparate-controles">
              <button type="button" class="boton" data-ir="pedido">+ Nuevo pedido</button>
              <a href="?vitrina" target="_blank" rel="noopener" class="boton boton-chico">Abrir vitrina para clientes &nearr;</a>
            </div>
          </div>

          <div class="visor-joya-marco">
            <canvas id="visor-joya-canvas" aria-label="Gema 3D interactiva"></canvas>
            <span class="visor-pie-nota">Arrastra o pulsa la gema para girar</span>
          </div>
        </section>

        <section id="inicio-metricas" class="grid-metricas" aria-label="Resumen operativo"></section>

        <section class="grid-accesos-inicio" aria-label="Accesos directos">
          ${secciones
            .map(
              (s) => `
            <button type="button" class="acceso-directo" data-ir="${s.clave}">
              <div class="acceso-izq">
                <span class="acceso-icono">${ICONOS[s.clave]}</span>
                <div>
                  <strong class="acceso-titulo">${s.titulo}</strong>
                  <span class="acceso-detalle">${s.detalle}</span>
                </div>
              </div>
              <span class="acceso-flecha" aria-hidden="true">&nearr;</span>
            </button>`
            )
            .join("")}
        </section>
      </div>
    `;

    const visor = document.getElementById("visor-joya-canvas");
    if (visor) montarJoyaEnCanvas(visor, { mini: false, tema: "aqua" });

    contenido.querySelectorAll("button[data-ir]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        mostrar(btn.getAttribute("data-ir"));
      });
    });

    animarElementos(contenido);
    cargarResumenInicio();
  }

  function mostrar(clave) {
    if (clave === "inicio") {
      mostrarInicio();
      return;
    }
    const seccion = secciones.find(function (s) {
      return s.clave === clave;
    });
    if (!seccion) {
      mostrarInicio();
      return;
    }
    marcarActivo(clave);
    cerrarSidebarMovil();
    const temasPorVista = { clientes: "plata", catalogo: "aqua", pedido: "oro", pedidos: "rosa", metricas: "oro" };
    reaccionar3D("rotar", { tema: temasPorVista[clave] || "aqua" });

    contenido.innerHTML = "";
    if (vistas[clave]) {
      vistas[clave](contenido);
      animarElementos(contenido);
    }
  }

  function registrarVista(clave, dibujar) {
    vistas[clave] = dibujar;
  }

  const itemsMenu = [{ clave: "inicio", titulo: "Inicio", codigo: "00" }].concat(secciones);
  itemsMenu.forEach(function (s) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton";
    boton.dataset.clave = s.clave;
    boton.innerHTML =
      '<span class="nav-icono">' + (ICONOS[s.clave] || "") + "</span>" +
      '<span class="nav-texto">' + s.titulo + "</span>" +
      '<span class="nav-num">' + s.codigo + "</span>";
    boton.addEventListener("click", function () {
      mostrar(s.clave);
    });
    menu.appendChild(boton);
  });

  const tituloEl = document.querySelector(".titulo");
  if (tituloEl) {
    tituloEl.addEventListener("click", mostrarInicio);
  }

  global.UI = {
    mostrar,
    mostrarInicio,
    registrarVista,
    cargarResumenInicio,
    reaccionar3D,
    montarJoyaEnCanvas,
  };

  if (!global.Datos || !global.Datos.esNube) {
    mostrarInicio();
  }
})(typeof window !== "undefined" ? window : globalThis);