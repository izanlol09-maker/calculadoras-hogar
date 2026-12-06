# Calculadoras Hogar — guía de lanzamiento y operación

Estado: web terminada, probada y lista para publicar. 9 páginas: portada, 6 calculadoras con guía, "Sobre la web" y 404.
Sin anuncios ni cookies hasta la fase de monetización.

## 1. Publicar (lo hace el propietario, 1 minuto)

1. Descomprime `calculadoras-hogar-web.zip`.
2. Abre https://app.netlify.com/projects/calculadoras-hogar/deploys
3. Arrastra la carpeta `calculadoras-hogar-web` a la zona de subida del final de la página.
4. Comprueba que https://calculadoras-hogar.netlify.app carga.

El proyecto ya está configurado como público en producción (las versiones de prueba siguen privadas).

## 2. Dominio propio (opcional, recomendado)

- Candidato: `calculadorashogar.com` (disponible el 18/10/2026; no está reservado).
- Cómpralo desde Netlify: proyecto → Domain management → Add a domain. Así se conecta solo y con HTTPS.
- Después: cambia `siteUrl` en `sitio.config.json` al dominio nuevo, ejecuta `node build.mjs` y vuelve a subir la carpeta `dist`.
  (Lo hace Claude: solo hay que decirle el dominio.)

## 3. Google Search Console (el mismo día de publicar)

1. Entra en https://search.google.com/search-console con la cuenta de Google del proyecto.
2. Añade la propiedad "Prefijo de URL" con la dirección de la web.
3. Verificación por "Etiqueta HTML": copia solo el código del atributo `content` y pégalo en `searchConsole` de `sitio.config.json`; regenera y vuelve a subir.
   (Con dominio propio comprado en Netlify, mejor verificar la propiedad "Dominio" por DNS.)
4. En "Sitemaps", envía `sitemap.xml`.
5. Opcional: Bing Webmaster Tools permite importar la propiedad desde Search Console en un clic.

## 4. Fase de crecimiento (meses 2–6, sin anuncios)

- 2 calculadoras nuevas al mes, con guía y ejemplo resuelto. Orden previsto:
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
