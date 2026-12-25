import { Modals } from "./modals.js";
import { UIManager } from "./ui.js";
import { Controller } from "../controller/dashboard.controller.js";
import { Api } from "../model/api.service.js";
import {
  renderCuadradosManzanas,
  renderCasasSenaladasGrid,
  switchCsTab,
} from "./components.js";

// ==========================================
// MANEJADORES DE EVENTOS INDEPENDIENTES
// ==========================================

function handleLogout() {
  localStorage.removeItem("token");
  window.location.href = "../login/index.html";
}

async function handleNavegacion(btnNav) {
  UIManager.cambiarSeccion(btnNav.id);

  if (btnNav.id === "btnAgenda") {
    UIManager.showLoading(true);
    try {
      await Controller.cargarDashboardCompleto("1-20");
    } catch (err) {
      console.error("Error al cargar agenda:", err);
    } finally {
      UIManager.showLoading(false);
    }
  }

  // 💡 NUEVO: Si hacen clic en el botón de planillas, inicializamos el árbol
  if (btnNav.id === "btnPlanillas") {
    try {
      await Controller.initPlanillas();
    } catch (err) {
      console.error("Error al cargar planillas:", err);
    }
  }

  if (btnNav.id === "btnReportesSemanales") {
    try {
      await Controller.initReporteSemanal();
    } catch (err) {
      console.error("Error al cargar reportes semanales:", err);
    }
  }

  if (btnNav.id === "btnCasasSenaladas") {
    UIManager.showLoading(true);
    try {
      const data = await Controller.initCasasSenaladas();
      renderCasasSenaladasGrid(data);
    } catch (err) {
      console.error("Error al cargar casas señaladas:", err);
    } finally {
      UIManager.showLoading(false);
    }
  }
}

async function handleGenerarPropuesta() {
  const fecha = document.getElementById("fechaInicioAgenda")?.value;
  if (!fecha) return alert("Seleccioná una fecha de inicio");

  UIManager.showLoading(true);
  try {
    await Controller.generarPropuesta(fecha);
  } catch (err) {
    alert("Error al generar propuesta");
  } finally {
    UIManager.showLoading(false);
  }
}

async function handleConfirmarAgenda() {
  try {
    await Controller.confirmarAgenda();
  } catch (err) {
    console.error("Error en la confirmación:", err);
  }
}

async function handleBuscarSugerencias() {
  const select = document.getElementById("rangoSelect");
  const rango = select?.value;
  if (!rango) return;

  UIManager.showLoading(true);
  try {
    await Controller.obtenerSugerencias(rango);
  } catch (err) {
    console.error("Error al buscar sugerencias:", err);
  } finally {
    UIManager.showLoading(false);
  }
}

async function handleConsultarTerritorio() {
  const num = document.getElementById("territorioInput")?.value;
  if (!num) return;
  UIManager.showLoading(true);
  try {
    await Controller.consultarTerritorio(num);
  } finally {
    UIManager.showLoading(false);
  }
}

function handleModals(target) {
  // 1. Si el clic se hizo en el botón de editar de la fila
  const btnEdit = target.closest(".btn-row-edit");
  if (btnEdit) {
    Modals.abrirEdicion(btnEdit.dataset);
    return true;
  }

  // 💡 NUEVO: Si el clic se hizo en el botón de eliminar de la fila
  const btnDelete = target.closest(".btn-row-delete");
  if (btnDelete) {
    const { id, conductor, fecha } = btnDelete.dataset;
    if (id) {
      Modals.abrirConfirmarEliminacion(id, conductor, fecha);
    }
    return true;
  }

  // 2. Si el clic ocurrió DENTRO de la caja de contenido del modal
  if (target.closest(".modal-box") || target.closest(".modal-content")) {
    return false;
  }

  // 3. Si el usuario hace clic en cancelar o en el fondo del modal
  if (
    target.closest("#btnCancelEdit, #btnCancelDelete") ||
    target.classList.contains("modal-overlay")
  ) {
    Modals.cerrarEdicion();
    Modals.cerrarConfirmar();
    return true;
  }

  // 💡 NUEVO: Si hace clic en el botón definitivo de aceptar eliminación dentro del modal
  const btnConfirmDelete = target.closest("#btnConfirmDelete");
  if (btnConfirmDelete) {
    const id = document.getElementById("confirmDeleteId")?.value;
    if (id) {
      Controller.eliminarAsignacion(id, () => {
        Modals.cerrarConfirmar();
        const numTerritorio = document.getElementById("territorioInput")?.value;
        if (numTerritorio) Controller.consultarTerritorio(numTerritorio);
      });
    }
    return true;
  }

  return false;
}

// Handler para agregar una nueva asignación
async function handleAsignacionSubmit(e) {
  e.preventDefault();

  const conductorNombre = document.getElementById("conductor").value.trim();
  const fechaAsig = document.getElementById("fechaAsignado").value;
  const fechaCompRaw = document.getElementById("fechaCompletado").value;
  const totalAbarcadoEl = document.getElementById("totalAbarcado");
  const totalAbarcadoRaw = totalAbarcadoEl ? totalAbarcadoEl.value : "";
  const letrasSeleccionadas = obtenerLetrasManzanasSeleccionadas();

  if (!conductorNombre) {
    alert("El nombre del conductor es obligatorio.");
    return;
  }

  if (!fechaAsig) {
    alert("La fecha de asignación es obligatoria.");
    return;
  }

  const fechaCompletado =
    fechaCompRaw && fechaCompRaw.trim() !== "" ? fechaCompRaw : null;
  const cantidadAbarcado =
    totalAbarcadoRaw && totalAbarcadoRaw.trim() !== ""
      ? totalAbarcadoRaw.trim()
      : letrasSeleccionadas.length > 0
        ? letrasSeleccionadas.join(", ")
        : "Completo";

  const formData = {
    numero_territorio: parseInt(
      document.getElementById("numeroTerritorio").value,
      10,
    ),
    conductor: conductorNombre,
    fecha_asignado: fechaAsig,
    fecha_completado: fechaCompletado,
    cantidad_abarcado: cantidadAbarcado,
    letras: letrasSeleccionadas,
  };

  UIManager.showLoading(true);
  try {
    await Controller.crearAsignacion(formData, () => {
      e.target.reset();
      cargarManzanasCheckboxes(null);
    });
  } catch (err) {
    console.error("Error al crear asignación:", err);
  } finally {
    UIManager.showLoading(false);
  }
}

// Handler para procesar los cambios editados del modal
async function handleAsignacionEditSubmit(e) {
  e.preventDefault();

  const id = document.getElementById("editId").value;
  const conductorNombre = document.getElementById("editConductor").value.trim();
  const fechaAsig = document.getElementById("editFechaAsignado").value;
  const fechaCompRaw = document.getElementById("editFechaCompletado").value;
  const totalAbarcadoRaw = document.getElementById("editCantidad").value;
  const numeroTerritorio =
    document.getElementById("editTerritorio")?.value || "0";

  if (!conductorNombre) {
    alert("El nombre del conductor es obligatorio.");
    return;
  }

  if (!fechaAsig) {
    alert("La fecha de asignación es obligatoria.");
    return;
  }

  const fechaCompletado =
    fechaCompRaw && fechaCompRaw.trim() !== "" ? fechaCompRaw : null;
  const cantidadAbarcado =
    totalAbarcadoRaw && totalAbarcadoRaw.trim() !== ""
      ? totalAbarcadoRaw.trim()
      : "Completo";

  const datosActualizados = {
    numero_territorio: parseInt(numeroTerritorio, 10),
    conductor: conductorNombre,
    fecha_asignado: fechaAsig,
    fecha_completado: fechaCompletado,
    cantidad_abarcado: cantidadAbarcado,
  };

  UIManager.showLoading(true);
  try {
    await Controller.editarAsignacion(id, datosActualizados, () => {
      Modals.cerrarEdicion();
    });
  } catch (err) {
    console.error("❌ Error en la cadena de actualización:", err);
  } finally {
    UIManager.showLoading(false);
  }
}

async function cargarManzanasCheckboxes(numeroTerritorio) {
  const contenedor = document.getElementById("manzanasCheckboxes");
  if (!contenedor) return;

  const numero = parseInt(numeroTerritorio, 10);
  if (!numero || numero <= 0) {
    contenedor.innerHTML = `<span style="opacity: 0.7; font-size: 0.9rem;">Ingresá un número de territorio para ver las manzanas.</span>`;
    return;
  }

  contenedor.innerHTML = `<span style="font-size: 0.9rem;">Cargando manzanas...</span>`;

  try {
    const data = await Api.getManzanasResumen(numero);
    const letras = Array.isArray(data?.letras_manzanas)
      ? data.letras_manzanas
      : [];

    if (letras.length === 0) {
      contenedor.innerHTML = `<span style="opacity: 0.75; font-size: 0.9rem;">Sin manzanas registradas para este territorio.</span>`;
      return;
    }

    renderCuadradosManzanas(contenedor, numero, letras);
  } catch (err) {
    console.error("Error al cargar manzanas del territorio:", err);
    contenedor.innerHTML = `<span style="color: #dc2626; font-size: 0.9rem;">No se pudieron cargar las manzanas.</span>`;
  }
}

function obtenerLetrasManzanasSeleccionadas() {
  return Array.from(
    document.querySelectorAll(
      '#manzanasCheckboxes input[name="manzana_letra"]:checked',
    ),
  ).map((input) => input.value);
}

function resetearSelectorCsManzanas(
  mensaje = "Ingresá un número de territorio para ver las manzanas.",
) {
  const contenedor = document.getElementById("csManzanasBotones");
  const inputLetra = document.getElementById("csManzanaLetra");
  const inputId = document.getElementById("csManzanaId");

  if (inputLetra) inputLetra.value = "";
  if (inputId) inputId.value = "";
  if (contenedor) {
    contenedor.innerHTML = `<span style="opacity: 0.7; font-size: 0.9rem;">${mensaje}</span>`;
  }
}

async function cargarCsManzanasPorTerritorio(numeroTerritorio) {
  const contenedor = document.getElementById("csManzanasBotones");
  if (!contenedor) return;

  resetearSelectorCsManzanas("Cargando manzanas...");

  const numero = parseInt(numeroTerritorio, 10);
  if (!numero || numero <= 0) {
    resetearSelectorCsManzanas();
    return;
  }

  try {
    let manzanas = [];
    if (typeof Controller.cargarManzanasCasaSenalada === "function") {
      manzanas = await Controller.cargarManzanasCasaSenalada(numero);
    } else {
      const resumen = await Api.getManzanasResumen(numero);
      const letras = Array.isArray(resumen?.letras_manzanas)
        ? resumen.letras_manzanas
        : [];
      manzanas = letras.map((letra) => ({ id: null, letra }));
    }

    if (!manzanas.length) {
      resetearSelectorCsManzanas(
        "Sin manzanas registradas para este territorio.",
      );
      return;
    }

    contenedor.innerHTML = manzanas
      .map((m) => {
        const letra = String(m.letra ?? "").trim().toUpperCase();
        const manzanaId = m.manzana_id ?? m.id ?? "";
        return `
          <button
            type="button"
            class="btn-secondary-sm cs-manzana-chip"
            data-cs-manzana-letra="${letra}"
            data-cs-manzana-id="${manzanaId}"
          >
            Manzana ${letra}
          </button>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Error al cargar manzanas de casa señalada:", err);
    contenedor.innerHTML = `<span style="color: #dc2626; font-size: 0.9rem;">No se pudieron cargar las manzanas.</span>`;
  }
}

// ==========================================
// ORQUESTADOR PRINCIPAL
// ==========================================

export function initGlobalEvents() {
  console.log("🚀 Orquestador de eventos inicializado (Modular)");

  document.addEventListener("click", async (e) => {
    const target = e.target;

    if (target.closest("#btnLogout")) return handleLogout();

    if (handleModals(target)) return;

    const btnNav = target.closest(".nav-btn");
    if (btnNav) {
      if (
        btnNav.classList.contains("btn-row-edit") ||
        btnNav.id?.includes("Edit")
      ) {
        return;
      }
      return await handleNavegacion(btnNav);
    }

    if (target.closest("#btnGenerarPropuesta"))
      return await handleGenerarPropuesta();
    if (target.closest("#btnConfirmarAgenda"))
      return await handleConfirmarAgenda();
    if (target.closest("#btnBuscarSugerencias"))
      return await handleBuscarSugerencias();
    if (target.closest("#consultarBtn"))
      return await handleConsultarTerritorio();
    if (target.closest("#btnVolverPlanillas")) {
      Controller.volverNivelPlanillas();
      return;
    }

    if (target.closest("#tabCsPorZona")) {
      switchCsTab("zona");
      return;
    }
    if (target.closest("#tabCsAgregar")) {
      switchCsTab("agregar");
      return;
    }

    const chipManzana = target.closest(".cs-manzana-chip");
    if (chipManzana) {
      document.querySelectorAll(".cs-manzana-chip").forEach((btn) => {
        btn.classList.remove("btn-primary-sm");
        btn.classList.add("btn-secondary-sm");
      });
      chipManzana.classList.remove("btn-secondary-sm");
      chipManzana.classList.add("btn-primary-sm");

      const inputLetra = document.getElementById("csManzanaLetra");
      const inputId = document.getElementById("csManzanaId");
      if (inputLetra)
        inputLetra.value = chipManzana.dataset.csManzanaLetra || "";
      if (inputId) inputId.value = chipManzana.dataset.csManzanaId || "";
      return;
    }

    const btnZonaCs = target.closest("[data-cs-zona]");
    if (btnZonaCs) {
      const zona = Number(btnZonaCs.dataset.csZona);
      Controller.casasSenaladasState.zona = zona;
      UIManager.showLoading(true);
      try {
        const data = await Controller.initCasasSenaladas(zona);
        renderCasasSenaladasGrid(data);
      } finally {
        UIManager.showLoading(false);
      }
      return;
    }

    // 💡 Delegación de eventos para el árbol de planillas
    const cardZona = target.closest(".card-zona");
    if (cardZona) {
      const zona = parseInt(cardZona.dataset.zona, 10);
      Controller.seleccionarZonaPlanillas(zona);
      return;
    }

    const cardAnio = target.closest(".card-anio");
    if (cardAnio) {
      const anio = parseInt(cardAnio.dataset.anio, 10);
      Controller.seleccionarAnioPlanillas(anio);
      return;
    }

    const cardPlanilla = target.closest(".card-planilla");
    if (cardPlanilla) {
      const ref =
        cardPlanilla.dataset.planillaId || cardPlanilla.dataset.spreadsheet;
      Controller.abrirGoogleSheet(ref);
      return;
    }
  });

  // Lógica dinámica de fechas y manzanas por territorio
  let debounceManzanas = null;
  let debounceCsManzanas = null;

  document.addEventListener("input", (e) => {
    if (e.target.id === "numeroTerritorio") {
      clearTimeout(debounceManzanas);
      debounceManzanas = setTimeout(() => {
        cargarManzanasCheckboxes(e.target.value);
      }, 250);
    } else if (e.target.id === "csTerritorioSelect") {
      clearTimeout(debounceCsManzanas);
      debounceCsManzanas = setTimeout(() => {
        cargarCsManzanasPorTerritorio(e.target.value);
      }, 250);
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "fechaAsignado") {
      UIManager.actualizarDiasSemanaLaboral(e.target.value);
    } else if (e.target.id === "numeroTerritorio") {
      clearTimeout(debounceManzanas);
      cargarManzanasCheckboxes(e.target.value);
    } else if (e.target.id === "csTerritorioSelect") {
      clearTimeout(debounceCsManzanas);
      cargarCsManzanasPorTerritorio(e.target.value);
    } else if (e.target.id === "csSoloActivas") {
      Controller.casasSenaladasState.soloActivas = e.target.checked;
      UIManager.showLoading(true);
      Controller.initCasasSenaladas()
        .then((data) => renderCasasSenaladasGrid(data))
        .catch((err) => console.error("Error al filtrar casas señaladas:", err))
        .finally(() => UIManager.showLoading(false));
    }
  });

  // Evento de Formulario de Creación (Asignaciones)
  const formAgregar = document.getElementById("asignacionForm");
  if (formAgregar) {
    formAgregar.onsubmit = handleAsignacionSubmit;
    formAgregar.addEventListener("reset", () => {
      setTimeout(() => cargarManzanasCheckboxes(null), 0);
    });
  }

  // Vinculamos el formulario del modal de edición
  const formEditar = document.getElementById("editAsignacionForm");
  if (formEditar) {
    formEditar.onsubmit = handleAsignacionEditSubmit;
  } else {
    const formEditarAlternativo = document.querySelector("#modalEdicion form");
    if (formEditarAlternativo) {
      formEditarAlternativo.onsubmit = handleAsignacionEditSubmit;
    }
  }

  // Casas señaladas: envío y reset del formulario de alta
  const formCasaSenalada = document.getElementById("casaSenaladaForm");
  if (formCasaSenalada) {
    formCasaSenalada.onsubmit = handleCasaSenaladaSubmit;
    formCasaSenalada.addEventListener("reset", () => {
      setTimeout(() => resetearSelectorCsManzanas(), 0);
    });
  }

  function formatearFechaCorta(isoDate) {
  if (!isoDate) return "Sin fecha registrada";
  const partes = String(isoDate).split("T")[0].split("-");
  if (partes.length !== 3) return isoDate;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function renderResultadoComparacion(out, a, b, data) {
    if (!data || data.ganador_numero == null) {
      out.innerHTML = `
        <div class="comp-card comp-card--empate">
          <div class="comp-header">
            <span class="comp-badge">Sin ganador</span>
            <span class="comp-date">T-${a} vs T-${b}</span>
          </div>
          <div class="comp-winner">Sin fecha registrada en ninguno</div>
          <div class="comp-pills">
            <span class="comp-pill">Territorio ${a}</span>
            <span class="comp-pill">Territorio ${b}</span>
          </div>
        </div>
      `;
      return;
    }
  
    const ganador = Number(data.ganador_numero);
    const fechaFmt = formatearFechaCorta(data.ultima_fecha);
  
    out.innerHTML = `
      <div class="comp-card">
        <div class="comp-header">
          <span class="comp-badge">Más atrasado</span>
          <span class="comp-date">Última vez: <strong>${fechaFmt}</strong></span>
        </div>
        <div class="comp-winner">Territorio ${ganador}</div>
        <div class="comp-pills">
          <span class="comp-pill ${a === ganador ? "comp-pill--active" : ""}">Territorio ${a}</span>
          <span class="comp-pill ${b === ganador ? "comp-pill--active" : ""}">Territorio ${b}</span>
        </div>
      </div>
    `;
  }
  
  document.addEventListener("submit", async (e) => {
    const form = e.target.closest("#formCompararTerritorios");
    if (!form) return;
    e.preventDefault();
  
    const a = Number(document.getElementById("compTerritorioA")?.value);
    const b = Number(document.getElementById("compTerritorioB")?.value);
    const out = document.getElementById("resultadoComparacion");
    if (!out) return;
  
    if (!a || !b) {
      out.innerHTML = `<div class="comp-card comp-card--error">Ingresá ambos números de territorio.</div>`;
      return;
    }
    if (a === b) {
      out.innerHTML = `<div class="comp-card comp-card--error">Elegí dos territorios distintos para comparar.</div>`;
      return;
    }
  
    out.innerHTML = `<div class="comp-empty">Consultando historial...</div>`;
    UIManager.showLoading(true);
    try {
      const data = await Controller.compararTerritorios(a, b);
      renderResultadoComparacion(out, a, b, data);
    } catch (err) {
      out.innerHTML = `<div class="comp-card comp-card--error">${err?.message || "No se pudo completar la comparación."}</div>`;
    } finally {
      UIManager.showLoading(false);
    }
  });
  
  document.addEventListener("reset", (e) => {
    const form = e.target.closest("#formCompararTerritorios");
    if (!form) return;
    const out = document.getElementById("resultadoComparacion");
    if (out) {
      out.innerHTML = `<div class="comp-empty">Ingresá dos números de territorio para ver cuál está más atrasado.</div>`;
    }
  });
}

async function handleCasaSenaladaSubmit(e) {
  e.preventDefault();

  const numeroTerritorio = Number(
    document.getElementById("csTerritorioSelect")?.value,
  );
  const manzanaLetra = document
    .getElementById("csManzanaLetra")
    ?.value.trim()
    .toUpperCase();
  const manzanaIdRaw = document.getElementById("csManzanaId")?.value;
  const direccion = document.getElementById("csDireccion")?.value.trim();
  const fecha = document.getElementById("csFecha")?.value;
  const enlaceRaw = document.getElementById("csEnlace")?.value.trim();
  const comentarios =
    document.getElementById("csComentarios")?.value.trim() || null;
  const estado = document.getElementById("csEstado")?.value !== "false";

  if (!numeroTerritorio || !manzanaLetra || !direccion || !fecha) {
    alert("Completá territorio, letra de manzana, dirección y fecha.");
    return;
  }

  const payload = {
    numero_territorio: numeroTerritorio,
    manzana_letra: manzanaLetra,
    ...(manzanaIdRaw ? { manzana_id: Number(manzanaIdRaw) } : {}),
    direccion,
    fecha,
    comentarios,
    enlace:
      enlaceRaw ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`,
    estado,
  };

  UIManager.showLoading(true);
  try {
    await Controller.crearCasaSenalada(payload, async () => {
      e.target.reset();
      resetearSelectorCsManzanas();
      switchCsTab("zona");
      const data = await Controller.initCasasSenaladas();
      renderCasasSenaladasGrid(data);
    });
  } catch (err) {
    alert(err.message || "Error al registrar casa señalada");
  } finally {
    UIManager.showLoading(false);
  }
}