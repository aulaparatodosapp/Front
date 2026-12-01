import { DONATION_STATUS_LABELS, formatMoney } from "@/config/donations";
import type { Donation, DonationStatus } from "@/types";

const style: Record<DonationStatus, string> = {
  succeeded: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
  canceled: "bg-slate-200 text-slate-700",
  refunded: "bg-sky-100 text-sky-700",
};

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("es-AR");

export default function DonationHistory({ donations }: { donations: Donation[] }) {
  if (donations.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        Aún no realizaste donaciones
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3">Importe</th>
            <th className="px-4 py-3">Estado</th>
            <th className="px-4 py-3">Identificador</th>
            <th className="px-4 py-3">Comprobante</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {donations.map((d) => (
            <tr key={d.id}>
              <td className="px-4 py-3">{fmtDate(d.createdAt)}</td>
              <td className="px-4 py-3 font-medium">{formatMoney(d.amount, d.currency)}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${style[d.status]}`}>{DONATION_STATUS_LABELS[d.status]}</span>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-slate-500">{d.id}</td>
              <td className="px-4 py-3">
                {d.receiptUrl?.startsWith("https://") ? (
                  <a href={d.receiptUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                    Ver
                  </a>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
