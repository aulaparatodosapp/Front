"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { chatHistory } from "@/services/chat/chatHistory";
import { chatService, type ChatAnswer } from "@/services/chat/chatService";

interface Message {
  role: "user" | "bot";
  text: string;
  answer?: ChatAnswer;
  failed?: boolean;
}

function Chat({ token, userId }: { token: string; userId: string }) {
  const [open, setOpen] = useState(false);
  // Solo se monta en el navegador, con la sesión ya restaurada
  const [messages, setMessages] = useState(() => chatHistory.read<Message>(userId));
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, sending, open]);

  useEffect(() => {
    chatHistory.save(userId, messages);
  }, [userId, messages]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message || sending) return;

    const history = messages
      .filter((item) => !item.failed)
      .slice(-10)
      .map(({ role, text }) => ({ role, text: text.slice(0, 4000) }));

    setMessages((list) => [...list, { role: "user", text: message }]);
    setText("");
    setSending(true);

    try {
      const answer = await chatService.ask(message, history, token);
      setMessages((list) => [...list, { role: "bot", text: answer.reply, answer }]);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "No pude responder.";
      setMessages((list) => [...list, { role: "bot", text: reason, failed: true }]);
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-700"
      >
        💬 Asistente
      </button>
    );
  }

  return (
    <aside
      aria-label="Asistente virtual"
      className="fixed bottom-4 right-4 z-40 flex h-[32rem] max-h-[calc(100dvh-6rem)] w-[min(22rem,calc(100vw-2rem))] flex-col rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
    >
      <header className="flex items-center justify-between rounded-t-2xl bg-slate-900 px-4 py-3 text-white">
        <h2 className="font-semibold">Asistente</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar asistente" className="text-xl leading-none">
          ×
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
        <p className="rounded-xl bg-slate-100 p-3">
          ¡Hola! Preguntame sobre cursos, inscripciones, tu progreso o dudas ya resueltas en el foro.
        </p>

        {messages.map((message, index) => (
          <div key={index} className={message.role === "user" ? "flex justify-end" : ""}>
            <div
              className={`max-w-[90%] space-y-2 whitespace-pre-wrap break-words rounded-xl p-3 ${
                message.role === "user" ? "bg-slate-900 text-white" : message.failed ? "bg-red-50 text-red-700" : "bg-slate-100"
              }`}
            >
              <p>{message.text}</p>
              {message.answer?.sources.map((source) => (
                <Link key={source.url} href={source.url} className="block font-semibold underline">
                  Ver en el foro: {source.title}
                </Link>
              ))}
              {message.answer?.suggestion && (
                <Link
                  href={`/cursos/${message.answer.suggestion.courseId}/foro?titulo=${encodeURIComponent(message.answer.suggestion.title)}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-semibold"
                >
                  Revisar y publicar
                </Link>
              )}
            </div>
          </div>
        ))}

        {sending && <p className="text-slate-500">Escribiendo...</p>}
        <div ref={end} />
      </div>

      <form onSubmit={send} className="border-t border-slate-200 p-3">
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={1000}
            placeholder="Escribí tu consulta"
            aria-label="Tu consulta"
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            Enviar
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">Respuestas generadas por IA: pueden tener errores. No escribas datos personales.</p>
      </form>
    </aside>
  );
}

/** Solo con sesión iniciada, y nunca mientras se rinde una evaluación. */
export default function ChatWidget() {
  const { user, token } = useAuth();
  const pathname = usePathname();

  if (AUTH_MOCK || !user || !token || pathname.startsWith("/dashboard/evaluaciones")) return null;

  // Cada usuario tiene su propia conversación
  return <Chat key={user.id} userId={user.id} token={token} />;
}
