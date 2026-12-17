"use client";

// La miniatura viva del portfolio de cada alumno.

import { useEffect, useState } from "react";
import { bundle } from "@/lib/proyectos";

export default function Preview({ url, id, folder, title }: { url?: string; id: string; folder: string; title: string }) {
  const [doc, setDoc] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (url) return;
    let alive = true;
    bundle(id, folder)
      .then((d) => alive && setDoc(d))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [url, id, folder]);

  return (
    <div className="mu-thumb">
      {url ? (
        // Es otra dirección (la del alumno): queda aislada de la web del taller.
        <iframe title={title} src={url} sandbox="allow-scripts allow-same-origin" loading="lazy" tabIndex={-1} />
      ) : doc ? (
        <iframe title={title} srcDoc={doc} sandbox="allow-scripts" loading="lazy" tabIndex={-1} />
      ) : (
        <span>{error ? "Sin vista previa" : "Cargando…"}</span>
      )}
    </div>
  );
}
