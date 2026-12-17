"use client";

// Solo talleristas: elegir un alumno y subirle sus carpetas.

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { LINK_FILE } from "@/lib/links";
import ProjectUploader from "@/components/portfolio/ProjectUploader";

type Alumno = { id: string; name: string };

export default function SubirPorAlumno() {
  const router = useRouter();
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [id, setId] = useState("");
  const [conLink, setConLink] = useState(false);
  const elegido = alumnos.find((a) => a.id === id);

  useEffect(() => {
    supabase
      ?.from("profiles")
      .select("id, name")
      .eq("role", "student")
      .order("name")
      .then(({ data }) => setAlumnos(data || []));
  }, []);

  const mirarLink = useCallback(async () => {
    setConLink(false);
    if (!supabase || !id) return;
    const { data } = await supabase.storage.from("projects").list(id, { search: LINK_FILE });
    setConLink(!!data?.some((f) => f.name === LINK_FILE));
  }, [id]);

  useEffect(() => {
    mirarLink();
  }, [mirarLink]);

  async function sacarLink() {
    if (!supabase || !elegido || !confirm(`¿Sacar el link guardado de ${elegido.name}?`)) return;
    await supabase.storage.from("projects").remove([`${id}/${LINK_FILE}`]);
    await mirarLink();
    router.refresh();
  }

  return (
    <div className="mu-me">
      <div className="mu-mine panel is-form">
        <div className="mu-mine-head">
          <b>Modo tallerista: subir por un alumno</b>
          <p>Elegí de quién son los proyectos y arrastrá las carpetas.</p>
        </div>
        <div className="pu-chips">
          {alumnos.map((a) => (
            <button key={a.id} type="button" className={`pu-chip${id === a.id ? " is-on" : ""}`} onClick={() => setId(a.id)}>
              {a.name}
            </button>
          ))}
        </div>
      </div>
      {elegido && conLink && (
        <p className="mu-note">
          {elegido.name} tiene un link guardado y la muestra usa ese.{" "}
          <button type="button" className="pu-link" onClick={sacarLink}>
            Sacar el link
          </button>
        </p>
      )}
      {elegido && <ProjectUploader key={elegido.id} alumno={elegido} />}
    </div>
  );
}
