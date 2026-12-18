"use client";

import AlertMessage from "@/components/AlertMessage";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { courseService } from "@/services/courses/courseService";
import { evaluationService } from "@/services/evaluations/evaluationService";
import { progressService } from "@/services/progress/progressService";

import type { CourseClass } from "@/types";
import type { Evaluation } from "@/types/evaluation";
import type { ModuleProgress } from "@/types/progress";

interface Props {
  moduleId: string;
  courseId: string;
  refreshOnMount?: boolean;
}

export default function ModuleLessons({
  moduleId,
  courseId,
  refreshOnMount = false,
}: Props) {
  const { token } = useAuth();

  const [open, setOpen] = useState(refreshOnMount);
  const [lessons, setLessons] = useState<CourseClass[] | null>(null);
  const [error, setError] = useState("");

  const [progress, setProgress] =
    useState<ModuleProgress | null>(null);

  const [progressError, setProgressError] = useState("");

  const [evaluationsOpen, setEvaluationsOpen] = useState(refreshOnMount);
  const [evaluations, setEvaluations] =
    useState<Evaluation[] | null>(null);

  const [evaluationsError, setEvaluationsError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;

    setError("");
    setLessons(null);
    setProgress(null);
    setProgressError("");

    const [lessonsResult, progressResult] =
      await Promise.allSettled([
        courseService.studentLessons(moduleId, token),
        progressService.getModuleProgress(moduleId, token),
      ]);

    if (lessonsResult.status === "fulfilled") {
      setLessons(lessonsResult.value);
    } else {
      setError(
        lessonsResult.reason instanceof Error
          ? lessonsResult.reason.message
          : "No pudimos cargar las clases."
      );
    }

    if (progressResult.status === "fulfilled") {
      setProgress(progressResult.value);
    } else {
      setProgressError(
        "No se pudo consultar el progreso del módulo."
      );
    }
  }, [moduleId, token]);

  const loadEvaluations = useCallback(async () => {
    if (!token) return;

    setEvaluationsError("");
    setEvaluations(null);

    try {
      setEvaluations(
        await evaluationService.listStudent(moduleId, token)
      );
    } catch (error) {
      setEvaluationsError(
        error instanceof Error
          ? error.message
          : "No pudimos cargar las evaluaciones."
      );
    }
  }, [moduleId, token]);

  function toggle() {
    setOpen(!open);

    if (!open) void load();
  }

  function toggleEvaluations() {
    setEvaluationsOpen(!evaluationsOpen);

    if (!evaluationsOpen) void loadEvaluations();
  }

  useEffect(() => {
    if (!refreshOnMount) return;
    const refreshTimer = window.setTimeout(() => {
      void load();
      void loadEvaluations();
    }, 0);
    return () => window.clearTimeout(refreshTimer);
  }, [load, loadEvaluations, refreshOnMount]);

  return (
    <div className="w-full space-y-4">
      <div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className="cursor-pointer text-sm font-semibold text-slate-900 hover:underline"
        >
          {open ? "Ocultar clases" : "Ver clases"}
        </button>

        {open && (
          <div className="mt-3 space-y-3">
            {progress && (
              <div className="space-y-2 border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Progreso del módulo</span>
                  <span>{progress.porcentajeProgreso}%</span>
                </div>

                <progress
                  max={100}
                  value={progress.porcentajeProgreso}
                  aria-label="Progreso del módulo"
                  className="h-2 w-full accent-green-600"
                />

                <p className="text-xs text-slate-500">
                  {progress.clasesCompletadas} de{" "}
                  {progress.clasesAccesibles} clases accesibles
                  completadas
                </p>
              </div>
            )}

            {progressError && (
              <p className="text-xs text-amber-700">
                {progressError}
              </p>
            )}

            {error ? (
              <div className="text-sm text-slate-600">
                <AlertMessage title={error} />
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => void load()}
                  className="cursor-pointer font-semibold underline"
                >
                  Reintentar
                </button>
              </div>
            ) : !lessons ? (
              <p role="status" className="text-sm text-slate-500">
                Cargando clases...
              </p>
            ) : lessons.length === 0 ? (
              <p className="text-sm text-slate-500">
                Este módulo todavía no tiene clases.
              </p>
            ) : (
              <ul className="space-y-2">
                {lessons.map((lesson) => {
                  const lessonProgress = progress?.clases.find(
                    (item) => item.lessonId === lesson.id
                  );

                  return (
                    <li
                      key={lesson.id}
                      className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 bg-slate-50 p-3"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-medium text-slate-900">
                          {lesson.bloqueada && (
                            <span aria-hidden="true">🔒 </span>
                          )}

                          {lesson.title}
                        </span>

                        {lesson.description && (
                          <span className="mt-1 block text-xs text-slate-500">
                            {lesson.description}
                          </span>
                        )}
                      </span>

                      {lessonProgress?.completada && (
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                          ✓ Completada
                        </span>
                      )}

                      {lessonProgress &&
                        !lessonProgress.completada &&
                        !lesson.bloqueada && (
                          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                            Pendiente
                          </span>
                        )}

                      {lesson.esPremium && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Premium
                        </span>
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
                          href={`/dashboard/clases/${lesson.id}?curso=${encodeURIComponent(courseId)}&modulo=${encodeURIComponent(moduleId)}`}
                          aria-label={`Ver clase ${lesson.title}`}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
                        >
                          {lessonProgress?.completada
                            ? "Volver a ver"
                            : "Ver clase"}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 pt-3">
        <button
          type="button"
          onClick={toggleEvaluations}
          aria-expanded={evaluationsOpen}
          className="cursor-pointer text-sm font-semibold text-slate-900 hover:underline"
        >
          {evaluationsOpen
            ? "Ocultar evaluaciones"
            : "Ver evaluaciones"}
        </button>

        {evaluationsOpen && (
          <div className="mt-3 space-y-3">
            {evaluationsError ? (
              <div className="text-sm text-slate-600">
                <AlertMessage title={evaluationsError} />
                <p>{evaluationsError}</p>

                <button
                  type="button"
                  onClick={() => void loadEvaluations()}
                  className="font-semibold underline"
                >
                  Reintentar
                </button>
              </div>
            ) : !evaluations ? (
              <p role="status" className="text-sm text-slate-500">
                Cargando evaluaciones...
              </p>
            ) : evaluations.length === 0 ? (
              <p className="text-sm text-slate-500">
                Este módulo todavía no tiene evaluaciones publicadas.
              </p>
            ) : (
              evaluations.map((evaluation) => (
                <article
                  key={evaluation.id}
                  className="border border-slate-200 bg-slate-50 p-4"
                >
                  <h4 className="font-semibold text-slate-900">
                    {evaluation.titulo}
                  </h4>

                  {evaluation.descripcion && (
                    <p className="mt-2 text-sm text-slate-600">
                      {evaluation.descripcion}
                    </p>
                  )}

                  <div className="mt-3 space-y-1 text-sm text-slate-600">
                    <p>
                      Preguntas: {evaluation.cantidadPreguntas}
                    </p>

                    <p>
                      Duración: {evaluation.duracionMinutos} minutos
                    </p>

                    <p>
                      Intentos permitidos: {evaluation.intentosMaximos}
                    </p>

                    <p>
                      Aprobación: {evaluation.porcentajeAprobacion}%
                    </p>
                  </div>

                  {evaluation.progresoModulo?.habilitada ? (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-semibold text-green-800" role="status">
                        Disponible: completaste las {evaluation.progresoModulo.clasesRequeridas} clases requeridas.
                      </p>
                      <Link
                        href={`/dashboard/evaluaciones/${evaluation.id}?curso=${encodeURIComponent(courseId)}`}
                        className="inline-block bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                      >
                        Ver evaluación
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-1 text-sm text-amber-800" role="status">
                      <p className="font-semibold">Evaluación bloqueada por progreso.</p>
                      <p>
                        {evaluation.progresoModulo
                          ? evaluation.progresoModulo.clasesRequeridas === 0
                            ? "Este módulo no tiene clases accesibles requeridas para habilitar la evaluación."
                            : `Completaste ${evaluation.progresoModulo.clasesCompletadas} de ${evaluation.progresoModulo.clasesRequeridas} clases requeridas; quedan ${evaluation.progresoModulo.clasesPendientes} pendientes.`
                          : "No se pudo confirmar el progreso requerido."}
                      </p>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
