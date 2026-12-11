
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { studentService } from "@/services/studentService";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import type { Enrollment } from "@/types";
import type { CourseEnrollment } from "@/types/enrollment";
import SummaryCards from "@/components/student/SummaryCards";

export default function DashboardPage() {
  const {
    user,
    token,
    isLoading: authLoading,
  } = useAuth();

  const [enrollments, setEnrollments] = useState<
    (Enrollment | CourseEnrollment)[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  const userId = user?.id;

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    setLoading(true);
    setError(null);
    setEnrollments([]);

    async function loadEnrollments() {
      try {
        if (!userId) {
          throw new Error(
            "Debes iniciar sesión para consultar tus datos."
          );
        }

        if (AUTH_MOCK) {
          const result =
            await studentService.getEnrollments(userId);

          if (!cancelled) {
            setEnrollments(result);
          }

          return;
        }

        if (!token) {
          throw new Error(
            "Tu sesión no está disponible. Inicia sesión nuevamente."
          );
        }

        const result: CourseEnrollment[] = [];
        let page = 1;
        let totalPages = 1;

        do {
          const response =
            await enrollmentService.getMyEnrollments(
              token,
              { page, limit: 10 }
            );

          if (cancelled) return;

          result.push(...response.data);

          totalPages = response.meta.totalPages;
          page += 1;
        } while (page <= totalPages);

        if (!cancelled) {
          setEnrollments(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar tus inscripciones."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadEnrollments();

    return () => {
      cancelled = true;
    };
  }, [userId, token, authLoading, retry]);

  if (authLoading) {
    return (
      <p className="text-slate-500">
        Cargando tus datos...
      </p>
    );
  }

  if (!user) return null;

  const initials = `${user.name[0] ?? ""}${
    user.lastName?.[0] ?? ""
  }`.toUpperCase();

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xl font-bold text-white">
            {initials}
          </div>

          <div className="min-w-0">
            <p className="text-lg font-semibold">
              {user.name} {user.lastName}
            </p>

            <p className="break-words text-sm text-slate-500">
              {user.email}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Resumen de mis cursos
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Consulta el estado de tus inscripciones y
            tus resultados académicos.
          </p>
        </div>

        {loading ? (
          <p className="border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Cargando tus estadísticas...
          </p>
        ) : error ? (
          <div
            role="alert"
            className="space-y-3 border border-red-200 bg-red-50 p-5"
          >
            <h3 className="font-semibold text-red-800">
              No se pudieron cargar tus estadísticas
            </h3>

            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <SummaryCards enrollments={enrollments} />
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard/cursos"
          className="inline-block bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Ver mis cursos
        </Link>

        <Link
          href="/cursos"
          className="inline-block border border-slate-900 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
        >
          Explorar cursos
        </Link>
      </div>
    </div>
  );
}
