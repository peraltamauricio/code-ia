import Link from "next/link";
import Image from "next/image";
import { supabaseAdmin, supabaseAdminConfigured } from "@/lib/supabaseAdmin";

export const revalidate = 0;

type StudentPage = {
  id: string;
  nickname: string;
  name: string;
  url: string | null;
  projects: number;
  hasPortfolio: boolean;
};

async function getStudents(): Promise<StudentPage[]> {
  if (!supabaseAdminConfigured || !supabaseAdmin) return [];

  const { data: profiles } = await supabaseAdmin
    .from("profiles")
    .select("id, nickname, name")
    .eq("role", "student")
    .order("nickname");

  if (!profiles || profiles.length === 0) return [];

  return Promise.all(
    profiles.map(async (p) => {
      const { data: files } = await supabaseAdmin!.storage.from("projects").list(p.id);
      const real = (files || []).filter((f) => f.name !== ".emptyFolderPlaceholder");
      const hasPortfolio = real.some((f) => f.id && f.name.toLowerCase() === "index.html");
      const projects = real.filter((f) => !f.id).length;
      const url = hasPortfolio || projects > 0 ? `/ver?id=${p.id}` : null;
      return { id: p.id, nickname: p.nickname, name: p.name, url, projects, hasPortfolio };
    })
  );
}

export default async function AlumnosPage() {
  const students = await getStudents();
  const published = students.filter((s) => s.url);
  const pending = students.filter((s) => !s.url);

  return (
    <>
      <div className="bg-grid" />
      <header className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <Image src="/logo.png" alt="" width={28} height={28} className="brand-mark" />
            CODE<span style={{ color: "var(--violet-soft)" }}>+IA</span>
          </Link>
          <Link className="btn nav-cta" href="/">
            ← volver al sitio
          </Link>
        </div>
      </header>

      <section className="section" style={{ borderTop: "none" }}>
        <div className="wrap">
          <div className="section-head center">
            <span className="mono-tag">alumnos.showcase</span>
            <h2 className="section-title">Páginas de alumnos</h2>
            <p className="section-desc">
              Los sitios que construyó cada chico y chica del taller, con ayuda de IA. Se van
              sumando a medida que suben sus proyectos y su portfolio.
            </p>
          </div>

          {!supabaseAdminConfigured && (
            <div className="cta-panel panel portal-warning">
              <p>⚠ Todavía no está conectado Supabase, así que no hay datos para mostrar acá.</p>
            </div>
          )}

          {supabaseAdminConfigured && students.length === 0 && (
            <p className="level-desc" style={{ textAlign: "center" }}>
              Todavía no hay estudiantes cargados en el taller.
            </p>
          )}

          {published.length > 0 && (
            <div className="al-grid" style={{ marginBottom: pending.length ? 40 : 0 }}>
              {published.map((s) => (
                <Link key={s.id} href={s.url!} className="al-card">
                  <span className="al-avatar">{s.name.trim().charAt(0).toUpperCase()}</span>
                  <span className="al-name">{s.name}</span>
                  <span className="al-nick">@{s.nickname}</span>
                  <span className="al-pill">
                    {s.projects > 0 ? `${s.projects} proyecto${s.projects === 1 ? "" : "s"}` : "Portfolio publicado"}
                  </span>
                  <span className="al-go">ver portfolio →</span>
                </Link>
              ))}
            </div>
          )}

          {pending.length > 0 && (
            <>
              <div className="mono-tag" style={{ marginBottom: 14, justifyContent: "center", display: "flex" }}>
                todavía sin subir proyectos
              </div>
              <div className="al-grid">
                {pending.map((s) => (
                  <div key={s.id} className="al-card is-pending">
                    <span className="al-avatar">{s.name.trim().charAt(0).toUpperCase()}</span>
                    <span className="al-name">{s.name}</span>
                    <span className="al-nick">@{s.nickname}</span>
                    <span className="al-pill">🕓 pronto</span>
                  </div>
                ))}
              </div>
            </>
          )}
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
