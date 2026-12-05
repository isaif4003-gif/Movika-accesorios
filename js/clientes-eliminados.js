(function () {
  "use strict";

  const STORAGE_ELIMINADOS = "movika_clientes_eliminados_v1";

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function leerLocal() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_ELIMINADOS) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function guardarLocal(lista) {
    try {
      localStorage.setItem(STORAGE_ELIMINADOS, JSON.stringify(lista.slice(0, 100)));
    } catch (_) {}
  }

  async function registrarClienteEliminado(datos) {
    if (!datos || !datos.nombre) return;
    const registro = {
      nombre: String(datos.nombre).trim(),
      contacto_whatsapp: String(datos.contacto_whatsapp || datos.contactoWhatsapp || "").trim(),
      origen: String(datos.origen || "Cliente registrado"),
      eliminado_en: new Date().toISOString()
    };

    const actuales = leerLocal();
    actuales.unshift(registro);
    guardarLocal(actuales);

    if (window.clienteSupabase) {
      try {
        await window.clienteSupabase.from("clientes_eliminados").insert(registro);
      } catch (_) {}
    }

    renderizarHistorialEliminados();
  }

  window.__mvRegistrarClienteEliminado = registrarClienteEliminado;

  async function borrarRegistroDefinitivo(item) {
    const locales = leerLocal().filter(
      (x) => !(x.nombre === item.nombre && x.eliminado_en === item.eliminado_en)
    );
    guardarLocal(locales);

    if (window.clienteSupabase) {
      try {
        if (item.id) {
          await window.clienteSupabase.from("clientes_eliminados").delete().eq("id", item.id);
        } else {
          await window.clienteSupabase
            .from("clientes_eliminados")
            .delete()
            .eq("nombre", item.nombre)
            .eq("eliminado_en", item.eliminado_en);
        }
      } catch (_) {}
    }
  }

  async function vaciarHistorialDefinitivo() {
    guardarLocal([]);
    if (window.clienteSupabase) {
      try {
        await window.clienteSupabase.from("clientes_eliminados").delete().neq("id", 0);
      } catch (_) {}
    }
  }

  function envolverEliminarEnDatos() {
    if (!window.Datos || typeof window.Datos.eliminarCliente !== "function" || window.Datos.__mvWrappedDelete) {
      return;
    }
    window.Datos.__mvWrappedDelete = true;
    const origEliminar = window.Datos.eliminarCliente.bind(window.Datos);

    window.Datos.eliminarCliente = async function (idCliente) {
      let clienteInfo = null;
      try {
        if (typeof window.Datos.obtenerClientes === "function") {
          const lista = await window.Datos.obtenerClientes();
          clienteInfo = (lista || []).find((c) => Number(c.idCliente) === Number(idCliente));
        }
      } catch (_) {}

      const res = await origEliminar(idCliente);

      if (clienteInfo && clienteInfo.nombre) {
        await registrarClienteEliminado({
          nombre: clienteInfo.nombre,
          contacto_whatsapp: clienteInfo.contactoWhatsapp || "",
          origen: "Cliente registrado"
        });
      }
      return res;
    };
  }

  async function obtenerTodosLosEliminados() {
    const locales = leerLocal();
    if (!window.clienteSupabase) return locales;

    try {
      const { data, error } = await window.clienteSupabase
        .from("clientes_eliminados")
        .select("*")
        .order("eliminado_en", { ascending: false })
        .limit(60);

      if (!error && Array.isArray(data) && data.length) {
        const vistos = new Set();
        const combinados = [];
        for (const item of [...data, ...locales]) {
          const clave = `${(item.nombre || "").toLowerCase()}|${String(item.eliminado_en || "").slice(0, 16)}`;
          if (!vistos.has(clave)) {
            vistos.add(clave);
            combinados.push(item);
          }
        }
        return combinados.slice(0, 60);
      }
    } catch (_) {}

    return locales;
  }

  async function renderizarHistorialEliminados() {
    const inputNombre = document.getElementById("cli-nombre");
    if (!inputNombre) return;
    const contenedor = inputNombre.closest("main, .contenido, #app, body") || inputNombre.parentElement;
    if (!contenedor) return;

    const listaAbiertaPreviamente =
      document.getElementById("mv-lista-eliminados")?.style.display === "block";

    let panel = document.getElementById("mv-clientes-eliminados-box");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "mv-clientes-eliminados-box";
      panel.style.cssText =
        "background:#ffffff;border:1px solid #e5e5e5;border-radius:14px;padding:16px 20px;margin-top:20px;";
      contenedor.appendChild(panel);
    }

    const lista = await obtenerTodosLosEliminados();

    panel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:8px;">
          <h3 style="font-family:Georgia,serif;font-size:1.05rem;color:#111111;margin:0;">
            Historial de clientes eliminados
          </h3>
          <span style="font-size:.7rem;font-weight:700;background:#f3f4f6;color:#374151;padding:2px 9px;border-radius:999px;">
            ${lista.length}
          </span>
        </div>
        ${
          lista.length > 0
            ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" id="mv-toggle-eliminados" class="boton boton-chico">${listaAbiertaPreviamente ? "Ocultar lista" : "Ver lista"}</button>
                <button type="button" id="mv-vaciar-eliminados" class="boton boton-chico" style="color:#b91c1c;border-color:#fca5a5;">Vaciar historial</button>
              </div>`
            : ""
        }
      </div>
      ${
        lista.length === 0
          ? `<p style="font-size:.82rem;color:#737373;margin:8px 0 0;">Aún no has eliminado ningún cliente o pre-cliente.</p>`
          : `<div id="mv-lista-eliminados" style="display:${listaAbiertaPreviamente ? "block" : "none"};margin-top:12px;border-top:1px solid #f0f0f0;padding-top:10px;"></div>`
      }
    `;

    const toggleBtn = panel.querySelector("#mv-toggle-eliminados");
    const vaciarBtn = panel.querySelector("#mv-vaciar-eliminados");
    const listDiv = panel.querySelector("#mv-lista-eliminados");

    if (toggleBtn && listDiv) {
      toggleBtn.addEventListener("click", () => {
        const abierto = listDiv.style.display !== "none";
        listDiv.style.display = abierto ? "none" : "block";
        toggleBtn.textContent = abierto ? "Ver lista" : "Ocultar lista";
      });
    }

    if (vaciarBtn) {
      vaciarBtn.addEventListener("click", async () => {
        const ok = await window.mvConfirm({
          titulo: "Vaciar historial definitivamente",
          mensaje: "Se borrarán de forma permanente todos los registros del historial de clientes eliminados.",
          textoConfirmar: "Vaciar historial",
          peligroso: true
        });
        if (!ok) return;
        await vaciarHistorialDefinitivo();
        window.mvToast("Historial de eliminados vaciado.");
        renderizarHistorialEliminados();
      });
    }

    if (listDiv) {
      lista.forEach((it) => {
        const fecha = it.eliminado_en
          ? new Date(it.eliminado_en).toLocaleDateString("es-MX", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            })
          : "";
        const fila = document.createElement("div");
        fila.style.cssText =
          "display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 4px;border-bottom:1px solid #f5f5f5;font-size:.82rem;";
        fila.innerHTML = `
          <div>
            <strong style="color:#111111;">${esc(it.nombre)}</strong>
            ${it.contacto_whatsapp ? `<span style="color:#525252;margin-left:8px;">(${esc(it.contacto_whatsapp)})</span>` : ""}
          </div>
          <div style="display:flex;align-items:center;gap:8px;font-size:.74rem;color:#737373;">
            <span style="background:#faf9f6;border:1px solid #e5e5e5;padding:1px 7px;border-radius:4px;">${esc(it.origen || "Eliminado")}</span>
            <span>${esc(fecha)}</span>
            <button type="button" class="mv-del-def-btn" style="padding:3px 9px;border-radius:6px;border:1px solid #fca5a5;background:#fff;color:#b91c1c;font-size:.72rem;font-weight:600;cursor:pointer;">
              Borrar definitivo
            </button>
          </div>
        `;

        fila.querySelector(".mv-del-def-btn").addEventListener("click", async () => {
          const ok = await window.mvConfirm({
            titulo: "Borrar definitivamente",
            mensaje: `¿Deseas eliminar definitivamente a "${it.nombre}" del historial? Esta acción no se puede deshacer.`,
            textoConfirmar: "Borrar definitivo",
            peligroso: true
          });
          if (!ok) return;
          await borrarRegistroDefinitivo(it);
          window.mvToast(`"${it.nombre}" se eliminó definitivamente del historial.`);
          renderizarHistorialEliminados();
        });

        listDiv.appendChild(fila);
      });
    }
  }

  function initEliminados() {
    envolverEliminarEnDatos();
    renderizarHistorialEliminados();

    const obs = new MutationObserver(() => {
      envolverEliminarEnDatos();
      if (document.getElementById("cli-nombre") && !document.getElementById("mv-clientes-eliminados-box")) {
        renderizarHistorialEliminados();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initEliminados, 300));
  } else {
    setTimeout(initEliminados, 300);
  }
})();
