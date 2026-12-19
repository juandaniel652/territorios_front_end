// dashboard/config.js
const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

export const CONFIG = {
  BASE_URL: isLocal
    ? "http://127.0.0.1:8000"
    : "https://backend-territorios.onrender.com",
};

/**
 * Genera los encabezados necesarios para las peticiones Fetch.
 */
export function getHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };

  // Si en el futuro usas tokens (por ejemplo, de auth.service.js)
  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Manejador genérico de respuestas para centralizar errores de API.
 */
export async function handleResponse(response) {
  // 🚨 Interceptor de Sesión Expirada (401 Unauthorized)
  if (response.status === 401) {
    console.warn("⚠️ Código 401 detectado: Sesión expirada.");

    // Importamos el Modal dinámicamente para evitar referencias circulares entre UI y Config
    import("./ui/modals.js")
      .then(({ Modals }) => {
        Modals.abrirSesionExpirada();
      })
      .catch((err) => {
        console.error("Error cargando el modal de sesión expirada:", err);
        // Fallback clásico si algo falla cargando el módulo

        window.location.href = "/login/index.html";
      });

    throw new Error("No se pudo validar el token");
  }

  // Tu lógica actual para procesar respuestas del backend...
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail || `Error en la petición: ${response.status}`,
    );
  }

  // Retorna el JSON normalmente si todo salió bien
  return response.json();
}

export const COLOR_POR_TERRITORIO = {
  1: "#D92B2B",
  2: "#6E3B1E",
  3: "#7E3F98",
  4: "#F3E7C3",
  5: "#BFC4C9",
  6: "#F26522",
  7: "#18C928",
  8: "#66B2FF",
  9: "#E6A8C5",
  10: "#5A5E63",
  11: "#1E62D0",
  12: "#F7E831",
  13: "#F3E7C3",
  14: "#7A1F2B",
  15: "#4A6B82",
  16: "#18C928",
  17: "#66B2FF",
  18: "#7E3F98",
  19: "#E6A8C5",
  20: "#66B2FF",
  21: "#5A5E63",
  22: "#E6A8C5",
  23: "#F3E7C3",
  24: "#1E62D0",
  25: "#18C928",
  26: "#F26522",
  27: "#F7E831",
  28: "#4A6B82",
  29: "#BFC4C9",
  30: "#4A6B82",
  31: "#F7E831",
  32: "#E6A8C5",
  33: "#39B58E",
  34: "#E5B822",
  35: "#4A6B82",
  36: "#66B2FF",
  37: "#6E3B1E",
  38: "#D92B2B",
  39: "#39B58E",
  40: "#6E3B1E",
  41: "#F3E7C3",
  42: "#D92B2B",
  43: "#BFC4C9",
  44: "#E6A8C5",
  45: "#F7E831",
  46: "#1E62D0",
  47: "#5A5E63",
  48: "#18C928",
  49: "#F7E831",
  50: "#F26522",
  51: "#7E3F98",
  52: "#7A1F2B",
  53: "#66B2FF",
  54: "#D81B60",
  55: "#4A6B82",
  56: "#F3E7C3",
  57: "#D92B2B",
  58: "#6E3B1E",
  59: "#18C928",
  60: "#18C928",
};

export function esColorClaro(hex) {
  const limpio = (hex || "").replace("#", "");
  if (limpio.length !== 6) return false;
  const r = parseInt(limpio.slice(0, 2), 16);
  const g = parseInt(limpio.slice(2, 4), 16);
  const b = parseInt(limpio.slice(4, 6), 16);
  const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminancia > 0.65;
}