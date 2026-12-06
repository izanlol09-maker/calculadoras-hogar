# Calculadoras Hogar — guía de lanzamiento y operación

Estado: web terminada y probada: portada, 6 calculadoras, sección de guías con una guía programada por día, "Sobre la web" y 404.
Sin anuncios ni cookies hasta la fase de monetización.

## 1. Publicar con publicación diaria automática (recomendado)

Las guías solo aparecen cuando llega su fecha (hora de Madrid), así que Netlify tiene que regenerar la web cada día. Eso exige conectar el proyecto a un repositorio de GitHub:

1. Crear un repositorio **público** `calculadoras-hogar` en GitHub y subir este proyecto (Claude puede subirlo si se le da acceso de escritura al repositorio).
2. En Netlify: proyecto → Project configuration → Build & deploy → Link repository → GitHub → `calculadoras-hogar`. Netlify lee `netlify.toml`: ejecuta las pruebas, genera la web y publica `dist`.
3. La acción `.github/workflows/publicar-guia-diaria.yml` se ejecuta cada mañana: si hay guía con la fecha de hoy, hace un commit y Netlify vuelve a generar la web con esa guía publicada. Avisa cuando quedan menos de 3 guías en cola.
4. Cada semana se escriben las 7 guías siguientes (ver `CALENDARIO-EDITORIAL.md`) y se suben al repositorio con su fecha.

Público en lugar de privado porque Netlify no publica automáticamente los commits de autores que no reconoce en repositorios privados, y el contenido de la web es público igualmente.

## 1 bis. Publicación manual (sin GitHub)

Arrastrar `calculadoras-hogar-web.zip` a https://app.netlify.com/projects/calculadoras-hogar/deploys publica la web tal como estaba el día en que se generó el zip: las guías con fecha posterior no aparecerán hasta que se suba un zip nuevo.

El proyecto ya está configurado como público en producción (las versiones de prueba siguen privadas).

## 2. Dominio propio (opcional, recomendado)

- Candidato: `calculadorashogar.com` (disponible el 18/10/2026; no está reservado).
- Cómpralo desde Netlify: proyecto → Domain management → Add a domain. Así se conecta solo y con HTTPS.
- Después: cambia `siteUrl` en `sitio.config.json` al dominio nuevo, ejecuta `node build.mjs` y vuelve a subir la carpeta `dist`.
  (Lo hace Claude: solo hay que decirle el dominio.)

## 3. Google Search Console (el mismo día de publicar)

Hecho el 6/12/2026: propiedad "Prefijo de URL" https://calculadoras-hogar.netlify.app/ en la cuenta izanlol09@gmail.com, verificada por etiqueta HTML (código en `searchConsole` de `sitio.config.json`; no quitarlo o se pierde la verificación) y `sitemap.xml` enviado y leído correctamente. Si se compra un dominio propio, hay que añadir una propiedad nueva para él.

1. Entra en https://search.google.com/search-console con la cuenta de Google del proyecto.
2. Añade la propiedad "Prefijo de URL" con la dirección de la web.
3. Verificación por "Etiqueta HTML": copia solo el código del atributo `content` y pégalo en `searchConsole` de `sitio.config.json`; regenera y vuelve a subir.
   (Con dominio propio comprado en Netlify, mejor verificar la propiedad "Dominio" por DNS.)
4. En "Sitemaps", envía `sitemap.xml`.
5. Opcional: Bing Webmaster Tools permite importar la propiedad desde Search Console en un clic.

## 4. Fase de crecimiento (meses 2–6, sin anuncios)

- 7 guías por semana, una al día, según `CALENDARIO-EDITORIAL.md`.
- Además, calculadoras nuevas cuando las guías muestren demanda. Orden previsto:
  1. Papel pintado (rollos por habitación)
  2. Radiadores y calefacción (potencia por m²)
  3. Potencia eléctrica a contratar
  4. Termo eléctrico (litros según personas)
  5. Hormigón y mortero (sacos por m³)
  6. Pladur (placas, perfiles y tornillos)
  7. Césped artificial y grava
  8. Aerotermia (potencia y ahorro)
- Revisión mensual en Search Console: qué búsquedas traen visitas, qué páginas suben, qué títulos mejorar.
- Medición: sin analítica con cookies (evita el banner); Search Console da clics e impresiones de Google, que es la cifra que importa.

## 5. Activar la monetización (cuando haya ~15.000 visitas/mes estables)

Orden obligatorio:

1. Altas: modelo 036 con ROI en Hacienda y alta en RETA (tarifa plana) — con gestoría.
2. Rellena en `sitio.config.json`:
   - `titular`: nombre, NIF, domicilio y email de contacto (aparecen en el aviso legal; la ley lo exige).
   - `adsensePub`: el identificador `pub-…` de tu cuenta de AdSense.
   - `monetizar`: `true`.
3. `node build.mjs` genera automáticamente: código de AdSense en todas las páginas, `ads.txt`, aviso legal, política de privacidad, política de cookies y los enlaces en el pie. Si falta algún dato del titular, la generación se detiene con un aviso.
4. Sube `dist` a Netlify.
5. En AdSense: añade el sitio, solicita revisión y, en "Privacidad y mensajes", activa el mensaje de consentimiento RGPD (plataforma certificada por Google, gratuita).
6. Mientras dura la revisión, no hagas clic en tus anuncios ni pidas a nadie que lo haga.

## Para desarrolladores

- `node test.mjs` — pruebas de todas las fórmulas.
- `node build.mjs` — genera `dist/`.
- Fórmulas: `src/assets/js/calculos.js` (las mismas en el navegador y en la generación).
- Páginas de calculadora: `src/calculadoras/*.mjs`. Una calculadora nueva = un archivo nuevo aquí + su fórmula en `calculos.js` + su entrada en `CALCULADORAS` de `build.mjs`.
- Textos legales: `src/lib/legales.mjs`.
- Guías: `src/guias/AAAA-MM-DD-slug.md` con cabecera `titulo`, `descripcion`, `fecha`, `calculadora`. El generador valida longitudes, calculadora y enlaces (una guía no puede enlazar otra que se publique más tarde) y se detiene si algo falla.
- `PREVISUALIZAR=1 node build.mjs` genera también las guías programadas, para revisarlas. `FECHA_PUBLICACION=2026-12-10 node build.mjs` simula otro día.
