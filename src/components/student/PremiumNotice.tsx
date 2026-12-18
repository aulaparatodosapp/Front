import AlertMessage from "@/components/AlertMessage";
import Link from "next/link";

const title = "Contenido exclusivo para donantes";
const text = "Esta clase es premium. Con una donación de cualquier importe desbloqueás todas las clases premium de tus cursos.";

/** Aviso para una clase premium que el alumno todavía no puede abrir. */
export default function PremiumNotice() {
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 text-center">
      <AlertMessage icon="info" title={title} text={text} />
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      <p className="text-sm leading-6 text-slate-600">{text}</p>
      <Link
        href="/dashboard/donaciones"
        className="inline-block rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Ir a donar
      </Link>
    </div>
  );
}
