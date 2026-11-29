import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import type { AuthSession } from "@/types";

/** Cierre común de cualquier inicio de sesión: guarda la sesión, avisa y va al tablero. */
export function useFinishLogin() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { notify } = useToast();

  return useCallback(
    (session: AuthSession) => {
      setSession(session);
      notify(`¡Bienvenido/a, ${session.user.firstName}! Iniciaste sesión correctamente.`, "success");
      router.replace(session.user.role === "admin" ? "/admin/dashboard" : "/dashboard");
    },
    [router, setSession, notify],
  );
}
