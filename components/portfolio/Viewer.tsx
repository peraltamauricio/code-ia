"use client";

// La página pública de cada alumno: su portfolio y todos sus proyectos.

import Link from "next/link";
import { useEffect, useState } from "react";
import { bundle } from "@/lib/proyectos";

const SANDBOX = "allow-scripts allow-popups allow-top-navigation-by-user-activation";
export const prettyName = (slug: string) => slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

const ICONOS: [RegExp, string][] = [
  [/spotify|music|musica/i, "🎧"],
  [/pinterest|foto|galer/i, "📌"],
  [/juego|game/i, "🎮"],
  [/present/i, "🎤"],
];
const iconoDe = (slug: string) => ICONOS.find(([re]) => re.test(slug))?.[1] || "✨";

function useBundle(id: string, folder: string, projects: string[]) {
  const [doc, setDoc] = useState<string | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    setDoc(null);
    setError(false);
    bundle(id, folder, projects, window.location.origin)
      .then((d) => alive && setDoc(d))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, folder, projects.join(",")]);
  return { doc, error };
}

function Frame({ id, folder, projects, title }: { id: string; folder: string; projects: string[]; title: string }) {
  const { doc, error } = useBundle(id, folder, projects);

  function abrirGrande() {
    if (!doc) return;
    window.open(URL.createObjectURL(new Blob([doc], { type: "text/html" })), "_blank");
  }

  if (error) return <p className="level-desc" style={{ textAlign: "center" }}>No se pudo cargar esta página (falta su index.html).</p>;
  if (!doc) return <div className="ver-loading">Cargando…</div>;
  return (
    <div className="ver-browser">
      <div className="ver-browser-bar">
        <span className="ver-dots">
          <i /> <i /> <i />
        </span>
        <span className="ver-url">{title}</span>
        <button type="button" className="ver-full" onClick={abrirGrande}>
          ⤢ pantalla completa
        </button>
      </div>
      <iframe title={title} sandbox={SANDBOX} srcDoc={doc} className="ver-frame" />
    </div>
  );
}

function Thumb({ id, slug, projects }: { id: string; slug: string; projects: string[] }) {
  const { doc, error } = useBundle(id, slug, projects);
  return (
    <div className="ver-thumb">
      {doc ? (
        <iframe title={slug} sandbox="allow-scripts" srcDoc={doc} tabIndex={-1} loading="lazy" />
      ) : (
        <span>{error ? "Sin vista previa" : "Cargando…"}</span>
      )}
    </div>
  );
}

export default function Viewer({
  id,
  nombre,
  projects,
  hasPortfolio,
  p,
}: {
  id: string;
  nombre: string;
  projects: string[];
  hasPortfolio: boolean;
  p?: string;
}) {
  const [copiado, setCopiado] = useState(false);
  const home = `/ver?id=${encodeURIComponent(id)}`;

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${home}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {}
  }

  if (p) {
    const idx = projects.indexOf(p);
    const ant = idx > 0 ? projects[idx - 1] : null;
    const sig = idx >= 0 && idx < projects.length - 1 ? projects[idx + 1] : null;
    return (
      <div className="wrap">
        <div className="ver-hero">
          <Link href={home} className="ver-back">
            ← Portfolio de {nombre}
          </Link>
          <h2 className="ver-title">
            {iconoDe(p)} {prettyName(p)}
          </h2>
        </div>
        <Frame id={id} folder={p} projects={projects} title={`${prettyName(p)} · ${nombre}`} />
        {(ant || sig) && (
          <div className="ver-nav">
            {ant ? <Link className="btn" href={`${home}&p=${ant}`}>← {prettyName(ant)}</Link> : <span />}
            {sig ? <Link className="btn" href={`${home}&p=${sig}`}>{prettyName(sig)} →</Link> : <span />}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="wrap">
      <div className="ver-hero">
        <span className="ver-avatar">{nombre.trim().charAt(0).toUpperCase()}</span>
        <span className="mono-tag">portfolio</span>
        <h2 className="ver-title">{nombre}</h2>
        <p className="ver-sub">
          {projects.length > 0
            ? `${projects.length} proyecto${projects.length === 1 ? "" : "s"} hechos en el taller CODE +IA`
            : "Portfolio del taller CODE +IA"}
        </p>
        <div className="game-row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn" onClick={copiarLink}>
            {copiado ? "✓ ¡Link copiado!" : "🔗 Copiar link"}
          </button>
          <Link className="btn" href="/alumnos">
            🌐 Ver a todos los alumnos
          </Link>
        </div>
      </div>

      {hasPortfolio && <Frame id={id} folder="" projects={projects} title={`Portfolio de ${nombre}`} />}

      {projects.length > 0 && (
        <div className="ver-grid">
          {projects.map((slug) => (
            <Link key={slug} href={`${home}&p=${slug}`} className="ver-card">
              <Thumb id={id} slug={slug} projects={projects} />
              <span className="ver-card-row">
                <span className="ver-card-title">
                  {iconoDe(slug)} {prettyName(slug)}
                </span>
                <span className="ver-card-go">abrir →</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      {!hasPortfolio && projects.length === 0 && (
        <p className="level-desc" style={{ textAlign: "center" }}>Todavía no subió nada.</p>
      )}
    </div>
  );
}
