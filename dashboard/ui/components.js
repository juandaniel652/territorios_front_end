// dashboard/ui/components.js
import { COLOR_POR_TERRITORIO, esColorClaro } from "../config.js";
export const Components = {
    /**
     * Genera las filas de la Planilla S-13 con el estilo corporativo
     */
    createS13Rows(data) {
        return data.map(terr => {
            const historial = terr.historial || [];
            let rowHtml = `
                <tr style="border-bottom: 1.5px solid #000; height: 42px;">
                    <td style="border-right: 1.5px solid #000; font-weight: bold; background: #f9fafb;">
                        ${String(terr.numero || terr.id).padStart(2, '0')}
                    </td>
                    <td style="border-right: 1.5px solid #000; font-size: 10px;">
                        ${terr.ultima_fecha_anterior || '—'}
                    </td>
            `;

            // Forzamos las 5 columnas de historial para mantener la estructura profesional
            for (let i = 0; i < 5; i++) {
                const reg = historial[i];
                const borderStyle = (i === 4) ? '' : 'border-right: 1.5px solid #000;';
                
                if (reg) {
                    rowHtml += `
                        <td style="border-right: 1px solid #000; font-size: 9px; text-align: left; padding: 2px 4px;">
                            <strong style="display:block;">${reg.conductor}</strong>
                            <span style="color:#666">${reg.fecha_asignado}</span>
                        </td>
                        <td style="${borderStyle} font-size: 9px;">${reg.fecha_completado || ''}</td>`;
                } else {
                    rowHtml += `<td style="border-right: 1px solid #000;"></td><td style="${borderStyle}"></td>`;
                }
            }
            rowHtml += `</tr>`;
            return rowHtml;
        }).join('');
    }
};



function aplicarEstiloCuadradoManzana(labelEl, inputEl, colorTerritorio) {
  const checked = inputEl.checked;
  const textoOscuro = esColorClaro(colorTerritorio);

  labelEl.style.borderColor = checked ? colorTerritorio : "#cbd5e1";
  labelEl.style.backgroundColor = checked ? colorTerritorio : "#ffffff";
  labelEl.style.color = checked
    ? textoOscuro
      ? "#171b24"
      : "#ffffff"
    : "#334155";
  labelEl.style.boxShadow = checked ? `0 0 0 2px ${colorTerritorio}33` : "none";
  labelEl.style.transform = checked ? "scale(1.03)" : "scale(1)";
}

export function renderCuadradosManzanas(contenedor, numeroTerritorio, letras) {
  const color = COLOR_POR_TERRITORIO[numeroTerritorio] || "#16a34a";
  contenedor.innerHTML = "";

  letras.forEach((letra) => {
    const label = document.createElement("label");
    label.style.cssText = `
      position: relative;
      width: 64px;
      height: 64px;
      border: 2px solid #cbd5e1;
      border-radius: 10px;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      user-select: none;
      font-weight: 600;
      transition: all 0.15s ease;
      background: #ffffff;
      color: #334155;
    `;

    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "manzana_letra";
    input.value = letra;
    input.style.cssText = `
      position: absolute;
      opacity: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      cursor: pointer;
    `;

    const spanLetra = document.createElement("span");
    spanLetra.textContent = letra.toUpperCase();
    spanLetra.style.fontSize = "16px";

    const spanIndicador = document.createElement("span");
    spanIndicador.style.cssText = `
      width: 10px;
      height: 10px;
      border-radius: 2px;
      background: ${color};
      margin-top: 4px;
      border: 1px solid rgba(0, 0, 0, 0.15);
    `;

    input.addEventListener("change", () => {
      aplicarEstiloCuadradoManzana(label, input, color);
      const poly = document.querySelector(
        `#territorio-${numeroTerritorio} polygon[data-letra="${letra}"]`,
      );
      if (poly) {
        poly.style.fill = input.checked ? color : "";
      }
    });

    label.append(input, spanLetra, spanIndicador);
    contenedor.appendChild(label);
  });
}

function csEscape(val) {
  return String(val ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function csMapsUrl(casa) {
  if (casa.enlace && casa.enlace.trim().startsWith("http")) {
    return casa.enlace.trim();
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(casa.direccion || "")}`;
}

export function switchCsTab(tab = "zona") {
  const esZona = tab === "zona";
  document.getElementById("csVistaZona")?.classList.toggle("hidden", !esZona);
  document.getElementById("csVistaAgregar")?.classList.toggle("hidden", esZona);

  const btnZona = document.getElementById("tabCsPorZona");
  const btnAgregar = document.getElementById("tabCsAgregar");
  if (btnZona) btnZona.className = esZona ? "btn-primary-sm" : "btn-secondary-sm";
  if (btnAgregar) btnAgregar.className = esZona ? "btn-secondary-sm" : "btn-primary-sm";
}

export function renderCasasSenaladasGrid(data) {
  const grid = document.getElementById("csGrid");
  const resumen = document.getElementById("csResumen");
  const zonasGrupo = document.getElementById("csZonasGrupo");
  if (!grid) return;

  const zonaActiva = data?.zona ?? 1;

  if (zonasGrupo) {
    zonasGrupo.innerHTML = [1, 2, 3]
      .map(
        (z) =>
          `<button type="button" data-cs-zona="${z}" class="${z === zonaActiva ? "btn-primary-sm" : "btn-secondary-sm"}">Zona ${z}</button>`,
      )
      .join("");
  }

  if (resumen && data) {
    resumen.innerHTML = `
      <span class="kpi-card" style="padding: 8px 14px;">Zona <strong>${csEscape(data.zona)}</strong></span>
      <span class="kpi-card" style="padding: 8px 14px;">Territorios <strong>${csEscape(data.total_territorios ?? 0)}</strong></span>
      <span class="kpi-card" style="padding: 8px 14px;">Manzanas <strong>${csEscape(data.total_manzanas ?? 0)}</strong></span>
      <span class="kpi-card" style="padding: 8px 14px;">Casas <strong>${csEscape(data.total_casas ?? 0)}</strong></span>
    `;
  }

  const territorios = Array.isArray(data?.territorios) ? data.territorios : [];
  if (!territorios.length) {
    grid.innerHTML = `<div class="kpi-card" style="grid-column: 1 / -1;">Sin casas señaladas para esta zona.</div>`;
    return;
  }

  grid.innerHTML = territorios
    .map((t) => {
      const manzanasHtml = (t.manzanas || [])
        .map((m) => {
          const casasHtml = (m.casas || [])
            .map(
              (c) => `
              <div style="border: 1px solid var(--gray-100); background: var(--gray-50); border-radius: 8px; padding: 10px 12px; margin-bottom: 8px;">
                <div style="display: flex; justify-content: space-between; gap: 8px;">
                  <a href="${csEscape(csMapsUrl(c))}" target="_blank" rel="noopener noreferrer" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">
                    ${csEscape(c.direccion)}
                  </a>
                  <span style="font-family: var(--font-mono); font-size: 12px; color: var(--gray-400);">${csEscape(c.fecha)}</span>
                </div>
                ${c.comentarios ? `<p style="margin: 6px 0 0; font-size: 13px; color: var(--gray-600);">${csEscape(c.comentarios)}</p>` : ""}
              </div>
            `,
            )
            .join("");

          return `
            <div style="border-left: 3px solid var(--gray-900); padding-left: 10px; margin-bottom: 12px;">
              <div style="font-family: var(--font-mono); font-size: 11px; color: var(--gray-400); text-transform: uppercase; margin-bottom: 6px;">
                Manzana ${csEscape(m.letra)}
              </div>
              ${casasHtml}
            </div>
          `;
        })
        .join("");

      return `
        <article class="kpi-card" style="padding: 0; overflow: hidden;">
          <div style="background: var(--gray-900); color: #fff; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;">
            <strong>Territorio ${csEscape(t.numero)}</strong>
            <span style="font-family: var(--font-mono); font-size: 12px;">${csEscape(t.total_casas ?? 0)} casa(s)</span>
          </div>
          <div style="padding: 14px 16px;">${manzanasHtml}</div>
        </article>
      `;
    })
    .join("");
}