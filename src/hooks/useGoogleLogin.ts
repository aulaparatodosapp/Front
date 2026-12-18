import { useFinishLogin } from "@/hooks/useFinishLogin";
import { showError } from "@/lib/alerts";
import { authService } from "@/services/auth/authService";

/** Ingreso con Google desde login y registro: cambia la credencial de Google por una sesión. */
export function useGoogleLogin(setLoading: (v: boolean) => void) {
  const finish = useFinishLogin();

  return async (idToken: string) => {
    setLoading(true);
    try {
      finish(await authService.loginWithGoogle(idToken));
    } catch (e) {
      void showError(e instanceof Error ? e.message : "No pudimos continuar con Google.");
      setLoading(false);
    }
  };
}
