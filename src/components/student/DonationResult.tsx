import { formatMoney } from "@/config/donations";
import type { Donation, DonationStatus } from "@/types";

interface Props {
  donation: Donation;
  busy: boolean;
  /** Vuelve a consultar el estado (la confirmación llega por webhook) */
  onRefresh: () => void;
}

const VIEW: Record<DonationStatus, { title: string; text: (amount: string) => string; style: string }> = {
  succeeded: { title: "¡Gracias por tu donación!", text: (a) => `Confirmamos tu donación de ${a}.`, style: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  pending: { title: "Tu donación está en proceso", text: (a) => `Todavía no recibimos la confirmación del pago de ${a}.`, style: "border-amber-200 bg-amber-50 text-amber-800" },
  failed: { title: "No se pudo completar la donación", text: (a) => `El pago de ${a} falló.`, style: "border-red-200 bg-red-50 text-red-700" },
  canceled: { title: "Donación cancelada", text: (a) => `El pago de ${a} fue cancelado.`, style: "border-slate-200 bg-slate-100 text-slate-700" },
  refunded: { title: "Donación reembolsada", text: (a) => `El importe de ${a} fue reembolsado.`, style: "border-slate-200 bg-slate-100 text-slate-700" },
};

export default function DonationResult({ donation, busy, onRefresh }: Props) {
  const { title, text, style } = VIEW[donation.status];

  return (
    <div role="status" className={`space-y-3 rounded-2xl border p-6 ${style}`}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm">{text(formatMoney(donation.amount, donation.currency))}</p>
      <p className="break-all text-xs">Identificador: {donation.id}</p>
      {donation.receiptUrl?.startsWith("https://") && (
        <a href={donation.receiptUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold underline">
          Ver comprobante
        </a>
      )}
      {donation.status === "pending" && (
        <div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={busy}
            className="cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Actualizando..." : "Actualizar estado"}
          </button>
        </div>
      )}
    </div>
  );
}
