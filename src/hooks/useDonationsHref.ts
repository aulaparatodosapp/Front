import { useAuth } from "@/context/AuthContext";
import { loginPath } from "@/lib/loginRedirect";

const DONATIONS = "/dashboard/donaciones";

/** Destino del enlace "Donaciones": sin sesión pasa por el login y vuelve a donaciones. */
export function useDonationsHref() {
  const { user } = useAuth();
  return user ? DONATIONS : loginPath(DONATIONS);
}
