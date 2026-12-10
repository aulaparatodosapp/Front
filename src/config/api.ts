/**
 * Configuración de la API. Se define en `.env.local` (ver `.env.example`).
 * Next reemplaza las variables NEXT_PUBLIC_* al compilar: reiniciar el servidor tras cambiarlas.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:3001").replace(/\/+$/, "");

/** MODO MOCK de autenticación: activo salvo que NEXT_PUBLIC_AUTH_MODE sea "api". */
export const AUTH_MOCK = process.env.NEXT_PUBLIC_AUTH_MODE !== "api";

/**
 * MODO MOCK solo para recuperar contraseña: permite probar la UI mientras el backend
 * no tiene los endpoints, sin apagar el login real. Nunca se activa solo.
 */
export const PASSWORD_RESET_MOCK = AUTH_MOCK || process.env.NEXT_PUBLIC_PASSWORD_RESET_MODE === "mock";

/** ID de cliente OAuth de Google; el mismo que GOOGLE_CLIENT_ID en el backend. */
export const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "").trim();

export function apiUrl(path: string) {
  // Sin protocolo el navegador la trataría como una ruta del propio front
  if (!/^https?:\/\//i.test(API_URL)) throw new Error("NEXT_PUBLIC_API_URL debe empezar con http:// o https://.");
  return `${API_URL}${path}`;
}
