"use client";

import AlertMessage from "@/components/AlertMessage";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import PremiumNotice from "@/components/student/PremiumNotice";
import { useAuth } from "@/context/AuthContext";
import { showError, showSuccess } from "@/lib/alerts";
import { videoSource } from "@/lib/videoEmbed";
import { courseService } from "@/services/courses/courseService";
import { progressService } from "@/services/progress/progressService";
import { ApiError } from "@/services/http";
import type { CourseClass } from "@/types";

interface Result {
  key: string;
  lesson?: CourseClass;
  premiumLocked?: boolean;
  error?: string;
  completed?: boolean;
  completedAt?: string | null;
  progressError?: string;
}

const loadingText = (
  <p role="status" className="text-slate-500">
    Cargando clase...
  </p>
);

function Video({
  url,
  title,
}: {
  url: string;
  title: string;
}) {
  const video = videoSource(url);

  if (!video) {
    return (
      <p className="text-sm text-slate-500">
        El video de esta clase no está disponible.
      </p>
    );
  }

  if (video.type === "iframe") {
    return (
      <iframe
        src={video.src}
        title={title}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full rounded-xl border-0 bg-slate-900"
      />
    );
  }

  if (video.type === "file") {
    return (
      <video
        src={video.src}
        controls
        className="aspect-video w-full rounded-xl bg-slate-900"
      />
    );
  }

  return (
    <a
      href={video.src}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block text-sm font-semibold text-slate-900 underline"
    >
      Abrir el video de la clase
    </a>
  );
}

function Lesson() {
  const { token } = useAuth();

  const { lessonId } = useParams<{ lessonId: string }>();

  const searchParams = useSearchParams();
  const courseId = searchParams.get("curso");
  const moduleId = searchParams.get("modulo");

  const [result, setResult] = useState<Result | null>(null);
  const [retry, setRetry] = useState(0);
  const [pending, setPending] = useState(false);

  const key = `${lessonId}:${courseId}:${moduleId}:${retry}`;

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function load() {
      try {
        const lesson =
          await courseService.studentLesson(lessonId, token!);

        let completed: boolean | undefined;
        let completedAt: string | null | undefined;
        let progressError = "";

        try {
          if (moduleId) {
            const progress =
              await progressService.getModuleProgress(
                moduleId,
                token!
              );

            const item = progress.clases.find(
              (item) => item.lessonId === lessonId
            );

            completed = item?.completada;
            completedAt = item?.fechaCompletada;
          } else if (courseId) {
            const progress =
              await progressService.getCourseProgress(
                courseId,
                token!
              );

            const item = progress.modulos
              .flatMap((module) => module.clases)
              .find((item) => item.lessonId === lessonId);

            completed = item?.completada;
            completedAt = item?.fechaCompletada;
          }
        } catch {
          progressError =
            "No pudimos consultar el estado de finalización.";
        }

        if (!cancelled) {
          setResult({
            key,
            lesson,
            completed,
            completedAt,
            progressError,
          });
        }
      } catch (error) {
        if (cancelled) return;

        const premiumLocked =
          error instanceof ApiError &&
          error.status === 403 &&
          /premium/i.test(error.detail ?? "");

        setResult({
          key,
          premiumLocked,
          error:
            error instanceof Error
              ? error.message
              : "No pudimos cargar la clase.",
        });
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [token, lessonId, courseId, moduleId, key]);

  const current = result?.key === key ? result : null;
  const lesson = current?.lesson;

  async function markComplete() {
    if (!token || !lesson || pending || current?.completed) {
      return;
    }

    setPending(true);

    try {
      const completion =
        await progressService.completeLesson(
          lessonId,
          token
        );

      setResult((previous) =>
        previous?.key === key
          ? {
              ...previous,
              completed: completion.completada,
              completedAt: completion.fechaCompletada,
              progressError: "",
            }
          : previous
      );

      void showSuccess("¡Clase completada correctamente!");
    } catch (error) {
      void showError(
        error instanceof Error
          ? error.message
          : "No se pudo completar la clase."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <Link
        href={
          courseId
              ? `/dashboard/cursos?curso=${encodeURIComponent(courseId)}${current?.completed && moduleId ? `&progresoModulo=${encodeURIComponent(moduleId)}` : ""}`
            : "/dashboard/cursos"
        }
        className="inline-block text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        ← Volver a mis cursos
      </Link>

      {courseId && (
        <Link
          href={`/cursos/${encodeURIComponent(courseId)}/foro?leccion=${encodeURIComponent(lessonId)}`}
          className="ml-4 inline-block text-sm font-semibold text-slate-600 underline hover:text-slate-900"
        >
          Preguntar en el foro sobre esta clase
        </Link>
      )}

      {!current ? (
        loadingText
      ) : current.premiumLocked ? (
        <PremiumNotice />
      ) : !lesson ? (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          <AlertMessage title={current.error} />
          <p>{current.error}</p>

          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="cursor-pointer font-semibold underline"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <article className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="break-words text-2xl font-bold text-slate-900">
                {lesson.title}
              </h2>

              {current.completed && (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                  ✓ Completada
                </span>
              )}
            </div>

            {lesson.description && (
              <p className="mt-1 text-sm text-slate-500">
                {lesson.description}
              </p>
            )}
          </header>

          {lesson.videoUrl && (
            <Video
              url={lesson.videoUrl}
              title={lesson.title}
            />
          )}

          {lesson.content && (
            <p className="whitespace-pre-line break-words leading-7 text-slate-700">
              {lesson.content}
            </p>
          )}

          {!lesson.videoUrl && !lesson.content && (
            <p className="text-sm text-slate-500">
              Esta clase todavía no tiene contenido cargado.
            </p>
          )}

          <div className="space-y-3 border-t border-slate-200 pt-5">
            {current.progressError && (
              <>
                <AlertMessage icon="warning" title={current.progressError} />
                <p className="text-sm text-slate-600">{current.progressError}</p>
              </>
            )}

            {current.completed ? (
              <div className="space-y-1 border border-green-200 bg-green-50 p-4 text-green-800">
                <p className="font-semibold">
                  ✓ Ya completaste esta clase.
                </p>

                {current.completedAt && (
                  <p className="text-sm">
                    Completada el{" "}
                    {new Date(
                      current.completedAt
                    ).toLocaleString("es")}
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={pending}
                onClick={() => void markComplete()}
                className="w-full cursor-pointer bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending
                  ? "Guardando progreso..."
                  : "Marcar clase como completada"}
              </button>
            )}
          </div>
        </article>
      )}
    </section>
  );
}

export default function LessonPage() {
  return (
    <Suspense fallback={loadingText}>
      <Lesson />
    </Suspense>
  );
}
