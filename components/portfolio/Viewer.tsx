"use client";

// La página pública de cada alumno: su portfolio y todos sus proyectos.

import Link from "next/link";
import { useEffect, useState } from "react";
import { bundle } from "@/lib/proyectos";

const SANDBOX = "allow-scripts allow-popups allow-top-navigation-by-user-activation";
export const prettyName = (slug: string) => slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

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
  if (!doc) return <p className="level-desc" style={{ textAlign: "center" }}>Cargando…</p>;
  return (
    <>
      <div className="game-row" style={{ justifyContent: "center", marginBottom: 12 }}>
        <button type="button" className="btn" onClick={abrirGrande}>
          ⤢ Abrir en pantalla completa
        </button>
      </div>
      <iframe title={title} sandbox={SANDBOX} srcDoc={doc} className="ver-frame" />
    </>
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
  const home = `/ver?id=${encodeURIComponent(id)}`;

  if (p) {
    return (
      <div className="wrap">
        <div className="section-head center">
          <span className="mono-tag">proyecto</span>
          <h2 className="section-title">{prettyName(p)}</h2>
          <p className="section-desc">
            de <b>{nombre}</b> ·{" "}
            <Link href={home} style={{ color: "var(--violet-soft)" }}>
              ← volver a su portfolio
            </Link>
          </p>
        </div>
        <Frame id={id} folder={p} projects={projects} title={`${prettyName(p)} de ${nombre}`} />
      </div>
    );
  }

  return (
    <div className="wrap">
      <div className="section-head center">
        <span className="mono-tag">alumnos.showcase</span>
        <h2 className="section-title">Portfolio de {nombre}</h2>
      </div>

      {hasPortfolio && <Frame id={id} folder="" projects={projects} title={`Portfolio de ${nombre}`} />}

      {projects.length > 0 && (
        <>
          <div className="mono-tag" style={{ margin: "30px 0 14px", display: "flex", justifyContent: "center" }}>
            proyectos de {nombre} · {projects.length}
          </div>
          <div className="ver-grid">
            {projects.map((slug) => (
              <Link key={slug} href={`${home}&p=${slug}`} className="ver-card panel">
                <Thumb id={id} slug={slug} projects={projects} />
                <span className="ver-card-title">{prettyName(slug)}</span>
                <span className="ver-card-go">ver proyecto →</span>
              </Link>
            ))}
          </div>
        </>
      )}

      {!hasPortfolio && projects.length === 0 && (
        <p className="level-desc" style={{ textAlign: "center" }}>Todavía no subió nada.</p>
      )}
    </div>
  );
}
