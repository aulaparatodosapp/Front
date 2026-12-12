"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import PremiumNotice from "@/components/student/PremiumNotice";
import { useAuth } from "@/context/AuthContext";
import { videoSource } from "@/lib/videoEmbed";
import { courseService } from "@/services/courses/courseService";
import { ApiError } from "@/services/http";
import type { CourseClass } from "@/types";

interface Result {
  /** Clase y reintento a los que corresponde */
  key: string;
  lesson?: CourseClass;
  premiumLocked?: boolean;
  error?: string;
}

const loadingText = <p role="status" className="text-slate-500">Cargando clase...</p>;

function Video({ url, title }: { url: string; title: string }) {
  const video = videoSource(url);
  if (!video) return <p className="text-sm text-slate-500">El video de esta clase no está disponible.</p>;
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
    return <video src={video.src} controls className="aspect-video w-full rounded-xl bg-slate-900" />;
  }
  return (
    <a href={video.src} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold text-slate-900 underline">
      Abrir el video de la clase
    </a>
  );
}

function Lesson() {
  const { token } = useAuth();
  const { lessonId } = useParams<{ lessonId: string }>();
  const courseId = useSearchParams().get("curso");
  const [result, setResult] = useState<Result | null>(null);
  const [retry, setRetry] = useState(0);
  const key = `${lessonId}:${retry}`;

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    courseService
      .studentLesson(lessonId, token)
      .then((lesson) => {
        if (!cancelled) setResult({ key, lesson });
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        // El 403 también llega por módulo sin autorizar: el texto del backend los distingue
        const premiumLocked = e instanceof ApiError && e.status === 403 && /premium/i.test(e.detail ?? "");
        setResult({ key, premiumLocked, error: e instanceof Error ? e.message : "No pudimos cargar la clase." });
      });
    return () => {
      cancelled = true;
    };
  }, [token, lessonId, key]);

  const current = result?.key === key ? result : null;
  const lesson = current?.lesson;

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <Link
        href={courseId ? `/dashboard/cursos?curso=${encodeURIComponent(courseId)}` : "/dashboard/cursos"}
        className="inline-block text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        ← Volver a mis cursos
      </Link>

      {!current ? (
        loadingText
      ) : current.premiumLocked ? (
        <PremiumNotice />
      ) : !lesson ? (
        <div role="alert" className="space-y-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <p>{current.error}</p>
          <button type="button" onClick={() => setRetry((v) => v + 1)} className="cursor-pointer font-semibold underline">
            Reintentar
          </button>
        </div>
      ) : (
        <article className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <header>
            <h2 className="break-words text-2xl font-bold text-slate-900">{lesson.title}</h2>
            {lesson.description && <p className="mt-1 text-sm text-slate-500">{lesson.description}</p>}
          </header>

          {lesson.videoUrl && <Video url={lesson.videoUrl} title={lesson.title} />}

          {lesson.content && <p className="whitespace-pre-line break-words leading-7 text-slate-700">{lesson.content}</p>}

          {!lesson.videoUrl && !lesson.content && (
            <p className="text-sm text-slate-500">Esta clase todavía no tiene contenido cargado.</p>
          )}
        </article>
      )}
    </section>
  );
}

export default function LessonPage() {
  // useSearchParams requiere un límite de Suspense
  return (
    <Suspense fallback={loadingText}>
      <Lesson />
    </Suspense>
  );
}
