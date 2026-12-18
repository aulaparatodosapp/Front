"use client";

import AlertMessage from "@/components/AlertMessage";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import DonationResult from "@/components/student/DonationResult";
import { useAuth } from "@/context/AuthContext";
import { loginPath } from "@/lib/loginRedirect";
import { donationService } from "@/services/donations/donationService";
import type { Donation } from "@/types";

const RETRY_MS = 2500;
const MAX_RETRIES = 3;

const loadingText = <p className="text-center text-slate-500">Consultando tu donación...</p>;
const backLink = (
  <Link href="/dashboard/donaciones" className="block text-center text-sm font-semibold text-slate-900 hover:underline">
    Volver a donaciones
  </Link>
);
const primary =
  "cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60";

function Success() {
  const { user, token, isLoading, refreshUser } = useAuth();
  const sessionId = useSearchParams().get("session_id");
  const [donation, setDonation] = useState<Donation | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!token || !sessionId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let retries = MAX_RETRIES;

    // El webhook de Stripe puede tardar un instante: se reintenta hasta ver el premium activo
    async function check(token: string, sessionId: string) {
      try {
        const result = await donationService.getBySessionId(token, sessionId);
        if (cancelled) return;
        setDonation(result);
        setError("");
        setBusy(false);
        if (result.status !== "pending" && result.status !== "succeeded") return;

        // Si el perfil no se puede leer, la donación se muestra igual
        const profile = await refreshUser().catch(() => null);
        if (cancelled) return;
        const settled = result.status === "succeeded" && profile?.hasPremiumAccess;
        if (!settled && retries-- > 0) timer = setTimeout(check, RETRY_MS, token, sessionId);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "No pudimos consultar tu donación.");
        setBusy(false);
      }
    }

    void check(token, sessionId);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token, sessionId, version, refreshUser]);

  const refresh = () => {
    setBusy(true);
    setVersion((v) => v + 1);
  };

  if (!sessionId) {
    return (
      <>
        <AlertMessage icon="warning" title="Falta el identificador del pago." />
        <p className="text-center text-slate-600">Falta el identificador del pago.</p>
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
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          <AlertMessage title={error} />
          <p>{error}</p>
          <button type="button" onClick={refresh} disabled={busy} className={primary}>
            {busy ? "Consultando..." : "Reintentar"}
          </button>
        </div>
      )}
      {donation ? <DonationResult donation={donation} busy={busy} onRefresh={refresh} /> : !error && loadingText}
      {donation?.status === "succeeded" && user?.hasPremiumAccess && (
        <div role="status" className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
          <p className="text-sm font-semibold text-amber-900">★ Ya tenés acceso a las clases premium de tus cursos.</p>
          {user.role === "student" && (
            <Link href="/dashboard/cursos" className={`inline-block ${primary}`}>
              Ir a mis cursos
            </Link>
          )}
        </div>
      )}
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
