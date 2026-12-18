import AlertMessage from "@/components/AlertMessage";
import { formatMoney } from "@/config/donations";
import type { Donation, DonationStatus } from "@/types";

interface Props {
  donation: Donation;
  busy: boolean;
  /** Vuelve a consultar el estado (la confirmación llega por webhook) */
  onRefresh: () => void;
}

const VIEW: Record<DonationStatus, { title: string; text: (amount: string) => string; icon: "success" | "error" | "warning" | "info" }> = {
  succeeded: { title: "¡Gracias por tu donación!", text: (a) => `Confirmamos tu donación de ${a}.`, icon: "success" },
  pending: { title: "Tu donación está en proceso", text: (a) => `Todavía no recibimos la confirmación del pago de ${a}.`, icon: "info" },
  failed: { title: "No se pudo completar la donación", text: (a) => `El pago de ${a} falló.`, icon: "error" },
  canceled: { title: "Donación cancelada", text: (a) => `El pago de ${a} fue cancelado.`, icon: "warning" },
  refunded: { title: "Donación reembolsada", text: (a) => `El importe de ${a} fue reembolsado.`, icon: "info" },
};

export default function DonationResult({ donation, busy, onRefresh }: Props) {
  const { title, text, icon } = VIEW[donation.status];
  const description = text(formatMoney(donation.amount, donation.currency));

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
      <AlertMessage title={title} text={description} icon={icon} />
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm">{description}</p>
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
