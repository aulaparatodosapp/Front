"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { donationService } from "@/services/donations/donationService";
import type { Donation, DonationHistoryItem } from "@/types";
import DonationForm from "@/components/student/DonationForm";
import DonationHistory from "@/components/student/DonationHistory";
import DonationResult from "@/components/student/DonationResult";

const PATH = "/dashboard/donaciones";
const loadingText = <p className="text-slate-500">Cargando tus datos...</p>;

type Data = { paymentId: string | null; history: DonationHistoryItem[]; donation: Donation | null };

function Donations() {
  const { user } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  // Del retorno del checkout solo se usa el id: el estado se consulta al servicio
  const paymentId = useSearchParams().get("paymentId");
  const [data, setData] = useState<Data | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retryAmount, setRetryAmount] = useState("");

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([
      donationService.getHistory(userId),
      paymentId ? donationService.getPaymentResult(userId, paymentId) : null,
    ])
      .then(([history, result]) => {
        if (cancelled) return;
        setData({ paymentId, history, donation: result?.donation ?? null });
        setLoadFailed(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadFailed(true);
        notify("No se pudieron cargar tus datos.", "error");
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, paymentId, version, notify]);

  if (!userId) return null;

  const donate = async (amount: number) => {
    setCreating(true);
    try {
      const { checkoutUrl } = await donationService.createCheckout(userId, amount);
      if (!checkoutUrl) throw new Error("No se pudo obtener el enlace de pago.");
      // TODO(backend): con Stripe real, window.location.assign(checkoutUrl)
      router.push(checkoutUrl);
    } catch (err) {
      notify(err instanceof Error ? err.message : "No se pudo iniciar la donación.", "error");
    } finally {
      setCreating(false);
    }
  };

  const refresh = () => {
    setBusy(true);
    setVersion((v) => v + 1);
  };

  const simulate = async (status: Exclude<Donation["status"], "pending">) => {
    if (!paymentId) return;
    setBusy(true);
    await donationService.simulateConfirmation(paymentId, status);
    setVersion((v) => v + 1);
  };

  const backToForm = (amount = "") => {
    setRetryAmount(amount);
    router.replace(PATH);
  };

  const renderTop = () => {
    if (!paymentId) return <DonationForm initialAmount={retryAmount} loading={creating} onDonate={donate} />;
    if (data?.paymentId !== paymentId) return loadFailed ? null : loadingText;
    const { donation } = data;
    if (!donation) {
      return (
        <div role="alert" className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-600">No encontramos ese pago.</p>
          <button
            type="button"
            onClick={() => backToForm()}
            className="cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Volver al formulario
          </button>
        </div>
      );
    }
    return (
      <DonationResult
        donation={donation}
        busy={busy}
        onRefresh={refresh}
        onSimulate={simulate}
        onRetry={() => backToForm(String(donation.amount))}
        onNew={() => backToForm()}
      />
    );
  };

  return (
    <>
      {renderTop()}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Mis donaciones</h2>
        {data ? (
          <DonationHistory donations={data.history} />
        ) : loadFailed ? (
          <p role="alert" className="text-sm text-red-600">No se pudo cargar el historial.</p>
        ) : (
          loadingText
        )}
      </section>
    </>
  );
}

export default function DonationsPage() {
  // useSearchParams requiere un límite de Suspense para el prerender
  return (
    <Suspense fallback={loadingText}>
      <Donations />
    </Suspense>
  );
}
