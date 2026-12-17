"use client";

// "Sumá tu portfolio": según quién entró, muestra el acceso, lo del alumno o el modo tallerista.

import Link from "next/link";
import { usePlayer } from "@/components/juegos/players";
import SubirPorAlumno from "./SubirPorAlumno";
import SumarPortfolio from "./SumarPortfolio";

export default function MiPortfolio() {
  const { player, ready } = usePlayer();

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

  if (player.role === "admin") return <SubirPorAlumno yo={player} />;

  return (
    <div className="mu-me">
      <SumarPortfolio yo={player} />
    </div>
  );
}
