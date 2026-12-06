// Piezas HTML compartidas por las páginas de calculadora
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export function numero({ nombre, etiqueta, valor, unidad = "", min = 0, max, paso = "any", ayuda = "", ancho = false }) {
  const id = "c-" + nombre;
  return `<div class="campo${ancho ? " ancho" : ""}">
          <label for="${id}">${etiqueta}</label>
          <div class="entrada"><input type="number" id="${id}" name="${nombre}" value="${valor}" min="${min}"${max !== undefined ? ` max="${max}"` : ""} step="${paso}" inputmode="decimal">${unidad ? `<span class="unidad">${unidad}</span>` : ""}</div>
          ${ayuda ? `<span class="ayuda">${ayuda}</span>` : ""}
        </div>`;
}

export function selector({ nombre, etiqueta, opciones, ayuda = "", ancho = false }) {
  const id = "c-" + nombre;
  const ops = opciones.map((o) => {
    const extra = Object.entries(o.datos || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("");
    return `<option value="${esc(o.valor)}"${o.elegida ? " selected" : ""}${extra}>${o.texto}</option>`;
  }).join("");
  return `<div class="campo${ancho ? " ancho" : ""}">
          <label for="${id}">${etiqueta}</label>
          <select id="${id}" name="${nombre}">${ops}</select>
          ${ayuda ? `<span class="ayuda">${ayuda}</span>` : ""}
        </div>`;
}

export function casilla({ nombre, etiqueta, marcada = false }) {
  return `<div class="campo ancho"><label class="casilla"><input type="checkbox" name="${nombre}"${marcada ? " checked" : ""}> ${etiqueta}</label></div>`;
}

export function cabecera({ nombre, entradilla }) {
  return `
<div class="contenedor cabeza-pagina">
  <div class="migas"><a href="/">Inicio</a> › ${nombre}</div>
  <h1 class="entra">${nombre}</h1>
  <p class="entra entra-2">${entradilla}</p>
</div>`;
}

/* Bloque de resultado: s.principal ya calculado en la generación, así la
   página muestra un resultado correcto aunque no haya JavaScript */
export function resultado({ titulo, s, formato, unidad, filas, extra = "" }) {
  return `<aside class="resultado entra entra-3" aria-live="polite">
        <h2>${titulo}</h2>
        <div class="cifra" data-principal data-valor="${s.principal}"><span data-num>${formato(s.principal, s.decimales)}</span><small>${unidad}</small></div>
        <ul class="detalle">
          ${filas.map(([texto, clave]) => `<li><span>${texto}</span><strong data-out="${clave}">${s[clave]}</strong></li>`).join("\n          ")}
        </ul>
        ${extra}
      </aside>`;
}

export function relacionadas(tarjetas, ruta) {
  return `<section class="relacionadas">
    <h2>Otras calculadoras</h2>
    <div class="rejilla">${tarjetas(ruta)}</div>
  </section>`;
}
