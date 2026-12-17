// Lo que sube un tallerista nunca sale con su nombre: si el texto (la frase o el nombre
// del proyecto) menciona a un alumno, se muestra como de ese alumno; si no, como del taller.

export const DEL_TALLER = "CODE +IA";

export const normal = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

export function autorDe(texto: string, alumnos: string[]): string | null {
  const palabras = normal(texto).split(/[^a-z0-9]+/);
  return alumnos.find((n) => palabras.includes(normal(n))) ?? null;
}
