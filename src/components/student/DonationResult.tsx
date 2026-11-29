import { DONATION_STATUS_LABELS, formatMoney } from "@/config/donations";
import type { Donation } from "@/types";

interface Props {
  donation: Donation;
  busy: boolean;
  onRefresh: () => void;
  onRetry: () => void;
  onNew: () => void;
  /** SOLO MOCK: reemplaza a la confirmación de Stripe */
  onSimulate: (status: Exclude<Donation["status"], "pending">) => void;
}

const primary =
  "cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60";
const secondary =
  "cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60";

export default function DonationResult({ donation, busy, onRefresh, onRetry, onNew, onSimulate }: Props) {
  const amount = formatMoney(donation.amount, donation.currency);

  if (donation.status === "approved") {
    return (
      <div role="status" className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-800">
        <h2 className="text-lg font-bold">¡Gracias por tu donación!</h2>
        <p className="text-sm">Confirmamos tu donación de {amount}.</p>
        <p className="break-all text-xs">Identificador: {donation.id}</p>
        <button type="button" onClick={onNew} className={primary}>
          Hacer otra donación
        </button>
      </div>
    );
  }

  if (donation.status === "pending") {
    return (
      <div className="space-y-3">
        <div role="status" className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-800">
          <h2 className="text-lg font-bold">Tu donación está en proceso</h2>
          <p className="text-sm">Todavía no recibimos la confirmación del pago de {amount}.</p>
          <p className="break-all text-xs">Identificador: {donation.id}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onRefresh} disabled={busy} className={primary}>
              Actualizar estado
            </button>
            <button type="button" onClick={onNew} className={secondary}>
              Volver al formulario
            </button>
          </div>
        </div>
        <div className="space-y-2 rounded-xl border border-dashed border-slate-300 bg-white p-4">
          <p className="text-xs text-slate-500">Modo de prueba: no se realiza ningún cobro. Simulá la respuesta del pago:</p>
          <div className="flex flex-wrap gap-2">
            {(["approved", "failed", "cancelled"] as const).map((status) => (
              <button key={status} type="button" disabled={busy} onClick={() => onSimulate(status)} className={secondary}>
                {DONATION_STATUS_LABELS[status]}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div role="alert" className="space-y-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
      <h2 className="text-lg font-bold">No se pudo completar la donación</h2>
      <p className="text-sm">
        {donation.status === "cancelled" ? "El pago fue cancelado." : "El pago falló."} Importe: {amount}.
      </p>
      <p className="break-all text-xs">Identificador: {donation.id}</p>
      <button type="button" onClick={onRetry} className={primary}>
        Reintentar
      </button>
    </div>
  );
}
