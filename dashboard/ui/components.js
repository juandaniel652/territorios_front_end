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