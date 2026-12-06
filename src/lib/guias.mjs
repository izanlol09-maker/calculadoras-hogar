// Guías (artículos): se escriben en src/guias/AAAA-MM-DD-slug.md con cabecera
//   ---
//   titulo: ...          (máx. 65 caracteres, lo que muestra Google)
//   descripcion: ...     (máx. 160 caracteres)
//   fecha: AAAA-MM-DD    (día de publicación, hora de Madrid)
//   calculadora: /ruta/  (calculadora relacionada; debe existir)
//   ---
// Solo se publican las guías con fecha <= hoy en Madrid. PREVISUALIZAR=1 las muestra todas.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";

marked.use({ gfm: true, breaks: true });

export function hoyMadrid(fecha = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(fecha);
}

function cabecera(texto, archivo) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error(`${archivo}: falta la cabecera --- ... ---`);
  const datos = {};
  for (const linea of m[1].split(/\r?\n/)) {
    if (!linea.trim()) continue;
    const i = linea.indexOf(":");
    if (i < 0) throw new Error(`${archivo}: línea de cabecera sin "clave: valor": ${linea}`);
    datos[linea.slice(0, i).trim()] = linea.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return { datos, cuerpo: m[2] };
}

/* Carga y valida todas las guías. Un error detiene la generación:
   mejor no publicar que publicar una guía rota. */
export function cargarGuias(dir, rutasCalculadoras) {
  if (!existsSync(dir)) return [];
  const guias = [];
  const slugs = new Set();
  for (const archivo of readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
    const nombre = archivo.match(/^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/);
    if (!nombre) throw new Error(`${archivo}: el nombre debe ser AAAA-MM-DD-slug.md (minúsculas, números y guiones)`);
    const { datos, cuerpo } = cabecera(readFileSync(join(dir, archivo), "utf8"), archivo);
    const faltan = ["titulo", "descripcion", "fecha", "calculadora"].filter((k) => !datos[k]);
    if (faltan.length) throw new Error(`${archivo}: faltan en la cabecera: ${faltan.join(", ")}`);
    if (datos.fecha !== nombre[1]) throw new Error(`${archivo}: la fecha de la cabecera (${datos.fecha}) no coincide con la del nombre`);
    if (datos.titulo.length > 65) throw new Error(`${archivo}: título de ${datos.titulo.length} caracteres (máx. 65)`);
    if (datos.descripcion.length > 160) throw new Error(`${archivo}: descripción de ${datos.descripcion.length} caracteres (máx. 160)`);
    if (!rutasCalculadoras.includes(datos.calculadora)) throw new Error(`${archivo}: calculadora desconocida ${datos.calculadora}`);
    const slug = nombre[2];
    if (slugs.has(slug)) throw new Error(`${archivo}: slug repetido ${slug}`);
    slugs.add(slug);
    const h1 = cuerpo.match(/^#\s+(.+)$/m);
    if (!h1) throw new Error(`${archivo}: falta el título principal (# ...) en el texto`);
    const resto = cuerpo.replace(/^#\s+.+$/m, "").trim();
    const palabras = resto.replace(/[#*|`>\-\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
    guias.push({
      archivo, slug, ruta: `/guias/${slug}/`,
      titulo: datos.titulo, descripcion: datos.descripcion, fecha: datos.fecha, calculadora: datos.calculadora,
      h1: h1[1].trim(), html: marked.parse(resto), palabras, minutos: Math.max(1, Math.round(palabras / 200))
    });
  }
  return guias;
}

export function publicadas(guias, hoy, previsualizar = false) {
  return guias.filter((g) => previsualizar || g.fecha <= hoy).sort((a, b) => b.fecha.localeCompare(a.fecha) || a.slug.localeCompare(b.slug));
}

export function fechaLarga(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d, 12)).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
