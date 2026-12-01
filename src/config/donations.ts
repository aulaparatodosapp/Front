/** Configuración de donaciones. La moneda de trabajo es USD. */
import type { DonationStatus } from "@/types";

export const DONATION_CURRENCY = "USD";
export const DONATION_SUGGESTED_AMOUNTS = [5, 10, 25, 50];
export const DONATION_MIN_AMOUNT = 1; // mínimo de `CreateDonationDto`
export const DONATION_MAX_AMOUNT = 999_999.99; // máximo que admite Stripe en USD

/** Texto visible de cada estado */
export const DONATION_STATUS_LABELS: Record<DonationStatus, string> = {
  pending: "Pendiente",
  succeeded: "Aprobada",
  failed: "Fallida",
  canceled: "Cancelada",
  refunded: "Reembolsada",
};

export function formatMoney(amount: number, currency: string = DONATION_CURRENCY) {
  const code = currency.toUpperCase();
  const options = { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 };
  // El backend acepta códigos de 3 a 10 caracteres; `Intl` falla si no son de 3 letras
  if (!/^[A-Z]{3}$/.test(code)) return `${amount.toLocaleString("es-AR", options)} ${code}`;
  return amount.toLocaleString("es-AR", { style: "currency", currency: code, ...options });
}
