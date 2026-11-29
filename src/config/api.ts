/**
 * Configuración de la API. Se define en `.env.local` (ver `.env.example`).
 * Next reemplaza las variables NEXT_PUBLIC_* al compilar: reiniciar el servidor tras cambiarlas.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

/**
 * MODO MOCK de autenticación: activo salvo que NEXT_PUBLIC_AUTH_MODE sea "api".
 * TODO(backend): quitar cuando estén confirmados la URL y los DTOs de autenticación.
 */
export const AUTH_MOCK = process.env.NEXT_PUBLIC_AUTH_MODE !== "api";

export function apiUrl(path: string) {
  if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  // Sin protocolo el navegador la trataría como una ruta del propio front
  if (!/^https?:\/\//i.test(API_URL)) throw new Error("NEXT_PUBLIC_API_URL debe empezar con http:// o https://.");
  return `${API_URL}${path}`;
}
