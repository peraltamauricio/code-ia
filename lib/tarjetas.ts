// Arma las tarjetas de la muestra: una por cada cosa subida (link, portfolio y cada proyecto).
// Lo que está en la cuenta de un tallerista nunca sale con su nombre.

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
  const nombres = cuentas.filter((c) => c.role === "student").map((a) => a.name);
  const tarjetas: Tarjeta[] = [];

  for (const c of cuentas) {
    const ver = `/ver?id=${c.id}`;
    const de = (texto: string) => (c.role === "student" ? c.name : autorDe(texto, nombres) ?? DEL_TALLER);

    if (c.url) {
      const name = de(c.frase);
      const detalle = c.frase && normal(c.frase) !== normal(name) ? c.frase : "Portfolio";
      tarjetas.push({ key: `${c.id}:link`, id: c.id, name, detalle, url: c.url, folder: "", href: c.url });
    }
    if (c.hasIndex) {
      tarjetas.push({ key: `${c.id}:index`, id: c.id, name: de(""), detalle: "Portfolio", folder: "", href: ver });
    }
    for (const f of c.folders) {
      tarjetas.push({ key: `${c.id}:${f}`, id: c.id, name: de(f), detalle: bonito(f), folder: f, href: `${ver}&p=${f}` });
    }
  }

  return tarjetas.sort((a, b) => a.name.localeCompare(b.name, "es"));
}
