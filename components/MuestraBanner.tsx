import Link from "next/link";
import "@/app/muestra.css";

/** Acceso destacado a la muestra, arriba en la página de inicio (para las familias). */
export default function MuestraBanner() {
  return (
    <div className="wrap" id="muestra">
      <Link href="/muestra" className="mu-banner">
        <div>
          <small>✨ Para las familias</small>
          <h2>La muestra: mirá lo que crearon</h2>
          <p>Los portfolios de los chicos y chicas del taller, todos juntos.</p>
        </div>
        <span className="btn btn-solid spotlight">Ver los portfolios →</span>
      </Link>
    </div>
  );
}
