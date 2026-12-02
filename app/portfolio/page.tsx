import type { Metadata } from "next";
import Link from "next/link";
import SubNav from "@/components/SubNav";
import DeploySteps from "@/components/portfolio/DeploySteps";
import ProjectUploader from "@/components/portfolio/ProjectUploader";

export const metadata: Metadata = {
  title: "Tu portfolio · CODE +IA",
  description: "Subí tus proyectos y se ven todos juntos en tu página de portfolio.",
};

export default function PortfolioPage() {
  return (
    <>
      <div className="bg-grid" />
      <SubNav links={[{ href: "/alumnos", label: "🌐 alumnos" }, { href: "/guia", label: "📖 guía" }]} />

      <section className="section" id="proyectos" style={{ borderTop: "none" }}>
        <div className="wrap">
          <div className="section-head center">
            <span className="mono-tag">mis.proyectos</span>
            <h2 className="section-title">Tu portfolio</h2>
            <p className="section-desc">
              Tu presentación, tu Spotify, tu Pinterest, tu juego… Subí <b>una carpeta por proyecto</b> y se ven todos
              juntos en tu página de portfolio. Esa página aparece en la{" "}
              <Link href="/alumnos" style={{ color: "var(--violet-soft)" }}>
                galería de todos los alumnos
              </Link>
              .
            </p>
          </div>
          <ProjectUploader />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head center">
            <span className="mono-tag">deploy.netlify</span>
            <h2 className="section-title">Subilo a internet</h2>
            <p className="section-desc">
              En la última clase publicamos todas las páginas con <b>Netlify</b>. Seguí este paso a paso con tu carpeta{" "}
              <b>portfolio/</b> lista.
            </p>
          </div>
          <DeploySteps id="deploy-netlify" />
        </div>
      </section>

      <footer>
        <span className="brand-mini">
          CODE<span style={{ color: "var(--violet-soft)" }}>+IA</span>
        </span>
        hecho con IA, para la próxima generación de programadores
      </footer>
    </>
  );
}
