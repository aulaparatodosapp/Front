"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { confirmAlert } from "@/lib/alerts";
import { useLoad } from "@/hooks/useLoad";
import { forumService } from "@/services/forum/forumService";
import type { ForumAuthor } from "@/types/forum";
import { CARD, FIELD, formatDate, LoadError, PRIMARY, SECONDARY, ThreadBadges } from "./ForumShared";

interface Props {
  courseId: string;
  threadId: string;
  token: string;
  isAdmin: boolean;
}

function Author({ author, date }: { author: ForumAuthor; date: string }) {
  return (
    <p className="text-sm text-slate-500">
      <span className="font-semibold text-slate-700">{author.name}</span>
      {author.isStaff && <span className="ml-2 rounded-full bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">Equipo</span>}
      {` · ${formatDate(date)}`}
    </p>
  );
}

export default function ThreadView({ courseId, threadId, token, isAdmin }: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => forumService.getThread(threadId, token), [threadId, token]);
  const { data: thread, error, reload } = useLoad(load);
  const back = `/cursos/${courseId}/foro`;

  async function run(action: () => Promise<unknown>, onDone: () => void) {
    setBusy(true);
    try {
      await action();
      onDone();
    } catch (err) {
      notify(err instanceof Error ? err.message : "No se pudo completar la acción.", "error");
    } finally {
      setBusy(false);
    }
  }

  const moderate = (action: () => Promise<unknown>) => void run(action, reload);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!thread) return <p className="text-center text-sm text-slate-500">Cargando...</p>;

  return (
    <div className="space-y-4">
      <Link href={back} className="text-sm font-semibold text-slate-600 hover:text-slate-900">
        ← Volver al foro
      </Link>

      <article className={`${CARD} space-y-3`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="min-w-0 break-words text-xl font-bold text-slate-900">{thread.title}</h1>
          <ThreadBadges thread={thread} />
        </div>
        <Author author={thread.author} date={thread.createdAt} />
        {thread.lessonTitle && <p className="text-xs text-slate-500">Clase: {thread.lessonTitle}</p>}
        <p className="whitespace-pre-wrap break-words text-slate-700">{thread.body}</p>

        {isAdmin && (
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            <button type="button" className={SECONDARY} disabled={busy} onClick={() => moderate(() => forumService.pin(thread.id, !thread.pinned, token))}>
              {thread.pinned ? "Desfijar" : "Fijar hilo"}
            </button>
            <button type="button" className={SECONDARY} disabled={busy} onClick={() => moderate(() => forumService.close(thread.id, !thread.closed, token))}>
              {thread.closed ? "Reabrir" : "Cerrar hilo"}
            </button>
            <button type="button" className={SECONDARY} disabled={busy} onClick={() => moderate(() => forumService.hide(thread.id, !thread.hidden, token))}>
              {thread.hidden ? "Mostrar" : "Ocultar"}
            </button>
            <button
              type="button"
              className={`${SECONDARY} !text-red-700`}
              disabled={busy}
              onClick={() => void (async () => {
                if (!await confirmAlert({ title: "¿Eliminar este hilo?", text: "También se eliminarán todas sus respuestas.", confirmText: "Eliminar hilo" })) return;
                void run(() => forumService.remove(thread.id, token), () => router.push(back));
              })()}
            >
              Eliminar hilo
            </button>
          </div>
        )}
      </article>

      <h2 className="font-bold text-slate-900">Respuestas</h2>

      {thread.replies.length === 0 && <p className="text-sm text-slate-500">Todavía no hay respuestas.</p>}

      {thread.replies.map((reply) => (
        <article
          key={reply.id}
          className={`${CARD} space-y-2 ${reply.official ? "!border-green-300 !bg-green-50" : ""} ${reply.hidden ? "opacity-60" : ""}`}
        >
          {reply.official && <p className="text-xs font-bold text-green-800">✔ Respuesta oficial</p>}
          {reply.hidden && <p className="text-xs font-bold text-red-700">Oculta: los alumnos no la ven</p>}
          <Author author={reply.author} date={reply.createdAt} />
          <p className="whitespace-pre-wrap break-words text-slate-700">{reply.body}</p>

          {isAdmin && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" className={SECONDARY} disabled={busy} onClick={() => moderate(() => forumService.official(reply.id, !reply.official, token))}>
                {reply.official ? "Quitar oficial" : "Marcar como respuesta oficial"}
              </button>
              <button type="button" className={SECONDARY} disabled={busy} onClick={() => moderate(() => forumService.hideReply(reply.id, !reply.hidden, token))}>
                {reply.hidden ? "Mostrar" : "Ocultar"}
              </button>
              <button
                type="button"
                className={`${SECONDARY} !text-red-700`}
                disabled={busy}
                onClick={() => void (async () => {
                  if (await confirmAlert({ title: "¿Eliminar este mensaje?", confirmText: "Eliminar mensaje" })) {
                    moderate(() => forumService.removeReply(reply.id, token));
                  }
                })()}
              >
                Eliminar mensaje
              </button>
            </div>
          )}
        </article>
      ))}

      {thread.closed && !isAdmin ? (
        <p className={`${CARD} text-center text-sm text-slate-500`}>Este hilo está cerrado: ya no admite respuestas.</p>
      ) : (
        <form
          className={`${CARD} space-y-3`}
          onSubmit={(event) => {
            event.preventDefault();
            void run(
              () => forumService.reply(thread.id, body, token),
              () => {
                setBody("");
                reload();
              },
            );
          }}
        >
          <textarea
            className={FIELD}
            rows={3}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={4000}
            required
            placeholder="Escribí tu respuesta"
            aria-label="Tu respuesta"
          />
          <button type="submit" className={PRIMARY} disabled={busy}>
            Responder
          </button>
        </form>
      )}
    </div>
  );
}
