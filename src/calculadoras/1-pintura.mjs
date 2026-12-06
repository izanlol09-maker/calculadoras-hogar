import { numero, casilla, cabecera, resultado, relacionadas } from "../lib/piezas.mjs";

export const ruta = "/pintura/";
export const tipo = "pintura";
export const nombre = "Calculadora de pintura";
export const titulo = "Calculadora de pintura: cuántos litros necesito";
export const descripcion = "Calcula los litros de pintura y los botes que necesitas para una habitación, descontando puertas y ventanas. Con fórmula y ejemplo resuelto.";
export const valores = { largo: 4, ancho: 3, alto: 2.5, puertas: 1, ventanas: 1, manos: 2, rendimiento: 10, techo: false };

export function cuerpo(s, { formato, tarjetas }) {
  const v = valores;
  return `
${cabecera({ nombre, entradilla: "Introduce las medidas de la habitación y te decimos cuántos litros de pintura comprar y en qué botes, con un 10 % de margen para no quedarte corto." })}
<div class="contenedor">
  <div class="calculadora">
    <form class="formulario entra entra-2" data-calc="${tipo}" novalidate>
      <fieldset class="grupo">
        <legend>Medidas de la habitación</legend>
        <div class="campos">
          ${numero({ nombre: "largo", etiqueta: "Largo", valor: v.largo, unidad: "m", paso: 0.1 })}
          ${numero({ nombre: "ancho", etiqueta: "Ancho", valor: v.ancho, unidad: "m", paso: 0.1 })}
          ${numero({ nombre: "alto", etiqueta: "Altura del techo", valor: v.alto, unidad: "m", paso: 0.05, ayuda: "En pisos suele ser 2,4–2,7 m" })}
          ${numero({ nombre: "puertas", etiqueta: "Puertas", valor: v.puertas, paso: 1, ayuda: "Se descuentan 1,6 m² por puerta" })}
          ${numero({ nombre: "ventanas", etiqueta: "Ventanas", valor: v.ventanas, paso: 1, ayuda: "Se descuentan 1,44 m² por ventana" })}
          ${casilla({ nombre: "techo", etiqueta: "Pintar también el techo", marcada: v.techo })}
        </div>
      </fieldset>
      <fieldset class="grupo">
        <legend>Pintura</legend>
        <div class="campos">
          ${numero({ nombre: "manos", etiqueta: "Número de manos", valor: v.manos, min: 1, max: 4, paso: 1, ayuda: "Lo normal son 2" })}
          ${numero({ nombre: "rendimiento", etiqueta: "Rendimiento", valor: v.rendimiento, unidad: "m²/L", min: 1, paso: 0.5, ayuda: "Viene en el bote; 10 es un valor típico" })}
        </div>
      </fieldset>
    </form>
    ${resultado({
      titulo: "Necesitas aproximadamente", s, formato, unidad: "litros",
      filas: [["Superficie de paredes", "paredes"], ["Superficie de techo", "techo"], ["Total a pintar", "superficie"]],
      extra: `<div class="recomendacion">Compra: <strong data-out="botes">${s.botes}</strong></div>
        <p class="nota">Incluye un 10 % extra por pérdidas en rodillo, bandeja y retoques.</p>`
    })}
  </div>
</div>

<article class="estrecho guia">
  <h2 class="aparece">Cómo se calcula la pintura de una habitación</h2>
  <p>El cálculo tiene tres pasos: sacar los metros cuadrados que vas a pintar, multiplicarlos por el número de manos y dividir entre el rendimiento de la pintura, que es cuántos metros cuadrados cubre un litro.</p>
  <ol>
    <li><strong>Superficie de paredes</strong> = perímetro × altura = 2 × (largo + ancho) × altura.</li>
    <li><strong>Restar huecos</strong>: unos 1,6 m² por cada puerta (0,8 × 2 m) y 1,44 m² por cada ventana (1,2 × 1,2 m). Si tienes un ventanal grande, mídelo y réstalo aparte.</li>
    <li><strong>Litros</strong> = superficie × manos ÷ rendimiento, y a eso le sumamos un 10 % de margen.</li>
  </ol>

  <div class="ejemplo aparece">
    <strong>Ejemplo resuelto: dormitorio de 4 × 3 m</strong><br>
    Con 2,5 m de altura, una puerta y una ventana: 2 × (4 + 3) × 2,5 = 35 m² de paredes. Restando 1,6 m² de la puerta y 1,44 m² de la ventana quedan 31,96 m². A dos manos con una pintura que rinde 10 m²/L salen 6,4 litros, y con el 10 % de margen, ${formato(s.principal, 1)} litros: ${s.botes.replace(/ \(.*\)$/, "")}.
  </div>

  <h2 class="aparece">Rendimiento de la pintura: el dato que más cambia el resultado</h2>
  <p>El rendimiento aparece en el bote o en la ficha técnica, normalmente como un rango (por ejemplo, «8–12 m²/L por mano»). Usa el valor bajo del rango si la pared es rugosa o absorbe mucho, y el alto si es lisa y ya estaba pintada.</p>
  <div class="tabla-envoltorio aparece">
    <table>
      <thead><tr><th>Situación</th><th class="num">Rendimiento orientativo</th></tr></thead>
      <tbody>
        <tr><td>Pared lisa ya pintada, mismo tono</td><td class="num">10–12 m²/L</td></tr>
        <tr><td>Pintura plástica estándar de interior</td><td class="num">8–10 m²/L</td></tr>
        <tr><td>Gotelé o pared rugosa</td><td class="num">6–8 m²/L</td></tr>
        <tr><td>Yeso o pladur nuevo sin imprimar</td><td class="num">5–7 m²/L</td></tr>
      </tbody>
    </table>
  </div>
  <p>Son valores habituales, no una norma: el dato bueno es siempre el del fabricante de tu pintura.</p>

  <h2 class="aparece">¿Una, dos o tres manos?</h2>
  <ul>
    <li><strong>Una mano</strong>: solo si repintas del mismo color una pared en buen estado y la pintura es de buena cubrición.</li>
    <li><strong>Dos manos</strong>: lo normal. Es lo que da un color uniforme sin transparencias.</li>
    <li><strong>Tres manos o imprimación</strong>: al pasar de un color oscuro a uno claro, o sobre yeso nuevo. Una mano de imprimación suele salir más barata que una tercera mano de pintura.</li>
  </ul>

  <div class="aviso aparece"><strong>Consejo:</strong> compra toda la pintura de una vez y del mismo lote. Dos botes del mismo color fabricados en fechas distintas pueden tener un tono ligeramente diferente, y se nota en la pared.</div>

  <h2 class="aparece">Preguntas frecuentes</h2>
  <details><summary>¿El techo lleva la misma pintura que las paredes?</summary><p>Se puede, pero lo habitual es usar una pintura específica de techos, más mate y que salpica menos. Si la usas, haz dos cálculos: uno para las paredes con la casilla desmarcada, y otro para el techo poniendo la altura a 0 y marcando la casilla.</p></details>
  <details><summary>¿Por qué sumáis un 10 %?</summary><p>Porque parte de la pintura se queda en el rodillo, la bandeja y la brocha, y siempre hay algún retoque. Quedarse corto obliga a comprar otro bote que quizá no sea del mismo lote.</p></details>
  <details><summary>¿Cómo calculo una habitación que no es rectangular?</summary><p>Mide el ancho de cada pared y súmalos todos: eso es el perímetro. Después pon la mitad de esa suma en «Largo» y 0 en «Ancho», y la calculadora te dará la superficie correcta.</p></details>
  <details><summary>¿Cuánto cuesta pintar una habitación?</summary><p>Depende de la marca: multiplica los litros por el precio por litro de la pintura que elijas y añade rodillo, cinta de carrocero y plástico protector, que suelen rondar unos pocos euros cada uno.</p></details>

  ${relacionadas(tarjetas, ruta)}
</article>`;
}
