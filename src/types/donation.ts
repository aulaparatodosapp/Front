/** Contratos del módulo `donations` del backend. */

/** `DonationStatus` del backend */
export type DonationStatus = "pending" | "succeeded" | "failed" | "canceled" | "refunded";

/** Entidad `Donation` tal como la usa el front (`amount` ya convertido a número). */
export interface Donation {
  id: string;
  stripeSessionId: string | null;
  userId: string | null;
  donorName: string | null;
  donorEmail: string | null;
  amount: number;
  currency: string; // código en minúsculas, p. ej. "usd"
  status: DonationStatus;
  message: string | null;
  receiptUrl: string | null;
  donatedAt: string | null;
  createdAt: string;
}

/** Cuerpo de `POST /donations/checkout` (`CreateDonationDto`). `userId` lo pone el backend. */
export interface CreateDonationPayload {
  amount: number;
  currency?: string;
  donorName?: string;
  donorEmail?: string;
  message?: string;
}

/** Respuesta de `POST /donations/checkout` */
export interface CheckoutSessionResponse {
  donationId: string;
  sessionId: string;
  checkoutUrl: string | null;
}

/** Respuesta de `GET /donations/me` */
export interface PaginatedDonationsResponse {
  data: Donation[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
