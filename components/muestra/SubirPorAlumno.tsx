"use client";

// Solo talleristas: elegir un alumno y subirle las carpetas o el link.

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import SumarPortfolio from "./SumarPortfolio";

type Alumno = { id: string; name: string };

export default function SubirPorAlumno({ yo }: { yo: { id: string; name: string } }) {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [id, setId] = useState("");
  const elegido = alumnos.find((a) => a.id === id);
  const mia = id === yo.id; // para ver o sacar lo que quedó en la cuenta del tallerista

  useEffect(() => {
    supabase
      ?.from("profiles")
      .select("id, name")
      .eq("role", "student")
      .order("name")
      .then(({ data }) => setAlumnos(data || []));
  }, []);

  return (
    <div className="mu-me">
      <div className="mu-mine panel is-form">
        <div className="mu-mine-head">
          <b>Modo tallerista: subir por un alumno</b>
          <p>Elegí de quién es el portfolio y subí sus carpetas o pegá su link.</p>
        </div>
        <div className="pu-chips">
          {alumnos.map((a) => (
            <button key={a.id} type="button" className={`pu-chip${id === a.id ? " is-on" : ""}`} onClick={() => setId(a.id)}>
              {a.name}
            </button>
          ))}
          <button type="button" className={`pu-chip${mia ? " is-on" : ""}`} onClick={() => setId(yo.id)}>
            👤 Mi cuenta
          </button>
        </div>
      </div>
      {elegido && <SumarPortfolio key={elegido.id} yo={yo} alumno={elegido} />}
      {mia && <SumarPortfolio key={yo.id} yo={yo} />}
    </div>
  );
}
