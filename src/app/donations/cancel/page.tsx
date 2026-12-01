import Link from "next/link";

export default function DonationCancelPage() {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <h1 className="text-lg font-bold">Cancelaste el pago</h1>
      <p className="text-sm leading-6 text-slate-600">
        No se completó ningún cobro. El intento puede figurar como pendiente en tu historial hasta que venza.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/donaciones" className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
          Volver a intentar
        </Link>
        <Link href="/dashboard" className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
          Ir a mi panel
        </Link>
      </div>
    </div>
  );
}
