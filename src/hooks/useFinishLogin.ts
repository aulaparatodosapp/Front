import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { loginDestination, nextFromUrl, pendingNext } from "@/lib/loginRedirect";
import type { AuthSession } from "@/types";

/** Cierre común de cualquier inicio de sesión: guarda la sesión, avisa y va al tablero. */
export function useFinishLogin() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { notify } = useToast();

  return useCallback(
    (session: AuthSession, next: string | null = nextFromUrl()) => {
      pendingNext.save(null);
      setSession(session);
      notify(`¡Bienvenido/a, ${session.user.firstName}! Iniciaste sesión correctamente.`, "success");
      router.replace(loginDestination(session.user.role, next));
    },
    [router, setSession, notify],
  );
}
