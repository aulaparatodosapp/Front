import Link from "next/link";
import { loginPath } from "@/lib/loginRedirect";
import type { ApiEnrollmentStatus } from "@/types/enrollment";

interface Props {
  courseId: string;
  signedIn: boolean;
  enrollment?: ApiEnrollmentStatus | null;
}

const action = "rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700";

const MESSAGES: Record<ApiEnrollmentStatus, string> = {
  pending: "Tu solicitud de inscripción está pendiente. Vas a ver las clases cuando la aprueben.",
  approved: "Algunos módulos todavía no están autorizados para tu inscripción.",
  rejected: "Tu inscripción fue rechazada. Contactá con la administración para más información.",
  canceled: "Tu inscripción está cancelada. Contactá con la administración si querés retomar el curso.",
};

/** Explica por qué no se ven las clases y cuál es el paso siguiente. */
export default function AccessNotice({ courseId, signedIn, enrollment }: Props) {
  return (
    <div role="status" className="mb-5 space-y-3 border border-blue-200 bg-blue-50 p-5 text-sm leading-6 text-blue-900">
      {!signedIn ? (
        <>
          <p className="font-semibold">Iniciá sesión e inscribite en el curso para ver las clases.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={loginPath(`/cursos/${courseId}`)} className={action}>
              Iniciar sesión
            </Link>
            <Link href="/register" className="font-semibold underline">
              Crear cuenta
            </Link>
          </div>
        </>
      ) : enrollment === null ? (
        <>
          <p className="font-semibold">Tenés que inscribirte en este curso para ver las clases.</p>
          <a href="#inscripcion" className={`inline-block ${action}`}>
            Ir a inscribirme
          </a>
        </>
      ) : (
        <p>{enrollment ? MESSAGES[enrollment] : "Necesitás una inscripción aprobada para ver las clases."}</p>
      )}
    </div>
  );
}
