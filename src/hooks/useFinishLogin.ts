import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { loginDestination, nextFromUrl } from "@/lib/loginRedirect";
import type { AuthSession } from "@/types";

/** Cierre común de cualquier inicio de sesión: guarda la sesión, avisa y va al tablero. */
export function useFinishLogin() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { notify } = useToast();

  return useCallback(
    (session: AuthSession) => {
      setSession(session);
      notify(`¡Bienvenido/a, ${session.user.name}! Iniciaste sesión correctamente.`, "success");
      router.replace(loginDestination(session.user.role, nextFromUrl()));
    },
    [router, setSession, notify],
  );
}
