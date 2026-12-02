"use client";

// Publicar el portfolio en la muestra del taller (/alumnos), sin salir de la página.
// Se guarda como index.html en la carpeta del alumno (bucket "projects") y se ve en /ver.

import Link from "next/link";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { usePlayer } from "@/components/juegos/players";

const verUrl = (id: string, name: string) => `/ver?id=${encodeURIComponent(id)}&n=${encodeURIComponent(name)}`;

export default function PublishBox({ html }: { html?: string }) {
  const { player, ready } = usePlayer();
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const check = useCallback(async () => {
    if (!supabase || !player) return;
    const { data } = await supabase.storage.from("projects").list(player.id);
    setPublished(!!data?.some((f) => f.name.toLowerCase() === "index.html"));
  }, [player]);

  useEffect(() => {
    check();
  }, [check]);

  async function subir(blob: Blob, what: string) {
    if (!supabase || !player) return;
    if (published && !confirm("Ya tenés un portfolio publicado. Si seguís, lo reemplazás por este. ¿Seguro?")) return;
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.storage
      .from("projects")
      .upload(`${player.id}/index.html`, blob, { upsert: true, contentType: "text/html; charset=utf-8" });
    setBusy(false);
    if (error) {
      setMsg({ ok: false, text: `No se pudo subir: ${error.message}` });
      return;
    }
    setPublished(true);
    setMsg({ ok: true, text: `¡Listo! ${what} ya está en la muestra del taller.` });
  }

  function publicarArmado() {
    if (!html) return;
    subir(new Blob([html], { type: "text/html" }), "Tu portfolio");
  }

  function elegirArchivo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!/\.html?$/i.test(f.name)) {
      setMsg({ ok: false, text: "Solo se aceptan archivos .html (tu index.html)." });
      return;
    }
    subir(f, "Tu archivo");
  }

  return (
    <div className="pf-publish">
      <h3 className="pf-done-title">🌐 Publicalo en la muestra del taller</h3>

      {!ready ? (
        <p className="game-desc" style={{ margin: 0, maxWidth: "none" }}>Cargando…</p>
      ) : !player ? (
        <p className="game-desc" style={{ margin: 0, maxWidth: "none" }}>
          Para publicar tenés que entrar con tu usuario.{" "}
          <Link href="/portal" style={{ color: "var(--violet-soft)", fontWeight: 700 }}>
            Entrar al portal →
          </Link>{" "}
          y volvé a esta página.
        </p>
      ) : (
        <>
          <p className="game-desc" style={{ margin: "0 0 12px", maxWidth: "none" }}>
            Hola, <b>{player.name}</b>. Con un clic tu portfolio aparece en{" "}
            <Link href="/alumnos" style={{ color: "var(--violet-soft)" }}>
              Páginas de alumnos
            </Link>{" "}
            para que lo vean todos.
          </p>
          <div className="game-row" style={{ justifyContent: "flex-start" }}>
            <button type="button" className="btn btn-solid" onClick={publicarArmado} disabled={busy || !html}>
              {busy ? "Subiendo…" : "🚀 Publicar el portfolio que armé"}
            </button>
            <label className="btn" style={{ cursor: "pointer" }}>
              📁 Subir mi propio index.html
              <input type="file" accept=".html,.htm" onChange={elegirArchivo} disabled={busy} style={{ display: "none" }} />
            </label>
          </div>
          {msg && <p className={msg.ok ? "pf-publish-ok" : "portal-error"}>{msg.text}</p>}
          {published && (
            <p className="pf-publish-ok">
              ✓ Tu portfolio está publicado.{" "}
              <Link href={verUrl(player.id, player.name)} style={{ color: "var(--violet-soft)", fontWeight: 700 }}>
                Verlo →
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
