// Arma las tarjetas de la muestra.
// Un alumno tiene una sola tarjeta (su link o su portfolio). Lo que está en la cuenta de un
// tallerista va con una tarjeta por cada cosa subida, para que nada quede tapado.

import { autorDe, DEL_TALLER, normal } from "./autor";

export type Cuenta = {
  id: string;
  name: string;
  role: string;
  url?: string;
  frase: string;
  folders: string[];
  hasIndex: boolean;
};

export type Tarjeta = {
  key: string;
  id: string;
  name: string;
  detalle: string;
  url?: string; // link publicado por fuera
  folder: string; // carpeta para la vista previa ("" = portfolio principal)
  href: string;
};

const bonito = (slug: string) => slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

export function armarTarjetas(cuentas: Cuenta[]) {
  const alumnos = cuentas.filter((c) => c.role === "student");
  const nombres = alumnos.map((a) => a.name);
  const tarjetas: Tarjeta[] = [];

  for (const c of cuentas) {
    const ver = `/ver?id=${c.id}`;
    if (c.role === "student") {
      if (!c.url && !c.hasIndex && c.folders.length === 0) continue;
      const n = c.folders.length;
      tarjetas.push({
        key: c.id,
        id: c.id,
        name: c.name,
        detalle: c.frase || (n > 0 ? `${n} proyecto${n === 1 ? "" : "s"}` : "Portfolio"),
        url: c.url,
        folder: c.hasIndex ? "" : c.folders[0] ?? "",
        href: c.url ?? ver,
      });
      continue;
    }

    // Cuenta de tallerista: nunca sale con su nombre.
    if (c.url) {
      const name = autorDe(c.frase, nombres) ?? DEL_TALLER;
      const detalle = c.frase && normal(c.frase) !== normal(name) ? c.frase : "Portfolio";
      tarjetas.push({ key: `${c.id}:link`, id: c.id, name, detalle, url: c.url, folder: "", href: c.url });
    }
    if (c.hasIndex) {
      tarjetas.push({ key: `${c.id}:index`, id: c.id, name: DEL_TALLER, detalle: "Portfolio", folder: "", href: ver });
    }
    for (const f of c.folders) {
      const name = autorDe(f, nombres) ?? DEL_TALLER;
      tarjetas.push({ key: `${c.id}:${f}`, id: c.id, name, detalle: bonito(f), folder: f, href: `${ver}&p=${f}` });
    }
  }

  tarjetas.sort((a, b) => a.name.localeCompare(b.name, "es"));
  const publicados = new Set(tarjetas.map((t) => t.name));
  return { tarjetas, faltan: alumnos.filter((a) => !publicados.has(a.name)) };
}
