import { numero, selector, cabecera, resultado, relacionadas } from "../lib/piezas.mjs";

export const ruta = "/azulejos/";
export const tipo = "azulejos";
export const nombre = "Calculadora de azulejos";
export const titulo = "Calculadora de azulejos y baldosas: cuántas cajas necesito";
export const descripcion = "Calcula cuántos azulejos, baldosas y cajas necesitas para una pared o un suelo, descontando puertas y ventanas y con el margen de corte según la colocación.";
export const valores = { largo: 3, alto: 2.4, huecos: 1.6, piezaA: 30, piezaB: 60, m2Caja: 1.44, desperdicio: "0.10" };

export function cuerpo(s, { formato, tarjetas }) {
  const v = valores;
  return `
${cabecera({ nombre, entradilla: "Sirve para alicatar una pared o embaldosar un suelo. Indica la superficie, el tamaño de la pieza y lo que trae cada caja." })}
<div class="contenedor">
  <div class="calculadora">
    <form class="formulario entra entra-2" data-calc="${tipo}" novalidate>
      <fieldset class="grupo">
        <legend>Superficie</legend>
        <div class="campos">
          ${numero({ nombre: "largo", etiqueta: "Largo", valor: v.largo, unidad: "m", paso: 0.05 })}
          ${numero({ nombre: "alto", etiqueta: "Alto (o ancho si es suelo)", valor: v.alto, unidad: "m", paso: 0.05 })}
          ${numero({ nombre: "huecos", etiqueta: "Huecos a descontar", valor: v.huecos, unidad: "m²", paso: 0.1, ancho: true, ayuda: "Puertas, ventanas o la zona tras un mueble fijo. Una puerta son unos 1,6 m²" })}
        </div>
      </fieldset>
      <fieldset class="grupo">
        <legend>La pieza</legend>
        <div class="campos">
          ${numero({ nombre: "piezaA", etiqueta: "Lado corto", valor: v.piezaA, unidad: "cm", paso: 0.5 })}
          ${numero({ nombre: "piezaB", etiqueta: "Lado largo", valor: v.piezaB, unidad: "cm", paso: 0.5 })}
          ${numero({ nombre: "m2Caja", etiqueta: "m² por caja", valor: v.m2Caja, unidad: "m²", paso: 0.01, ayuda: "Viene en la caja o en la ficha del producto" })}
          ${selector({ nombre: "desperdicio", etiqueta: "Colocación", opciones: [
            { valor: "0.10", texto: "Recta (+10 %)", elegida: v.desperdicio === "0.10" },
            { valor: "0.15", texto: "Diagonal o espiga (+15 %)" },
            { valor: "0.20", texto: "Pieza muy grande o muchos recortes (+20 %)" }
          ] })}
        </div>
      </fieldset>
    </form>
    ${resultado({
      titulo: "Necesitas comprar", s, formato, unidad: "cajas",
      filas: [["Superficie a cubrir", "superficie"], ["Con margen de corte", "conMargen"], ["Número de piezas", "piezas"], ["Lo que compras", "m2Comprados"]],
      extra: `<p class="nota">No descontamos el ancho de la junta: con juntas finas apenas cambia el resultado y deja un pequeño margen extra.</p>`
    })}
  </div>
</div>

<article class="estrecho guia">
  <h2 class="aparece">Cómo calcular los azulejos que necesitas</h2>
  <ol>
    <li><strong>Superficie</strong> = largo × alto de la pared (o largo × ancho del suelo), menos los huecos.</li>
    <li><strong>Margen</strong>: un 10 % en colocación recta, un 15 % en diagonal y hasta un 20 % con piezas grandes o muchos recortes.</li>
    <li><strong>Cajas</strong> = superficie con margen ÷ m² por caja, redondeando hacia arriba.</li>
    <li><strong>Piezas</strong> = superficie con margen ÷ superficie de una pieza (lado × lado en metros).</li>
  </ol>

  <div class="ejemplo aparece">
    <strong>Ejemplo resuelto: pared de baño de 3 × 2,4 m con una puerta</strong><br>
    3 × 2,4 = 7,2 m², menos 1,6 m² de la puerta, quedan 5,6 m². Con un 10 % de margen, ${s.conMargen}. Con piezas de 30 × 60 cm (0,18 m² cada una) salen ${s.piezas}, y con cajas de 1,44 m², ${s.principal} cajas.
  </div>

  <h2 class="aparece">Cuántas piezas trae una caja según el formato</h2>
  <p>Lo que trae cada caja depende del fabricante; estos son ejemplos habituales para hacerte una idea. Comprueba siempre los m² de la caja que vas a comprar.</p>
  <div class="tabla-envoltorio aparece">
    <table>
      <thead><tr><th>Formato</th><th class="num">m² por pieza</th><th class="num">Piezas por m²</th></tr></thead>
      <tbody>
        ${[[20, 20], [30, 30], [20, 60], [30, 60], [45, 45], [60, 60], [60, 120]].map(([a, b]) => {
          const m2 = a * b / 10000;
          return `<tr><td>${a} × ${b} cm</td><td class="num">${formato(m2, 3)} m²</td><td class="num">${formato(1 / m2, 1)}</td></tr>`;
        }).join("\n        ")}
      </tbody>
    </table>
  </div>

  <h2 class="aparece">Consejos antes de comprar</h2>
  <ul>
    <li><strong>Mismo lote y mismo calibre.</strong> Las cajas llevan impreso un código de tono y calibre. Si mezclas lotes, puede notarse la diferencia de color.</li>
    <li><strong>Las piezas grandes se rompen más al cortar.</strong> Por eso conviene un margen mayor con formatos de 60 × 120 cm o más.</li>
    <li><strong>Guarda unas cuantas piezas.</strong> Te servirán para reparar si alguna se rompe en el futuro.</li>
  </ul>

  <h2 class="aparece">Preguntas frecuentes</h2>
  <details><summary>¿Cuánto cemento cola necesito?</summary><p>Depende de la llana y del tamaño de la pieza; el fabricante del adhesivo indica el consumo en kg por m² en el saco. Multiplica ese dato por los m² de la superficie.</p></details>
  <details><summary>¿Hay que alicatar detrás de los muebles de cocina?</summary><p>No es necesario donde quedará tapado por muebles fijos. Descuéntalo como hueco para no comprar de más.</p></details>
  <details><summary>¿Qué diferencia hay entre azulejo y porcelánico?</summary><p>El porcelánico absorbe muy poca agua y es más resistente, por lo que sirve para suelos y exteriores. El azulejo de pasta blanca o roja se usa sobre todo en paredes interiores. El cálculo de cantidades es el mismo.</p></details>

  ${relacionadas(tarjetas, ruta)}
</article>`;
}
