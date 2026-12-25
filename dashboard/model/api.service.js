// dashboard/model/api.service.js
import { CONFIG, getHeaders, handleResponse } from "../config.js";

export const Api = {
  // --- TERRITORIOS & SUGERENCIAS ---
  async getSugerencias(rangoStr) {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/sugerencias?rango=${rangoStr}`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async getTerritorio(numero) {
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/territorios/${numero}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getHistorialPosicionado(numero) {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/${numero}/historial-posicionado`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async getManzanasResumen(numero) {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/${numero}/manzanas-resumen`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async getManzanaHistorial(numeroTerritorio, letra, soloCompletadas = false) {
    const params = new URLSearchParams({
      solo_completadas: String(Boolean(soloCompletadas)),
    });
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/${numeroTerritorio}/manzanas/${encodeURIComponent(letra)}/historial?${params}`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  // --- REPORTES ---
  async getSemanasDisponibles() {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/reportes/semanas-disponibles`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async getSemanasConReportes() {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/reportes/semanas-con-reportes`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async getReporteSemanalManual(fechaInicio, fechaFin) {
    const params = new URLSearchParams({
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
    });
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/reportes/semanal_manual?${params}`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  // --- MOTOR DE AGENDA ---
  async generarPlanQuincenal(fechaInicio) {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/generar-plan?fecha_inicio=${fechaInicio}`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async confirmarAgenda(payload) {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/territorios/confirmar-agenda`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return handleResponse(res);
  },

  async getHistorialAgenda() {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/asignaciones/historial`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async getSugerenciaCombinada() {
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/agenda/sugerir-combinada`,
      { headers: getHeaders() },
    );
    const data = await handleResponse(res);
    return data.propuesta;
  },

  // --- CRUD DE ASIGNACIONES INDIVIDUALES ---
  async crearAsignacion(datos) {
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/asignaciones`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    return handleResponse(res);
  },

  async actualizarAsignacion(id, datos) {
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/asignaciones/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    return handleResponse(res);
  },

  async actualizarSalida(id, datos) {
    return this.actualizarAsignacion(id, datos);
  },

  async eliminarAsignacion(id) {
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/asignaciones/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // --- PLANILLAS ---
  async getPlanillas() {
  const res = await fetch(`${CONFIG.BASE_URL}/api/v1/planillas/`, {
    headers: getHeaders(),
  });
  const data = await handleResponse(res);
  return Array.isArray(data) ? data : [];
},

  async getTotalPlanillas() {
    try {
      const res = await fetch(`${CONFIG.BASE_URL}/api/v1/planillas/total`, {
        headers: getHeaders(),
      });
      return await handleResponse(res);
    } catch {
      const historial = await this.getHistorialAgenda().catch(() => []);
      const lista = Array.isArray(historial) ? historial : (historial?.items ?? []);
      return { total: lista.length, fallback: true };
    }
  },

  async getTotalPlanillasCompletas() {
    try {
      const res = await fetch(
        `${CONFIG.BASE_URL}/api/v1/planillas/total-completas`,
        { headers: getHeaders() },
      );
      return await handleResponse(res);
    } catch {
      const historial = await this.getHistorialAgenda().catch(() => []);
      const lista = Array.isArray(historial) ? historial : (historial?.items ?? []);
      const completas = lista.filter((item) => Boolean(item?.fecha_completado)).length;
      return { total: completas, fallback: true };
    }
  },

  // --- CASAS SEÑALADAS ---
  async getCasasSenaladas(soloActivas = null) {
    const params = new URLSearchParams();
    if (soloActivas !== null) {
      params.set("solo_activas", String(Boolean(soloActivas)));
    }
    const qs = params.toString() ? `?${params}` : "";
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/casas-senaladas${qs}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getCasasSenaladasPorZona(zona, soloActivas = true) {
    const params = new URLSearchParams({
      zona: String(zona),
      solo_activas: String(Boolean(soloActivas)),
    });
    const res = await fetch(
      `${CONFIG.BASE_URL}/api/v1/casas-senaladas/por-zona?${params}`,
      { headers: getHeaders() },
    );
    return handleResponse(res);
  },

  async crearCasaSenalada(datos) {
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/casas-senaladas`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    return handleResponse(res);
  },

  async actualizarCasaSenalada(id, datos) {
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/casas-senaladas/${id}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    return handleResponse(res);
  },

  async eliminarCasaSenalada(id) {
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/casas-senaladas/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getManzanasConId(numeroTerritorio) {
    const resumen = await this.getManzanasResumen(numeroTerritorio);

    if (Array.isArray(resumen?.manzanas) && resumen.manzanas.length) {
      return resumen.manzanas.map((m) => ({
        id: m.manzana_id ?? m.id ?? null,
        letra: String(m.letra ?? "").trim().toUpperCase(),
      }));
    }

    const letras = Array.isArray(resumen?.letras_manzanas)
      ? resumen.letras_manzanas
      : [];

    // Fallback si tu router expone el detalle de manzanas del territorio
    if (letras.length && CONFIG.BASE_URL) {
      try {
        const res = await fetch(
          `${CONFIG.BASE_URL}/api/v1/territorios/${numeroTerritorio}/manzanas`,
          { headers: getHeaders() },
        );
        const data = await handleResponse(res);
        if (Array.isArray(data)) {
          return data.map((m) => ({
            id: m.manzana_id ?? m.id ?? null,
            letra: String(m.letra ?? "").trim().toUpperCase(),
          }));
        }
      } catch {
        // Si no existe esa ruta, devolvemos las letras para selección visual
      }
    }

    return letras.map((letra) => ({
      id: null,
      letra: String(letra).trim().toUpperCase(),
    }));
  },

  async compararTerritorios(territorioA, territorioB) {
    const params = new URLSearchParams({
      territorio_a: String(territorioA),
      territorio_b: String(territorioB),
    });
    const res = await fetch(`${CONFIG.BASE_URL}/api/v1/territorios/comparar?${params}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
};

window.Api = Api;