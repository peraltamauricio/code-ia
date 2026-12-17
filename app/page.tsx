import type { Metadata } from "next";
import Link from "next/link";
import SubNav from "@/components/SubNav";
import MiPortfolio from "@/components/muestra/MiPortfolio";
import Preview from "@/components/muestra/Preview";
import { supabaseAdmin, supabaseAdminConfigured } from "@/lib/supabaseAdmin";
import { cleanLink, LINK_FILE } from "@/lib/links";
import { autorDe, DEL_TALLER, normal } from "@/lib/autor";
import "./muestra.css";

export const metadata: Metadata = {
  title: "La muestra · CODE +IA",
  description: "Los portfolios que armaron los chicos y chicas del taller CODE +IA.",
};

export const dynamic = "force-dynamic";

type Alumno = {
  id: string;
  name: string;
  role: string;
  url?: string;
  frase: string;
  folder: string | null; // carpeta subida a la web del taller ("" = portfolio principal)
  projects: number;
};

async function getAlumnos(): Promise<Alumno[]> {
  if (!supabaseAdminConfigured || !supabaseAdmin) return [];
  const { data: profiles } = await supabaseAdmin.from("profiles").select("id, name, role").order("name");
  if (!profiles) return [];

  return Promise.all(
    profiles.map(async (p) => {
      const store = supabaseAdmin!.storage.from("projects");
      const { data: items } = await store.list(p.id, { limit: 200 });
      const real = items || [];
      const folders = real.filter((f) => !f.id).map((f) => f.name);
      const hasIndex = real.some((f) => f.id && f.name.toLowerCase() === "index.html");

      let url: string | undefined;
      let frase = "";
      if (real.some((f) => f.id && f.name === LINK_FILE)) {
        const { data } = await store.download(`${p.id}/${LINK_FILE}`);
        if (data) {
          try {
            const j = JSON.parse(await data.text());
            url = cleanLink(j.url) || undefined;
            if (typeof j.frase === "string") frase = j.frase.slice(0, 90);
          } catch {}
        }
      }
      return {
        id: p.id,
        name: p.name,
        role: p.role,
        url,
        frase,
        folder: hasIndex ? "" : folders[0] ?? null,
        projects: folders.length,
      };
    }),
  );
}

export default async function MuestraPage() {
  const alumnos = await getAlumnos();
  const nombres = alumnos.filter((a) => a.role === "student").map((a) => a.name);
  const listos = alumnos
    .filter((a) => a.url || a.folder !== null)
    .map((a) => {
      if (a.role === "student") return a;
      // Subido desde una cuenta de tallerista: la tarjeta no lleva su nombre.
      const name = autorDe(`${a.frase} ${a.folder || ""}`, nombres) ?? DEL_TALLER;
      return { ...a, name, frase: normal(a.frase) === normal(name) ? "" : a.frase, projects: 0 };
    });
  const publicados = new Set(listos.map((a) => a.name));
  // En "En camino" van solo alumnos que todavía no aparecen en ninguna tarjeta.
  const faltan = alumnos.filter((a) => a.role === "student" && !publicados.has(a.name));

  return (
    <>
      <div className="bg-grid" />
      <SubNav volver={false} links={[{ href: "/taller", label: "💻 el taller" }]} />

      <header className="mu-hero">
        <div className="wrap">
          <span className="mu-badge">✨ Muestra final · Taller CODE +IA</span>
          <h1>
            Lo que <em>crearon</em>
          </h1>
          <p>
            Cada tarjeta es el portfolio de un chico o chica del taller: páginas hechas con HTML, CSS y la ayuda de la
            inteligencia artificial. Tocá una para recorrerla.
          </p>
        </div>
      </header>

      <main className="wrap mu-main">
        {listos.length > 0 ? (
          <div className="mu-grid">
            {listos.map((a) => {
              const interno = `/ver?id=${a.id}`;
              const contenido = (
                <>
                  <Preview url={a.url} id={a.id} folder={a.folder || ""} title={`Portfolio de ${a.name}`} />
                  <div className="mu-info">
                    <span className="mu-avatar">{a.name.trim().charAt(0).toUpperCase()}</span>
                    <span className="mu-text">
                      <b>{a.name}</b>
                      <small>
                        {a.frase || (a.projects > 0 ? `${a.projects} proyecto${a.projects === 1 ? "" : "s"}` : "Portfolio")}
                      </small>
                    </span>
                    <span className="mu-go">Ver →</span>
                  </div>
                </>
              );
              return a.url ? (
                <a key={a.id} className="mu-card" href={a.url} target="_blank" rel="noreferrer noopener">
                  {contenido}
                </a>
              ) : (
                <Link key={a.id} className="mu-card" href={interno}>
                  {contenido}
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="mu-empty">Muy pronto vas a ver acá los trabajos del taller. 🚀</p>
        )}

        {faltan.length > 0 && (
          <div className="mu-soon">
            <span>En camino:</span>
            {faltan.map((a) => (
              <i key={a.id}>{a.name}</i>
            ))}
          </div>
        )}

        <MiPortfolio />
      </main>

      <footer>
        <span className="brand-mini">
          CODE<span style={{ color: "var(--violet-soft)" }}>+IA</span>
        </span>
        hecho con IA, para la próxima generación de programadores
      </footer>
    </>
  );
}
