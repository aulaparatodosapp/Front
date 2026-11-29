/**
 * Interfaces provisionales del frontend: no implican que el backend responda con estos campos.
 * TODO(backend): coordinar en particular `donationId` y `provider`.
 */

export interface Donation {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: "pending" | "approved" | "failed" | "cancelled";
  createdAt: string;
}

export interface Payment {
  id: string;
  donationId: string;
  provider: "stripe";
  status: "pending" | "succeeded" | "failed" | "canceled" | "refunded";
  checkoutUrl?: string;
  createdAt: string;
}

/** Respuesta prevista de POST /payments/checkout */
export interface CreatePaymentResponse {
  paymentId: string;
  sessionId: string;
  checkoutUrl: string | null;
}

/** Datos de cada fila de "Mis donaciones" */
export interface DonationHistoryItem {
  id: string;
  amount: number;
  currency: string;
  status: Donation["status"];
  createdAt: string;
}
