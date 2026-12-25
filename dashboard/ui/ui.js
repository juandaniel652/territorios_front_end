// dashboard/ui/ui.js

import { Tables } from "./tables.js";
import { Controller } from "../controller/dashboard.controller.js";
import flatpickr from "flatpickr";
import { Spanish } from "flatpickr/dist/l10n/es.js";

/**
 * UIManager - Orquestador único de la Interfaz
 * Se encarga de la manipulación del DOM y delegar a componentes especializados (Tables, Charts)
 */
export const UIManager = {
  configurarSelectoresFechaAsignacion() {
    const selectDomingo = document.getElementById("fechaAsignado");
    const selectCompletado = document.getElementById("fechaCompletado");
    if (!selectDomingo || !selectCompletado) return;

    selectDomingo.innerHTML =
      '<option value="">Seleccione Domingo de Inicio</option>';
    selectCompletado.innerHTML =
      '<option value="">Primero elija el domingo</option>';
    selectCompletado.disabled = true;

    let fecha = new Date();
    // Ajustamos al domingo más cercano (hoy o anterior)
    fecha.setDate(fecha.getDate() - fecha.getDay());

    for (let i = 0; i < 10; i++) {
      const iso = fecha.toISOString().split("T")[0];

      // Formato: "03 de Mayo de 2026"
      const labelFecha = fecha.toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      const option = document.createElement("option");
      option.value = iso;
      // Resultado: "Semana desde el Domingo 03 de Mayo de 2026"
      option.textContent = `Semana desde el Domingo ${labelFecha}`;
      selectDomingo.appendChild(option);

      fecha.setDate(fecha.getDate() - 7);
    }
  },

  renderAsignaciones(territorio, asignaciones) {
    const res = Tables.renderAsignaciones(territorio, asignaciones);
    requestAnimationFrame(() => {
      sincronizarCardsMobile(
        "#tablaAsignaciones tbody, #tablaTerritorioBody, #resultadoTerritorio tbody",
        "territorioCardsMobile",
        (c, tr) => {
          const editBtn = tr.querySelector(".btn-row-edit")?.outerHTML || "";
          const delBtn = tr.querySelector(".btn-row-delete")?.outerHTML || "";
          return {
            titulo: c[1] || c[0] || "Asignación",
            badge: territorio ? `T-${territorio}` : c[0] || "",
            meta: [
              ["Asignado", c[2]],
              ["Completado", c[3]],
              ["Abarcado", c[4]],
            ],
            actionsHtml: `${editBtn}${delBtn}`,
          };
        },
      );
    });
    return res;
  },

  renderVistaPreviaAgenda(plan, conductores = []) {
    if (Tables && Tables.renderVistaPreviaAgenda) {
      Tables.renderVistaPreviaAgenda(plan, conductores);
    }
  },

  // --- DASHBOARD Y GRÁFICOS ---
  renderSugerencias(sugerencias) {
    const contenedor = document.getElementById("resultadoSugerencias");
    if (!contenedor) return;

    contenedor.innerHTML = ""; // Limpiamos

    if (sugerencias.length === 0) {
      contenedor.innerHTML = `<p class="result-empty p-4">No hay territorios sugeridos en este rango.</p>`;
      return;
    }

    // Definimos los colores corporativos según la severidad
    const estilosSeveridad = {
      critico: {
        bg: "#fef2f2",
        border: "#fecaca",
        text: "#dc2626",
        label: "CRÍTICO",
      },
      severo: {
        bg: "#fffbeb",
        border: "#fef3c7",
        text: "#d97706",
        label: "SEVERO",
      },
      normal: {
        bg: "#f0fdf4",
        border: "#dcfce7",
        text: "#16a34a",
        label: "NORMAL",
      },
    };

    sugerencias.forEach((s) => {
      const estilo =
        estilosSeveridad[s.severidad] || estilosSeveridad["normal"];

      const card = document.createElement("div");
      card.className = "sugerencia-card animate-in";
      // Aplicamos un borde sutil del color de la severidad
      card.style.borderLeft = `4px solid ${estilo.text}`;

      card.innerHTML = `
                <div class="sugerencia-card__num">${s.numero}</div>
                <div class="sugerencia-card__info">
                    <p class="sugerencia-card__last">Última vez: <strong>${s.ultima_fecha || "Nunca"}</strong></p>
                    <p class="sugerencia-card__days">Hace <strong>${s.dias_atraso}</strong> días</p>
                    <p class="sugerencia-card__sev" style="color: ${estilo.text}; font-weight: 600;">
                        ● ${estilo.label}
                    </p>
                </div>
                
            `;
      contenedor.appendChild(card);
    });
  },

  // --- NAVEGACIÓN Y ESTADOS ---
  showLoading: function (estado) {
    const loader = document.getElementById("mainLoader");
    if (!loader) return;
    loader.classList.toggle("hidden", !estado);
    loader.style.display = estado ? "flex" : "none";
  },

  mostrarMensaje(texto, tipo = "success") {
    const msg = document.getElementById("mensaje");
    if (!msg) return;
    msg.textContent = texto;
    msg.className =
      tipo === "success"
        ? "text-green-600 font-bold p-2"
        : "text-red-600 font-bold p-2";
    setTimeout(() => {
      msg.textContent = "";
      msg.className = "";
    }, 4000);
  },

  initDatePickers() {
    const config = {
      locale: Spanish,
      dateFormat: "Y-m-d",
      altInput: true,
      altFormat: "d/m/Y",
    };
    document
      .querySelectorAll(".datepicker")
      .forEach((el) => flatpickr(el, config));
  },

  // Requisito para events.js: Navegación a la agenda
  verAgendaGuardada() {
    console.log("📅 Navegando a Agenda Quincenal...");
    // 1. Ocultar todas las secciones base
    document
      .querySelectorAll(".section-base, section")
      .forEach((s) => s.classList.add("hidden"));

    // 2. Mostrar la sección de agenda
    const seccion = document.getElementById("seccionAgenda");
    if (seccion) {
      seccion.classList.remove("hidden");
      seccion.classList.add("animate-in");
    } else {
      console.error("No se encontró la sección #seccionAgenda");
    }
  },

  limpiarResultados: function () {
    const container = document.getElementById("containerResultados");
    if (container) container.innerHTML = "";
  },

  cambiarSeccion: function (btnId) {
    console.log("🔄 Cambiando sección para el botón:", btnId);
    const sectionId = btnId.replace("btn", "seccion");
    const targetSection = document.getElementById(sectionId);

    if (targetSection) {
      // Ocultar todas las secciones
      document
        .querySelectorAll('section[id^="seccion"], .section-base')
        .forEach((s) => {
          s.classList.add("hidden");
        });

      // Mostrar la elegida
      targetSection.classList.remove("hidden");
      targetSection.classList.add("animate-in");

      // Actualizar Header y Botones
      const btn = document.getElementById(btnId);
      if (btn) {
        // Obtenemos el texto del botón (ej: "Sugerencias")
        const nombreSeccion = btn.innerText.trim();

        // Actualizamos el título del Header principal
        const headerTitle = document.getElementById("headerTitle");
        if (headerTitle) {
          headerTitle.textContent = nombreSeccion;
        }

        // Feedback visual en los botones
        document
          .querySelectorAll(".nav-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      }
    } else {
      console.warn(`⚠️ No se encontró la sección: ${sectionId}`);
    }
    this.showLoading(false);
  },

  mostrarErrorResultados: function (mensaje) {
    const container = document.getElementById("containerResultados");
    if (container) {
      container.innerHTML = `
                <div class="p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
                    <p class="font-medium">${mensaje}</p>
                </div>
            `;
    }
  },

  actualizarDiasSemanaLaboral(fechaDomingo) {
    const selectCompletado = document.getElementById("fechaCompletado");
    if (!selectCompletado) return;

    selectCompletado.innerHTML =
      '<option value="">Seleccione día de fin</option>';

    if (!fechaDomingo) {
      selectCompletado.disabled = true;
      return;
    }

    // 💡 SOLUCIÓN: Desglosamos la fecha para evitar desfases de zona horaria UTC
    const [year, month, day] = fechaDomingo.split("-").map(Number);
    const base = new Date(year, month - 1, day);

    for (let i = 1; i <= 6; i++) {
      const diaLab = new Date(base);
      diaLab.setDate(base.getDate() + i);

      const iso = diaLab.toISOString().split("T")[0];

      const nombreDia = diaLab.toLocaleDateString("es-AR", { weekday: "long" });
      const fechaNumerica = diaLab
        .toLocaleDateString("es-AR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        .replace(/\//g, "-");

      const option = document.createElement("option");
      option.value = iso;
      option.textContent = `${nombreDia.charAt(0).toUpperCase() + nombreDia.slice(1)} ${fechaNumerica}`;
      selectCompletado.appendChild(option);
    }
    selectCompletado.disabled = false;
  },

  renderizarPropuestaAgenda(propuesta) {
    Tables.renderVistaPreviaAgenda(propuesta);
    const contenedor = document.getElementById("containerPropuesta");
    const acciones = document.getElementById("accionesPropuesta");
    if (!contenedor) return;

    if (!propuesta || propuesta.length === 0) {
      contenedor.innerHTML = `<p class="p-8 text-center text-gray-400">No se encontraron territorios disponibles para estas fechas.</p>`;
      acciones.classList.add("hidden");
      return;
    }

    let html = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Turno</th>
                        <th>Territorio</th>
                        <th>Zona</th>
                        <th>Conductor / Encuentro</th>
                    </tr>
                </thead>
                <tbody>`;

    propuesta.forEach((item, index) => {
      const fechaObj = new Date(item.fecha + "T00:00:00");
      const fechaLegible = fechaObj.toLocaleDateString("es-AR", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      });

      html += `
                <tr class="propuesta-row" data-index="${index}">
                    <td class="font-medium text-gray-600">${fechaLegible}</td>
                    <td><span class="badge-turno">${item.turno}</span></td>
                    <td><span class="territorio-badge">T-${item.numero}</span></td>
                    <td><span class="text-xs text-gray-400 font-mono">Z-${item.zona}</span></td>
                    <td>
                        <input type="text" 
                               class="form-input text-xs input-conductor" 
                               placeholder="Nombre del conductor..."
                               data-territorio="${item.territorio_id}"
                               data-fecha="${item.fecha}"
                               data-turno="${item.turno}">
                    </td>
                </tr>`;
    });

    html += `</tbody></table>`;
    contenedor.innerHTML = html;
    acciones.classList.remove("hidden"); // Mostrar botón de confirmar
  },

  renderizarHistorialAgenda(propuesta) {
    const semanas = Array.isArray(propuesta) ? propuesta : [];
    const tabla = document.getElementById("tablaHistorialAgenda");
    if (!tabla) {
      console.error(
        "No se encontró el elemento #tablaHistorialAgenda en el HTML",
      );
      return;
    }

    const hayDatos = semanas.some(
      (s) => Array.isArray(s.salidas) && s.salidas.length > 0,
    );
    if (!hayDatos) {
      tabla.innerHTML = `<tr><td colspan="3" class="p-4 text-center text-gray-500 italic">No hay territorios propuestos.</td></tr>`;
      return;
    }

    tabla.innerHTML = semanas
      .map((semana) => {
        const salidas = semana.salidas || [];
        if (salidas.length === 0) return "";

        const filas = salidas
          .map((s, i) => {
            const horario = s.horario || "---";
            const territorio = s.territorio_numero || s.territorio_id || "---";
            const zebra = i % 2 === 0 ? "bg-white" : "bg-green-50";

            // Tomamos el primer conductor sugerido de la lista de disponibles (priorizado por sexo)
            const primerConductor =
              s.conductores_disponibles && s.conductores_disponibles.length > 0
                ? s.conductores_disponibles[0].nombre_completo
                : s.conductor_nombre || "Sin asignar";

            return `
                    <tr class="${zebra} border-b border-green-100">
                        <td class="p-2 text-sm font-semibold text-center" style="color: var(--gray-800);">${horario}</td>
                        <td class="p-2 text-sm font-bold text-center font-mono" style="color: var(--green-600);">${territorio}</td>
                        <td class="p-2 text-sm font-medium text-center" style="color: var(--gray-800);">${primerConductor}</td>
                    </tr>`;
          })
          .join("");

        return `
                <tr>
                    <td colspan="3" class="p-2 text-center font-bold uppercase text-xs tracking-wide" style="background: var(--gray-900); color: #ffffff;">
                        ${semana.rango_fechas}
                    </td>
                </tr>
                <tr style="background: var(--green-600);">
                    <th class="p-2 text-center font-bold text-xs uppercase" style="color: #201e1ed2;">Horarios</th>
                    <th class="p-2 text-center font-bold text-xs uppercase" style="color: #201e1ed2;;">Territorio</th>
                    <th class="p-2 text-center font-bold text-xs uppercase" style="color: #201e1ed2;;">Conductor</th>
                </tr>
                ${filas}
            `;
      })
      .join("");
  },

  renderTablaReporteSemanal(reportes) {
    Tables.renderTablaReporteSemanal(reportes);
    requestAnimationFrame(() => {
      sincronizarCardsMobile(
        "#tablaReporteSemanalBody, #tablaReportesSemanales tbody, #resultadoReportes tbody",
        "reportesCardsMobile",
        (c) => ({
          titulo: c[2] || "Sin conductor",
          badge: c[0] ? `T-${c[0].replace(/^T-?/i, "")}` : "",
          meta: [
            ["Zona", c[1]],
            ["Asignado", c[3]],
            ["Completado", c[4]],
            ["Abarcado", c[5]],
          ],
        }),
      );
    });
  },
};

export function sincronizarCardsMobile(tbodySelector, targetId, mapRow) {
  const target = document.getElementById(targetId);
  const tbody = document.querySelector(tbodySelector);
  if (!target || !tbody) return;

  const rows = Array.from(tbody.querySelectorAll("tr"));
  if (!rows.length) {
    target.innerHTML = `<div class="comp-empty">Sin registros para mostrar.</div>`;
    return;
  }

  target.innerHTML = rows
    .map((tr) => {
      const cells = Array.from(tr.children).map((td) => td.textContent.trim());
      const data = mapRow(cells, tr);
      if (!data) return "";

      const metaHtml = (data.meta || [])
        .map(([k, v]) => `<span><strong>${k}:</strong> ${v || "-"}</span>`)
        .join("");

      const actionsHtml = data.actionsHtml
        ? `<div class="mobile-card-actions">${data.actionsHtml}</div>`
        : "";

      return `
        <article class="mobile-card-item">
          <div class="mobile-card-top">
            <span>${data.titulo}</span>
            ${data.badge ? `<span class="comp-badge">${data.badge}</span>` : ""}
          </div>
          <div class="mobile-card-meta">${metaHtml}</div>
          ${actionsHtml}
        </article>
      `;
    })
    .join("");
}

// --- EXPOSICIÓN GLOBAL PARA DELEGACIÓN DE EVENTOS ---
// Inicialización controlada
window.UI = {
  // Esta función maneja el cambio de pestaña Y la carga de datos
  verAgendaGuardada: async () => {
    console.log("📅 Accediendo a la sección Agenda...");

    document
      .querySelectorAll(".section-base, section")
      .forEach((s) => s.classList.add("hidden"));
    const seccion = document.getElementById("seccionAgenda");
    if (seccion) {
      seccion.classList.remove("hidden");
    }

    try {
      await Promise.all([
        Controller.cargarDashboardCompleto("1-20"),
        Controller.cargarHistorial(),
      ]);
    } catch (err) {
      console.error("❌ Error al refrescar datos desde la agenda:", err);
    }
  },

  manejarGenerarAgenda: async () => {
    const fecha = document.getElementById("fechaInicioAgenda")?.value; // Cambiado de inputFechaInicio a fechaInicioAgenda
    if (!fecha) {
      alert("Por favor, selecciona una fecha de inicio.");
      return;
    }
    console.log("🛠️ Generando propuesta para:", fecha);
    await Controller.prepararAgendaQuincenal(fecha);
  },

  manejarConfirmarAgenda: async () => {
    console.log("💾 Confirmando agenda definitiva...");
    // Recolectamos los datos de la tabla que Tables.js renderizó
    // Si no tienes una variable global, el controller debería buscar en el DOM
    await Controller.confirmarAgendaDefinitiva(
      window.datosPropuestaActual || [],
    );
  },

  seleccionarTerritorio: async (numero) => {
    console.log(`🎯 Seleccionando Territorio: ${numero}`);

    try {
      UIManager.showLoading(true);

      // 1. Obtener datos detallados del territorio desde el Controller
      // Esto debería traer: { info, asignaciones, stats_grafico }
      const datos = await Controller.obtenerDetalleTerritorio(numero);

      // 2. Actualizar el título del Dashboard
      const headerTitle = document.getElementById("headerTitle");
      if (headerTitle)
        headerTitle.textContent = `Dashboard: Territorio ${numero}`;

      // 3. Renderizar el Historial (Tabla)
      if (datos.asignaciones) {
        UIManager.renderAsignaciones(numero, datos.asignaciones);
      }

      // 4. Renderizar los Gráficos (Las barras que mencionás)
      if (window.Charts && window.Charts.renderBarChart) {
        // Usamos el nombre real: renderBarChart
        // Y le pasamos el ID del canvas que confirmamos que debe existir
        window.Charts.renderBarChart("graficoProgreso", datos.stats || datos);
      }

      // 5. Opcional: Hacer scroll suave hasta los resultados o cambiar de pestaña
      document
        .getElementById("seccionDashboard")
        .scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      console.error("❌ Error al cargar detalle del territorio:", error);
      UIManager.mostrarErrorResultados(
        "No se pudo cargar la información del territorio.",
      );
    } finally {
      UIManager.showLoading(false);
    }
  },

  sincronizarCardsMobile,
};

console.log("✅ window.UI vinculado con éxito al Controller");
