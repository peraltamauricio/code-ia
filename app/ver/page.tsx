"use client";

// Muestra el portfolio publicado de un alumno: baja su index.html y lo dibuja en un marco aislado.

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import SubNav from "@/components/SubNav";

const BASE = process.env.NEXT_PUBLIC_SUPABASE_URL;

function Viewer() {
  const params = useSearchParams();
  const id = params.get("id") || "";
  const nombre = params.get("n") || "Alumno";
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!BASE || !/^[0-9a-f-]{36}$/i.test(id)) {
      setError("No encontramos esta página.");
      return;
    }
    fetch(`${BASE}/storage/v1/object/public/projects/${id}/index.html`, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error("no está"))))
      .then(setHtml)
      .catch(() => setError("Todavía no publicó su portfolio."));
  }, [id]);

  function abrirGrande() {
    if (!html) return;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    window.open(url, "_blank");
  }

  return (
    <section className="section" style={{ borderTop: "none" }}>
      <div className="wrap">
        <div className="section-head center">
          <span className="mono-tag">alumnos.showcase</span>
          <h2 className="section-title">Portfolio de {nombre}</h2>
        </div>
        {error && <p className="level-desc" style={{ textAlign: "center" }}>{error}</p>}
        {html && (
          <>
            <div className="game-row" style={{ justifyContent: "center", marginBottom: 12 }}>
              <button type="button" className="btn" onClick={abrirGrande}>
                ⤢ Abrir en pantalla completa
              </button>
            </div>
            <iframe
              title={`Portfolio de ${nombre}`}
              sandbox="allow-scripts allow-popups"
              srcDoc={html}
              style={{ width: "100%", height: "78vh", border: "1px solid var(--panel-line)", borderRadius: 16, background: "#fff" }}
            />
          </>
        )}
        {!html && !error && <p className="level-desc" style={{ textAlign: "center" }}>Cargando…</p>}
      </div>
    </section>
  );
}

export default function VerPage() {
  return (
    <>
      <div className="bg-grid" />
      <SubNav links={[{ href: "/alumnos", label: "🌐 alumnos" }]} />
      <Suspense fallback={null}>
        <Viewer />
      </Suspense>
    </>
  );
}
