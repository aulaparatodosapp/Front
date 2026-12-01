"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import DonationResult from "@/components/student/DonationResult";
import { useAuth } from "@/context/AuthContext";
import { loginPath } from "@/lib/loginRedirect";
import { donationService } from "@/services/donations/donationService";
import type { Donation } from "@/types";

const loadingText = <p className="text-center text-slate-500">Consultando tu donación...</p>;
const backLink = (
  <Link href="/dashboard/donaciones" className="block text-center text-sm font-semibold text-slate-900 hover:underline">
    Volver a donaciones
  </Link>
);
const primary =
  "cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60";

function Success() {
  const { token, isLoading } = useAuth();
  const sessionId = useSearchParams().get("session_id");
  const [donation, setDonation] = useState<Donation | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!token || !sessionId) return;
    let cancelled = false;
    donationService
      .getBySessionId(token, sessionId)
      .then((result) => {
        if (cancelled) return;
        setDonation(result);
        setError("");
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "No pudimos consultar tu donación.");
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, sessionId, version]);

  const refresh = () => {
    setBusy(true);
    setVersion((v) => v + 1);
  };

  if (!sessionId) {
    return (
      <>
        <p role="alert" className="text-center text-slate-600">Falta el identificador del pago.</p>
        {backLink}
      </>
    );
  }
  if (isLoading) return loadingText;
  if (!token) {
    return (
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-slate-600">Iniciá sesión para ver el estado de tu donación.</p>
        <Link href={loginPath(`/donations/success?session_id=${encodeURIComponent(sessionId)}`)} className={`inline-block ${primary}`}>
          Iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <>
      {error && (
        <div role="alert" className="space-y-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={refresh} disabled={busy} className={primary}>
            {busy ? "Consultando..." : "Reintentar"}
          </button>
        </div>
      )}
      {donation ? <DonationResult donation={donation} busy={busy} onRefresh={refresh} /> : !error && loadingText}
      {backLink}
    </>
  );
}

export default function DonationSuccessPage() {
  // useSearchParams requiere un límite de Suspense para el prerender
  return (
    <Suspense fallback={loadingText}>
      <Success />
    </Suspense>
  );
}
