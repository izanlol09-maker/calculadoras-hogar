import { numero, selector, casilla, cabecera, resultado, relacionadas } from "../lib/piezas.mjs";

export const ruta = "/aire-acondicionado/";
export const tipo = "aire";
export const nombre = "Calculadora de frigorías de aire acondicionado";
export const titulo = "Calculadora de frigorías: qué aire acondicionado necesito";
export const descripcion = "Calcula las frigorías y los kW de aire acondicionado que necesita una habitación según sus m², altura, sol y aislamiento. Con tabla por metros.";
export const valores = { m2: 20, alto: 2.5, personas: 2, sol: "1", aislamiento: "1", atico: false };

const EQUIPOS = [2.5, 3.5, 5.0, 6.0, 7.0];

export function cuerpo(s, { formato, tarjetas }) {
  const v = valores;
  const filas = [10, 15, 20, 25, 30, 35, 40, 50, 60].map((m2) => {
    const fr = m2 * 100;
    const kw = EQUIPOS.find((e) => e >= fr / 860);
    return `<tr><td class="num">${m2} m²</td><td class="num">${formato(fr, 0)} frig/h</td><td class="num">${formato(fr / 860, 2)} kW</td><td class="num">${kw ? formato(kw, 1) + " kW" : "Más de 7 kW"}</td></tr>`;
  }).join("\n        ");
  return `
${cabecera({ nombre, entradilla: "Indica el tamaño de la habitación y sus condiciones y te diremos cuántas frigorías necesitas y qué potencia de split elegir." })}
<div class="contenedor">
  <div class="calculadora">
    <form class="formulario entra entra-2" data-calc="${tipo}" novalidate>
      <fieldset class="grupo">
        <legend>La habitación</legend>
        <div class="campos">
          ${numero({ nombre: "m2", etiqueta: "Superficie", valor: v.m2, unidad: "m²", paso: 0.5 })}
          ${numero({ nombre: "alto", etiqueta: "Altura del techo", valor: v.alto, unidad: "m", min: 2, paso: 0.05 })}
          ${numero({ nombre: "personas", etiqueta: "Personas habitualmente", valor: v.personas, paso: 1, ayuda: "Desde la tercera se suman 150 frigorías por persona" })}
          ${casilla({ nombre: "atico", etiqueta: "Es un ático o última planta (techo que recibe sol)", marcada: v.atico })}
        </div>
      </fieldset>
      <fieldset class="grupo">
        <legend>Sol y aislamiento</legend>
        <div class="campos">
          ${selector({ nombre: "sol", etiqueta: "Exposición al sol", opciones: [
            { valor: "1", texto: "Normal (norte o este)", elegida: v.sol === "1" },
            { valor: "1.15", texto: "Mucho sol (sur u oeste, grandes ventanales)", elegida: v.sol === "1.15" }
          ] })}
          ${selector({ nombre: "aislamiento", etiqueta: "Aislamiento", opciones: [
            { valor: "0.9", texto: "Bueno (vivienda reciente, doble cristal)", elegida: v.aislamiento === "0.9" },
            { valor: "1", texto: "Normal", elegida: v.aislamiento === "1" },
            { valor: "1.15", texto: "Malo (ventanas antiguas, fachada sin aislar)", elegida: v.aislamiento === "1.15" }
          ] })}
        </div>
      </fieldset>
    </form>
    ${resultado({
      titulo: "Necesitas aproximadamente", s, formato, unidad: "frig/h",
      filas: [["Potencia frigorífica", "kw"], ["Equivalente en BTU", "btu"]],
      extra: `<div class="recomendacion">Equipo recomendado: <strong data-out="equipo">${s.equipo}</strong></div>
        <p class="nota">Estimación para viviendas. Para locales, cocinas abiertas o casos especiales, pide un estudio a un instalador.</p>`
    })}
  </div>
</div>

<article class="estrecho guia">
  <h2 class="aparece">La regla de las 100 frigorías por metro cuadrado</h2>
  <p>En España se suele partir de una regla práctica: unas 100 frigorías por hora por cada metro cuadrado, para una altura de techo de unos 2,5 m. A partir de ahí se ajusta según lo que caliente la habitación: el sol que le da, si es un ático, el aislamiento y cuántas personas hay dentro.</p>
  <ol>
    <li><strong>Base</strong> = m² × 100 × (altura ÷ 2,5).</li>
    <li><strong>Ajustes</strong>: +15 % si da mucho el sol, +15 % si es un ático, +15 % si el aislamiento es malo o −10 % si es bueno.</li>
    <li><strong>Personas</strong>: +150 frigorías por cada persona a partir de la tercera.</li>
    <li><strong>Elegir equipo</strong>: el split comercial cuya potencia en frío iguale o supere el resultado.</li>
  </ol>

  <div class="ejemplo aparece">
    <strong>Ejemplo resuelto: dormitorio de 20 m²</strong><br>
    Con techo de 2,5 m, orientación normal y aislamiento normal: 20 × 100 = 2.000 frigorías, unos ${formato(2000 / 860, 2)} kW. El equipo comercial que lo cubre es un split de 2,5 kW. Si ese mismo dormitorio diera al oeste y fuera un ático, la cifra subiría a unas ${formato(2000 * 1.15 * 1.15, 0)} frigorías y convendría uno de 3,5 kW.
  </div>

  <h2 class="aparece">Frigorías, kW y BTU: equivalencias</h2>
  <p>Los fabricantes indican la potencia en kW, pero muchas guías hablan de frigorías y los equipos importados de BTU. Las equivalencias son:</p>
  <ul>
    <li>1 kW ≈ 860 frigorías por hora.</li>
    <li>1 frigoría por hora ≈ 3,97 BTU por hora.</li>
    <li>Un equipo de «12.000 BTU» equivale más o menos a 3,5 kW o 3.000 frigorías.</li>
  </ul>

  <h2 class="aparece">Tabla rápida por metros cuadrados</h2>
  <p>Para habitaciones con techo de 2,5 m, orientación y aislamiento normales:</p>
  <div class="tabla-envoltorio aparece">
    <table>
      <thead><tr><th class="num">Superficie</th><th class="num">Frigorías</th><th class="num">Potencia</th><th class="num">Split recomendado</th></tr></thead>
      <tbody>
        ${filas}
      </tbody>
    </table>
  </div>

  <h2 class="aparece">Ni corto ni sobrado</h2>
  <p>Un equipo pequeño trabajará siempre al máximo, gastará más y no llegará a enfriar en las horas de más calor. Uno demasiado grande enfría rápido pero arranca y para constantemente, deshumidifica peor y cuesta más. Por eso conviene elegir el primer tamaño que cubre el cálculo, no dos tallas por encima.</p>
  <div class="aviso aparece"><strong>¿Cuánto gastará?</strong> El consumo eléctrico real es bastante menor que la potencia en frío: un split de 3,5 kW suele gastar en torno a 1 kW de electricidad. Puedes calcular lo que te costará al mes con la <a href="/consumo-electrico/">calculadora de consumo eléctrico</a>.</div>

  <h2 class="aparece">Preguntas frecuentes</h2>
  <details><summary>¿Sirve el mismo cálculo para la bomba de calor en invierno?</summary><p>Como orientación sí: los equipos de bomba de calor suelen dar algo más de potencia en calor que en frío. En zonas muy frías o casas mal aisladas, la calefacción puede necesitar más potencia que la refrigeración.</p></details>
  <details><summary>¿Puedo poner un solo aparato para dos habitaciones?</summary><p>El aire no pasa bien de una habitación a otra aunque la puerta esté abierta. Para varias estancias funciona mejor un multisplit o un sistema por conductos.</p></details>
  <details><summary>¿Qué es mejor, inverter o no inverter?</summary><p>Hoy casi todos los equipos domésticos son inverter: regulan la potencia en lugar de encenderse y apagarse, lo que reduce el consumo y el ruido.</p></details>

  ${relacionadas(tarjetas, ruta)}
</article>`;
}
