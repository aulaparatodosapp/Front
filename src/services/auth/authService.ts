import { AUTH_MOCK, PASSWORD_RESET_MOCK } from "@/config/api";
import { mockAccounts } from "@/data/mockData";
import { apiRequest, BAD_RESPONSE } from "@/services/http";
import type { AuthSession, RegisterPayload, User, UserRole } from "@/types";

/** Rutas del backend (sin prefijo global). */
const ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  google: "/auth/google",
  logout: "/auth/logout",
  me: "/users/me",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
};

/** Roles del backend → roles que usa el front. */
const ROLES: Record<string, UserRole> = {
  student: "student",
  admin: "admin",
  alumno: "student",
  administrador: "admin",
};

const delay = (ms = 700) => new Promise((r) => setTimeout(r, ms));

const RESET_UNAVAILABLE = "La recuperación de contraseña todavía no está disponible.";
const INVALID_RESET_LINK = "El enlace no es válido o venció. Pedí uno nuevo.";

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
const asText = (v: unknown) => (typeof v === "string" ? v : "");
/** Campos que el backend devuelve en `null` (p. ej. cuentas creadas con Google). */
const asNullableText = (v: unknown) => (typeof v === "string" ? v : null);

/**
 * El login solo devuelve `{ access_token }`: el perfil y el rol se piden aparte
 * a `GET /users/me` con ese token.
 */
async function sessionFromToken(body: unknown): Promise<AuthSession> {
  const token = asText(asObject(body).access_token);
  if (!token) throw new Error(BAD_RESPONSE);

  return { token, user: await fetchProfile(token) };
}

/** `GET /users/me` */
async function fetchProfile(token: string): Promise<User> {
  const user = asObject(await apiRequest(ENDPOINTS.me, { token }));
  const role = ROLES[asText(user.role)];
  const id = asText(user.id);
  const name = asText(user.name);
  const email = asText(user.email);
  if (!id || !name || !email || !role) throw new Error(BAD_RESPONSE);

  return {
    id,
    role,
    name,
    email,
    lastName: asNullableText(user.lastName),
    phoneCountryCode: asNullableText(user.phoneCountryCode),
    phone: asNullableText(user.phone),
    birthDate: asNullableText(user.birthDate),
    hasPremiumAccess: user.hasPremiumAccess === true,
  };
}

/** Vencimiento (`exp`) del JWT en milisegundos; `0` si no se puede leer. La firma la valida el backend. */
function tokenExpiresAt(token: string): number {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(asObject(JSON.parse(atob(payload))).exp) * 1000 || 0;
  } catch {
    return 0;
  }
}

export const authService = {
  /** Perfil actualizado de la sesión en curso (solo API real). */
  getProfile: fetchProfile,

  /** Descarta sesiones guardadas con un formato anterior o con el token vencido. */
  isUsableSession(value: unknown): value is AuthSession {
    const { token, user } = asObject(value);
    const { id, name, role } = asObject(user);
    if (typeof token !== "string" || !id || !name || (role !== "student" && role !== "admin")) return false;
    return AUTH_MOCK ? token.startsWith("mock-token-") : tokenExpiresAt(token) > Date.now();
  },

  async login(email: string, password: string): Promise<AuthSession> {
    if (!AUTH_MOCK) {
      const body = await apiRequest(ENDPOINTS.login, {
        method: "POST",
        body: { email, password },
        messages: { 401: "Email o contraseña incorrectos." },
      });
      return sessionFromToken(body);
    }
    await delay();
    const acc = registered.find(
      (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password,
    );
    if (!acc) throw new Error("Email o contraseña incorrectos.");
    return toSession(acc);
  },

  /** Crea la cuenta sin iniciar sesión (el backend no devuelve token al registrar). */
  async register(data: RegisterPayload): Promise<void> {
    if (!AUTH_MOCK) {
      // `RegisterPayload` coincide campo a campo con `RegisterDto`
      await apiRequest(ENDPOINTS.register, {
        method: "POST",
        body: data,
        messages: { 409: "Ya existe una cuenta con ese email." },
      });
      return;
    }
    await delay();
    if (registered.some((a) => a.email.toLowerCase() === data.email.toLowerCase())) {
      throw new Error("Ya existe una cuenta con ese email.");
    }
    const { confirmPassword, ...account } = data;
    void confirmPassword;
    registered.push({
      ...account,
      id: crypto.randomUUID(), // generado por el backend
      role: "student",
    });
  },

  /** `idToken` es la credencial que entrega Google Identity Services en el navegador. */
  async loginWithGoogle(idToken: string): Promise<AuthSession> {
    if (!AUTH_MOCK) {
      const body = await apiRequest(ENDPOINTS.google, {
        method: "POST",
        body: { idToken },
        messages: {
          401: "No pudimos validar tu cuenta de Google.",
          503: "El ingreso con Google todavía no está disponible.",
        },
      });
      return sessionFromToken(body);
    }
    await delay(900);
    return toSession(registered[0]);
  },

  /**
   * `POST /auth/forgot-password` con `{ email }`.
   * Responde 200 exista o no la cuenta (el cuerpo se ignora).
   * Mock: un email que empiece con "error" simula una falla.
   */
  async requestPasswordReset(email: string): Promise<void> {
    if (!PASSWORD_RESET_MOCK) {
      await apiRequest(ENDPOINTS.forgotPassword, {
        method: "POST",
        body: { email },
        messages: { 404: RESET_UNAVAILABLE },
      });
      return;
    }
    await delay();
    if (email.toLowerCase().startsWith("error")) throw new Error("No pudimos conectar con el servidor. Intentá de nuevo en unos minutos.");
  },

  /**
   * `POST /auth/reset-password` con `{ token, password, confirmPassword }`.
   * Responde 200 si cambió la contraseña y 400 (con `message` en español) si el
   * enlace es inválido, venció (15 minutos) o ya se usó.
   * Mock: el token "vencido" simula un enlace inválido. No cambia ninguna contraseña.
   */
  async confirmPasswordReset(data: { token: string; password: string; confirmPassword: string }): Promise<void> {
    if (!PASSWORD_RESET_MOCK) {
      await apiRequest(ENDPOINTS.resetPassword, {
        method: "POST",
        body: data,
        messages: { 404: RESET_UNAVAILABLE },
      });
      return;
    }
    await delay();
    if (data.token === "vencido") throw new Error(INVALID_RESET_LINK);
  },

  /** Revoca la sesión en el servidor. La sesión local se limpia siempre. */
  async logout(token?: string): Promise<void> {
    if (AUTH_MOCK || !token) return;
    try {
      await apiRequest(ENDPOINTS.logout, { method: "POST", token, keepalive: true });
    } catch {
      console.warn("No se pudo cerrar la sesión en el servidor.");
    }
  },
};
