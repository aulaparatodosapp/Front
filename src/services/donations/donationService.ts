import { apiRequest, BAD_RESPONSE } from "@/services/http";
import { DONATION_STATUS_LABELS } from "@/config/donations";
import type { CheckoutSessionResponse, CreateDonationPayload, Donation, DonationStatus, PaginatedDonationsResponse } from "@/types";

type Json = Record<string, unknown>;
const asObject = (v: unknown): Json => (typeof v === "object" && v !== null ? (v as Json) : {});
const asText = (v: unknown) => (typeof v === "string" ? v : "");
const asNullableText = (v: unknown) => (typeof v === "string" ? v : null);

/** Adapta la entidad `Donation` del backend. */
function toDonation(body: unknown): Donation {
  const d = asObject(body);
  const id = asText(d.id);
  const status = asText(d.status).toLowerCase();
  // La columna `decimal` de PostgreSQL llega como texto ("10.00")
  const amount = Number(d.amount);
  if (!id || !Number.isFinite(amount) || !Object.hasOwn(DONATION_STATUS_LABELS, status)) throw new Error(BAD_RESPONSE);
  return {
    id,
    amount,
    status: status as DonationStatus,
    currency: asText(d.currency),
    createdAt: asText(d.createdAt),
    stripeSessionId: asNullableText(d.stripeSessionId),
    userId: asNullableText(d.userId),
    donorName: asNullableText(d.donorName),
    donorEmail: asNullableText(d.donorEmail),
    message: asNullableText(d.message),
    receiptUrl: asNullableText(d.receiptUrl),
    donatedAt: asNullableText(d.donatedAt),
  };
}

export const donationService = {
  /** Crea la sesión de Stripe Checkout. Los textos opcionales vacíos no se envían. */
  async createCheckout(token: string, { amount, currency, ...optional }: CreateDonationPayload): Promise<CheckoutSessionResponse> {
    const filled = Object.entries(optional)
      .map(([key, value]) => [key, value?.trim()])
      .filter(([, value]) => value);
    const body = asObject(
      await apiRequest("/donations/checkout", {
        method: "POST",
        token,
        body: { amount, ...(currency && { currency: currency.toLowerCase() }), ...Object.fromEntries(filled) },
        messages: { 500: "No pudimos iniciar el pago. Intentá más tarde." },
      }),
    );
    const donationId = asText(body.donationId);
    const sessionId = asText(body.sessionId);
    if (!donationId || !sessionId) throw new Error(BAD_RESPONSE);
    return { donationId, sessionId, checkoutUrl: asNullableText(body.checkoutUrl) };
  },

  /** Donaciones del usuario autenticado, de la más reciente a la más antigua. */
  async getHistory(token: string, { status, page = 1, limit = 10 }: { status?: DonationStatus; page?: number; limit?: number } = {}): Promise<PaginatedDonationsResponse> {
    const query = new URLSearchParams({ page: String(page), limit: String(limit), ...(status && { status }) });
    const body = asObject(await apiRequest(`/donations/me?${query}`, { token }));
    const meta = asObject(body.meta);
    if (!Array.isArray(body.data)) throw new Error(BAD_RESPONSE);
    return {
      data: body.data.map(toDonation),
      meta: {
        total: Number(meta.total) || 0,
        page: Number(meta.page) || page,
        limit: Number(meta.limit) || limit,
        totalPages: Number(meta.totalPages) || 0,
      },
    };
  },


  /** Todas las donaciones confirmadas del proyecto (uso administrativo). */
  async getAll(token: string, { page = 1, limit = 10 }: { page?: number; limit?: number } = {}): Promise<PaginatedDonationsResponse> {
    const query = new URLSearchParams({
      status: "succeeded",
      page: String(page),
      limit: String(limit),
    });

    const body = asObject(
      await apiRequest(`/donations?${query}`, { token }),
    );
    const meta = asObject(body.meta);

    if (!Array.isArray(body.data)) throw new Error(BAD_RESPONSE);

    return {
      data: body.data.map(toDonation),
      meta: {
        total: Number(meta.total) || 0,
        page: Number(meta.page) || page,
        limit: Number(meta.limit) || limit,
        totalPages: Number(meta.totalPages) || 0,
      },
    };
  },

  /** Resumen general de donaciones del proyecto (uso administrativo). */
  async getSummary(token: string): Promise<{ totalAmount: number; totalDonations: number }> {
    const body = asObject(
      await apiRequest("/donations/summary", { token }),
    );

    const totalAmount = Number(body.totalAmount);
    const totalDonations = Number(body.totalDonations);

    if (!Number.isFinite(totalAmount) || !Number.isFinite(totalDonations)) {
      throw new Error(BAD_RESPONSE);
    }

    return { totalAmount, totalDonations };
  },



  /** El estado sale siempre del backend (lo actualiza el webhook de Stripe), nunca de la URL. */
  async getBySessionId(token: string, sessionId: string): Promise<Donation> {
    const body = await apiRequest(`/donations/session/${encodeURIComponent(sessionId)}`, {
      token,
      messages: { 404: "No encontramos esa donación." },
    });
    return toDonation(body);
  },
};
