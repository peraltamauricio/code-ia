import type { Metadata } from "next";
import Link from "next/link";
import SubNav from "@/components/SubNav";
import PortfolioBuilder from "@/components/portfolio/PortfolioBuilder";
import DeploySteps from "@/components/portfolio/DeploySteps";
import ProjectUploader from "@/components/portfolio/ProjectUploader";

export const metadata: Metadata = {
  title: "Armá tu portfolio · CODE +IA",
  description: "Armá tu portfolio completando un formulario y subilo a internet.",
};

export default function PortfolioPage() {
  return (
    <>
      <div className="bg-grid" />
      <SubNav links={[{ href: "/guia", label: "📖 guía" }]} />

      <section className="section" style={{ borderTop: "none" }}>
        <div className="wrap">
          <div className="section-head center">
            <span className="mono-tag">portfolio.builder</span>
            <h2 className="section-title">Armá tu portfolio</h2>
            <p className="section-desc">
              Completá los 4 pasos y mirá cómo se arma tu portfolio en vivo. Cuando te guste, lo publicás en la
              muestra del taller con un clic (entrando con tu usuario) o lo descargás para subirlo a Netlify.
            </p>
          </div>

          <PortfolioBuilder />
        </div>
      </section>

      <section className="section" id="proyectos">
        <div className="wrap">
          <div className="section-head center">
            <span className="mono-tag">mis.proyectos</span>
            <h2 className="section-title">Subí tus proyectos</h2>
            <p className="section-desc">
              Tu Spotify, tu Pinterest, tu juego… Subí una carpeta por proyecto y se ven todos juntos en tu página de
              portfolio, que aparece en la galería de todos los alumnos.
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
              Seguí este paso a paso con tu carpeta <b>portfolio/</b> lista. Para la muestra, también subí tu{" "}
              <b>index.html</b> al <Link href="/portal" style={{ color: "var(--violet-soft)" }}>portal</Link>.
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
