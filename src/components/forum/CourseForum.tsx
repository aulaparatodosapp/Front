"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { useLoad } from "@/hooks/useLoad";
import { forumService } from "@/services/forum/forumService";
import type { ForumFilter, ForumQuery } from "@/types/forum";
import { CARD, FIELD, formatDate, LoadError, Pagination, PRIMARY, SECONDARY, ThreadBadges } from "./ForumShared";

interface Props {
  courseId: string;
  token: string;
  isAdmin: boolean;
}

export default function CourseForum({ courseId, token, isAdmin }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const { notify } = useToast();

  // Vienen del asistente (?titulo=) o de una clase (?leccion=)
  const suggestedTitle = params.get("titulo") ?? "";
  const suggestedLesson = params.get("leccion") ?? "";

  const [query, setQuery] = useState<ForumQuery>({ page: 1 });
  const [text, setText] = useState("");
  const [writing, setWriting] = useState(Boolean(suggestedTitle || suggestedLesson));
  const [title, setTitle] = useState(suggestedTitle);
  const [body, setBody] = useState(suggestedTitle);
  const [lessonId, setLessonId] = useState(suggestedLesson);
  const [sending, setSending] = useState(false);

  // El asistente puede sugerir una pregunta estando ya en este foro
  const [applied, setApplied] = useState(suggestedTitle);
  if (suggestedTitle !== applied) {
    setApplied(suggestedTitle);
    if (suggestedTitle) {
      setTitle(suggestedTitle);
      setBody(suggestedTitle);
      setWriting(true);
    }
  }

  function toggleForm() {
    // Se limpia la URL para que la misma sugerencia pueda volver a abrirlo
    if (writing && suggestedTitle) router.replace(pathname, { scroll: false });
    setWriting(!writing);
  }

  const load = useCallback(() => forumService.listCourse(courseId, query, token), [courseId, query, token]);
  const { data, error, loading, reload } = useLoad(load);

  // Las opciones de los filtros se conservan mientras llega la página siguiente
  const [known, setKnown] = useState(data);
  if (data && data !== known) setKnown(data);
  const lessons = known?.lessons ?? [];

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      const lesson = lessons.some((item) => item.id === lessonId) ? lessonId : undefined;
      const thread = await forumService.createThread(courseId, { title, body, lessonId: lesson }, token);
      notify("Pregunta publicada.", "success");
      router.push(`/cursos/${courseId}/foro/${thread.id}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "No se pudo publicar.", "error");
      setSending(false);
    }
  }

  if (error && !known) return <LoadError message={error} onRetry={reload} />;
  if (!known) return <p className="text-center text-sm text-slate-500">Cargando el foro...</p>;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Foro: {known.course.title}</h1>
          <Link
            href={isAdmin ? "/admin/foro" : "/dashboard/cursos"}
            className="text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            ← {isAdmin ? "Volver al panel del foro" : "Volver a mis cursos"}
          </Link>
        </div>
        <button type="button" className={PRIMARY} onClick={toggleForm}>
          {writing ? "Cancelar" : "+ Nueva pregunta"}
        </button>
      </header>

      {writing && (
        <form onSubmit={publish} className={`${CARD} space-y-3`}>
          <input
            className={FIELD}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={150}
            required
            placeholder="Título de tu pregunta"
            aria-label="Título"
          />
          <select className={FIELD} value={lessonId} onChange={(event) => setLessonId(event.target.value)} aria-label="Clase">
            <option value="">Sin clase en particular</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </select>
          <textarea
            className={FIELD}
            rows={4}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={4000}
            required
            placeholder="Contá qué necesitás saber"
            aria-label="Mensaje"
          />
          <p className="text-xs text-slate-500">
            Lo ven los alumnos aprobados de este curso y los administradores. No compartas datos personales.
          </p>
          <button type="submit" className={PRIMARY} disabled={sending}>
            {sending ? "Publicando..." : "Publicar"}
          </button>
        </form>
      )}

      <form
        role="search"
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery({ ...query, page: 1, search: text.trim() });
        }}
      >
        <input
          type="search"
          className={`${FIELD} min-w-0 flex-1`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={100}
          placeholder="Buscar en el foro"
          aria-label="Buscar en el foro"
        />
        <select
          className={`${FIELD} !w-auto`}
          value={query.filter ?? ""}
          onChange={(event) => setQuery({ ...query, page: 1, filter: event.target.value as ForumFilter })}
          aria-label="Estado"
        >
          <option value="">Todos</option>
          <option value="open">Abiertos</option>
          <option value="resolved">Resueltos</option>
          <option value="unanswered">Sin responder</option>
          {isAdmin && <option value="hidden">Ocultos</option>}
        </select>
        <select
          className={`${FIELD} !w-auto max-w-56`}
          value={query.lessonId ?? ""}
          onChange={(event) => setQuery({ ...query, page: 1, lessonId: event.target.value })}
          aria-label="Filtrar por clase"
        >
          <option value="">Todas las clases</option>
          {lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.title}
            </option>
          ))}
        </select>
        <button type="submit" className={SECONDARY}>
          Buscar
        </button>
      </form>

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : loading || !data ? (
        <p role="status" className="text-center text-sm text-slate-500">
          Cargando...
        </p>
      ) : data.data.length === 0 ? (
        <p className={`${CARD} text-center text-sm text-slate-500`}>No hay preguntas para mostrar.</p>
      ) : (
        <ul className="space-y-2">
          {data.data.map((thread) => (
            <li key={thread.id}>
              <Link href={`/cursos/${courseId}/foro/${thread.id}`} className={`${CARD} block transition hover:shadow-md`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="min-w-0 break-words font-bold text-slate-900">{thread.title}</h2>
                  <ThreadBadges thread={thread} />
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {thread.author.name} · {formatDate(thread.createdAt)}
                  {thread.lessonTitle && ` · ${thread.lessonTitle}`} ·{" "}
                  {thread.replyCount === 1 ? "1 respuesta" : `${thread.replyCount} respuestas`}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {data && <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={(page) => setQuery({ ...query, page })} />}
    </div>
  );
}
