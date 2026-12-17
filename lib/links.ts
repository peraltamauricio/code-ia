// El link publicado de cada alumno. Solo aceptamos páginas de Vercel o de GitHub Pages.
// Se revisa al guardar y otra vez al mostrar (el archivo lo sube el propio alumno).

export function cleanLink(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let v = value.trim();
  if (!v || v.length > 200) return null;
  if (!/^[a-z]+:\/\//i.test(v)) v = `https://${v}`;
  try {
    const u = new URL(v);
    const host = u.hostname.toLowerCase();
    if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
    if (!/^[a-z0-9-]+\.(vercel\.app|github\.io)$/.test(host)) return null;
    // La página del taller no vale como portfolio.
    if (/^code-ia(-|\.)/.test(host)) return null;
    return u.href;
  } catch {
    return null;
  }
}

export const LINK_FILE = "link.json";
