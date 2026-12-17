"use client";

// "Mis proyectos": cada alumno arrastra (o elige) la carpeta de cada proyecto y todos
// aparecen juntos en su página de portfolio (/ver) y en la muestra (la página principal).
// Con `alumno`, un tallerista sube los proyectos en nombre de ese chico o chica.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { usePlayer } from "@/components/juegos/players";
import { ALLOWED, MAX_FILE_MB, MAX_FILES, cleanSeg, slugify } from "@/lib/proyectos";
import { prettyName } from "./Viewer";

const SUGERIDOS = [
  { n: "Presentación", i: "🎤" },
  { n: "Spotify", i: "🎧" },
  { n: "Pinterest", i: "📌" },
  { n: "Juego", i: "🎮" },
  { n: "Mi página nueva", i: "✨" },
];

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
  jfif: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  svg: "image/svg+xml",
  ico: "image/x-icon",
};

type Item = { file: File; rel: string };

// Lee una carpeta arrastrada (con sus subcarpetas).
type Entry = {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  fullPath: string;
  file?: (ok: (f: File) => void, err: () => void) => void;
  createReader?: () => { readEntries: (ok: (e: Entry[]) => void, err: () => void) => void };
};
async function walk(entry: Entry, out: Item[]) {
  if (entry.isFile && entry.file) {
    const file = await new Promise<File>((ok, err) => entry.file!(ok, err));
    out.push({ file, rel: entry.fullPath.replace(/^\//, "") });
  } else if (entry.isDirectory && entry.createReader) {
    const reader = entry.createReader();
    for (;;) {
      const batch = await new Promise<Entry[]>((ok, err) => reader.readEntries(ok, err));
      if (!batch.length) break;
      for (const e of batch) await walk(e, out);
    }
  }
}

export default function ProjectUploader({ alumno }: { alumno?: { id: string; name: string } }) {
  const router = useRouter();
  const { player, ready } = usePlayer();
  const duenio = alumno?.id ?? player?.id; // carpeta donde se guarda
  const [projects, setProjects] = useState<string[]>([]);
  const [hasPortfolio, setHasPortfolio] = useState(false);
  const [nombre, setNombre] = useState("");
  const [prog, setProg] = useState<{ i: number; n: number } | null>(null);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const busy = !!prog;

  const load = useCallback(async () => {
    if (!supabase || !duenio) return;
    const { data } = await supabase.storage.from("projects").list(duenio, { limit: 200 });
    const real = (data || []).filter((f) => f.name !== ".emptyFolderPlaceholder");
    setProjects(real.filter((f) => !f.id).map((f) => f.name));
    setHasPortfolio(real.some((f) => f.id && f.name.toLowerCase() === "index.html"));
  }, [duenio]);

  useEffect(() => {
    load();
  }, [load]);

  async function subir(items: Item[], carpeta?: string) {
    if (!supabase || !duenio || busy) return;
    const nombreFinal = nombre.trim() || (carpeta ? prettyName(slugify(carpeta)) : "");
    if (!nombreFinal) return setMsg({ ok: false, text: "Escribí cómo se llama el proyecto (por ejemplo, Spotify) y probá de nuevo." });
    if (items.length === 0) return setMsg({ ok: false, text: "No encontré archivos. Probá arrastrando la carpeta del proyecto." });
    if (items.length > MAX_FILES) return setMsg({ ok: false, text: `Son demasiados archivos (máximo ${MAX_FILES}).` });
    const slug = slugify(nombreFinal);

    const ok: Item[] = [];
    let skipped = 0;
    for (const it of items) {
      if (ALLOWED.test(it.rel) && it.file.size <= MAX_FILE_MB * 1024 * 1024) ok.push(it);
      else skipped++;
    }
    // Si no hay index.html pero hay UN solo .html (por ejemplo spotify.html), ese es el principal.
    if (!ok.some((it) => /^index\.html?$/i.test(it.rel))) {
      const sueltos = ok.filter((it) => !it.rel.includes("/") && /\.html?$/i.test(it.rel));
      if (sueltos.length !== 1)
        return setMsg({
          ok: false,
          text: "Falta el archivo index.html (el principal) arriba de todo en la carpeta. Renombrá tu página principal a index.html y probá de nuevo.",
        });
      ok[ok.indexOf(sueltos[0])] = { file: sueltos[0].file, rel: "index.html" };
    }
    if (projects.includes(slug) && !confirm(`Ya hay un proyecto "${prettyName(slug)}". Si seguís, se pisan los archivos con el mismo nombre. ¿Seguro?`)) return;

    setMsg(null);
    let fails = 0;
    for (let i = 0; i < ok.length; i++) {
      setProg({ i: i + 1, n: ok.length });
      const { file, rel } = ok[i];
      const segs = rel.split("/").map(cleanSeg).filter(Boolean);
      if (segs.length === 1 && /^index\.html?$/i.test(segs[0])) segs[0] = "index.html";
      const ext = (segs[segs.length - 1].split(".").pop() || "").toLowerCase();
      const { error } = await supabase.storage
        .from("projects")
        .upload(`${duenio}/${slug}/${segs.join("/")}`, file, { upsert: true, contentType: MIME[ext] || file.type || undefined });
      if (error) {
        fails++;
        const falta = alumno && /row-level security/i.test(error.message);
        setMsg({
          ok: false,
          text: falta ? "Falta el permiso de tallerista en Supabase: hay que correr el SQL una vez." : `No se pudo subir ${rel}: ${error.message}`,
        });
      }
    }
    setProg(null);
    await load();
    router.refresh(); // para que la tarjeta aparezca en la muestra sin recargar
    if (fails === 0) {
      setMsg({
        ok: true,
        text: `🎉 ¡Listo! «${prettyName(slug)}» ya está en ${alumno ? `el portfolio de ${alumno.name}` : "tu portfolio"}.${skipped ? ` (No se subieron ${skipped} archivos: tipo no permitido o muy pesados.)` : ""}`,
      });
      setNombre("");
    }
  }

  function onFolder(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    const first = (files[0] as (File & { webkitRelativePath?: string }) | undefined)?.webkitRelativePath || "";
    const carpeta = first.includes("/") ? first.split("/")[0] : undefined;
    subir(
      files.map((file) => {
        const wr = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
        return { file, rel: wr.includes("/") ? wr.split("/").slice(1).join("/") : wr };
      }),
      carpeta,
    );
  }

  async function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDrag(false);
    if (busy) return;
    const list = Array.from(e.dataTransfer.items || [])
      .map((it) => (it as DataTransferItem & { webkitGetAsEntry?: () => Entry | null }).webkitGetAsEntry?.())
      .filter(Boolean) as Entry[];
    if (!list.length) return;
    const out: Item[] = [];
    for (const en of list) await walk(en, out);
    // Una sola carpeta arrastrada = ese es el proyecto: le sacamos el primer tramo del camino.
    if (list.length === 1 && list[0].isDirectory) {
      subir(out.map((it) => ({ file: it.file, rel: it.rel.split("/").slice(1).join("/") })), list[0].name);
    } else {
      subir(out);
    }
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
    if (!supabase || !duenio) return;
    if (!confirm(`¿Borrar el proyecto "${prettyName(slug)}" y todos sus archivos? No se puede deshacer.`)) return;
    setProg({ i: 0, n: 1 });
    const paths = await listAll(`${duenio}/${slug}`);
    if (paths.length) await supabase.storage.from("projects").remove(paths);
    setProg(null);
    setMsg({ ok: true, text: `Se borró «${prettyName(slug)}».` });
    load();
    router.refresh();
  }

  const home = duenio ? `/ver?id=${encodeURIComponent(duenio)}` : "/";

  if (!ready) return <div className="pu panel"><p className="pu-muted">Cargando…</p></div>;

  if (!player)
    return (
      <div className="pu panel pu-login">
        <div className="pu-login-icon">🔐</div>
        <h3>Entrá con tu usuario para subir tus proyectos</h3>
        <p className="pu-muted">Tu usuario es el que te dimos en el taller (nickname y contraseña).</p>
        <Link href="/portal" className="btn btn-solid spotlight">
          Entrar al portal →
        </Link>
        <p className="pu-muted" style={{ marginTop: 10 }}>Después volvé a esta página.</p>
      </div>
    );

  return (
    <div className="pu panel">
      <div className="pu-top">
        <span className="pu-avatar">{(alumno?.name ?? player.name).trim().charAt(0).toUpperCase()}</span>
        <div>
          <b>{alumno ? `Portfolio de ${alumno.name}` : `Hola, ${player.name} 👋`}</b>
          <div className="pu-muted">
            {projects.length === 0 ? "Todavía no hay proyectos subidos." : `${projects.length} proyecto${projects.length === 1 ? "" : "s"} en el portfolio.`}
          </div>
        </div>
        {(projects.length > 0 || hasPortfolio) && (
          <Link className="btn" href={home} style={{ marginLeft: "auto" }}>
            👀 Ver portfolio
          </Link>
        )}
      </div>

      {!alumno && player.role === "admin" && (
        <div className="pu-msg is-err">
          Estás subiendo a <b>tu cuenta</b>. Para subir el proyecto de un alumno usá el{" "}
          <Link href="/" className="pu-link">
            Modo tallerista
          </Link>
          .
        </div>
      )}

      <div className="pu-step">
        <span className="pu-num">1</span>
        <div className="pu-step-body">
          <label className="pu-label" htmlFor="pu-name">¿Qué proyecto vas a subir?</label>
          <div className="pu-chips">
            {SUGERIDOS.map((s) => (
              <button
                key={s.n}
                type="button"
                className={`pu-chip${nombre === s.n ? " is-on" : ""}`}
                onClick={() => setNombre(nombre === s.n ? "" : s.n)}
              >
                {s.i} {s.n}
              </button>
            ))}
          </div>
          <input
            id="pu-name"
            className="pu-input"
            placeholder="…o escribí otro nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            maxLength={40}
          />
        </div>
      </div>

      <div className="pu-step">
        <span className="pu-num">2</span>
        <div className="pu-step-body">
          <label className="pu-label">Arrastrá la carpeta del proyecto</label>
          <div
            className={`pu-drop${drag ? " is-over" : ""}${busy ? " is-busy" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => !busy && folderRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !busy && folderRef.current?.click()}
          >
            {prog ? (
              <>
                <div className="pu-drop-icon">⏳</div>
                <b>{prog.i === 0 ? "Borrando…" : `Subiendo ${prog.i} de ${prog.n}…`}</b>
                <div className="pu-bar">
                  <div className="pu-bar-fill" style={{ width: `${prog.i === 0 ? 100 : (prog.i / prog.n) * 100}%` }} />
                </div>
              </>
            ) : (
              <>
                <div className="pu-drop-icon">{drag ? "📂" : "📁"}</div>
                <b>{drag ? "¡Soltala acá!" : "Arrastrá la carpeta hasta acá"}</b>
                <span className="pu-muted">o tocá para elegirla desde tu compu</span>
              </>
            )}
            <input
              ref={folderRef}
              type="file"
              multiple
              onChange={onFolder}
              disabled={busy}
              style={{ display: "none" }}
              {...({ webkitdirectory: "", directory: "" } as object)}
            />
          </div>
          <p className="pu-hint">
            La carpeta tiene que tener un <b>index.html</b> adentro. Se aceptan HTML, CSS, JS e imágenes (hasta {MAX_FILE_MB} MB cada una).
          </p>
        </div>
      </div>

      {msg && <div className={msg.ok ? "pu-msg is-ok" : "pu-msg is-err"}>{msg.text}</div>}

      <div className="pu-step">
        <span className="pu-num">3</span>
        <div className="pu-step-body">
          <div className="pu-label">Proyectos subidos</div>
          {projects.length === 0 ? (
            <p className="pu-muted" style={{ margin: 0 }}>Cuando subas el primero aparece acá. Repetí los pasos 1 y 2 con cada proyecto.</p>
          ) : (
            <ul className="pu-list">
              {projects.map((s) => (
                <li key={s}>
                  <span className="pu-proj">🌐 {prettyName(s)}</span>
                  <span className="pu-actions">
                    <Link className="pu-link" href={`${home}&p=${s}`}>
                      ver →
                    </Link>
                    <button type="button" className="pu-del" onClick={() => borrar(s)} disabled={busy}>
                      🗑
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
