// Ayudas para los proyectos de cada alumno (carpetas dentro del bucket "projects").
// Guardamos: projects/<id-del-alumno>/<proyecto>/<archivos...>   y el portfolio en projects/<id>/index.html

export const BUCKET_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/projects`;

/** Tipos de archivo que se pueden subir. */
export const ALLOWED = /\.(html?|css|js|json|txt|png|jpe?g|jfif|gif|webp|avif|svg|ico)$/i;
export const MAX_FILE_MB = 5;
export const MAX_FILES = 80;

/** Un nombre de archivo o carpeta "seguro" para el almacenamiento (sin tildes, espacios ni símbolos raros). */
export function cleanSeg(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^A-Za-z0-9._-]/g, "");
}

/** "Mi Spotify!" → "mi-spotify" */
export function slugify(s: string) {
  return (
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "proyecto"
  );
}

export const isRelative = (u: string) => !!u && !/^([a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(u);

/** Resuelve una ruta relativa del HTML (limpiándola igual que al subir) contra una carpeta del bucket. */
export function resolveUrl(rel: string, baseUrl: string) {
  const [path, rest] = splitSuffix(rel);
  const segs = path.split("/").map((s) => {
    if (s === "." || s === "..") return s;
    let d = s;
    try {
      d = decodeURIComponent(s);
    } catch {}
    return cleanSeg(d);
  });
  return new URL(segs.join("/") + rest, baseUrl).href;
}

function splitSuffix(u: string): [string, string] {
  const i = u.search(/[?#]/);
  return i < 0 ? [u, ""] : [u.slice(0, i), u.slice(i)];
}

async function getText(url: string) {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error("no está");
  return r.text();
}

/**
 * Arma un HTML completo y autosuficiente a partir de una carpeta del bucket:
 * mete adentro el CSS y el JS, y apunta las imágenes a su dirección pública.
 * Así se ve bien en un marco aislado aunque el almacenamiento no sirva páginas web.
 */
export async function bundle(id: string, folder: string, projects: string[] = [], origin = ""): Promise<string> {
  const base = `${BUCKET_URL}/${id}/${folder ? folder + "/" : ""}`;
  const html = await getText(base + "index.html");
  const doc = new DOMParser().parseFromString(html, "text/html");

  // CSS externo → <style>
  for (const link of Array.from(doc.querySelectorAll('link[rel~="stylesheet"][href]'))) {
    const href = link.getAttribute("href") || "";
    if (!isRelative(href)) continue;
    try {
      const cssUrl = resolveUrl(href, base);
      let css = await getText(cssUrl);
      css = css.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g, (m, q, u) =>
        isRelative(u) ? `url(${q}${resolveUrl(u, cssUrl)}${q})` : m,
      );
      const st = doc.createElement("style");
      st.textContent = css;
      link.replaceWith(st);
    } catch {}
  }
  // JS externo → <script> con el código adentro
  for (const sc of Array.from(doc.querySelectorAll("script[src]"))) {
    const src = sc.getAttribute("src") || "";
    if (!isRelative(src)) continue;
    try {
      const js = await getText(resolveUrl(src, base));
      sc.removeAttribute("src");
      sc.textContent = js.replace(/<\/script/gi, "<\\/script");
    } catch {}
  }
  // Imágenes, audio y video
  for (const el of Array.from(doc.querySelectorAll("img[src], source[src], video[src], audio[src]"))) {
    const src = el.getAttribute("src") || "";
    if (isRelative(src)) el.setAttribute("src", resolveUrl(src, base));
  }
  // En el portfolio, los links a las carpetas de proyectos llevan a la página de cada proyecto
  if (!folder && projects.length) {
    for (const a of Array.from(doc.querySelectorAll("a[href]"))) {
      const href = a.getAttribute("href") || "";
      if (!isRelative(href)) continue;
      const m = /^(?:\.\/)?([^/?#]+)\/(?:index\.html?)?$/i.exec(href);
      const slug = m && projects.find((p) => p === slugify(m[1]) || p === cleanSeg(m[1]));
      if (slug) {
        a.setAttribute("href", `${origin}/ver?id=${id}&p=${slug}`);
        a.setAttribute("target", "_top");
      }
    }
  }
  return "<!DOCTYPE html>" + doc.documentElement.outerHTML;
}
