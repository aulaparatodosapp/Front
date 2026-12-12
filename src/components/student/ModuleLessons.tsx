"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { courseService } from "@/services/courses/courseService";
import type { CourseClass } from "@/types";

interface Props {
  moduleId: string;
  courseId: string;
}

/** Clases de un módulo autorizado; se piden al desplegarlo. */
export default function ModuleLessons({ moduleId, courseId }: Props) {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [lessons, setLessons] = useState<CourseClass[] | null>(null);
  const [error, setError] = useState("");

  async function load() {
    if (!token) return;
    setError("");
    try {
      setLessons(await courseService.studentLessons(moduleId, token));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pudimos cargar las clases.");
    }
  }

  function toggle() {
    setOpen(!open);
    // Se vuelve a pedir en cada apertura: el acceso premium puede haber cambiado
    if (!open) void load();
  }

  return (
    <div className="w-full">
      <button type="button" onClick={toggle} aria-expanded={open} className="cursor-pointer text-sm font-semibold text-slate-900 hover:underline">
        {open ? "Ocultar clases" : "Ver clases"}
      </button>

      {open && (
        <div className="mt-3 space-y-2">
          {error ? (
            <div role="alert" className="text-sm text-red-700">
              <p>{error}</p>
              <button type="button" onClick={() => void load()} className="cursor-pointer font-semibold underline">
                Reintentar
              </button>
            </div>
          ) : !lessons ? (
            <p role="status" className="text-sm text-slate-500">Cargando clases...</p>
          ) : lessons.length === 0 ? (
            <p className="text-sm text-slate-500">Este módulo todavía no tiene clases.</p>
          ) : (
            <ul className="space-y-2">
              {lessons.map((lesson) => (
                <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 bg-slate-50 p-3">
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-medium text-slate-900">
                      {lesson.bloqueada && <span aria-hidden="true">🔒 </span>}
                      {lesson.title}
                    </span>
                    {lesson.description && <span className="mt-1 block text-xs text-slate-500">{lesson.description}</span>}
                  </span>

                  {lesson.esPremium && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Premium</span>
                  )}

                  {lesson.bloqueada ? (
                    <Link
                      href="/dashboard/donaciones"
                      aria-label={`Donar para desbloquear ${lesson.title}`}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                    >
                      Donar para desbloquear
                    </Link>
                  ) : (
                    <Link
                      href={`/dashboard/clases/${lesson.id}?curso=${courseId}`}
                      aria-label={`Ver clase ${lesson.title}`}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
                    >
                      Ver clase
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
