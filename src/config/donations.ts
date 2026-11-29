/**
 * Configuración de donaciones.
 * TODO: confirmar la moneda con backend/producto (el panel admin hoy muestra USD).
 */
import type { Donation } from "@/types";

export const DONATION_CURRENCY = "ARS";
export const DONATION_SUGGESTED_AMOUNTS = [1000, 2500, 5000, 10000];

/** Texto visible de cada estado */
export const DONATION_STATUS_LABELS: Record<Donation["status"], string> = {
  pending: "Pendiente",
  approved: "Aprobada",
  failed: "Fallida",
  cancelled: "Cancelada",
};

export const formatMoney = (amount: number, currency: string = DONATION_CURRENCY) =>
  amount.toLocaleString("es-AR", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
