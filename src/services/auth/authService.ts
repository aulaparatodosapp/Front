import { apiUrl, AUTH_MOCK } from "@/config/api";
import { mockAccounts } from "@/data/mockData";
import { apiRequest, BAD_RESPONSE } from "@/services/http";
import type { AuthSession, RegisterPayload, UserRole } from "@/types";

/** Ruta del front a la que el backend debe volver después de Google. */
export const GOOGLE_CALLBACK_PATH = "/auth/callback";

/** Rutas del backend. TODO(backend): `me`, `logout` y `register` son provisionales. */
const ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  google: "/auth/google",
  me: "/auth/me",
  logout: "/auth/logout",
};

const delay = (ms = 700) => new Promise((r) => setTimeout(r, ms));

/** Cuentas registradas en memoria durante la sesión del navegador (solo mock). */
const registered = [...mockAccounts];

function toSession(acc: (typeof registered)[number]): AuthSession {
  const { password, ...user } = acc;
  void password;
  return { user, token: `mock-token-${acc.id}-${Date.now()}` };
}

/* ───────────── API real ───────────── */

type Json = Record<string, unknown>;
const asObject = (v: unknown): Json => (typeof v === "object" && v !== null ? (v as Json) : {});
const asText = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

/**
 * Adapta la respuesta del backend a `AuthSession`.
 * DTO PROVISIONAL (sin confirmar):
 *   { token?: string, user: { id, firstName, lastName, email, telefono, fechaNacimiento, fechaRegistro } }
 * Obligatorios: user.id, user.email y user.firstName. `token` puede faltar si se usa cookie.
 * TODO(backend): cuando se confirme el DTO, ajustar solo esta función.
 */
function toAuthSession(body: unknown, requireToken: boolean): AuthSession {
  const data = asObject(body);
  const user = asObject(data.user);
  const role = user.role;
  if (role !== "admin" && role !== "student") {
  throw new Error(BAD_RESPONSE);
  }
  const token = asText(data.token);
  const session: AuthSession = {
    user: {
      id: asText(user.id),
      role,
      firstName: asText(user.firstName),
      lastName: asText(user.lastName),
      email: asText(user.email),
      telefono: asText(user.telefono),
      fechaNacimiento: asText(user.fechaNacimiento),
      fechaRegistro: asText(user.fechaRegistro),
    },
    ...(token && { token }),
  };
  const { id, email, firstName } = session.user;
  if (!id || !email || !firstName || (requireToken && !token)) throw new Error(BAD_RESPONSE);
  return session;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthSession> {
    if (!AUTH_MOCK) {
      const body = await apiRequest(ENDPOINTS.login, {
        method: "POST",
        body: { email, password },
        messages: { 401: "Email o contraseña incorrectos.", 403: "Tu cuenta no tiene permiso para ingresar." },
      });
      // TODO(backend): pasar a `true` si la sesión es por token y no por cookie
      return toAuthSession(body, false);
    }
    await delay();
    const acc = registered.find(
      (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password,
    );
    if (!acc) throw new Error("Email o contraseña incorrectos.");
    return toSession(acc);
  },

  /** Crea la cuenta sin iniciar sesión. */
  async register(data: RegisterPayload): Promise<void> {
    if (!AUTH_MOCK) {
      const { firstName, lastName, ...rest } = data;
      // DTO PROVISIONAL. TODO(backend): confirmar nombres de campos; `id` y `fechaRegistro` los genera el backend
      await apiRequest(ENDPOINTS.register, {
        method: "POST",
        body: { nombre: firstName, apellido: lastName, ...rest },
        messages: { 409: "Ya existe una cuenta con ese email." },
      });
      return;
    }
    await delay();
    if (registered.some((a) => a.email.toLowerCase() === data.email.toLowerCase())) {
      throw new Error("Ya existe una cuenta con ese email.");
    }
    const acc = {
      ...data,
      id: crypto.randomUUID(), // generado por el backend
      role: "student" as const,
      fechaRegistro: new Date().toISOString().slice(0, 10), // generado por el backend
    };
    registered.push(acc);
  },

  /**
   * OAuth: es una navegación completa del navegador, no un fetch. El backend redirige a Google
   * y al terminar vuelve a `${FRONT}/auth/callback` (con `?error=...` si algo falla).
   */
  startGoogleLogin(): void {
    // El mock salta Google y vuelve directo al callback
    window.location.assign(AUTH_MOCK ? GOOGLE_CALLBACK_PATH : apiUrl(ENDPOINTS.google));
  },

  /**
   * Se llama en la vuelta de Google. Planteo: el backend dejó una cookie httpOnly y acá se
   * consulta la sesión. No se reciben tokens por la URL.
   * TODO(backend): confirmar endpoint (`/auth/me` es provisional) y forma de la respuesta.
   */
  async completeGoogleLogin(): Promise<AuthSession> {
    if (!AUTH_MOCK) {
      const body = await apiRequest(ENDPOINTS.me, { messages: { 401: "No pudimos validar tu sesión de Google." } });
      return toAuthSession(body, false);
    }
    await delay(900);
    return toSession(registered[0]);
  },

  /** Cierra la sesión en el servidor (borra la cookie). La sesión local se limpia siempre. */
  async logout(token?: string): Promise<void> {
    if (AUTH_MOCK) return;
    try {
      await apiRequest(ENDPOINTS.logout, { method: "POST", token, keepalive: true });
    } catch {
      console.warn("No se pudo cerrar la sesión en el servidor.");
    }
  },
};
