import { numero, selector, cabecera, resultado, relacionadas } from "../lib/piezas.mjs";

export const ruta = "/placas-solares/";
export const tipo = "solar";
export const nombre = "Calculadora de placas solares";
export const titulo = "Calculadora de placas solares: cuántos paneles necesito";
export const descripcion = "Calcula cuántas placas solares necesitas para tu consumo, la potencia de la instalación, el espacio en el tejado y el ahorro anual estimado en España.";
export const valores = { consumo: 3500, zona: "1400", cobertura: 70, panel: 450, autoconsumo: 40, precio: 0.22, compensacion: 0.05 };

export function cuerpo(s, { formato, tarjetas }) {
  const v = valores;
  return `
${cabecera({ nombre, entradilla: "Una primera estimación para autoconsumo en vivienda: cuántos paneles, qué potencia, cuánto tejado ocupan y cuánto podrías ahorrar al año." })}
<div class="contenedor">
  <div class="calculadora">
    <form class="formulario entra entra-2" data-calc="${tipo}" novalidate>
      <fieldset class="grupo">
        <legend>Tu consumo</legend>
        <div class="campos">
          ${numero({ nombre: "consumo", etiqueta: "Consumo anual", valor: v.consumo, unidad: "kWh", paso: 10, ayuda: "Suma los kWh de tus facturas de un año" })}
          ${selector({ nombre: "zona", etiqueta: "Zona", ancho: true, ayuda: "Norte: Cantábrico y Galicia. Centro y nordeste: Madrid, Castilla, Aragón, Cataluña. Sur y Levante: Andalucía, Murcia, Valencia, Extremadura", opciones: [
            { valor: "1150", texto: "Norte y Galicia" },
            { valor: "1400", texto: "Centro y nordeste", elegida: true },
            { valor: "1550", texto: "Sur y Levante" },
            { valor: "1700", texto: "Canarias" }
          ] })}
          ${numero({ nombre: "cobertura", etiqueta: "Cubrir con placas", valor: v.cobertura, unidad: "%", max: 150, paso: 5, ayuda: "Del consumo anual. 60–80 % es lo habitual" })}
          ${numero({ nombre: "panel", etiqueta: "Potencia por panel", valor: v.panel, unidad: "W", paso: 5 })}
        </div>
      </fieldset>
      <fieldset class="grupo">
        <legend>Ahorro</legend>
        <div class="campos">
          ${numero({ nombre: "autoconsumo", etiqueta: "Energía que usas al momento", valor: v.autoconsumo, unidad: "%", max: 100, paso: 5, ayuda: "30–50 % sin batería; más si hay alguien en casa de día" })}
          ${numero({ nombre: "precio", etiqueta: "Precio de la luz", valor: v.precio, unidad: "€/kWh", paso: 0.01 })}
          ${numero({ nombre: "compensacion", etiqueta: "Pago por excedentes", valor: v.compensacion, unidad: "€/kWh", paso: 0.01, ancho: true, ayuda: "Lo que te descuenta tu comercializadora por la energía que vuelcas a la red" })}
        </div>
      </fieldset>
    </form>
    ${resultado({
      titulo: "Necesitas aproximadamente", s, formato, unidad: "paneles",
      filas: [["Potencia instalada", "kwp"], ["Producción estimada", "produccionAnual"], ["Espacio en tejado", "superficie"], ["Ahorro por autoconsumo", "ahorroAutoconsumo"], ["Compensación de excedentes", "ahorroExcedentes"]],
      extra: `<div class="recomendacion">Ahorro total estimado: <strong data-out="ahorroAnual">${s.ahorroAnual}</strong></div>
        <p class="nota">Estimación con orientación sur e inclinación favorable. Para un dato fino de tu tejado, usa PVGIS o pide un estudio a un instalador.</p>`
    })}
  </div>
</div>

<article class="estrecho guia">
  <h2 class="aparece">Cómo se calculan las placas que necesitas</h2>
  <p>La clave es cuánta electricidad produce al año cada kilovatio pico (kWp) instalado en tu zona. Como referencia, una herramienta basada en la latitud estima unos 1.425 kWh por kWp al año para España en general, con un margen de ±15 % (<a href="https://euenergy.live/es/herramientas/solar-payback?zone=ES" rel="nofollow noopener">euenergy.live</a>). En el norte se produce bastante menos y en el sur y Canarias, más.</p>
  <ol>
    <li><strong>Potencia necesaria (kWp)</strong> = consumo anual × % a cubrir ÷ producción por kWp de tu zona.</li>
    <li><strong>Paneles</strong> = potencia necesaria × 1.000 ÷ vatios de cada panel, redondeando hacia arriba.</li>
    <li><strong>Espacio</strong>: unos 2 m² por panel de 400–500 W, sin contar pasillos ni separaciones.</li>
    <li><strong>Ahorro</strong> = energía que consumes al momento × precio de la luz + excedentes × lo que te pagan por ellos.</li>
  </ol>

  <div class="ejemplo aparece">
    <strong>Ejemplo resuelto: vivienda que consume 3.500 kWh al año en la zona centro</strong><br>
    Para cubrir el 70 %: 3.500 × 0,7 ÷ 1.400 = 1,75 kWp. Con paneles de 450 W hacen falta ${s.principal} paneles (${s.kwp}), que producirían ${s.produccionAnual} y ocuparían ${s.superficie}. Usando al momento el 40 % de esa energía, el ahorro estimado ronda ${s.ahorroAnual}.
  </div>

  <h2 class="aparece">El dato que más pesa en el ahorro: cuánto consumes de día</h2>
  <p>Cada kWh que produces y usas al momento te ahorra el precio completo de la luz. Cada kWh que sobra y se vierte a la red se compensa a un precio bastante menor. Por eso una casa vacía durante el día ahorra menos con la misma instalación que una donde se trabaja desde casa o se programan lavadora y lavavajillas a mediodía.</p>
  <div class="aviso aparece"><strong>La compensación tiene límite:</strong> con la compensación simplificada, los excedentes solo descuentan del término de energía de cada factura; si un mes generas más de lo que consumes, ese sobrante no se cobra. Por eso cubrir más del 100 % del consumo rara vez compensa sin batería virtual o física.</div>

  <h2 class="aparece">Antes de pedir presupuesto</h2>
  <ul>
    <li><strong>Orientación y sombras.</strong> Un tejado orientado al sur y sin sombras rinde lo que dice esta calculadora; este u oeste pierden algo, y las sombras de chimeneas o edificios pueden reducir mucho la producción.</li>
    <li><strong>Afina con PVGIS.</strong> La herramienta gratuita de la Comisión Europea calcula la producción de tu dirección concreta con datos de radiación reales: <a href="https://re.jrc.ec.europa.eu/pvg_tools/es/" rel="nofollow noopener">PVGIS</a>.</li>
    <li><strong>Pregunta por ayudas e impuestos.</strong> Algunos ayuntamientos bonifican el IBI o el ICIO por instalar placas; consulta el tuyo.</li>
    <li><strong>Compara al menos tres presupuestos</strong> con la misma potencia en kWp, para comparar precio por kWp instalado.</li>
  </ul>

  <h2 class="aparece">Preguntas frecuentes</h2>
  <details><summary>¿Necesito batería?</summary><p>No es imprescindible. Sin batería usas al momento lo que produces y compensas el resto. La batería aumenta el autoconsumo, pero encarece la instalación y alarga la amortización; tiene más sentido si consumes mucho de noche.</p></details>
  <details><summary>¿Se puede instalar en un piso?</summary><p>Sí, mediante autoconsumo colectivo en la cubierta del edificio, con acuerdo de la comunidad. Cada vecino recibe una parte de la producción.</p></details>
  <details><summary>¿Cuánto producen los paneles en invierno?</summary><p>Bastante menos que en verano: hay menos horas de sol y el sol está más bajo. Esta calculadora usa la producción anual total, que ya incluye esas diferencias entre estaciones.</p></details>

  ${relacionadas(tarjetas, ruta)}
</article>`;
}
