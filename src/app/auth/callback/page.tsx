"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { useFinishLogin } from "@/hooks/useFinishLogin";
import { loginPath, pendingNext } from "@/lib/loginRedirect";
import { authService } from "@/services/auth/authService";

// Va fuera del grupo (auth): su layout redirige y ocultaría esta página al haber sesión
const message = <p className="flex flex-1 items-center justify-center p-10 text-slate-500">Conectando con Google...</p>;

/** Códigos que el backend puede enviar en `?error=`. TODO(backend): confirmar la lista. */
const ERRORS: Record<string, string> = {
  access_denied: "Cancelaste el ingreso con Google.",
};
const DEFAULT_ERROR = "No pudimos continuar con Google.";

function GoogleCallback() {
  const router = useRouter();
  const { notify } = useToast();
  const finish = useFinishLogin();
  const error = useSearchParams().get("error");

  useEffect(() => {
    let cancelled = false;
    // El texto de la URL nunca se muestra: solo se traduce un código conocido
    const result = error
      ? Promise.reject(new Error(Object.hasOwn(ERRORS, error) ? ERRORS[error] : DEFAULT_ERROR))
      : authService.completeGoogleLogin();
    result
      .then((session) => {
        if (!cancelled) finish(session, pendingNext.read());
      })
      .catch((e) => {
        if (cancelled) return;
        notify(e instanceof Error ? e.message : DEFAULT_ERROR, "error");
        // Conserva el destino para el próximo intento
        router.replace(loginPath(pendingNext.read()));
      });
    return () => {
      cancelled = true;
    };
  }, [error, finish, notify, router]);

  return message;
}

export default function GoogleCallbackPage() {
  return (
    <Suspense fallback={message}>
      <GoogleCallback />
    </Suspense>
  );
}
