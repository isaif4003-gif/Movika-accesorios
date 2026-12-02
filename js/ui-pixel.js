(function (global) {
  "use strict";

  const secciones = [
    { clave: "clientes", titulo: "Clientes", codigo: "01", detalle: "Directorio, tallas y metales preferidos" },
    { clave: "catalogo", titulo: "Catálogo", codigo: "02", detalle: "Piezas, precios y personalización" },
    { clave: "pedido", titulo: "Nuevo pedido", codigo: "03", detalle: "Armar orden y punto de entrega" },
    { clave: "pedidos", titulo: "Pedidos", codigo: "04", detalle: "Control de estados y entregas" },
  ];

  const vistas = {};
  const menu = document.getElementById("menu");
  const contenido = document.getElementById("contenido");

  // ------------------------------------------------------------------
  // Escena interactiva de partículas 3D (estilo Glitch 3D.02)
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
      targetX = (e.clientX / Math.max(ancho, 1) - 0.5) * 1.4;
      targetY = (e.clientY / Math.max(alto, 1) - 0.5) * 1.4;
    });

    // Genera una nube 3D con forma de anillo orbital + partículas flotantes
    const particulas = [];
    const totalAnillo = 140;
    for (let i = 0; i < totalAnillo; i++) {
      const u = (i / totalAnillo) * Math.PI * 2;
      const v = ((i * 7) % totalAnillo) / totalAnillo * Math.PI * 2;
      const R = 210;
      const r = 68 + Math.sin(u * 3) * 18;
      particulas.push({
        x: (R + r * Math.cos(v)) * Math.cos(u),
        y: r * Math.sin(v) * 1.35,
        z: (R + r * Math.cos(v)) * Math.sin(u),
        size: i % 5 === 0 ? 2.4 : 1.5,
        cyan: i % 3 !== 0,
      });
    }

    for (let j = 0; j < 65; j++) {
      particulas.push({
        x: (Math.random() - 0.5) * 760,
        y: (Math.random() - 0.5) * 520,
        z: (Math.random() - 0.5) * 520,
        size: Math.random() * 1.8 + 0.8,
        cyan: Math.random() > 0.35,
      });
    }

    let anguloY = 0;
    let anguloX = 0.38;

    function dibujar() {
      ctx.clearRect(0, 0, ancho, alto);

      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      if (!reduceMotion) {
        anguloY += 0.0032;
      }

      const rotY = anguloY + mouseX * 0.65;
      const rotX = anguloX + mouseY * 0.45;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const fov = 460;

      const proyectadas = [];

      for (let i = 0; i < particulas.length; i++) {
        const p = particulas[i];
        // Rotación Y
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        // Rotación X
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        const escala = fov / (fov + z2 + 340);
        if (escala <= 0) continue;

        const sx = ancho * 0.5 + x1 * escala;
        const sy = alto * 0.48 + y2 * escala;
        proyectadas.push({ sx, sy, escala, z: z2, size: p.size, cyan: p.cyan });
      }

      // Líneas de constelación cercanas
      ctx.lineWidth = 0.7;
      for (let i = 0; i < proyectadas.length; i += 2) {
        const a = proyectadas[i];
        for (let j = i + 1; j < Math.min(i + 10, proyectadas.length); j++) {
          const b = proyectadas[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dist = dx * dx + dy * dy;
          if (dist < 4800) {
            const alpha = (1 - dist / 4800) * 0.22 * Math.min(a.escala, 1.2);
            ctx.strokeStyle = "rgba(0, 170, 233, " + alpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Puntos 3D
      for (let i = 0; i < proyectadas.length; i++) {
        const pt = proyectadas[i];
        const radio = Math.max(0.7, pt.size * pt.escala);
        const alpha = Math.min(0.95, Math.max(0.18, pt.escala * 0.75));
        ctx.fillStyle = pt.cyan
          ? "rgba(0, 170, 233, " + alpha.toFixed(3) + ")"
          : "rgba(244, 245, 247, " + (alpha * 0.75).toFixed(3) + ")";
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
  // Animaciones escalonadas al renderizar vistas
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

      contMetricas.innerHTML = `
        <article class="tarjeta-metrica">
          <span class="metrica-etiqueta">CLIENTES // REG</span>
          <strong class="metrica-valor">${String(clientes.length).padStart(2, "0")}</strong>
        </article>
        <article class="tarjeta-metrica">
          <span class="metrica-etiqueta">CATÁLOGO // PIEZAS</span>
          <strong class="metrica-valor">${String(productos.length).padStart(2, "0")}</strong>
        </article>
        <article class="tarjeta-metrica">
          <span class="metrica-etiqueta">ÓRDENES // ACTIVAS</span>
          <strong class="metrica-valor">${String(activos.length).padStart(2, "0")}</strong>
        </article>
        <article class="tarjeta-metrica ${atrasados.length > 0 ? "metrica-alerta" : ""}">
          <span class="metrica-etiqueta">ALERTA // ATRASADOS</span>
          <strong class="metrica-valor">${String(atrasados.length).padStart(2, "0")}</strong>
        </article>
      `;
      animarElementos(contMetricas);
    } catch (e) {
      contMetricas.innerHTML = "";
    }
  }

  function mostrarInicio() {
    marcarActivo(null);
    contenido.innerHTML = `
      <section class="panel hero-inicio">
        <div class="hero-top">
          <span class="insignia-hero"><span class="pulso-cyan"></span> SISTEMA ACTIVO</span>
          <span class="hero-coord">MOVIKA // CATÁLOGO 3D</span>
        </div>
        <h2 class="hero-titulo" data-text="Joyería en Movimiento.">Joyería en Movimiento.</h2>
        <p class="hero-descripcion">
          Una experiencia rápida y precisa para gestionar clientes, piezas personalizadas y entregas de Movika Accesorios.
        </p>
        <div class="hero-cta">
          <button type="button" class="boton" data-ir="pedido">Nuevo pedido</button>
          <button type="button" class="boton boton-chico" data-ir="catalogo">Explorar catálogo</button>
        </div>
        <div id="inicio-metricas" class="grid-metricas"></div>
      </section>

      <section class="grid-accesos" aria-label="Módulos principales">
        ${secciones
          .map(
            (s) => `
          <button type="button" class="acceso-directo" data-ir="${s.clave}">
            <span class="acceso-codigo">// ${s.codigo}</span>
            <span class="acceso-titulo">${s.titulo}</span>
            <span class="acceso-detalle">${s.detalle}</span>
            <span class="acceso-flecha" aria-hidden="true">&nearr;</span>
          </button>`
          )
          .join("")}
      </section>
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
    const seccion = secciones.find(function (s) {
      return s.clave === clave;
    });
    if (!seccion) {
      mostrarInicio();
      return;
    }
    marcarActivo(clave);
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

  secciones.forEach(function (s) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton";
    boton.dataset.clave = s.clave;
    boton.textContent = s.titulo;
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