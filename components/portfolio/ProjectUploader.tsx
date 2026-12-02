"use client";

// "Mis proyectos": cada alumno sube la carpeta de cada proyecto (Spotify, Pinterest, juego…)
// y todos aparecen en su página de portfolio (/ver) y en la galería (/alumnos).

import Link from "next/link";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { usePlayer } from "@/components/juegos/players";
import { ALLOWED, MAX_FILE_MB, MAX_FILES, cleanSeg, slugify } from "@/lib/proyectos";
import { prettyName } from "./Viewer";

const SUGERIDOS = ["Presentación", "Spotify", "Pinterest", "Juego", "Mi página nueva"];

const MIME: Record<string, string> = {
  html: "text/html; charset=utf-8",
  htm: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  json: "application/json",
  txt: "text/plain; charset=utf-8",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
};

type Item = { file: File; rel: string };

export default function ProjectUploader() {
  const { player, ready } = usePlayer();
  const [projects, setProjects] = useState<string[]>([]);
  const [hasPortfolio, setHasPortfolio] = useState(false);
  const [nombre, setNombre] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    if (!supabase || !player) return;
    const { data } = await supabase.storage.from("projects").list(player.id, { limit: 200 });
    const real = (data || []).filter((f) => f.name !== ".emptyFolderPlaceholder");
    setProjects(real.filter((f) => !f.id).map((f) => f.name));
    setHasPortfolio(real.some((f) => f.id && f.name.toLowerCase() === "index.html"));
  }, [player]);

  useEffect(() => {
    load();
  }, [load]);

  async function subir(items: Item[]) {
    if (!supabase || !player) return;
    const slug = slugify(nombre);
    if (!nombre.trim()) return setMsg({ ok: false, text: "Primero escribí el nombre del proyecto (por ejemplo, Spotify)." });
    if (items.length === 0) return;
    if (items.length > MAX_FILES) return setMsg({ ok: false, text: `Son demasiados archivos (máximo ${MAX_FILES}).` });

    // Solo archivos permitidos y no muy pesados
    const ok: Item[] = [];
    const skipped: string[] = [];
    for (const it of items) {
      const okExt = ALLOWED.test(it.rel);
      const okSize = it.file.size <= MAX_FILE_MB * 1024 * 1024;
      if (okExt && okSize) ok.push(it);
      else skipped.push(it.rel);
    }
    if (!ok.some((it) => /^index\.html?$/i.test(it.rel)))
      return setMsg({
        ok: false,
        text: "El proyecto tiene que tener un archivo index.html (el principal) en la carpeta de arriba de todo.",
      });
    if (projects.includes(slug) && !confirm(`Ya tenés un proyecto "${prettyName(slug)}". Si seguís, se pisan los archivos con el mismo nombre. ¿Seguro?`)) return;

    setMsg(null);
    let fails = 0;
    for (let i = 0; i < ok.length; i++) {
      setBusy(`Subiendo ${i + 1} de ${ok.length}…`);
      const { file, rel } = ok[i];
      const segs = rel.split("/").map(cleanSeg).filter(Boolean);
      if (segs.length === 1 && /^index\.htm$/i.test(segs[0])) segs[0] = "index.html";
      if (segs.length === 1 && /^index\.html$/i.test(segs[0])) segs[0] = "index.html";
      const ext = (segs[segs.length - 1].split(".").pop() || "").toLowerCase();
      const { error } = await supabase.storage
        .from("projects")
        .upload(`${player.id}/${slug}/${segs.join("/")}`, file, { upsert: true, contentType: MIME[ext] || file.type || undefined });
      if (error) {
        fails++;
        setMsg({ ok: false, text: `No se pudo subir ${rel}: ${error.message}` });
      }
    }
    setBusy("");
    await load();
    if (fails === 0) {
      setMsg({
        ok: true,
        text: `¡Listo! "${prettyName(slug)}" ya está en tu portfolio.${skipped.length ? ` (No se subieron ${skipped.length} archivos: tipo no permitido o muy pesados.)` : ""}`,
      });
      setNombre("");
    }
  }

  function onFolder(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    // La carpeta que eligió es el proyecto: le sacamos el primer tramo del camino.
    subir(
      files.map((file) => {
        const wr = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
        return { file, rel: wr.includes("/") ? wr.split("/").slice(1).join("/") : wr };
      }),
    );
  }

  function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    subir(files.map((file) => ({ file, rel: file.name })));
  }

  async function listAll(prefix: string): Promise<string[]> {
    const out: string[] = [];
    const { data } = await supabase!.storage.from("projects").list(prefix, { limit: 200 });
    for (const f of data || []) {
      if (f.id) out.push(`${prefix}/${f.name}`);
      else out.push(...(await listAll(`${prefix}/${f.name}`)));
    }
    return out;
  }

  async function borrar(slug: string) {
    if (!supabase || !player) return;
    if (!confirm(`¿Borrar el proyecto "${prettyName(slug)}" y todos sus archivos? No se puede deshacer.`)) return;
    setBusy("Borrando…");
    const paths = await listAll(`${player.id}/${slug}`);
    if (paths.length) await supabase.storage.from("projects").remove(paths);
    setBusy("");
    setMsg({ ok: true, text: `Se borró "${prettyName(slug)}".` });
    load();
  }

  const home = player ? `/ver?id=${encodeURIComponent(player.id)}` : "/alumnos";

  return (
    <div className="pf-publish pu">
      {!ready ? (
        <p className="game-desc" style={{ margin: 0, maxWidth: "none" }}>Cargando…</p>
      ) : !player ? (
        <p className="game-desc" style={{ margin: 0, maxWidth: "none" }}>
          Para subir tus proyectos tenés que entrar con tu usuario.{" "}
          <Link href="/portal" style={{ color: "var(--violet-soft)", fontWeight: 700 }}>
            Entrar al portal →
          </Link>{" "}
          y volvé a esta página.
        </p>
      ) : (
        <>
          <p className="game-desc" style={{ margin: "0 0 14px", maxWidth: "none" }}>
            Hola, <b>{player.name}</b>. Subí <b>una carpeta por proyecto</b> (con su <code>index.html</code>, su CSS,
            su JS y sus imágenes). Todos se ven juntos en{" "}
            <Link href={home} style={{ color: "var(--violet-soft)", fontWeight: 700 }}>
              tu página de portfolio
            </Link>
            , y esa página aparece en{" "}
            <Link href="/alumnos" style={{ color: "var(--violet-soft)" }}>
              la galería de todos los alumnos
            </Link>
            .
          </p>

          <label className="pu-label">1. ¿Cómo se llama el proyecto?</label>
          <input
            className="pu-input"
            list="pu-sugeridos"
            placeholder="Spotify, Pinterest, Juego…"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            maxLength={40}
          />
          <datalist id="pu-sugeridos">
            {SUGERIDOS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <div className="pu-chips">
            {SUGERIDOS.map((s) => (
              <button key={s} type="button" className="pu-chip" onClick={() => setNombre(s)}>
                {s}
              </button>
            ))}
          </div>

          <label className="pu-label">2. Elegí la carpeta del proyecto</label>
          <div className="game-row" style={{ justifyContent: "flex-start" }}>
            <label className="btn btn-solid" style={{ cursor: "pointer" }}>
              {busy || "📁 Subir carpeta del proyecto"}
              <input
                type="file"
                multiple
                onChange={onFolder}
                disabled={!!busy}
                style={{ display: "none" }}
                {...({ webkitdirectory: "", directory: "" } as object)}
              />
            </label>
            <label className="btn" style={{ cursor: "pointer" }}>
              📄 O elegir archivos sueltos
              <input
                type="file"
                multiple
                accept=".html,.htm,.css,.js,.png,.jpg,.jpeg,.gif,.webp,.svg,.ico,.json,.txt"
                onChange={onFiles}
                disabled={!!busy}
                style={{ display: "none" }}
              />
            </label>
          </div>
          <p className="game-best" style={{ margin: "10px 0 0" }}>
            Se aceptan .html, .css, .js e imágenes (hasta {MAX_FILE_MB} MB cada una). El archivo principal tiene que llamarse{" "}
            <b>index.html</b>.
          </p>

          {msg && <p className={msg.ok ? "pf-publish-ok" : "portal-error"}>{msg.text}</p>}

          <div className="mono-tag" style={{ margin: "20px 0 10px" }}>
            mis proyectos subidos · {projects.length}
          </div>
          {projects.length === 0 ? (
            <p className="game-best" style={{ margin: 0 }}>Todavía no subiste ninguno.</p>
          ) : (
            <ul className="pu-list">
              {projects.map((s) => (
                <li key={s}>
                  <span>🌐 {prettyName(s)}</span>
                  <span className="pu-actions">
                    <Link href={`${home}&p=${s}`} style={{ color: "var(--violet-soft)" }}>
                      ver →
                    </Link>
                    <button type="button" className="pu-del" onClick={() => borrar(s)} disabled={!!busy}>
                      🗑 borrar
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {(projects.length > 0 || hasPortfolio) && (
            <p style={{ margin: "14px 0 0" }}>
              <Link className="btn btn-solid" href={home}>
                👀 Ver mi página de portfolio
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
