"use client";

import AlertMessage from "@/components/AlertMessage";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { showError } from "@/lib/alerts";
import { donationService } from "@/services/donations/donationService";
import type { CreateDonationPayload, PaginatedDonationsResponse } from "@/types";
import DonationForm from "@/components/student/DonationForm";
import DonationHistory from "@/components/student/DonationHistory";

const secondary =
  "cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60";

export default function DonationsPage() {
  const { user, token } = useAuth();
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [history, setHistory] = useState<PaginatedDonationsResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    donationService
      .getHistory(token, { page })
      .then((result) => {
        if (cancelled) return;
        setHistory(result);
        setLoadError("");
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "No se pudo cargar el historial.");
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, page, version]);

  // Al volver desde Stripe con "atrás", el navegador puede restaurar la página aún en carga
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      setCreating(false);
      setVersion((v) => v + 1);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  if (!user || !token) return null;

  const donate = async (data: CreateDonationPayload) => {
    setCreating(true);
    try {
      const { checkoutUrl } = await donationService.createCheckout(token, data);
      if (!checkoutUrl) throw new Error("No se pudo obtener el enlace de pago.");
      // Sale del front hacia Stripe Checkout: queda "cargando" hasta que navegue
      window.location.assign(checkoutUrl);
    } catch (err) {
      void showError(err instanceof Error ? err.message : "No se pudo iniciar la donación.");
      setCreating(false);
    }
  };

  const goTo = (next: number) => {
    setBusy(true);
    setPage(next);
  };

  const refresh = () => {
    setBusy(true);
    setVersion((v) => v + 1);
  };

  const totalPages = history?.meta.totalPages ?? 0;

  return (
    <>
      <DonationForm defaultName={[user.name, user.lastName].filter(Boolean).join(" ")} defaultEmail={user.email} loading={creating} onDonate={donate} />
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Mis donaciones</h2>
          <button type="button" onClick={refresh} disabled={busy} className={secondary}>
            {busy ? "Actualizando..." : "Actualizar"}
          </button>
        </div>
        {loadError && (
          <>
            <AlertMessage title={loadError} />
            <p className="text-sm text-slate-600">{loadError}</p>
          </>
        )}
        {history ? <DonationHistory donations={history.data} /> : !loadError && <p className="text-slate-500">Cargando tus datos...</p>}
        {totalPages > 1 && (
          <nav aria-label="Páginas del historial" className="flex items-center justify-center gap-3 text-sm text-slate-600">
            <button type="button" onClick={() => goTo(page - 1)} disabled={busy || page <= 1} className={secondary}>
              Anterior
            </button>
            <span>
              Página {page} de {totalPages}
            </span>
            <button type="button" onClick={() => goTo(page + 1)} disabled={busy || page >= totalPages} className={secondary}>
              Siguiente
            </button>
          </nav>
        )}
      </section>
    </>
  );
}
