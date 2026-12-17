import SubNav from "@/components/SubNav";
import Viewer from "@/components/portfolio/Viewer";
import { supabaseAdmin, supabaseAdminConfigured } from "@/lib/supabaseAdmin";
import { autorDe, DEL_TALLER } from "@/lib/autor";

export const revalidate = 0;

// La página pública de un alumno: /ver?id=<id>  (su portfolio y todos sus proyectos)
// y /ver?id=<id>&p=<proyecto>  (un proyecto solo).
export default async function VerPage({ searchParams }: { searchParams: { id?: string; p?: string } }) {
  const id = searchParams.id || "";
  const p = searchParams.p;
  let nombre = "Alumno";
  let projects: string[] = [];
  let hasPortfolio = false;
  let found = false;

  if (supabaseAdminConfigured && supabaseAdmin && /^[0-9a-f-]{36}$/i.test(id)) {
    const { data: prof } = await supabaseAdmin.from("profiles").select("name, role").eq("id", id).maybeSingle();
    if (prof) {
      found = true;
      nombre = prof.name;
      const { data: items } = await supabaseAdmin.storage.from("projects").list(id, { limit: 200 });
      const real = (items || []).filter((f) => f.name !== ".emptyFolderPlaceholder");
      hasPortfolio = real.some((f) => f.id && f.name.toLowerCase() === "index.html");
      projects = real.filter((f) => !f.id).map((f) => f.name);
      if (prof.role !== "student") {
        const { data: alumnos } = await supabaseAdmin.from("profiles").select("name").eq("role", "student");
        nombre = autorDe(p ?? (projects.length === 1 ? projects[0] : ""), (alumnos || []).map((a) => a.name)) ?? DEL_TALLER;
      }
    }
  }

  return (
    <>
      <div className="bg-grid" />
      <SubNav links={[{ href: "/", label: "⭐ muestra" }]} />
      <section className="section" style={{ borderTop: "none" }}>
        {found ? (
          <Viewer id={id} nombre={nombre} projects={projects} hasPortfolio={hasPortfolio} p={p} />
        ) : (
          <div className="wrap">
            <p className="level-desc" style={{ textAlign: "center" }}>No encontramos esta página.</p>
          </div>
        )}
      </section>
    </>
  );
}
