import { apiUrl } from "@/config/api";

/** Cliente HTTP común para hablar con el backend. */
const TIMEOUT_MS = 10_000;
export const BAD_RESPONSE = "El servidor devolvió una respuesta inesperada.";

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Se envía como JSON */
  body?: unknown;
  /** Solo si la sesión es por token; con cookie no hace falta */
  token?: string;
  /** Mensajes propios del endpoint según el código HTTP */
  messages?: Record<number, string>;
  keepalive?: boolean;
}

const DEFAULT_MESSAGES: Record<number, string> = {
  401: "Tu sesión no es válida. Volvé a iniciar sesión.",
  403: "No tenés permiso para realizar esta acción.",
  429: "Demasiados intentos. Esperá un momento y volvé a probar.",
};

/**
 * Devuelve el JSON de la respuesta (`null` si viene vacía).
 * Lanza `Error` con un mensaje apto para mostrar al usuario.
 */
export async function apiRequest(path: string, { method = "GET", body, token, messages, keepalive }: Options = {}): Promise<unknown> {
  const url = apiUrl(path);
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  let text: string;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      // Envía y recibe cookies. TODO(backend): CORS con origen exacto y credentials
      credentials: "include",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      keepalive,
    });
    text = await res.text();
  } catch {
    // Sin conexión, servidor caído, tiempo agotado o bloqueo por CORS
    throw new Error("No pudimos conectar con el servidor. Intentá de nuevo en unos minutos.");
  }

  if (!res.ok) {
    const fallback = res.status >= 500 ? "El servidor tuvo un problema. Intentá más tarde." : "No pudimos completar la solicitud. Revisá los datos.";
    throw new Error(messages?.[res.status] ?? DEFAULT_MESSAGES[res.status] ?? fallback);
  }
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(BAD_RESPONSE);
  }
}
