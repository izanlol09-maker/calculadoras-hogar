// Genera el sitio estático en ./dist a partir de ./src y sitio.config.json
// Uso: node build.mjs
import { mkdirSync, writeFileSync, cpSync, rmSync, readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { avisoLegal, privacidad, cookies } from "./src/lib/legales.mjs";

const require = createRequire(import.meta.url);
const Calculos = require("./src/assets/js/calculos.js");
const CONFIG = JSON.parse(readFileSync("sitio.config.json", "utf8"));

export const BASE = (process.env.SITE_URL || CONFIG.siteUrl).replace(/\/$/, "");
export const MARCA = "Calculadoras Hogar";
const HOY = new Date().toISOString().slice(0, 10);
const HOY_TEXTO = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
const DIST = "dist";
const MONETIZAR = CONFIG.monetizar === true;

/* Comprobaciones antes de monetizar: sin titular completo no se puede publicar el aviso legal */
if (MONETIZAR) {
  const faltan = ["nombre", "nif", "domicilio", "email"].filter((k) => !String(CONFIG.titular?.[k] || "").trim());
  if (faltan.length) throw new Error(`Para monetizar faltan datos del titular en sitio.config.json: ${faltan.join(", ")}`);
  if (!/^pub-\d{10,20}$/.test(CONFIG.adsensePub || "")) throw new Error('adsensePub debe tener la forma "pub-1234567890123456"');
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const ICONOS = {
  rodillo: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="15" height="6" rx="1.5"/><path d="M18 6h2v5h-8v3"/><rect x="10.5" y="14" width="3" height="7" rx="1"/></svg>`,
  rayo: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>`,
  copo: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2"/></svg>`,
  baldosa: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/></svg>`,
  lamas: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.3h18M3 14.6h18M9 4v5.3M15 9.3v5.3M7 14.6V20"/></svg>`,
  sol: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`
};

const LOGO = `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#2353c9"/><path d="M8 15.5 16 9l8 6.5V24H8z" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><path d="M12.5 17.5h7M12.5 21h7" stroke="#f5b70a" stroke-width="2.2" stroke-linecap="round"/></svg>`;

export const CALCULADORAS = [
  { grupo: "Reformas", ruta: "/pintura/", nombre: "Calculadora de pintura", corto: "Pintura", icono: "rodillo", texto: "Litros y botes que necesitas para pintar una habitación, descontando puertas y ventanas." },
  { grupo: "Reformas", ruta: "/suelo-laminado/", nombre: "Calculadora de suelo laminado", corto: "Suelo", icono: "lamas", texto: "Paquetes de laminado, vinílico o tarima con su margen de corte, más rodapié y base aislante." },
  { grupo: "Reformas", ruta: "/azulejos/", nombre: "Calculadora de azulejos", corto: "Azulejos", icono: "baldosa", texto: "Piezas y cajas de azulejo o baldosa para una pared o un suelo, según el formato y la colocación." },
  { grupo: "Energía", ruta: "/consumo-electrico/", nombre: "Consumo eléctrico de aparatos", corto: "Consumo", icono: "rayo", texto: "Cuántos kWh gasta un electrodoméstico y cuánto te cuesta al mes y al año." },
  { grupo: "Energía", ruta: "/aire-acondicionado/", nombre: "Frigorías de aire acondicionado", corto: "Aire", icono: "copo", texto: "Qué potencia de aire acondicionado necesita una habitación según su tamaño y su sol." },
  { grupo: "Energía", ruta: "/placas-solares/", nombre: "Calculadora de placas solares", corto: "Placas solares", icono: "sol", texto: "Cuántos paneles necesitas para tu consumo, cuánto tejado ocupan y cuánto ahorrarías." }
];

const LEGALES = [
  { ruta: "/aviso-legal/", nombre: "Aviso legal" },
  { ruta: "/privacidad/", nombre: "Política de privacidad" },
  { ruta: "/cookies/", nombre: "Política de cookies" }
];

function layout({ ruta, titulo, descripcion, cuerpo, jsonld = [], conCalculos = false, indexar = true }) {
  const url = BASE + ruta;
  const nav = CALCULADORAS.map((c) =>
    `<a href="${c.ruta}"${c.ruta === ruta ? ' aria-current="page"' : ""}>${c.corto}</a>`
  ).join("");
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
${indexar ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="${MARCA}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#173a91">
${CONFIG.searchConsole ? `<meta name="google-site-verification" content="${esc(CONFIG.searchConsole)}">\n` : ""}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/archivo-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css">
${MONETIZAR ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${CONFIG.adsensePub}" crossorigin="anonymous"></script>\n` : ""}${ld}
</head>
<body>
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cabecera">
  <div class="contenedor">
    <a class="marca" href="/">${LOGO}<span>${MARCA}</span></a>
    <nav class="nav" aria-label="Calculadoras">${nav}</nav>
  </div>
</header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie">
  <div class="contenedor">
    <div>
      <strong>${MARCA}</strong><br>
      Calculadoras orientativas para el hogar. Para obras o instalaciones, confirma siempre con un profesional.
    </div>
    <nav aria-label="Pie">
      ${CALCULADORAS.map((c) => `<a href="${c.ruta}">${c.nombre}</a>`).join("\n      ")}
      <a href="/sobre/">Sobre la web</a>
      ${MONETIZAR ? LEGALES.map((l) => `<a href="${l.ruta}">${l.nombre}</a>`).join("\n      ") : ""}
    </nav>
  </div>
</footer>
${conCalculos ? '<script src="/assets/js/calculos.js" defer></script>\n' : ""}<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
}

function escribir(ruta, html) {
  const archivo = join(DIST, ruta === "/404" ? "404.html" : join(ruta, "index.html"));
  mkdirSync(dirname(archivo), { recursive: true });
  writeFileSync(archivo, html);
}

function migas(nombre) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: BASE + "/" },
      { "@type": "ListItem", position: 2, name: nombre }
    ]
  };
}

export function tarjetas(excluir, grupo) {
  return CALCULADORAS.filter((c) => c.ruta !== excluir && (!grupo || c.grupo === grupo)).map((c) => `
    <a class="tarjeta aparece" href="${c.ruta}">
      <span class="icono">${ICONOS[c.icono]}</span>
      <h3>${c.nombre}</h3>
      <p>${c.texto}</p>
      <span class="ir">Calcular →</span>
    </a>`).join("");
}

function paginaSimple(nombre, html) {
  return `
<div class="estrecho cabeza-pagina">
  <div class="migas"><a href="/">Inicio</a> › ${nombre}</div>
  <h1 class="entra">${nombre}</h1>
</div>
<article class="estrecho guia">${html}
</article>`;
}

/* ---------- Páginas ---------- */
const paginas = [];

const ej = Calculos.pintura({ largo: 5, ancho: 4, alto: 2.5, puertas: 1, ventanas: 2, manos: 2, rendimiento: 10, techo: false });
paginas.push({
  ruta: "/",
  titulo: `${MARCA}: pintura, suelo, azulejos, luz y placas`,
  descripcion: "Calculadoras gratis para el hogar: pintura, suelo laminado, azulejos, consumo eléctrico, aire acondicionado y placas solares. Rápidas y sin registros.",
  jsonld: [{ "@context": "https://schema.org", "@type": "WebSite", name: MARCA, url: BASE + "/", inLanguage: "es-ES" }],
  cuerpo: `
<section class="plano">
  <div class="contenedor">
    <div>
      <span class="etiqueta entra">Calculadoras para casa</span>
      <h1 class="entra entra-2">Mide una vez, <em>compra lo justo</em>.</h1>
      <p class="entradilla entra entra-3">Pintura, suelo, azulejos, la factura de la luz, el aire acondicionado o las placas solares: haz la cuenta en un minuto, sin registros y con la fórmula a la vista.</p>
      <div class="botones entra entra-4">
        <a class="boton boton-amarillo" href="#reformas">Ver calculadoras</a>
        <a class="boton boton-claro" href="/pintura/">Calcular pintura</a>
      </div>
    </div>
    <div class="cota entra entra-3" aria-label="Ejemplo de cálculo de pintura">
      <div class="fila"><span>Salón de 5 × 4 m, 2,5 m de alto</span></div>
      <div class="fila"><span>Paredes a pintar</span><strong>${Calculos.formato(ej.paredes, 1)} m²</strong></div>
      <div class="fila"><span>Dos manos, 10 m²/L, +10 %</span><strong>${Calculos.formato(ej.litros, 1)} L</strong></div>
      <div class="fila total"><span>Compra</span><strong>${Calculos.textoBotes(ej.botes).replace(/ \(.*\)$/, "")}</strong></div>
    </div>
  </div>
</section>

<section class="seccion" id="reformas">
  <div class="contenedor">
    <h2 class="aparece">Reformas y bricolaje</h2>
    <p class="subtitulo aparece">Cuánto material comprar para pintar, cambiar el suelo o alicatar, con el margen justo para no quedarte corto.</p>
    <div class="rejilla">${tarjetas(null, "Reformas")}</div>
  </div>
</section>

<section class="seccion" id="energia" style="padding-top:0">
  <div class="contenedor">
    <h2 class="aparece">Energía y factura de la luz</h2>
    <p class="subtitulo aparece">Lo que gasta cada aparato, la potencia de aire acondicionado que necesitas y cuántas placas solares cubrirían tu consumo.</p>
    <div class="rejilla">${tarjetas(null, "Energía")}</div>
  </div>
</section>

<section class="seccion" style="padding-top:0">
  <div class="contenedor">
    <h2 class="aparece">Cómo funcionan</h2>
    <ol class="pasos">
      <li class="aparece"><strong>Introduce tus datos.</strong><br>Medidas, potencia u horas de uso. Vienen rellenos con un ejemplo realista.</li>
      <li class="aparece"><strong>El resultado se actualiza solo.</strong><br>Sin botones ni esperas: cambia un número y lo ves al momento.</li>
      <li class="aparece"><strong>Entiende el cálculo.</strong><br>Debajo tienes la fórmula y los supuestos, para que ajustes lo que no encaje con tu caso.</li>
    </ol>
  </div>
</section>`
});

paginas.push({
  ruta: "/sobre/",
  titulo: `Sobre ${MARCA}: quién hay detrás y cómo calculamos`,
  descripcion: "Quién está detrás de Calculadoras Hogar, cómo se hacen las calculadoras y de dónde salen las fórmulas.",
  jsonld: [migas("Sobre la web")],
  cuerpo: paginaSimple(`Sobre ${MARCA}`, `
  <p>${MARCA} es un proyecto independiente con una idea sencilla: que antes de ir a la tienda, llamar a un instalador o revisar la factura puedas hacer la cuenta tú mismo en un minuto.</p>
  <h2>Cómo hacemos las calculadoras</h2>
  <p>Cada calculadora usa reglas prácticas habituales en España (rendimientos de pintura, márgenes de corte, la regla de las frigorías por metro cuadrado, la producción solar por kWp instalado) y las explica en la propia página. Indicamos siempre qué supuestos usamos para que puedas cambiarlos, y enlazamos las fuentes de los datos que no son de cálculo directo.</p>
  <p>Los resultados son orientativos. Una pared muy porosa, una vivienda con mucho cristal o un tejado con sombras pueden alejarse del cálculo. Para obras e instalaciones, confirma siempre con un profesional.</p>
  <h2>Privacidad</h2>
  ${MONETIZAR
    ? `<p>Los cálculos se hacen en tu navegador: los números que introduces no se envían a ningún servidor. La web se financia con publicidad de Google, que usa cookies según lo que elijas en el mensaje de consentimiento. Más detalles en la <a href="/privacidad/">política de privacidad</a> y la <a href="/cookies/">política de cookies</a>.</p>`
    : `<p>Los cálculos se hacen en tu navegador: los números que introduces no se envían a ningún servidor. Esta web no usa cookies.</p>`}
  <h2>¿Has visto un error?</h2>
  <p>Si un resultado no te cuadra con tu experiencia, nos interesa saberlo: mejoramos las fórmulas con los casos reales que nos llegan.${MONETIZAR ? ` Escríbenos a <a href="mailto:${CONFIG.titular.email}">${CONFIG.titular.email}</a>.` : ""}</p>`)
});

if (MONETIZAR) {
  const t = CONFIG.titular;
  const dominio = BASE.replace(/^https?:\/\//, "");
  paginas.push({ ruta: "/aviso-legal/", titulo: `Aviso legal · ${MARCA}`, descripcion: "Datos del titular y condiciones de uso de Calculadoras Hogar.", cuerpo: paginaSimple("Aviso legal", avisoLegal({ t, dominio, actualizado: HOY_TEXTO })) });
  paginas.push({ ruta: "/privacidad/", titulo: `Política de privacidad · ${MARCA}`, descripcion: "Qué datos se tratan en Calculadoras Hogar y cómo ejercer tus derechos.", cuerpo: paginaSimple("Política de privacidad", privacidad({ t, actualizado: HOY_TEXTO })) });
  paginas.push({ ruta: "/cookies/", titulo: `Política de cookies · ${MARCA}`, descripcion: "Qué cookies usa Calculadoras Hogar y cómo gestionarlas.", cuerpo: paginaSimple("Política de cookies", cookies({ actualizado: HOY_TEXTO })) });
}

paginas.push({
  ruta: "/404",
  titulo: `Página no encontrada · ${MARCA}`,
  descripcion: "La página que buscas no existe.",
  indexar: false,
  cuerpo: `
<div class="contenedor cabeza-pagina" style="padding-bottom:64px">
  <h1>Esta página no existe</h1>
  <p>Puede que el enlace esté mal escrito o que la hayamos movido. Prueba con una de nuestras calculadoras:</p>
  <div class="rejilla" style="margin-top:24px">${tarjetas()}</div>
</div>`
});

for (const archivo of readdirSync("src/calculadoras").filter((f) => f.endsWith(".mjs")).sort()) {
  const mod = await import("./src/calculadoras/" + archivo);
  const s = Calculos.salidas(mod.tipo, mod.valores);
  if (!s) throw new Error(`Tipo de calculadora desconocido en ${archivo}: ${mod.tipo}`);
  paginas.push({
    ruta: mod.ruta,
    titulo: mod.titulo,
    descripcion: mod.descripcion,
    conCalculos: true,
    jsonld: [
      migas(mod.nombre),
      {
        "@context": "https://schema.org", "@type": "WebApplication", name: mod.nombre,
        url: BASE + mod.ruta, applicationCategory: "UtilitiesApplication", operatingSystem: "Cualquiera",
        inLanguage: "es-ES", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }
      }
    ],
    cuerpo: mod.cuerpo(s, { formato: Calculos.formato, tarjetas, ICONOS })
  });
}

/* ---------- Salida ---------- */
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync("src/assets", join(DIST, "assets"), { recursive: true });
if (existsSync("src/og.png")) cpSync("src/og.png", join(DIST, "og.png"));
mkdirSync(join(DIST, "assets/fonts"), { recursive: true });
for (const [paquete, fichero] of [
  ["@fontsource-variable/archivo", "archivo-latin-wght-normal.woff2"],
  ["@fontsource/source-sans-3", "source-sans-3-latin-400-normal.woff2"],
  ["@fontsource/source-sans-3", "source-sans-3-latin-600-normal.woff2"]
]) cpSync(join("node_modules", paquete, "files", fichero), join(DIST, "assets/fonts", fichero));

writeFileSync(join(DIST, "favicon.svg"), LOGO.replace('width="30" height="30" ', "").replace(' aria-hidden="true"', ' xmlns="http://www.w3.org/2000/svg"'));

for (const p of paginas) escribir(p.ruta, layout(p));

const urls = paginas.filter((p) => p.indexar !== false).map((p) => `  <url><loc>${BASE}${p.ruta}</loc><lastmod>${HOY}</lastmod></url>`);
writeFileSync(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
if (MONETIZAR) writeFileSync(join(DIST, "ads.txt"), `google.com, ${CONFIG.adsensePub}, DIRECT, f08c47fec0942fa0\n`);
writeFileSync(join(DIST, "_headers"), `/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);

console.log(`Generadas ${paginas.length} páginas en ${DIST}/ para ${BASE}${MONETIZAR ? " · CON monetización" : " · sin anuncios"}`);
