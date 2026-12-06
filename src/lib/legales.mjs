// Páginas legales. Solo se generan con "monetizar": true en sitio.config.json,
// porque hasta entonces la web no tiene actividad económica ni usa cookies.

export function avisoLegal({ t, dominio, actualizado }) {
  return `
  <p>En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se informa de los datos del titular de este sitio web.</p>
  <h2>Titular</h2>
  <ul>
    <li><strong>Nombre:</strong> ${t.nombre}</li>
    <li><strong>NIF:</strong> ${t.nif}</li>
    <li><strong>Domicilio:</strong> ${t.domicilio}</li>
    <li><strong>Correo electrónico:</strong> <a href="mailto:${t.email}">${t.email}</a></li>
    <li><strong>Sitio web:</strong> ${dominio}</li>
  </ul>
  <h2>Objeto</h2>
  <p>Este sitio ofrece calculadoras y guías gratuitas de carácter informativo sobre el hogar: pintura, suelos, azulejos, consumo eléctrico, climatización y autoconsumo solar. Se financia mediante publicidad.</p>
  <h2>Condiciones de uso</h2>
  <p>El acceso es gratuito y no requiere registro. El usuario se compromete a hacer un uso adecuado de los contenidos y a no emplearlos para actividades ilícitas.</p>
  <h2>Responsabilidad</h2>
  <p>Los resultados de las calculadoras son estimaciones orientativas basadas en reglas prácticas y en los datos que introduce el usuario. No sustituyen el criterio de un profesional ni un proyecto técnico, y el titular no se hace responsable de las decisiones que se tomen basándose únicamente en ellos. El titular tampoco responde del contenido de los sitios externos enlazados.</p>
  <h2>Propiedad intelectual</h2>
  <p>Los textos, el diseño y el código de este sitio pertenecen a su titular, salvo que se indique otra cosa. Se permite citar contenidos enlazando a la fuente.</p>
  <h2>Legislación aplicable</h2>
  <p>Estas condiciones se rigen por la legislación española.</p>
  <p class="nota-pie">Última actualización: ${actualizado}</p>`;
}

export function privacidad({ t, actualizado }) {
  return `
  <p>Esta política explica qué datos personales se tratan cuando visitas este sitio, conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).</p>
  <h2>Responsable del tratamiento</h2>
  <p>${t.nombre}, con NIF ${t.nif} y domicilio en ${t.domicilio}. Contacto: <a href="mailto:${t.email}">${t.email}</a>.</p>
  <h2>Qué datos se tratan</h2>
  <ul>
    <li><strong>Datos que introduces en las calculadoras:</strong> se procesan solo en tu navegador. No se envían ni se guardan en ningún servidor.</li>
    <li><strong>Datos de navegación y publicidad:</strong> este sitio muestra anuncios de Google AdSense. Google y sus socios pueden usar cookies e identificadores del dispositivo para mostrar anuncios, limitar cuántas veces ves cada uno, medir su rendimiento y prevenir el fraude. Si das tu consentimiento, también para personalizar los anuncios.</li>
    <li><strong>Correos que nos envíes:</strong> si escribes al correo de contacto, usaremos tu dirección y el contenido del mensaje solo para responderte.</li>
  </ul>
  <h2>Base legal</h2>
  <ul>
    <li>Las cookies publicitarias y la personalización de anuncios se basan en tu <strong>consentimiento</strong>, que puedes dar, rechazar o retirar en cualquier momento desde el mensaje de privacidad del sitio.</li>
    <li>La respuesta a tus mensajes se basa en tu consentimiento al escribirnos.</li>
  </ul>
  <h2>Destinatarios y transferencias internacionales</h2>
  <p>Google Ireland Limited actúa como proveedor publicitario. Google puede tratar datos fuera del Espacio Económico Europeo con las garantías previstas en el RGPD. Más información en <a href="https://policies.google.com/technologies/partner-sites?hl=es" rel="nofollow noopener">cómo usa Google los datos de los sitios que usan sus servicios</a>. El alojamiento web lo presta Netlify.</p>
  <h2>Conservación</h2>
  <p>Los correos se conservan mientras sea necesario para atender tu consulta. La duración de las cookies se indica en la política de cookies.</p>
  <h2>Tus derechos</h2>
  <p>Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href="mailto:${t.email}">${t.email}</a>. Si consideras que no se han respetado tus derechos, puedes reclamar ante la <a href="https://www.aepd.es" rel="nofollow noopener">Agencia Española de Protección de Datos</a>.</p>
  <p class="nota-pie">Última actualización: ${actualizado}</p>`;
}

export function cookies({ actualizado }) {
  return `
  <p>Las cookies son pequeños archivos que un sitio web guarda en tu navegador. Este sitio no usa cookies propias: las únicas cookies proceden del servicio de publicidad de Google.</p>
  <h2>Cookies que se usan</h2>
  <div class="tabla-envoltorio">
    <table>
      <thead><tr><th>Proveedor</th><th>Finalidad</th><th>Tipo</th></tr></thead>
      <tbody>
        <tr><td>Google (AdSense) y socios publicitarios</td><td>Mostrar anuncios, limitar su frecuencia, medir resultados y prevenir el fraude</td><td>Terceros, publicidad</td></tr>
        <tr><td>Google (AdSense) y socios publicitarios</td><td>Personalizar los anuncios según tus intereses, solo si das tu consentimiento</td><td>Terceros, publicidad personalizada</td></tr>
      </tbody>
    </table>
  </div>
  <p>La lista detallada de proveedores, finalidades y duraciones aparece en el mensaje de consentimiento que se muestra al entrar por primera vez. Puedes consultar también la información de Google sobre <a href="https://policies.google.com/technologies/cookies?hl=es" rel="nofollow noopener">cómo usa las cookies</a>.</p>
  <h2>Cómo aceptar, rechazar o cambiar tu elección</h2>
  <p>Al entrar por primera vez verás un mensaje que te permite aceptar, rechazar o configurar las cookies. Rechazarlas no te impide usar las calculadoras. Puedes cambiar tu elección cuando quieras desde el enlace de privacidad y cookies que muestra ese mismo mensaje, o borrando las cookies de tu navegador.</p>
  <p class="nota-pie">Última actualización: ${actualizado}</p>`;
}
