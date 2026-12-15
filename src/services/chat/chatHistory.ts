// La conversación dura lo que dura la pestaña: sobrevive a recargas y se borra
// al cerrar sesión, para que no quede a la vista en equipos compartidos
const PREFIX = "aula-chat-";

export const chatHistory = {
  read<T>(userId: string): T[] {
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(PREFIX + userId) ?? "[]");
      return Array.isArray(stored) ? (stored as T[]) : [];
    } catch {
      return [];
    }
  },

  save<T>(userId: string, messages: T[]) {
    try {
      sessionStorage.setItem(PREFIX + userId, JSON.stringify(messages.slice(-30)));
    } catch {
      // Sin almacenamiento disponible la conversación solo queda en memoria
    }
  },

  clear() {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => sessionStorage.removeItem(key));
  },
};
