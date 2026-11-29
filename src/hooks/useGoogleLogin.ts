import { useEffect } from "react";
import { nextFromUrl, pendingNext } from "@/lib/loginRedirect";
import { authService } from "@/services/auth/authService";

/** Botón "Continuar con Google" de login y registro. */
export function useGoogleLogin(setLoading: (v: boolean) => void, setError: (msg: string) => void) {
  // Si se vuelve con "atrás" desde Google, el navegador puede restaurar la página aún en carga
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setLoading(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [setLoading]);

  return () => {
    setError("");
    setLoading(true);
    try {
      pendingNext.save(nextFromUrl());
      authService.startGoogleLogin();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pudimos continuar con Google.");
      setLoading(false);
    }
  };
}
