"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useLoad } from "@/hooks/useLoad";
import { forumService } from "@/services/forum/forumService";
import { courseService } from "@/services/courses/courseService";
import { FIELD, ForumGate, formatDate, LoadError, Pagination, SECONDARY, ThreadBadges } from "@/components/forum/ForumShared";
import type { ForumFilter, ForumQuery } from "@/types/forum";

function AdminForum({ token }: { token: string }) {
  const [query, setQuery] = useState<ForumQuery>({ page: 1 });
  const [text, setText] = useState("");

  const load = useCallback(() => forumService.listAll(query, token), [query, token]);
  const { data, error, loading, reload } = useLoad(load);

  const loadCourses = useCallback(() => courseService.listAdmin(token), [token]);
  const { data: courses = [] } = useLoad(loadCourses);

  return (
    <div className="space-y-4">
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
          placeholder="Buscar hilos"
          aria-label="Buscar hilos"
        />
        <select
          className={`${FIELD} !w-auto`}
          value={query.filter ?? ""}
          onChange={(event) => setQuery({ ...query, page: 1, filter: event.target.value as ForumFilter })}
          aria-label="Estado"
        >
          <option value="">Todos los recientes</option>
          <option value="unanswered">Sin responder</option>
          <option value="open">Abiertos</option>
          <option value="resolved">Resueltos</option>
          <option value="hidden">Ocultos</option>
        </select>
        <select
          className={`${FIELD} !w-auto max-w-64`}
          value={query.courseId ?? ""}
          onChange={(event) => setQuery({ ...query, page: 1, courseId: event.target.value })}
          aria-label="Curso"
        >
          <option value="">Todos los cursos</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.nombre}
            </option>
          ))}
        </select>
        <button type="submit" className={SECONDARY}>
          Buscar
        </button>
        {query.courseId && (
          <Link href={`/cursos/${query.courseId}/foro`} className={SECONDARY}>
            Abrir foro del curso
          </Link>
        )}
      </form>

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : loading || !data ? (
        <p role="status" className="text-sm text-slate-500">
          Cargando...
        </p>
      ) : data.data.length === 0 ? (
        <p className="rounded-xl border border-blue-100 bg-white p-6 text-sm text-slate-500 shadow-sm">No hay hilos para mostrar.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-blue-100 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="px-4 py-3 font-medium">Hilo</th>
                <th className="px-4 py-3 font-medium">Curso</th>
                <th className="px-4 py-3 font-medium">Autor</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Respuestas</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.map((thread) => (
                <tr key={thread.id} className="transition-colors hover:bg-blue-50/40">
                  <td className="px-4 py-3">
                    <Link href={`/cursos/${thread.courseId}/foro/${thread.id}`} className="font-semibold text-slate-800 underline">
                      {thread.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{thread.courseTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{thread.author.name}</td>
                  <td className="px-4 py-3">
                    <ThreadBadges thread={thread} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{thread.replyCount}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(thread.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={(page) => setQuery({ ...query, page })} />}
    </div>
  );
}

export default function AdminForumPage() {
  return (
    <div className="space-y-6 bg-slate-100 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Foro</h1>
        <p className="mt-1 text-sm text-slate-500">Dudas de todos los cursos, ordenadas por actividad.</p>
      </div>
      <ForumGate>{(token) => <AdminForum token={token} />}</ForumGate>
    </div>
  );
}
