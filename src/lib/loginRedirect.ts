import type { UserRole } from "@/types";

/** Retorno a una pantalla concreta después de iniciar sesión (`/login?next=...`). */
const PARAM = "next";
const BASE = "http://interno";
/** Pantallas disponibles para cualquier rol (retorno de Stripe) */
const SHARED_ROOT = "/donations";

/** Sección a la que puede volver cada rol; el primer tramo es además su inicio. */
const AREA: Record<UserRole, { root: string; home: string }> = {
  student: { root: "/dashboard", home: "/dashboard" },
  admin: { root: "/admin", home: "/admin/dashboard" },
};

export const loginPath = (next?: string | null) => (next ? `/login?${PARAM}=${encodeURIComponent(next)}` : "/login");

/** Valor de `?next=` en la dirección actual. Solo en el navegador. */
export const nextFromUrl = () => new URLSearchParams(window.location.search).get(PARAM);

/**
 * Destino tras el login. `next` viene de la URL, así que no es confiable: solo se acepta una
 * ruta interna dentro de la sección del rol. En cualquier otro caso se usa el inicio del rol.
 */
export function loginDestination(role: UserRole, next?: string | null) {
  const { root, home } = AREA[role];
  if (!next?.startsWith("/")) return home;
  const url = new URL(next, BASE);
  const within = (base: string) => url.pathname === base || url.pathname.startsWith(`${base}/`);
  const allowed = url.origin === BASE && (within(root) || within(SHARED_ROOT));
  return allowed ? `${url.pathname}${url.search}` : home;
}
