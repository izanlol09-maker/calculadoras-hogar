import { numero, selector, cabecera, resultado, relacionadas } from "../lib/piezas.mjs";

export const ruta = "/suelo-laminado/";
export const tipo = "suelo";
export const nombre = "Calculadora de suelo laminado";
export const titulo = "Calculadora de suelo laminado: paquetes y rodapié";
export const descripcion = "Calcula los paquetes de suelo laminado, vinílico o tarima que necesitas, con su margen de corte, los metros de rodapié y los rollos de base aislante.";
export const valores = { largo: 5, ancho: 4, m2Paquete: 2.2, desperdicio: "0.07", puertas: 1, largoRodapie: 2.4, m2Rollo: 15 };

export function cuerpo(s, { formato, tarjetas }) {
  const v = valores;
  return `
${cabecera({ nombre, entradilla: "Para laminado, vinílico en lamas o tarima flotante. Te decimos cuántos paquetes comprar con el margen de corte adecuado, y de paso el rodapié y la base aislante." })}
<div class="contenedor">
  <div class="calculadora">
    <form class="formulario entra entra-2" data-calc="${tipo}" novalidate>
      <fieldset class="grupo">
        <legend>La habitación</legend>
        <div class="campos">
          ${numero({ nombre: "largo", etiqueta: "Largo", valor: v.largo, unidad: "m", paso: 0.05 })}
          ${numero({ nombre: "ancho", etiqueta: "Ancho", valor: v.ancho, unidad: "m", paso: 0.05 })}
          ${selector({ nombre: "desperdicio", etiqueta: "Forma de colocación", ancho: true, ayuda: "El margen cubre cortes, piezas defectuosas y remates", opciones: [
            { valor: "0.07", texto: "Recta, habitación rectangular (+7 %)", elegida: v.desperdicio === "0.07" },
            { valor: "0.10", texto: "Recta con muchos rincones o pasillos (+10 %)" },
            { valor: "0.15", texto: "En diagonal o espiga (+15 %)" }
          ] })}
        </div>
      </fieldset>
      <fieldset class="grupo">
        <legend>Material</legend>
        <div class="campos">
          ${numero({ nombre: "m2Paquete", etiqueta: "m² por paquete", valor: v.m2Paquete, unidad: "m²", paso: 0.01, ayuda: "Viene impreso en la caja" })}
          ${numero({ nombre: "puertas", etiqueta: "Puertas", valor: v.puertas, paso: 1, ayuda: "Se descuentan 0,8 m de rodapié por puerta" })}
          ${numero({ nombre: "largoRodapie", etiqueta: "Largo de cada rodapié", valor: v.largoRodapie, unidad: "m", paso: 0.1 })}
          ${numero({ nombre: "m2Rollo", etiqueta: "m² por rollo de base", valor: v.m2Rollo, unidad: "m²", paso: 0.5 })}
        </div>
      </fieldset>
    </form>
    ${resultado({
      titulo: "Necesitas comprar", s, formato, unidad: "paquetes",
      filas: [["Superficie de la habitación", "superficie"], ["Con margen de corte", "aComprar"], ["Lo que compras", "m2Comprados"], ["Rodapié", "rodapie"], ["Base aislante", "rollos"]],
      extra: `<p class="nota">La base aislante y el rodapié llevan un 5 % extra para solapes y cortes.</p>`
    })}
  </div>
</div>

<article class="estrecho guia">
  <h2 class="aparece">Cómo calcular el suelo laminado</h2>
  <ol>
    <li><strong>Superficie</strong> = largo × ancho. Si la habitación tiene forma de L, divídela en dos rectángulos y suma.</li>
    <li><strong>Margen de corte</strong>: súmale un 7 % en colocación recta, un 10 % si hay muchos recortes y un 15 % en diagonal o espiga.</li>
    <li><strong>Paquetes</strong> = superficie con margen ÷ m² por paquete, redondeando siempre hacia arriba.</li>
  </ol>

  <div class="ejemplo aparece">
    <strong>Ejemplo resuelto: salón de 5 × 4 m</strong><br>
    Son 20 m². Con un 7 % de margen, 21,4 m². Con paquetes de 2,2 m² salen 9,7 paquetes, así que compras ${s.principal}, que suman ${s.m2Comprados}. De rodapié: un perímetro de 18 m menos 0,8 m de la puerta, ${s.rodapie}.
  </div>

  <h2 class="aparece">¿Por qué no comprar los metros justos?</h2>
  <p>Cada fila termina con un corte, y el trozo sobrante solo sirve para empezar la fila siguiente si mide más de unos 30 cm. Además, conviene que las juntas de filas contiguas no coincidan, lo que obliga a descartar algún trozo. Quedarse sin material a mitad de obra es peor que sobrar un paquete: el lote nuevo puede tener un tono distinto.</p>
  <div class="aviso aparece"><strong>Guarda un paquete sobrante.</strong> Si dentro de unos años se estropea una lama, tendrás una pieza idéntica para cambiarla.</div>

  <h2 class="aparece">Rodapié y base aislante</h2>
  <ul>
    <li><strong>Rodapié</strong>: se mide el perímetro y se restan los huecos de puerta. Las piezas suelen venir de 2,2 a 2,4 m.</li>
    <li><strong>Base aislante</strong>: casi todos los suelos flotantes necesitan una lámina debajo, salvo que el laminado la traiga ya incorporada. Se coloca con algo de solape.</li>
    <li><strong>Junta de dilatación</strong>: deja unos milímetros libres junto a las paredes (lo que indique el fabricante); el rodapié la tapa.</li>
  </ul>

  <h2 class="aparece">Preguntas frecuentes</h2>
  <details><summary>¿Se puede poner laminado encima del suelo que ya tengo?</summary><p>En la mayoría de casos sí, si el suelo está nivelado, seco y firme. Fíjate en la altura que ganas: puede que tengas que recortar las puertas.</p></details>
  <details><summary>¿Laminado o vinílico?</summary><p>El vinílico aguanta bien el agua, por lo que encaja en cocinas y baños. El laminado suele ser más barato y resistente a los arañazos, pero sufre con la humedad. La cantidad se calcula igual.</p></details>
  <details><summary>¿Hace falta aclimatar el material?</summary><p>Muchos fabricantes recomiendan dejar los paquetes en la habitación uno o dos días antes de colocarlos, para que se adapten a la temperatura y la humedad. Consulta las instrucciones de tu modelo.</p></details>

  ${relacionadas(tarjetas, ruta)}
</article>`;
}
