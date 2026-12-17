import { redirect } from "next/navigation";

// La galería de alumnos ahora es "La muestra".
export default function AlumnosPage() {
  redirect("/muestra");
}
