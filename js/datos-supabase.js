/**
 * datos-supabase.js — Capa de persistencia en Supabase (PostgreSQL + Storage + Cuentas Vitrina)
 */
(function () {
  "use strict";

  const BUCKET_FOTOS = "productos";

  const cfg =
    window.SUPABASE_CONFIG ||
    window.CONFIG_SUPABASE ||
    (typeof SUPABASE_CONFIG !== "undefined" ? SUPABASE_CONFIG : null) ||
    (typeof CONFIG_SUPABASE !== "undefined" ? CONFIG_SUPABASE : null) ||
    {};

  const url =
    window.SUPABASE_URL ||
    (typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : "") ||
    cfg.url ||
    cfg.supabaseUrl ||
    "";

  const anonKey =
    window.SUPABASE_ANON_KEY ||
    window.SUPABASE_KEY ||
    (typeof SUPABASE_ANON_KEY !== "undefined" ? SUPABASE_ANON_KEY : "") ||
    (typeof SUPABASE_KEY !== "undefined" ? SUPABASE_KEY : "") ||
    cfg.anonKey ||
    cfg.claveAnon ||
    cfg.key ||
    cfg.publicKey ||
    "";

  const cliente =
    window.supabaseClient ||
    (window.supabase &&
    typeof window.supabase.createClient === "function" &&
    url &&
    anonKey
      ? window.supabase.createClient(url, anonKey)
      : null);

  if (!cliente) {
    window.ERROR_NUBE =
      "No se pudo inicializar Supabase. Verifica SUPABASE_URL y SUPABASE_ANON_KEY en config-supabase.js.";
    return;
  }

  if (!window.supabaseClient) {
    window.supabaseClient = cliente;
  }

  function lanzarSiError(error, respaldo) {
    if (error) {
      throw new Error(error.message || respaldo || "Error al comunicarse con Supabase.");
    }
  }

  // ------------------------------------------------------------------
  // Mapeadores snake_case (BD) <-> camelCase (App)
  // ------------------------------------------------------------------

  function mapearCliente(fila) {
    if (!fila) return null;
    return {
      idCliente: Number(fila.id_cliente),
      nombre: fila.nombre || "",
      contactoWhatsapp: fila.contacto_whatsapp || "",
      metalPreferido: fila.metal_preferido || "",
      talla: fila.talla || "",
      fechaImportante: fila.fecha_importante || "",
      notasPreferencias: fila.notas_preferencias || "",
    };
  }

  function mapearProducto(fila) {
    if (!fila) return null;
    return {
      idProducto: Number(fila.id_producto),
      nombrePieza: fila.nombre_pieza || "",
      tipoAccesorio: fila.tipo_accesorio || "",
      precio: Number(fila.precio || 0),
      descripcion: fila.descripcion || "",
      materialPersonalizable: fila.material_personalizable || "Plata 925",
      imagenUrl: fila.imagen_url || "",
    };
  }

  function mapearPedido(fila) {
    if (!fila) return null;
    return {
      idPedido: Number(fila.id_pedido),
      idCliente:
        fila.id_cliente !== null && fila.id_cliente !== undefined
          ? Number(fila.id_cliente)
          : null,
      puntoEntrega: fila.punto_entrega || "",
      fechaCompromiso: fila.fecha_compromiso || "",
      fechaCreacion: fila.fecha_creacion || "",
      estado: fila.estado || "Pendiente",
      total: Number(fila.total || 0),
      motivoCancelacion: fila.motivo_cancelacion || "",
    };
  }

  function mapearPartida(fila) {
    if (!fila) return null;
    return {
      idPartida: Number(fila.id_partida),
      idPedido: Number(fila.id_pedido),
      idProducto:
        fila.id_producto !== null && fila.id_producto !== undefined
          ? Number(fila.id_producto)
          : null,
      cantidad: Number(fila.cantidad || 1),
      precioUnitario: Number(fila.precio_unitario || 0),
      subtotal: Number(fila.subtotal || 0),
      personalizacion: fila.personalizacion || "",
    };
  }

  // ------------------------------------------------------------------
  // API pública window.Datos
  // ------------------------------------------------------------------

  window.Datos = {
    esNube: true,

    async inicializarDatos() {
      return true;
    },

    // ======================== CLIENTES ========================

    async obtenerClientes() {
      const { data, error } = await cliente
        .from("clientes")
        .select("*")
        .order("id_cliente", { ascending: true });
      lanzarSiError(error, "No se pudieron cargar los clientes.");
      return (data || []).map(mapearCliente);
    },

    async obtenerClientePorId(idCliente) {
      const { data, error } = await cliente
        .from("clientes")
        .select("*")
        .eq("id_cliente", Number(idCliente))
        .maybeSingle();
      lanzarSiError(error, "No se pudo consultar el cliente.");
      return mapearCliente(data);
    },

    async guardarCliente(datosCliente) {
      const registro = {
        nombre: datosCliente.nombre,
        contacto_whatsapp: datosCliente.contactoWhatsapp,
        metal_preferido: datosCliente.metalPreferido || "Plata 925",
        talla: datosCliente.talla || "",
        fecha_importante: datosCliente.fechaImportante || null,
        notas_preferencias: datosCliente.notasPreferencias || "",
      };

      const { data, error } = await cliente
        .from("clientes")
        .insert(registro)
        .select()
        .single();
      lanzarSiError(error, "No se pudo guardar el cliente.");
      return mapearCliente(data);
    },

    async eliminarCliente(idCliente) {
      const { error } = await cliente
        .from("clientes")
        .delete()
        .eq("id_cliente", Number(idCliente));
      lanzarSiError(error, "No se pudo eliminar el cliente.");
    },

    // ======================== PRODUCTOS Y FOTOS ========================

    async obtenerProductos() {
      const { data, error } = await cliente
        .from("productos")
        .select("*")
        .order("id_producto", { ascending: true });
      lanzarSiError(error, "No se pudo cargar el catálogo.");
      return (data || []).map(mapearProducto);
    },

    async obtenerProductoPorId(idProducto) {
      const { data, error } = await cliente
        .from("productos")
        .select("*")
        .eq("id_producto", Number(idProducto))
        .maybeSingle();
      lanzarSiError(error, "No se pudo consultar la pieza.");
      return mapearProducto(data);
    },

    async subirImagenProducto(archivo) {
      if (!archivo) return "";
      const ext = (archivo.name.split(".").pop() || "jpg")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      const baseLimpia = archivo.name
        .replace(/\.[^/.]+$/, "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .slice(0, 40);
      const ruta = `${Date.now()}-${baseLimpia || "pieza"}.${ext || "jpg"}`;

      const { error: errorSubida } = await cliente.storage
        .from(BUCKET_FOTOS)
        .upload(ruta, archivo, {
          cacheControl: "3600",
          upsert: true,
          contentType: archivo.type || "image/jpeg",
        });

      lanzarSiError(
        errorSubida,
        "No se pudo subir la fotografía a Supabase Storage."
      );

      const { data } = cliente.storage.from(BUCKET_FOTOS).getPublicUrl(ruta);
      return data && data.publicUrl ? data.publicUrl : "";
    },

    async guardarProducto(producto) {
      const registro = {
        nombre_pieza: producto.nombrePieza,
        tipo_accesorio: producto.tipoAccesorio,
        precio: Number(producto.precio),
        descripcion: producto.descripcion || "",
        material_personalizable: producto.materialPersonalizable || "Plata 925",
        imagen_url: producto.imagenUrl || "",
      };

      const { data, error } = await cliente
        .from("productos")
        .insert(registro)
        .select()
        .single();
      lanzarSiError(error, "No se pudo guardar la pieza en el catálogo.");
      return mapearProducto(data);
    },

    async actualizarProducto(producto) {
      const cambios = {
        nombre_pieza: producto.nombrePieza,
        tipo_accesorio: producto.tipoAccesorio,
        precio: Number(producto.precio),
        descripcion: producto.descripcion || "",
        material_personalizable: producto.materialPersonalizable || "Plata 925",
        imagen_url: producto.imagenUrl || "",
      };

      const { data, error } = await cliente
        .from("productos")
        .update(cambios)
        .eq("id_producto", Number(producto.idProducto))
        .select()
        .single();
      lanzarSiError(error, "No se pudo actualizar la pieza.");
      return mapearProducto(data);
    },

    async eliminarProducto(idProducto) {
      const { error } = await cliente
        .from("productos")
        .delete()
        .eq("id_producto", Number(idProducto));
      lanzarSiError(error, "No se pudo eliminar la pieza.");
    },

    // ======================== PEDIDOS Y PARTIDAS ========================

    async obtenerPedidos() {
      const { data, error } = await cliente
        .from("pedidos")
        .select("*")
        .order("id_pedido", { ascending: true });
      lanzarSiError(error, "No se pudieron cargar los pedidos.");
      return (data || []).map(mapearPedido);
    },

    async obtenerPedidoPorId(idPedido) {
      const { data, error } = await cliente
        .from("pedidos")
        .select("*")
        .eq("id_pedido", Number(idPedido))
        .maybeSingle();
      lanzarSiError(error, "No se pudo consultar el pedido.");
      return mapearPedido(data);
    },

    async obtenerPartidasDePedido(idPedido) {
      const { data, error } = await cliente
        .from("partidas_pedido")
        .select("*")
        .eq("id_pedido", Number(idPedido))
        .order("id_partida", { ascending: true });
      lanzarSiError(error, "No se pudieron cargar las piezas del pedido.");
      return (data || []).map(mapearPartida);
    },

    async guardarPedido(pedido, partidas) {
      const registroPedido = {
        id_cliente: Number(pedido.idCliente),
        punto_entrega: pedido.puntoEntrega,
        fecha_compromiso: pedido.fechaCompromiso,
        fecha_creacion: pedido.fechaCreacion,
        estado: pedido.estado || "Pendiente",
        total: Number(pedido.total),
        motivo_cancelacion: pedido.motivoCancelacion || "",
      };

      const { data: pedidoCreado, error: errPedido } = await cliente
        .from("pedidos")
        .insert(registroPedido)
        .select()
        .single();
      lanzarSiError(errPedido, "No se pudo crear el pedido.");

      const idNuevo = Number(pedidoCreado.id_pedido);
      const filasPartidas = (partidas || []).map((pa) => {
        const sub =
          pa.subtotal !== undefined
            ? Number(pa.subtotal)
            : Number(pa.cantidad) * Number(pa.precioUnitario);
        return {
          id_pedido: idNuevo,
          id_producto: pa.idProducto ? Number(pa.idProducto) : null,
          cantidad: Number(pa.cantidad),
          precio_unitario: Number(pa.precioUnitario),
          subtotal: sub,
          personalizacion: pa.personalizacion || "",
        };
      });

      if (filasPartidas.length > 0) {
        const { error: errPartidas } = await cliente
          .from("partidas_pedido")
          .insert(filasPartidas);
        lanzarSiError(errPartidas, "No se pudieron guardar las partidas del pedido.");
      }

      return mapearPedido(pedidoCreado);
    },

    async actualizarPedido(pedido) {
      const cambios = {
        estado: pedido.estado,
        fecha_compromiso: pedido.fechaCompromiso,
        punto_entrega: pedido.puntoEntrega,
        total: Number(pedido.total),
        motivo_cancelacion: pedido.motivoCancelacion || "",
      };

      const { data, error } = await cliente
        .from("pedidos")
        .update(cambios)
        .eq("id_pedido", Number(pedido.idPedido))
        .select()
        .single();
      lanzarSiError(error, "No se pudo actualizar el pedido.");
      return mapearPedido(data);
    },

    // ======================== CUENTAS VITRINA (DESEOS) ========================

    async guardarCuentaVitrina(cuenta) {
      if (!cuenta || !cuenta.identificador) return;
      const { error } = await cliente.from("cuentas_vitrina").upsert({
        identificador: cuenta.identificador,
        nombre: cuenta.nombre,
        pin: cuenta.pin,
        deseos: Array.isArray(cuenta.deseos) ? cuenta.deseos : [],
        carrito: Array.isArray(cuenta.carrito) ? cuenta.carrito : [],
        actualizado_en: new Date().toISOString(),
      });
      lanzarSiError(error, "No se pudo sincronizar la cuenta de la vitrina.");
    },

    async obtenerCuentaVitrina(identificador, pin) {
      const { data, error } = await cliente
        .from("cuentas_vitrina")
        .select("*")
        .eq("identificador", identificador)
        .eq("pin", pin)
        .maybeSingle();
      lanzarSiError(error, "No se pudo consultar la cuenta.");
      return data || null;
    },
  };
})();