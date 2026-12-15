import { apiRequest, BAD_RESPONSE } from "@/services/http";

export interface ChatTurn {
  role: "user" | "bot";
  text: string;
}

export interface ChatAnswer {
  reply: string;
  sources: { title: string; url: string }[];
  suggestion: { courseId: string; title: string } | null;
}

export const chatService = {
  async ask(message: string, history: ChatTurn[], token: string): Promise<ChatAnswer> {
    const response = (await apiRequest("/chat", {
      method: "POST",
      body: { message, history },
      token,
      // El modelo puede tardar bastante más que el resto de la API
      timeoutMs: 60_000,
      messages: {
        429: "Hiciste muchas consultas seguidas. Esperá un momento.",
        503: "El asistente no está disponible en este momento. Probá más tarde.",
      },
    })) as ChatAnswer | null;

    if (!response || typeof response.reply !== "string" || !Array.isArray(response.sources)) {
      throw new Error(BAD_RESPONSE);
    }
    return response;
  },
};
