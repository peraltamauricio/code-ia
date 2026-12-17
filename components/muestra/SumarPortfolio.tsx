"use client";

// Las dos formas de sumar un portfolio a la muestra: subir las carpetas o pegar el link publicado.
// Lo usa cada alumno para el suyo y el tallerista para el de cualquiera (con `alumno`).

import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { cleanLink, LINK_FILE } from "@/lib/links";
import ProjectUploader from "@/components/portfolio/ProjectUploader";

export default function SumarPortfolio({ yo, alumno }: { yo: { id: string; name: string }; alumno?: { id: string; name: string } }) {
  const router = useRouter();
  const duenio = alumno?.id ?? yo.id;
  const [link, setLink] = useState("");
  const [frase, setFrase] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mode, setMode] = useState<"carpetas" | "link">("carpetas");

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.storage.from("projects").download(`${duenio}/${LINK_FILE}`);
    if (!data) return;
    try {
      const j = JSON.parse(await data.text());
      setLink(cleanLink(j.url) || "");
      setFrase(typeof j.frase === "string" ? j.frase : "");
      setSaved(true);
      setMode("link");
    } catch {}
  }, [duenio]);

  useEffect(() => {
    load();
  }, [load]);

  function error(message: string) {
    const falta = alumno && /row-level security/i.test(message);
    setMsg({ ok: false, text: falta ? "Falta el permiso de tallerista en Supabase: hay que correr el SQL una vez." : `No se pudo: ${message}` });
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const url = cleanLink(link);
    if (!url)
      return setMsg({
        ok: false,
        text: "Ese link no sirve. Tiene que ser de Vercel o de GitHub Pages, por ejemplo portfolio-sofi.vercel.app",
      });
    setBusy(true);
    setMsg(null);
    const body = new Blob([JSON.stringify({ url, frase: frase.trim().slice(0, 90) })], { type: "application/json" });
    const res = await supabase.storage
      .from("projects")
      .upload(`${duenio}/${LINK_FILE}`, body, { upsert: true, contentType: "application/json", cacheControl: "0" });
    setBusy(false);
    if (res.error) return error(res.error.message);
    setLink(url);
    setSaved(true);
    setMsg({ ok: true, text: `🎉 ¡Listo! ${alumno ? `El portfolio de ${alumno.name}` : "Tu portfolio"} ya está en la muestra.` });
    router.refresh();
  }

  async function quitar() {
    if (!supabase || !confirm(alumno ? `¿Sacar el link de ${alumno.name} de la muestra?` : "¿Sacar tu link de la muestra?")) return;
    const res = await supabase.storage.from("projects").remove([`${duenio}/${LINK_FILE}`]);
    if (res.error) return error(res.error.message);
    setLink("");
    setFrase("");
    setSaved(false);
    setMsg({ ok: true, text: "Sacamos el link." });
    router.refresh();
  }

  return (
    <>
      <div className="mu-tabs">
        <button type="button" className={mode === "carpetas" ? "is-on" : ""} onClick={() => setMode("carpetas")}>
          📁 Subir carpetas
          <small>si no está en GitHub</small>
        </button>
        <button type="button" className={mode === "link" ? "is-on" : ""} onClick={() => setMode("link")}>
          🔗 Pegar el link
          <small>si ya está publicado</small>
        </button>
      </div>
      {mode === "carpetas" ? (
        <>
          {saved && (
            <p className="mu-note">
              Ojo: hay un link guardado y la muestra usa ese. Para que se vean las carpetas, sacá el link en la otra pestaña.
            </p>
          )}
          <ProjectUploader alumno={alumno} />
        </>
      ) : (
        <form className="mu-mine panel is-form" onSubmit={guardar}>
          <div className="mu-mine-head">
            <b>
              {alumno ? `Link de ${alumno.name}` : `Hola, ${yo.name} 👋`}
              {saved ? " · ya está en la muestra" : ""}
            </b>
            <p>Pegá el link que dio Vercel (o GitHub Pages).</p>
          </div>
          <div className="mu-fields">
            <label>
              Link del portfolio
              <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="portfolio-nombre.vercel.app" inputMode="url" />
            </label>
            <label>
              Una frase (opcional)
              <input value={frase} onChange={(e) => setFrase(e.target.value)} placeholder="Me gusta diseñar páginas de música" maxLength={90} />
            </label>
          </div>
          <div className="game-row" style={{ justifyContent: "flex-start" }}>
            <button type="submit" className="btn btn-solid spotlight" disabled={busy}>
              {busy ? "Guardando…" : saved ? "Guardar cambios" : "🚀 Publicar en la muestra"}
            </button>
            {saved && (
              <button type="button" className="btn" onClick={quitar}>
                Sacar
              </button>
            )}
          </div>
          {msg && <p className={msg.ok ? "mu-ok" : "portal-error"}>{msg.text}</p>}
        </form>
      )}
    </>
  );
}
