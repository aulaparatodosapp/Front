import Link from "next/link";

/** Aviso para una clase premium que el alumno todavía no puede abrir. */
export default function PremiumNotice() {
  return (
    <div role="alert" className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
      <h2 className="text-lg font-bold text-amber-900">🔒 Contenido exclusivo para donantes</h2>
      <p className="text-sm leading-6 text-amber-800">
        Esta clase es premium. Con una donación de cualquier importe desbloqueás todas las clases premium de tus cursos.
      </p>
      <Link
        href="/dashboard/donaciones"
        className="inline-block rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Ir a donar
      </Link>
    </div>
  );
}
