(function (global) {
  "use strict";

  const ICONOS = {
    inicio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    clientes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    catalogo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>',
    pedido: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>',
    pedidos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    alerta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  };

  const secciones = [
    { clave: "clientes", titulo: "Clientes", codigo: "01", detalle: "Directorio, tallas y metales" },
    { clave: "catalogo", titulo: "Catálogo", codigo: "02", detalle: "Piezas, precios y materiales" },
    { clave: "pedido", titulo: "Nuevo pedido", codigo: "03", detalle: "Armar orden y entrega" },
    { clave: "pedidos", titulo: "Pedidos", codigo: "04", detalle: "Estados y fechas límite" },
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
  // Escena interactiva 3D: Núcleo Diamante + Anillo Orbital de Partículas
  // ------------------------------------------------------------------
  (function iniciarEscena3D() {
    const canvas = document.getElementById("bg-3d");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ancho = 0;
    let alto = 0;
    let dpr = 1;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    function redimensionar() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth;
      alto = window.innerHeight;
      canvas.width = ancho * dpr;
      canvas.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    redimensionar();
    window.addEventListener("resize", redimensionar);

    window.addEventListener("pointermove", function (e) {
      targetX = (e.clientX / Math.max(ancho, 1) - 0.5) * 1.6;
      targetY = (e.clientY / Math.max(alto, 1) - 0.5) * 1.6;
    });

    // Partículas del anillo orbital
    const particulas = [];
    const totalAnillo = 150;
    for (let i = 0; i < totalAnillo; i++) {
      const u = (i / totalAnillo) * Math.PI * 2;
      const v = (((i * 7) % totalAnillo) / totalAnillo) * Math.PI * 2;
      const R = 225;
      const r = 64 + Math.sin(u * 3) * 18;
      particulas.push({
        x: (R + r * Math.cos(v)) * Math.cos(u),
        y: r * Math.sin(v) * 1.3,
        z: (R + r * Math.cos(v)) * Math.sin(u),
        size: i % 4 === 0 ? 2.5 : 1.5,
        cyan: i % 3 !== 0,
      });
    }

    // Polvo estelar alrededor
    for (let j = 0; j < 75; j++) {
      particulas.push({
        x: (Math.random() - 0.5) * 860,
        y: (Math.random() - 0.5) * 580,
        z: (Math.random() - 0.5) * 580,
        size: Math.random() * 1.8 + 0.7,
        cyan: Math.random() > 0.35,
      });
    }

    // Vértices de un diamante / octaedro central en wireframe
    const verticesGema = [
      { x: 0, y: -115, z: 0 },     // 0: cúspide superior
      { x: 0, y: 125, z: 0 },      // 1: punta inferior
      { x: 92, y: -18, z: 0 },     // 2..7: corona hexagonal
      { x: 46, y: -18, z: 80 },
      { x: -46, y: -18, z: 80 },
      { x: -92, y: -18, z: 0 },
      { x: -46, y: -18, z: -80 },
      { x: 46, y: -18, z: -80 },
    ];

    const aristasGema = [
      [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
      [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7],
      [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 2],
    ];

    let anguloY = 0;
    let anguloX = 0.34;

    function proyectar(p, cosY, sinY, cosX, sinX, centroX, centroY) {
      const fov = 500;
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.z * cosY + p.x * sinY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;
      const escala = fov / (fov + z2 + 360);
      return {
        sx: centroX + x1 * escala,
        sy: centroY + y2 * escala,
        escala,
        z: z2,
      };
    }

    function dibujar() {
      ctx.clearRect(0, 0, ancho, alto);

      mouseX += (targetX - mouseX) * 0.055;
      mouseY += (targetY - mouseY) * 0.055;

      if (!reduceMotion) {
        anguloY += 0.0036;
      }

      // Centra la escultura en el área abierta (compensando la barra lateral en escritorio)
      const offsetSidebar = ancho > 920 ? 130 : 0;
      const centroX = ancho * 0.5 + offsetSidebar;
      const centroY = alto * 0.54;

      const rotY = anguloY + mouseX * 0.75;
      const rotX = anguloX + mouseY * 0.5;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Halo sutil detrás de la gema
      const grad = ctx.createRadialGradient(centroX, centroY, 10, centroX, centroY, 240);
      grad.addColorStop(0, "rgba(0, 170, 233, 0.14)");
      grad.addColorStop(1, "rgba(0, 170, 233, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(centroX, centroY, 240, 0, Math.PI * 2);
      ctx.fill();

      // Dibuja el diamante central (rotación inversa sutil)
      const gemaProy = verticesGema.map((v) =>
        proyectar(v, Math.cos(-rotY * 0.8), Math.sin(-rotY * 0.8), cosX, sinX, centroX, centroY)
      );

      ctx.lineWidth = 1.1;
      ctx.strokeStyle = "rgba(0, 170, 233, 0.34)";
      aristasGema.forEach(function (par) {
        const a = gemaProy[par[0]];
        const b = gemaProy[par[1]];
        if (!a || !b || a.escala <= 0 || b.escala <= 0) return;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });

      gemaProy.forEach(function (pt) {
        if (pt.escala <= 0) return;
        ctx.fillStyle = "rgba(180, 238, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 2.4 * pt.escala, 0, Math.PI * 2);
        ctx.fill();
      });

      // Proyecta partículas orbitales
      const proyectadas = [];
      for (let i = 0; i < particulas.length; i++) {
        const p = particulas[i];
        const pt = proyectar(p, cosY, sinY, cosX, sinX, centroX, centroY);
        if (pt.escala > 0) {
          proyectadas.push({ ...pt, size: p.size, cyan: p.cyan });
        }
      }

      // Líneas de constelación
      ctx.lineWidth = 0.7;
      for (let i = 0; i < proyectadas.length; i += 2) {
        const a = proyectadas[i];
        for (let j = i + 1; j < Math.min(i + 10, proyectadas.length); j++) {
          const b = proyectadas[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dist = dx * dx + dy * dy;
          if (dist < 4600) {
            const alpha = (1 - dist / 4600) * 0.24 * Math.min(a.escala, 1.2);
            ctx.strokeStyle = "rgba(0, 170, 233, " + alpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Nodos de partículas
      for (let i = 0; i < proyectadas.length; i++) {
        const pt = proyectadas[i];
        const radio = Math.max(0.75, pt.size * pt.escala);
        const alpha = Math.min(0.95, Math.max(0.2, pt.escala * 0.8));
        ctx.fillStyle = pt.cyan
          ? "rgba(0, 170, 233, " + alpha.toFixed(3) + ")"
          : "rgba(244, 245, 247, " + (alpha * 0.8).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, radio, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        requestAnimationFrame(dibujar);
      }
    }

    dibujar();
  })();

  // ------------------------------------------------------------------
  // Animaciones escalonadas
  // ------------------------------------------------------------------
  function animarElementos(raiz) {
    const objetivos = raiz.querySelectorAll(".panel, .ficha, .linea, .tarjeta-metrica, .acceso-directo");
    objetivos.forEach(function (el, idx) {
      if (el.dataset.animado) return;
      el.dataset.animado = "1";
      el.style.animationDelay = Math.min(idx * 40, 320) + "ms";
      el.classList.add("animar-entrada");
    });
  }

  if (contenido && typeof MutationObserver !== "undefined") {
    const observador = new MutationObserver(function () {
      animarElementos(contenido);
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
          codigo: "SYS.01 // CLIENTES",
          valor: clientes.length,
          pie: clientes.length === 1 ? "Cliente en cartera" : "Clientes en cartera",
          icono: ICONOS.clientes,
          alerta: false,
          ir: "clientes",
        },
        {
          codigo: "SYS.02 // CATÁLOGO",
          valor: productos.length,
          pie: productos.length === 1 ? "Pieza registrada" : "Piezas disponibles",
          icono: ICONOS.catalogo,
          alerta: false,
          ir: "catalogo",
        },
        {
          codigo: "SYS.03 // ÓRDENES",
          valor: activos.length,
          pie: activos.length === 1 ? "Pedido en curso" : "Pedidos en curso",
          icono: ICONOS.pedidos,
          alerta: false,
          ir: "pedidos",
        },
        {
          codigo: "SYS.04 // ALERTA",
          valor: atrasados.length,
          pie: atrasados.length > 0 ? "Requieren atención" : "Entregas al día",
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
          <span class="metrica-barra"></span>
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
    contenido.innerHTML = `
      <div class="hud-inicio">
        <section id="inicio-metricas" class="grid-metricas" aria-label="Resumen operativo"></section>

        <div class="hud-cuerpo">
          <section class="visor-3d-libre" aria-label="Escena interactiva 3D">
            <span class="visor-esquina tl"></span>
            <span class="visor-esquina tr"></span>
            <span class="visor-esquina bl"></span>
            <span class="visor-esquina br"></span>

            <div class="visor-sup">
              <span class="insignia-hero"><span class="pulso-cyan"></span> VISOR 3D INTERACTIVO</span>
              <span class="hero-coord">MOVIKA // ATELIER DIGITAL</span>
            </div>

            <div class="visor-inf">
              <h2 class="hero-titulo">Joyería en Movimiento.</h2>
              <p class="hero-descripcion">
                Mueve el cursor para explorar la estructura 3D o selecciona un módulo lateral para operar el catálogo.
              </p>
            </div>
          </section>

          <aside class="panel-lateral-derecho" aria-label="Módulos rápidos">
            <div class="dock-header">
              <span>ACCESO RÁPIDO</span>
              <span class="dock-tag">04 MÓDULOS</span>
            </div>
            <div class="lista-accesos-dock">
              ${secciones
                .map(
                  (s) => `
                <button type="button" class="acceso-directo" data-ir="${s.clave}">
                  <div class="acceso-izq">
                    <span class="acceso-icono">${ICONOS[s.clave]}</span>
                    <div>
                      <span class="acceso-codigo">// ${s.codigo}</span>
                      <strong class="acceso-titulo">${s.titulo}</strong>
                      <span class="acceso-detalle">${s.detalle}</span>
                    </div>
                  </div>
                  <span class="acceso-flecha" aria-hidden="true">&nearr;</span>
                </button>`
                )
                .join("")}
            </div>
          </aside>
        </div>
      </div>
    `;

    contenido.querySelectorAll("[data-ir]").forEach(function (btn) {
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
    contenido.innerHTML = "";
    if (vistas[clave]) {
      vistas[clave](contenido);
      animarElementos(contenido);
      return;
    }
  }

  function registrarVista(clave, dibujar) {
    vistas[clave] = dibujar;
  }

  // Botón Inicio + botones de sección en la barra lateral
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

  global.UI = { mostrar, mostrarInicio, registrarVista };
  mostrarInicio();
})(typeof window !== "undefined" ? window : globalThis);