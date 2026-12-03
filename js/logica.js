// logica.js - Capa de lógica (Tareas 2 a 8 + Fase 3: WhatsApp, Métricas y Borrado Seguro)
(function (global) {
  "use strict";

  // ============================================================
  // Tarea 2 · Validar fecha de compromiso · RN-01, RN-08
  // ============================================================
  function fechaDeHoy() {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mes + "-" + dia;
  }

  function esFechaReal(texto) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    if (!m) return false;
    const anio = Number(m[1]);
    const mes = Number(m[2]);
    const dia = Number(m[3]);
    const f = new Date(anio, mes - 1, dia);
    return f.getFullYear() === anio && f.getMonth() === mes - 1 && f.getDate() === dia;
  }

  function validarFechaCompromiso(fecha, fechaCreacion) {
    if (fecha === undefined || fecha === null || String(fecha).trim() === "") {
      return { valida: false, mensaje: "La fecha de compromiso es obligatoria." };
    }
    const texto = String(fecha).trim();

    if (!esFechaReal(texto)) {
      return { valida: false, mensaje: "La fecha no es válida. Usa el formato AAAA-MM-DD." };
    }

    const creacion = fechaCreacion ? String(fechaCreacion).slice(0, 10) : fechaDeHoy();
    if (texto < creacion) {
      return { valida: false, mensaje: "La fecha de compromiso no puede ser anterior a la fecha de creación." };
    }

    return { valida: true, mensaje: "" };
  }

  // ============================================================
  // Tarea 3 · Modificar fecha de compromiso · B-16 · RF6, RC-01(a), RN-07
  // ============================================================
  const ESTADOS_EDITABLES = ["Pendiente", "En proceso"];
  const ESTADOS_CERRADOS = ["Entregado", "Cancelado"];

  function puedeModificarFecha(pedido) {
    return !!pedido && ESTADOS_EDITABLES.includes(pedido.estado);
  }

  function modificarFechaCompromiso(pedido, nuevaFecha) {
    if (!pedido) {
      return { ok: false, mensaje: "El pedido no existe.", pedido: pedido };
    }

    if (ESTADOS_CERRADOS.includes(pedido.estado)) {
      return {
        ok: false,
        mensaje: "No se puede modificar la fecha: el pedido está " + pedido.estado + ".",
        pedido: pedido,
      };
    }

    if (!puedeModificarFecha(pedido)) {
      return { ok: false, mensaje: "Estado de pedido no reconocido.", pedido: pedido };
    }

    const resultado = validarFechaCompromiso(nuevaFecha, pedido.fechaCreacion);
    if (!resultado.valida) {
      return { ok: false, mensaje: resultado.mensaje, pedido: pedido };
    }

    const actualizado = { ...pedido, fechaCompromiso: String(nuevaFecha).trim() };
    return { ok: true, mensaje: "Fecha de compromiso actualizada.", pedido: actualizado };
  }

  // ============================================================
  // Tarea 4 · Validar cliente · RF1
  // ============================================================
  function validarCliente(cliente) {
    const c = cliente || {};
    if (String(c.nombre ?? "").trim() === "") {
      return { valida: false, mensaje: "El nombre es obligatorio." };
    }
    if (String(c.contactoWhatsapp ?? "").trim() === "") {
      return { valida: false, mensaje: "El contacto de WhatsApp es obligatorio." };
    }
    return { valida: true, mensaje: "" };
  }

  function puedeEliminarCliente(idCliente, pedidos) {
    const lista = Array.isArray(pedidos) ? pedidos : [];
    const activos = lista.filter(
      (p) => Number(p.idCliente) === Number(idCliente) && ESTADOS_EDITABLES.includes(p.estado)
    );
    if (activos.length > 0) {
      return {
        ok: false,
        mensaje:
          activos.length === 1
            ? "No se puede eliminar: este cliente tiene 1 pedido pendiente o en proceso."
            : "No se puede eliminar: este cliente tiene " + activos.length + " pedidos pendientes o en proceso.",
      };
    }
    return { ok: true, mensaje: "" };
  }

  // ============================================================
  // Tarea 5 · Catálogo de productos · RF2
  // ============================================================
  const TIPOS_ACCESORIO = ["Anillo", "Aretes", "Collar", "Pulsera"];

  function filtrarProductosPorTipo(productos, tipo) {
    if (!TIPOS_ACCESORIO.includes(tipo)) {
      throw new Error("Tipo de accesorio no válido.");
    }
    return productos.filter((p) => p.tipoAccesorio === tipo);
  }

  function validarProducto(producto) {
    const p = producto || {};

    if (String(p.nombrePieza ?? "").trim() === "") {
      return { valida: false, mensaje: "El nombre de la pieza es obligatorio." };
    }

    const tipo = String(p.tipoAccesorio ?? "").trim();
    if (tipo === "") {
      return { valida: false, mensaje: "El tipo de accesorio es obligatorio." };
    }
    if (!TIPOS_ACCESORIO.includes(tipo)) {
      return { valida: false, mensaje: "El tipo de accesorio no es válido." };
    }

    if (p.precio === undefined || p.precio === null || String(p.precio).trim() === "") {
      return { valida: false, mensaje: "El precio es obligatorio." };
    }
    const precio = Number(p.precio);
    if (!Number.isFinite(precio) || precio <= 0) {
      return { valida: false, mensaje: "El precio debe ser un número mayor que 0." };
    }

    return { valida: true, mensaje: "" };
  }

  // ============================================================
  // Tarea 6 · Crear pedido · RF3 · RN-04, RN-06
  // ============================================================
  const ESTADO_INICIAL = "Pendiente";

  function redondear(numero) {
    return Math.round((numero + Number.EPSILON) * 100) / 100;
  }

  function validarPartida(partida) {
    const p = partida || {};
    if (p.idProducto === undefined || p.idProducto === null || String(p.idProducto).trim() === "") {
      return { valida: false, mensaje: "Elige una pieza del catálogo.", campo: "idProducto" };
    }
    const cantidad = Number(p.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return { valida: false, mensaje: "La cantidad debe ser un número entero de 1 en adelante.", campo: "cantidad" };
    }
    return { valida: true, mensaje: "", campo: "" };
  }

  function calcularTotal(partidas) {
    if (!Array.isArray(partidas)) {
      throw new Error("Las partidas deben ser una lista.");
    }
    let total = 0;
    partidas.forEach((p) => {
      const cantidad = Number(p.cantidad);
      const precio = Number(p.precioUnitario);
      if (!Number.isInteger(cantidad) || cantidad < 1 || !Number.isFinite(precio) || precio < 0) {
        throw new Error("Partida inválida: revisa la cantidad y el precio.");
      }
      total += redondear(cantidad * precio);
    });
    return redondear(total);
  }

  function validarPedido(pedido) {
    const d = pedido || {};

    if (d.idCliente === undefined || d.idCliente === null || String(d.idCliente).trim() === "") {
      return { valida: false, mensaje: "Elige el cliente del pedido.", campo: "idCliente" };
    }

    const partidas = Array.isArray(d.partidas) ? d.partidas : [];
    if (partidas.length === 0) {
      return { valida: false, mensaje: "Agrega al menos una pieza al pedido.", campo: "partidas" };
    }
    for (const partida of partidas) {
      const r = validarPartida(partida);
      if (!r.valida) {
        return { valida: false, mensaje: r.mensaje, campo: "partidas" };
      }
      const precio = Number((partida || {}).precioUnitario);
      if (!Number.isFinite(precio) || precio < 0) {
        return { valida: false, mensaje: "Una pieza no tiene un precio válido.", campo: "partidas" };
      }
    }

    if (String(d.puntoEntrega ?? "").trim() === "") {
      return { valida: false, mensaje: "El punto de entrega es obligatorio.", campo: "puntoEntrega" };
    }

    const fecha = validarFechaCompromiso(d.fechaCompromiso, d.fechaCreacion);
    if (!fecha.valida) {
      return { valida: false, mensaje: fecha.mensaje, campo: "fechaCompromiso" };
    }

    return { valida: true, mensaje: "", campo: "" };
  }

  function armarPedido(datos) {
    const d = datos || {};
    const r = validarPedido(d);
    if (!r.valida) {
      return { ok: false, mensaje: r.mensaje, campo: r.campo, pedido: null, partidas: [] };
    }

    const partidas = d.partidas.map((p) => ({
      idProducto: Number(p.idProducto),
      cantidad: Number(p.cantidad),
      precioUnitario: Number(p.precioUnitario),
      subtotal: redondear(Number(p.cantidad) * Number(p.precioUnitario)),
      personalizacion: String(p.personalizacion ?? "").trim(),
    }));

    const pedido = {
      idCliente: Number(d.idCliente),
      fechaCreacion: d.fechaCreacion || fechaDeHoy(),
      fechaCompromiso: String(d.fechaCompromiso).trim(),
      estado: ESTADO_INICIAL,
      puntoEntrega: String(d.puntoEntrega).trim(),
      total: calcularTotal(partidas),
    };

    return { ok: true, mensaje: "", campo: "", pedido: pedido, partidas: partidas };
  }

  // ============================================================
  // Tarea 7 · Estado del pedido y cancelación · RF4 · RC-01(b), RN-02
  // ============================================================
  const ORDEN_ESTADOS = ["Pendiente", "En proceso", "Entregado"];

  function siguienteEstado(estado) {
    const i = ORDEN_ESTADOS.indexOf(estado);
    return i === -1 || i === ORDEN_ESTADOS.length - 1 ? null : ORDEN_ESTADOS[i + 1];
  }

  function cambiarEstadoPedido(pedido, nuevoEstado) {
    if (!pedido) {
      return { ok: false, mensaje: "El pedido no existe.", pedido: pedido };
    }

    if (ESTADOS_CERRADOS.includes(pedido.estado)) {
      return {
        ok: false,
        mensaje: "El pedido está " + pedido.estado + ": ya no puede cambiar de estado.",
        pedido: pedido,
      };
    }

    if (!ESTADOS_EDITABLES.includes(pedido.estado)) {
      return { ok: false, mensaje: "Estado de pedido no reconocido.", pedido: pedido };
    }

    if (nuevoEstado === "Cancelado") {
      return {
        ok: false,
        mensaje: "Para cancelar un pedido usa la opción de cancelar, que pide el motivo.",
        pedido: pedido,
      };
    }

    const esperado = siguienteEstado(pedido.estado);
    if (nuevoEstado !== esperado) {
      return {
        ok: false,
        mensaje: "Desde " + pedido.estado + " el único cambio permitido es a " + esperado + ".",
        pedido: pedido,
      };
    }

    return {
      ok: true,
      mensaje: "El pedido pasó a " + nuevoEstado + ".",
      pedido: { ...pedido, estado: nuevoEstado },
    };
  }

  function cancelarPedido(pedido, motivo) {
    if (!pedido) {
      return { ok: false, mensaje: "El pedido no existe.", campo: "", pedido: pedido };
    }

    if (ESTADOS_CERRADOS.includes(pedido.estado)) {
      return {
        ok: false,
        mensaje: "El pedido está " + pedido.estado + ": ya no se puede cancelar.",
        campo: "",
        pedido: pedido,
      };
    }

    if (!ESTADOS_EDITABLES.includes(pedido.estado)) {
      return { ok: false, mensaje: "Estado de pedido no reconocido.", campo: "", pedido: pedido };
    }

    const texto = String(motivo ?? "").trim();
    if (texto === "") {
      return { ok: false, mensaje: "El motivo de la cancelación es obligatorio.", campo: "motivo", pedido: pedido };
    }

    return {
      ok: true,
      mensaje: "El pedido fue cancelado.",
      campo: "",
      pedido: { ...pedido, estado: "Cancelado", motivoCancelacion: texto },
    };
  }

  function accionesDisponibles(pedido) {
    if (!pedido || !ESTADOS_EDITABLES.includes(pedido.estado)) {
      return [];
    }
    const acciones = [];
    if (pedido.estado === "Pendiente") acciones.push("iniciarPreparacion");
    if (pedido.estado === "En proceso") acciones.push("registrarEntrega");
    acciones.push("cancelar", "modificarFecha");
    return acciones;
  }

  // ============================================================
  // Tarea 8 · Listado de pedidos: atrasados, orden, filtros y grupos · RF5 · RC-01(c)
  // ============================================================
  const ESTADOS_PEDIDO = ["Pendiente", "En proceso", "Entregado", "Cancelado"];

  function esAtrasado(pedido, hoy) {
    if (!pedido || !ESTADOS_EDITABLES.includes(pedido.estado)) {
      return false;
    }
    const fecha = String(pedido.fechaCompromiso ?? "").trim();
    if (!esFechaReal(fecha)) {
      return false;
    }
    return fecha < (hoy || fechaDeHoy());
  }

  function diasDeRetraso(pedido, hoy) {
    if (!esAtrasado(pedido, hoy)) {
      return 0;
    }
    const aDias = (texto) => {
      const [a, m, d] = texto.split("-").map(Number);
      return Date.UTC(a, m - 1, d) / 86400000;
    };
    return Math.round(aDias(hoy || fechaDeHoy()) - aDias(String(pedido.fechaCompromiso).trim()));
  }

  function ordenarPedidos(pedidos, hoy) {
    const ref = hoy || fechaDeHoy();
    const nivel = (p) => (esAtrasado(p, ref) ? 0 : ESTADOS_EDITABLES.includes(p.estado) ? 1 : 2);

    return pedidos.slice().sort((a, b) => {
      const na = nivel(a);
      const nb = nivel(b);
      if (na !== nb) return na - nb;
      if (na === 2) return Number(b.idPedido) - Number(a.idPedido);
      const fa = String(a.fechaCompromiso);
      const fb = String(b.fechaCompromiso);
      if (fa !== fb) return fa < fb ? -1 : 1;
      return Number(a.idPedido) - Number(b.idPedido);
    });
  }

  function clavePunto(texto) {
    return String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  function agruparPorPuntoEntrega(pedidos, hoy) {
    const ref = hoy || fechaDeHoy();
    const grupos = new Map();

    ordenarPedidos(pedidos, ref).forEach((p) => {
      const clave = clavePunto(p.puntoEntrega);
      if (!grupos.has(clave)) {
        grupos.set(clave, { variantes: new Map(), pedidos: [] });
      }
      const g = grupos.get(clave);
      const nombre = String(p.puntoEntrega ?? "").trim() || "Sin punto de entrega";
      g.variantes.set(nombre, (g.variantes.get(nombre) || 0) + 1);
      g.pedidos.push(p);
    });

    const lista = Array.from(grupos.values()).map((g) => ({
      puntoEntrega: Array.from(g.variantes.entries()).sort((x, y) => y[1] - x[1])[0][0],
      pedidos: g.pedidos,
      total: g.pedidos.length,
      atrasados: g.pedidos.filter((p) => esAtrasado(p, ref)).length,
      masUrgente: g.pedidos.map((p) => String(p.fechaCompromiso)).sort()[0] || "",
    }));

    lista.sort((a, b) => {
      if ((a.atrasados > 0) !== (b.atrasados > 0)) return a.atrasados > 0 ? -1 : 1;
      if (a.masUrgente !== b.masUrgente) return a.masUrgente < b.masUrgente ? -1 : 1;
      return a.puntoEntrega.localeCompare(b.puntoEntrega, "es");
    });

    return lista.map(({ masUrgente, ...grupo }) => grupo);
  }

  function filtrarPedidos(pedidos, filtros) {
    const f = filtros || {};
    if (f.estado && !ESTADOS_PEDIDO.includes(f.estado)) {
      throw new Error("Estado de pedido no válido.");
    }
    const ref = f.hoy || fechaDeHoy();
    const hayCliente = f.idCliente !== undefined && f.idCliente !== null && String(f.idCliente) !== "";

    return pedidos.filter(
      (p) =>
        (!f.estado || p.estado === f.estado) &&
        (!hayCliente || Number(p.idCliente) === Number(f.idCliente)) &&
        (!f.soloAtrasados || esAtrasado(p, ref))
    );
  }

  // ============================================================
  // Fase 3 · Ticket WhatsApp y Métricas de Ventas
  // ============================================================
  function normalizarTelefonoMx(telefono) {
    const digitos = String(telefono ?? "").replace(/\D/g, "");
    if (digitos.length === 10) return "52" + digitos;
    if (digitos.length === 12 && digitos.startsWith("52")) return digitos;
    if (digitos.length === 13 && digitos.startsWith("521")) return digitos;
    if (digitos.length === 12 && digitos.startsWith("55")) return "52" + digitos.slice(2);
    return digitos.length >= 10 ? digitos : "";
  }

  function generarTextoTicketWhatsApp(pedido, cliente, partidas, productos) {
    const p = pedido || {};
    const c = cliente || {};
    const listaPartidas = Array.isArray(partidas) ? partidas : [];
    const listaProductos = Array.isArray(productos) ? productos : [];
    const pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

    const fmtFecha = (iso) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").slice(0, 10));
      return m ? m[3] + "/" + m[2] + "/" + m[1] : String(iso || "");
    };

    const lineasPiezas = listaPartidas.map((pa) => {
      const prod = pa.idProducto
        ? listaProductos.find((x) => Number(x.idProducto) === Number(pa.idProducto))
        : null;
      const nombre = prod ? prod.nombrePieza : pa.nombre || "Pieza descontinuada";
      const sub =
        pa.subtotal !== undefined
          ? Number(pa.subtotal)
          : redondear(Number(pa.cantidad) * Number(pa.precioUnitario));
      const pers = String(pa.personalizacion ?? "").trim();
      return (
        "• " + pa.cantidad + "x " + nombre + " (" + pesos.format(sub) + ")" +
        (pers ? "\n   ↳ Personalización: " + pers : "")
      );
    });

    const bloque = [
      "*MOVIKA ACCESORIOS*",
      "Comprobante de Pedido *#" + p.idPedido + "*",
      "",
      "*Cliente:* " + (c.nombre || "Cliente eliminado"),
      "*Estado:* " + (p.estado || "Pendiente"),
      "",
      "*Piezas:*",
      lineasPiezas.length ? lineasPiezas.join("\n") : "• Sin piezas registradas",
      "",
      "*Punto de entrega:* " + (p.puntoEntrega || "Por definir"),
      "*Fecha compromiso:* " + fmtFecha(p.fechaCompromiso),
      "*Total:* " + pesos.format(Number(p.total || 0)),
      "",
      "¡Gracias por tu preferencia!",
    ];

    return bloque.join("\n");
  }

  function calcularMetricasVentas(pedidos, partidas, productos) {
    const listaPedidos = Array.isArray(pedidos) ? pedidos : [];
    const listaPartidas = Array.isArray(partidas) ? partidas : [];
    const listaProductos = Array.isArray(productos) ? productos : [];

    let ingresosCobrados = 0;
    let ventasEnCurso = 0;
    let pedidosEntregados = 0;
    let pedidosActivos = 0;
    let pedidosCancelados = 0;

    const idsValidos = new Set();
    const mapaPuntos = new Map();

    listaPedidos.forEach((p) => {
      const total = Number(p.total || 0);
      if (p.estado === "Entregado") {
        ingresosCobrados = redondear(ingresosCobrados + total);
        pedidosEntregados += 1;
        idsValidos.add(Number(p.idPedido));
      } else if (p.estado === "Pendiente" || p.estado === "En proceso") {
        ventasEnCurso = redondear(ventasEnCurso + total);
        pedidosActivos += 1;
        idsValidos.add(Number(p.idPedido));
      } else if (p.estado === "Cancelado") {
        pedidosCancelados += 1;
      }

      if (p.estado !== "Cancelado") {
        const punto = String(p.puntoEntrega ?? "").trim() || "Sin punto";
        const clave = clavePunto(punto);
        if (!mapaPuntos.has(clave)) {
          mapaPuntos.set(clave, { punto: punto, pedidos: 0, ingresos: 0 });
        }
        const regPunto = mapaPuntos.get(clave);
        regPunto.pedidos += 1;
        regPunto.ingresos = redondear(regPunto.ingresos + total);
      }
    });

    const ticketPromedio = pedidosEntregados > 0 ? redondear(ingresosCobrados / pedidosEntregados) : 0;

    const mapaPiezas = new Map();
    listaPartidas.forEach((pa) => {
      if (!idsValidos.has(Number(pa.idPedido))) return;
      const idProd = pa.idProducto ? Number(pa.idProducto) : 0;
      const prod = idProd ? listaProductos.find((x) => Number(x.idProducto) === idProd) : null;
      if (!mapaPiezas.has(idProd)) {
        mapaPiezas.set(idProd, {
          idProducto: idProd,
          nombre: prod ? prod.nombrePieza : "Pieza descontinuada",
          tipo: prod ? prod.tipoAccesorio : "",
          unidades: 0,
          ingresos: 0,
        });
      }
      const item = mapaPiezas.get(idProd);
      const cant = Number(pa.cantidad || 0);
      const sub = pa.subtotal !== undefined ? Number(pa.subtotal) : redondear(cant * Number(pa.precioUnitario || 0));
      item.unidades += cant;
      item.ingresos = redondear(item.ingresos + sub);
    });

    const topPiezas = Array.from(mapaPiezas.values()).sort((a, b) => {
      if (b.unidades !== a.unidades) return b.unidades - a.unidades;
      return b.ingresos - a.ingresos;
    });

    const topPuntos = Array.from(mapaPuntos.values()).sort((a, b) => {
      if (b.pedidos !== a.pedidos) return b.pedidos - a.pedidos;
      return b.ingresos - a.ingresos;
    });

    return {
      ingresosCobrados,
      ventasEnCurso,
      pedidosEntregados,
      pedidosActivos,
      pedidosCancelados,
      ticketPromedio,
      topPiezas,
      topPuntos,
    };
  }

  // ============================================================
  // Exportación
  // ============================================================
  const API = {
    fechaDeHoy,
    esFechaReal,
    validarFechaCompromiso,
    puedeModificarFecha,
    modificarFechaCompromiso,
    validarCliente,
    puedeEliminarCliente,
    filtrarProductosPorTipo,
    validarProducto,
    TIPOS_ACCESORIO,
    validarPartida,
    calcularTotal,
    validarPedido,
    armarPedido,
    siguienteEstado,
    cambiarEstadoPedido,
    cancelarPedido,
    accionesDisponibles,
    ESTADOS_PEDIDO,
    esAtrasado,
    diasDeRetraso,
    ordenarPedidos,
    agruparPorPuntoEntrega,
    filtrarPedidos,
    normalizarTelefonoMx,
    generarTextoTicketWhatsApp,
    calcularMetricasVentas,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  } else {
    global.Logica = Object.assign(global.Logica || {}, API);
  }
})(typeof window !== "undefined" ? window : globalThis);