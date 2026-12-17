"use client";

// "Sumá tu portfolio": el alumno pega el link que le dio Vercel y queda en la muestra.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { usePlayer } from "@/components/juegos/players";
import { cleanLink, LINK_FILE } from "@/lib/links";
import ProjectUploader from "@/components/portfolio/ProjectUploader";
import SubirPorAlumno from "./SubirPorAlumno";

export default function MiPortfolio() {
  const router = useRouter();
  const { player, ready } = usePlayer();
  const [link, setLink] = useState("");
  const [frase, setFrase] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mode, setMode] = useState<"carpetas" | "link">("carpetas");

  const load = useCallback(async () => {
    if (!supabase || !player) return;
    const { data } = await supabase.storage.from("projects").download(`${player.id}/${LINK_FILE}`);
    if (!data) return;
    try {
      const j = JSON.parse(await data.text());
      setLink(cleanLink(j.url) || "");
      setFrase(typeof j.frase === "string" ? j.frase : "");
      setSaved(true);
      setMode("link");
    } catch {}
  }, [player]);

  useEffect(() => {
    load();
  }, [load]);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !player) return;
    const url = cleanLink(link);
    if (!url)
      return setMsg({
        ok: false,
        text: "Ese link no sirve. Tiene que ser el que te dio Vercel, por ejemplo portfolio-sofi.vercel.app",
      });
    setBusy(true);
    setMsg(null);
    const body = new Blob([JSON.stringify({ url, frase: frase.trim().slice(0, 90) })], { type: "application/json" });
    const { error } = await supabase.storage
      .from("projects")
      .upload(`${player.id}/${LINK_FILE}`, body, { upsert: true, contentType: "application/json", cacheControl: "0" });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: `No se pudo guardar: ${error.message}` });
    setLink(url);
    setSaved(true);
    setMsg({ ok: true, text: "🎉 ¡Listo! Tu portfolio ya está en la muestra." });
    router.refresh();
  }

  async function quitar() {
    if (!supabase || !player || !confirm("¿Sacar tu link de la muestra?")) return;
    const { error } = await supabase.storage.from("projects").remove([`${player.id}/${LINK_FILE}`]);
    if (error) return setMsg({ ok: false, text: error.message });
    setLink("");
    setFrase("");
    setSaved(false);
    setMsg({ ok: true, text: "Sacamos tu link." });
    router.refresh();
  }

  if (!ready) return null;

  if (!player)
    return (
      <div className="mu-mine panel">
        <div>
          <b>¿Sos alumno del taller?</b>
          <p>Entrá con tu usuario para sumar tu portfolio a la muestra.</p>
        </div>
        <Link href="/portal" className="btn btn-solid">
          Entrar al portal →
        </Link>
      </div>
    );

  if (player.role === "admin") return <SubirPorAlumno />;

  return (
    <div className="mu-me">
      <div className="mu-tabs">
        <button type="button" className={mode === "carpetas" ? "is-on" : ""} onClick={() => setMode("carpetas")}>
          📁 Subir mis carpetas
          <small>si no lo subiste a GitHub</small>
        </button>
        <button type="button" className={mode === "link" ? "is-on" : ""} onClick={() => setMode("link")}>
          🔗 Pegar mi link de Vercel
          <small>si ya lo publicaste</small>
        </button>
      </div>
      {mode === "carpetas" ? (
        <>
          {saved && (
            <p className="mu-note">
              Ojo: tenés un link guardado y la muestra usa ese. Para que se vean las carpetas, sacá el link en la otra
              pestaña.
            </p>
          )}
          <ProjectUploader />
        </>
      ) : (
    <form className="mu-mine panel is-form" onSubmit={guardar}>
      <div className="mu-mine-head">
        <b>Hola, {player.name} 👋 {saved ? "Tu portfolio está en la muestra" : "Sumá tu portfolio"}</b>
        <p>Pegá el link que te dio Vercel.</p>
      </div>
      <div className="mu-fields">
        <label>
          Link de tu portfolio
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="portfolio-tunombre.vercel.app" inputMode="url" />
        </label>
        <label>
          Una frase sobre vos (opcional)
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
    </div>
  );
}
