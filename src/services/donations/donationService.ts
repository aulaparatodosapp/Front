import { DONATION_CURRENCY } from "@/config/donations";
import { mockDonations } from "@/data/mockData";
import type { CreatePaymentResponse, Donation, DonationHistoryItem, Payment } from "@/types";

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

// Estado mock en memoria: se pierde al recargar la página
const donations: Donation[] = structuredClone(Object.values(mockDonations).flat());
const payments: Payment[] = [];

/** Estado del pago que corresponde a cada resultado simulado */
const PAYMENT_STATUS = { approved: "succeeded", failed: "failed", cancelled: "canceled" } as const;

export const donationService = {
  /** Historial del alumno, de la donación más reciente a la más antigua. */
  async getHistory(userId: string): Promise<DonationHistoryItem[]> {
    await delay();
    // TODO(backend): GET del historial del alumno
    return donations
      .filter((d) => d.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ id, amount, currency, status, createdAt }) => ({ id, amount, currency, status, createdAt }));
  },

  async createCheckout(userId: string, amount: number): Promise<CreatePaymentResponse> {
    await delay(800);
    // TODO(backend): POST `${API_URL}/payments/checkout` → { paymentId, sessionId, checkoutUrl } (Stripe Checkout)
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("El importe debe ser mayor a 0.");
    const key = `${Date.now()}`;
    const createdAt = new Date().toISOString();
    const paymentId = `pay_mock_${key}`;
    // El checkout real devuelve una URL de Stripe; el mock vuelve directo a la vista de donaciones
    const checkoutUrl = `/dashboard/donaciones?paymentId=${paymentId}`;
    const donationId = `don_mock_${key}`;
    donations.push({ id: donationId, userId, amount, currency: DONATION_CURRENCY, status: "pending", createdAt });
    payments.push({ id: paymentId, donationId, provider: "stripe", status: "pending", checkoutUrl, createdAt });
    return { paymentId, sessionId: `cs_mock_${key}`, checkoutUrl };
  },

  /** El estado sale siempre de acá, nunca de la URL de retorno. */
  async getPaymentResult(userId: string, paymentId: string): Promise<{ payment: Payment; donation: Donation } | null> {
    await delay();
    // TODO(backend): consultar el estado confirmado por el webhook de Stripe
    const payment = payments.find((p) => p.id === paymentId);
    const donation = donations.find((d) => d.id === payment?.donationId && d.userId === userId);
    return payment && donation ? structuredClone({ payment, donation }) : null;
  },

  /** SOLO MOCK: simula la confirmación que el backend recibiría de Stripe. Borrar al integrar. */
  async simulateConfirmation(paymentId: string, status: keyof typeof PAYMENT_STATUS): Promise<void> {
    await delay(500);
    const payment = payments.find((p) => p.id === paymentId);
    const donation = donations.find((d) => d.id === payment?.donationId);
    if (!payment || !donation || payment.status !== "pending") return;
    payment.status = PAYMENT_STATUS[status];
    donation.status = status;
  },
};
