export type NotificationKind = "success" | "error" | "warning" | "info";

interface NotificationEntry {
  id: string;
  kind: NotificationKind;
  title: string;
  text?: string;
  createdAt: number;
}

const kinds = new Set<unknown>(["success", "error", "warning", "info"]);
const emptyHistory: readonly NotificationEntry[] = [];
const listeners = new Set<() => void>();

let ownerId: string | null = null;
let history = emptyHistory;

function storagePrefix(userId: string) {
  return `aula:notifications:${encodeURIComponent(userId)}:`;
}

function parseEntry(value: string | null): NotificationEntry | null {
  if (!value) return null;
  try {
    const entry = JSON.parse(value) as Partial<NotificationEntry> | null;
    if (
      entry &&
      typeof entry.id === "string" &&
      kinds.has(entry.kind) &&
      typeof entry.title === "string" &&
      (entry.text === undefined || typeof entry.text === "string") &&
      typeof entry.createdAt === "number" &&
      Number.isFinite(new Date(entry.createdAt).getTime())
    ) {
      return entry as NotificationEntry;
    }
  } catch {
    // Una entrada dañada no impide leer las demás.
  }
  return null;
}

function readHistory(userId: string) {
  const entries: NotificationEntry[] = [];
  const prefix = storagePrefix(userId);

  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key?.startsWith(prefix)) continue;
      const entry = parseEntry(localStorage.getItem(key));
      if (entry) entries.push(entry);
    }
  } catch {
    // El historial puede seguir funcionando en memoria.
  }

  return entries;
}

function setHistory(entries: NotificationEntry[]) {
  history = entries.sort((first, second) => first.createdAt - second.createdAt);
  listeners.forEach((listener) => listener());
}

export function setNotificationHistoryUser(userId: string | null) {
  if (ownerId === userId) return;
  ownerId = userId;
  setHistory(userId === null ? [] : readHistory(userId));
}

export function addNotification(kind: NotificationKind, title: string, text?: string) {
  if (ownerId === null) return;

  const createdAt = Date.now();
  const id = `${createdAt}-${Math.random().toString(36).slice(2)}`;
  const entry = { id, kind, title, text, createdAt };

  try {
    // Una clave por aviso permite guardar desde distintas pestañas sin pisarlos.
    localStorage.setItem(storagePrefix(ownerId) + id, JSON.stringify(entry));
  } catch {
    // Se muestra durante la sesión aunque no se pueda persistir.
  }

  setHistory([...history, entry]);
}

export function refreshNotificationHistory(userId: string) {
  if (ownerId !== userId) return;

  const knownIds = new Set(history.map((entry) => entry.id));
  const newEntries = readHistory(userId).filter((entry) => !knownIds.has(entry.id));
  if (newEntries.length) setHistory([...history, ...newEntries]);
}

export function getNotificationHistory(userId: string) {
  return ownerId === userId ? history : emptyHistory;
}

export function getEmptyNotificationHistory() {
  return emptyHistory;
}

export function subscribeToNotificationHistory(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
