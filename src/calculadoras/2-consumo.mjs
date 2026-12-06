import { numero, selector, cabecera, resultado, relacionadas } from "../lib/piezas.mjs";

export const ruta = "/consumo-electrico/";
export const tipo = "consumo";
export const nombre = "Calculadora de consumo eléctrico";
export const titulo = "Calculadora de consumo eléctrico: cuánto gasta un aparato";
export const descripcion = "Calcula los kWh que consume un electrodoméstico y cuánto te cuesta al mes y al año en la factura de la luz. Con potencias típicas y ejemplo.";
export const valores = { aparato: "aire", potencia: 1000, horas: 4, dias: 30, precio: 0.22 };

// Potencia media de uso orientativa (no la máxima de la etiqueta) y horas típicas al día
const APARATOS = [
  { valor: "aire", texto: "Aire acondicionado (split de 3,5 kW)", w: 1000, h: 4 },
  { valor: "nevera", texto: "Frigorífico (media en 24 h)", w: 30, h: 24 },
  { valor: "lavadora", texto: "Lavadora (lavado a 40 °C)", w: 500, h: 1 },
  { valor: "horno", texto: "Horno eléctrico", w: 1200, h: 0.5 },
  { valor: "vitro", texto: "Placa de inducción (un fuego)", w: 1500, h: 1 },
  { valor: "radiador", texto: "Radiador o calefactor eléctrico", w: 1500, h: 3 },
  { valor: "termo", texto: "Termo eléctrico", w: 1500, h: 2 },
  { valor: "tv", texto: "Televisor", w: 100, h: 4 },
  { valor: "pc", texto: "Ordenador de sobremesa", w: 150, h: 4 },
  { valor: "led", texto: "Bombilla LED", w: 9, h: 5 },
  { valor: "secador", texto: "Secador de pelo", w: 1800, h: 0.2 },
  { valor: "otro", texto: "Otro aparato (escribe su potencia)", w: "", h: "" }
];

export function cuerpo(s, { formato, tarjetas }) {
  const v = valores;
  const filasTabla = APARATOS.filter((a) => a.w !== "").map((a) => {
    const kwh = a.w * a.h * 30 / 1000;
    return `<tr><td>${a.texto}</td><td class="num">${formato(a.w, 0)} W</td><td class="num">${formato(a.h, a.h < 1 ? 1 : 0)} h</td><td class="num">${formato(kwh, 1)} kWh</td><td class="num">${formato(kwh * v.precio, 2)} €</td></tr>`;
  }).join("\n        ");
  return `
${cabecera({ nombre, entradilla: "Elige un aparato o escribe su potencia, indica cuántas horas lo usas y verás lo que gasta en kWh y en euros al mes y al año." })}
<div class="contenedor">
  <div class="calculadora">
    <form class="formulario entra entra-2" data-calc="${tipo}" novalidate>
      <fieldset class="grupo">
        <legend>El aparato</legend>
        <div class="campos">
          ${selector({ nombre: "aparato", etiqueta: "Aparato", ancho: true, ayuda: "Rellena valores típicos que puedes ajustar",
            opciones: APARATOS.map((a) => ({ valor: a.valor, texto: a.texto, elegida: a.valor === v.aparato, datos: { w: a.w, h: a.h } })) })}
          ${numero({ nombre: "potencia", etiqueta: "Potencia media", valor: v.potencia, unidad: "W", paso: 1, ayuda: "1 kW = 1.000 W" })}
          ${numero({ nombre: "horas", etiqueta: "Horas de uso al día", valor: v.horas, unidad: "h", max: 24, paso: 0.1 })}
        </div>
      </fieldset>
      <fieldset class="grupo">
        <legend>Uso y precio</legend>
        <div class="campos">
          ${numero({ nombre: "dias", etiqueta: "Días de uso al mes", valor: v.dias, max: 31, paso: 1 })}
          ${numero({ nombre: "precio", etiqueta: "Precio de la luz", valor: v.precio, unidad: "€/kWh", paso: 0.01, ayuda: "Míralo en tu factura (término de energía)" })}
        </div>
      </fieldset>
    </form>
    ${resultado({
      titulo: "Te cuesta al mes", s, formato, unidad: "€",
      filas: [["Consumo al día", "kwhDia"], ["Consumo al mes", "kwhMes"], ["Consumo al año", "kwhAnio"], ["Coste al año", "costeAnio"]],
      extra: `<p class="nota">Solo energía consumida: no incluye término de potencia, alquiler del contador ni impuestos.</p>`
    })}
  </div>
</div>

<article class="estrecho guia">
  <h2 class="aparece">Cómo calcular el consumo de un aparato</h2>
  <p>La factura de la luz te cobra por kilovatios hora (kWh): la energía que gasta un aparato de 1.000 W funcionando durante una hora. Para saber lo que consume cualquier aparato basta con dos datos, su potencia y el tiempo que está encendido.</p>
  <ol>
    <li><strong>kWh al día</strong> = potencia en vatios × horas de uso ÷ 1.000.</li>
    <li><strong>kWh al mes</strong> = kWh al día × días de uso.</li>
    <li><strong>Coste</strong> = kWh × precio del kWh de tu tarifa.</li>
  </ol>

  <div class="ejemplo aparece">
    <strong>Ejemplo resuelto: aire acondicionado 4 horas al día</strong><br>
    Un split de 3,5 kW de frío consume en torno a 1.000 W de electricidad cuando trabaja a buen ritmo. 1.000 W × 4 h ÷ 1.000 = 4 kWh al día; en 30 días, 120 kWh. A ${formato(v.precio, 2)} €/kWh son ${formato(120 * v.precio, 2)} € al mes solo en energía.
  </div>

  <h2 class="aparece">Potencia de la etiqueta frente a potencia real</h2>
  <p>La etiqueta del aparato indica su potencia máxima, pero muchos no funcionan a tope todo el rato. Un frigorífico puede marcar 150 W y gastar de media unos 30 W, porque el compresor se enciende y se apaga. Lo mismo pasa con el horno, el aire acondicionado o los radiadores con termostato.</p>
  <p>Por eso la tabla y la calculadora usan una <strong>potencia media de uso</strong>. Si tu aparato tiene etiqueta energética, el dato más fiable es su consumo anual en kWh: divídelo entre 12 para tener el mensual.</p>

  <h2 class="aparece">Consumo típico de los aparatos de casa</h2>
  <p>Valores orientativos a 30 días y ${formato(v.precio, 2)} €/kWh. Tu caso real depende del modelo, la eficiencia y cómo lo uses.</p>
  <div class="tabla-envoltorio aparece">
    <table>
      <thead><tr><th>Aparato</th><th class="num">Potencia media</th><th class="num">Uso al día</th><th class="num">kWh/mes</th><th class="num">€/mes</th></tr></thead>
      <tbody>
        ${filasTabla}
      </tbody>
    </table>
  </div>

  <h2 class="aparece">¿Qué precio del kWh pongo?</h2>
  <p>El que aparece en tu factura como «término de energía». Si tienes la tarifa regulada (PVPC), el precio cambia cada hora: por ejemplo, el 15 de octubre de 2026 la media fue de unos 0,22 €/kWh antes de impuestos, con horas a poco más de 0,06 € y otras cerca de 0,40 € (<a href="https://selectra.es/energia/noticias/precio-luz/2026-10-15" rel="nofollow noopener">Selectra</a>). Si tienes discriminación horaria, mover los aparatos que más gastan a las horas baratas es la forma más rápida de ahorrar.</p>

  <div class="aviso aparece"><strong>Ojo con los impuestos:</strong> a la energía hay que sumarle el impuesto eléctrico y el IVA, además del término de potencia, que pagas aunque no enciendas nada. Esta calculadora solo mide lo que depende del uso de cada aparato.</div>

  <h2 class="aparece">Preguntas frecuentes</h2>
  <details><summary>¿Cómo sé la potencia de mi aparato?</summary><p>Está en la placa de características, una pegatina en la parte trasera o inferior, expresada en W o kW. Si solo pone amperios, multiplica por 230 V para tener los vatios aproximados.</p></details>
  <details><summary>¿Consumen los aparatos en espera?</summary><p>Sí, poco pero constante: un aparato en espera de 1 W durante todo el año suma unos 9 kWh. Con varios aparatos y regletas siempre encendidas puede notarse.</p></details>
  <details><summary>¿Qué gasta más, el horno o el microondas?</summary><p>Para calentar raciones pequeñas, el microondas: tiene una potencia parecida o menor y trabaja muchos menos minutos. El horno compensa cuando cocinas varias cosas a la vez.</p></details>

  ${relacionadas(tarjetas, ruta)}
</article>`;
}
