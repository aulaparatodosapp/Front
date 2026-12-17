"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { chatHistory } from "@/services/chat/chatHistory";
import { chatService, type ChatAnswer } from "@/services/chat/chatService";

interface Message { role: "user" | "bot"; text: string; answer?: ChatAnswer; failed?: boolean }
interface Position { x: number; y: number }
const STORAGE_KEY = "aula-chat-widget-state";
const MARGIN = 16;
const DRAG_THRESHOLD = 8;

function Chat({ token, userId, onClose }: { token: string; userId: string; onClose: () => void }) {
  const [messages, setMessages] = useState(() => chatHistory.read<Message>(userId));
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, sending]);
  useEffect(() => { chatHistory.save(userId, messages); }, [userId, messages]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message || sending || !token) return;
    const history = messages.filter((item) => !item.failed).slice(-10).map(({ role, text }) => ({ role, text: text.slice(0, 4000) }));
    setMessages((list) => [...list, { role: "user", text: message }]); setText(""); setSending(true);
    try {
      const answer = await chatService.ask(message, history, token);
      setMessages((list) => [...list, { role: "bot", text: answer.reply, answer }]);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "No pude responder.";
      setMessages((list) => [...list, { role: "bot", text: reason, failed: true }]);
    } finally { setSending(false); }
  }

  return <>
    <header className="flex touch-none cursor-move items-center justify-between rounded-t-2xl bg-slate-900 px-4 py-3 text-white" data-chat-drag-handle>
      <h2 className="font-semibold">Asistente</h2>
      <button type="button" onClick={onClose} aria-label="Minimizar asistente" className="text-xl leading-none">−</button>
    </header>
    <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
      <p className="rounded-xl bg-slate-100 p-3">¡Hola! Preguntame sobre cursos, inscripciones, tu progreso o dudas ya resueltas en el foro.</p>
      {messages.map((message, index) => <div key={index} className={message.role === "user" ? "flex justify-end" : ""}>
        <div className={`max-w-[90%] space-y-2 whitespace-pre-wrap break-words rounded-xl p-3 ${message.role === "user" ? "bg-slate-900 text-white" : message.failed ? "bg-red-50 text-red-700" : "bg-slate-100"}`}>
          <p>{message.text}</p>
          {message.answer?.sources.map((source) => <Link key={source.url} href={source.url} className="block font-semibold underline">Ver en el foro: {source.title}</Link>)}
          {message.answer?.suggestion && <Link href={`/cursos/${message.answer.suggestion.courseId}/foro?titulo=${encodeURIComponent(message.answer.suggestion.title)}`} onClick={onClose} className="block rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-semibold">Revisar y publicar</Link>}
        </div>
      </div>)}
      {sending && <p className="text-slate-500">Escribiendo...</p>}<div ref={end} />
    </div>
    <form onSubmit={send} className="border-t border-slate-200 p-3"><div className="flex gap-2">
      <input value={text} onChange={(event) => setText(event.target.value)} maxLength={1000} placeholder="Escribí tu consulta" aria-label="Tu consulta" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
      <button type="submit" disabled={sending || !text.trim()} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Enviar</button>
    </div><p className="mt-2 text-xs text-slate-500">Respuestas generadas por IA: pueden tener errores. No escribas datos personales.</p></form>
  </>;
}

export default function ChatWidget() {
  const { user, token } = useAuth();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const drag = useRef<{ pointerId: number; x: number; y: number; startX: number; startY: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const isAuthPage = /^\/(login|register|forgot-password|reset-password)(?:\/|$)/.test(pathname);

  useEffect(() => {
    try {
      const state = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as { open?: boolean; position?: Position } | null;
      // Restaurar estos valores solo en cliente evita diferencias de hidratación.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpen(state?.open ?? false);
      setPosition(state?.position ?? null);
    } catch { /* Se usan los valores iniciales si el almacenamiento no está disponible. */ }
    setReady(true);
  }, []);

  const bounds = useCallback((candidate: Position, isOpen = open): Position => {
    const width = isOpen ? Math.min(352, window.innerWidth - 32) : 144;
    const height = isOpen ? Math.min(512, window.innerHeight - 96) : 48;
    return { x: Math.max(MARGIN, Math.min(candidate.x, window.innerWidth - width - MARGIN)), y: Math.max(MARGIN, Math.min(candidate.y, window.innerHeight - height - MARGIN)) };
  }, [open]);

  useEffect(() => {
    if (!ready) return;
    // La posición guardada debe ajustarse al viewport actual al montar o redimensionar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPosition((current) => bounds(current ?? { x: window.innerWidth - 160, y: window.innerHeight - 64 }));
    const resize = () => setPosition((current) => current ? bounds(current) : current);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [ready, bounds]);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify({ open, position }));
  }, [ready, open, position]);

  function pointerDown(event: React.PointerEvent<HTMLElement>) {
    if (!(event.target instanceof Element)) return;
    const handle = event.target.closest("[data-chat-drag-handle]");
    const control = event.target.closest("button, a, input, textarea");
    if (!handle || (control && control !== handle)) return;
    const current = position ?? { x: window.innerWidth - 160, y: window.innerHeight - 64 };
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, startX: current.x, startY: current.y, moved: false };
  }
  function pointerMove(event: React.PointerEvent<HTMLElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const dx = event.clientX - active.x; const dy = event.clientY - active.y;
    if (!active.moved && dx * dx + dy * dy > DRAG_THRESHOLD * DRAG_THRESHOLD) {
      active.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (active.moved) {
      suppressClick.current = true;
      setPosition(bounds({ x: active.startX + dx, y: active.startY + dy }));
    }
  }
  function pointerUp(event: React.PointerEvent<HTMLElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    const moved = drag.current.moved;
    drag.current = null;
    if (event.type === "pointercancel") {
      suppressClick.current = false;
    } else if (moved) {
      // El click sintetizado llega después de pointerup en el mismo ciclo de eventos.
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    }
  }
  function clickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  if (!ready || isAuthPage || (user && AUTH_MOCK) || pathname.startsWith("/dashboard/evaluaciones")) return null;
  const current = position ?? { x: 16, y: 16 };
  const dragProps = { onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: pointerUp, onPointerCancel: pointerUp };
  return <div className={`fixed z-40 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl ${open ? "h-[min(32rem,calc(100dvh-6rem))] w-[min(22rem,calc(100vw-2rem))]" : "rounded-full border-0 bg-transparent shadow-none"}`} style={{ left: current.x, top: current.y }} onClickCapture={clickCapture} {...dragProps}>
    {open ? user && token ? <Chat key={user.id} userId={user.id} token={token} onClose={() => setOpen(false)} /> : <>
      <header className="flex touch-none cursor-move items-center justify-between rounded-t-2xl bg-slate-900 px-4 py-3 text-white" data-chat-drag-handle><h2 className="font-semibold">Asistente</h2><button type="button" onClick={() => setOpen(false)} aria-label="Minimizar asistente" className="text-xl leading-none">−</button></header>
      <div className="space-y-3 p-4 text-sm"><p className="rounded-xl bg-slate-100 p-3">¡Hola! Estoy acá para ayudarte a explorar Aula Para Todos y encontrar cursos para seguir aprendiendo.</p><p className="text-slate-600">Para conversar con el asistente necesitás una cuenta. Iniciá sesión o registrate para hacer tus consultas.</p>
        <div className="flex flex-col gap-2"><Link href="/login" className="rounded-lg bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-slate-700">Iniciar sesión</Link><Link href="/register" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-100">Registrarse</Link></div>
      </div>
    </> : <button type="button" data-chat-drag-handle onClick={() => setOpen(true)} className="touch-none cursor-move rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-700">💬 Asistente</button>}
  </div>;
}
