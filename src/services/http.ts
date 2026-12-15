import { apiUrl } from "@/config/api";

/** Cliente HTTP común para hablar con el backend. */
const TIMEOUT_MS = 10_000;
export const BAD_RESPONSE = "El servidor devolvió una respuesta inesperada.";

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Se envía como JSON */
  body?: unknown;
  /** JWT de la sesión; se envía como `Authorization: Bearer` */
  token?: string;
  /** Mensajes propios del endpoint según el código HTTP */
  messages?: Record<number, string>;
  keepalive?: boolean;
  /** Espera máxima; por defecto 10 s */
  timeoutMs?: number;
}

const DEFAULT_MESSAGES: Record<number, string> = {
  401: "Tu sesión no es válida. Volvé a iniciar sesión.",
  403: "No tenés permiso para realizar esta acción.",
  429: "Demasiados intentos. Esperá un momento y volvé a probar.",
};

/** Nombres visibles de los campos que valida el backend. */
const FIELD_LABELS: Record<string, string> = {
  name: "nombre",
  lastName: "apellido",
  email: "email",
  phoneCountryCode: "código de país",
  phone: "teléfono",
  birthDate: "fecha de nacimiento",
  password: "contraseña",
  confirmPassword: "confirmación de contraseña",
  token: "enlace",
  amount: "importe",
  currency: "moneda",
  donorName: "nombre",
  donorEmail: "email",
  message: "mensaje",
};

/**
 * Mensaje de un error de NestJS (`{ statusCode, message: string | string[] }`).
 * Un texto lo escribe el backend en español. Una lista sale de la validación del DTO, con
 * mensajes en inglés que empiezan con el nombre del campo: se resumen como campos a revisar.
 */
function backendMessage(text: string): string | undefined {
  let message: unknown;
  try {
    message = JSON.parse(text)?.message;
  } catch {
    return undefined;
  }
  if (typeof message === "string") return message;
  if (!Array.isArray(message)) return undefined;

  const fields = new Set<string>();
  for (const item of message) {
    const first = String(item).split(" ")[0];
    if (Object.hasOwn(FIELD_LABELS, first)) fields.add(FIELD_LABELS[first]);
    // Validador propio del backend, ya redactado en español
    else if (String(item).startsWith("El teléfono")) fields.add(FIELD_LABELS.phone);
  }
  return fields.size ? `Revisá estos datos: ${[...fields].join(", ")}.` : undefined;
}

/** Error de una respuesta HTTP: conserva el código y el texto que mandó el backend. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** `message` del backend, si vino como texto */
    readonly detail?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Devuelve el JSON de la respuesta (`null` si viene vacía).
 * Lanza `Error` con un mensaje apto para mostrar al usuario.
 */
export async function apiRequest(path: string, { method = "GET", body, token, messages, keepalive, timeoutMs = TIMEOUT_MS }: Options = {}): Promise<unknown> {
  const url = apiUrl(path);
  const headers: Record<string, string> = { Accept: "application/json" };
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  let text: string;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      keepalive,
    });
    text = await res.text();
  } catch {
    // Sin conexión, servidor caído, tiempo agotado o bloqueo por CORS
    throw new Error("No pudimos conectar con el servidor. Intentá de nuevo en unos minutos.");
  }

  if (!res.ok) {
    const fallback = res.status >= 500 ? "El servidor tuvo un problema. Intentá más tarde." : "No pudimos completar la solicitud. Revisá los datos.";
    // Solo en 400 y 409 el texto del backend está pensado para el usuario
    const detail = backendMessage(text);
    const fromBackend = res.status === 400 || res.status === 409 ? detail : undefined;
    throw new ApiError(messages?.[res.status] ?? fromBackend ?? DEFAULT_MESSAGES[res.status] ?? fallback, res.status, detail);
  }
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(BAD_RESPONSE);
  }
}
