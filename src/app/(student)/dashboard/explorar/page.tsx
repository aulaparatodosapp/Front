"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { courseService } from "@/services/courses/courseService";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import type { Course } from "@/types";
import type { CourseEnrollment } from "@/types/enrollment";
import CatalogCourseCard from "@/components/student/CatalogCourseCard";

export default function ExplorePage() {
  const { user, token, isLoading: authLoading } = useAuth();
  const { notify } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [loadedRequest, setLoadedRequest] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const userId = user?.id;
  const requestKey = `${userId ?? ""}:${token ?? ""}`;
  const loading = authLoading || loadedRequest !== requestKey;

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    if (!userId || !token) {
      void Promise.resolve().then(() => {
        if (cancelled) return;
        setLoadError("Iniciá sesión para consultar e inscribirte en los cursos.");
        setLoadedRequest(requestKey);
      });
      return () => {
        cancelled = true;
      };
    }

    async function load() {
      const [catalog, firstPage] = await Promise.all([
        courseService.listPublic(),
        enrollmentService.getMyEnrollments(token!, { page: 1, limit: 50 }),
      ]);

      const allEnrollments = [...firstPage.data];
      for (let page = 2; page <= firstPage.meta.totalPages; page += 1) {
        const response = await enrollmentService.getMyEnrollments(token!, {
          page,
          limit: 50,
        });
        allEnrollments.push(...response.data);
      }

      if (!cancelled) {
        setCourses(catalog);
        setEnrollments(allEnrollments);
        setLoadError("");
        setLoadedRequest(requestKey);
      }
    }

    void load().catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "No se pudieron cargar los cursos y tus inscripciones."
          );
          setLoadedRequest(requestKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, userId, token, requestKey]);

  const enroll = async (course: Course) => {
    if (!user || !token || enrollingId) return;

    setMessage(null);
    setEnrollingId(course.id);
    try {
      const enrollment = await enrollmentService.create(
        { courseId: course.id },
        token
      );
      setEnrollments((current) => [
        ...current.filter((item) => item.id !== enrollment.id),
        enrollment,
      ]);

      // El Backend controla los cupos; vuelve a consultar el catálogo para reflejar el resultado.
      try {
        setCourses(await courseService.listPublic());
      } catch {
        notify("La inscripción se registró, pero no pudimos actualizar los cupos.", "info");
      }

      const text = `¡Solicitud enviada! Tu inscripción en «${course.nombre}» está pendiente de aprobación.`;
      setMessage({ type: "success", text });
      notify(text, "success");
    } catch (error) {
      const text = error instanceof Error
        ? error.message
        : "No se pudo completar la inscripción.";
      setMessage({ type: "error", text });
      notify(text, "error");
    } finally {
      setEnrollingId(null);
    }
  };

  if (authLoading || loading) {
    return <p className="text-slate-500">Cargando cursos e inscripciones...</p>;
  }

  if (!user) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">Explorar e inscribirse</h2>

      {loadError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      )}

      {message && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {!loadError && enrollments.length === 0 && courses.length > 0 && (
        <p className="rounded-lg border border-blue-100 bg-white px-4 py-3 text-sm text-slate-600">
          Todavía no tenés inscripciones. Podés solicitar una desde los cursos disponibles.
        </p>
      )}

      {courses.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          No hay cursos disponibles para mostrar.
        </p>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-2">
          {courses.map((course) => (
            <CatalogCourseCard
              key={course.id}
              course={course}
              enrolled={enrollments.some(
                (item) =>
                  item.courseId === course.id &&
                  !(item.status === "canceled" && item.canceledBy === user.id)
              )}
              loading={enrollingId === course.id}
              onEnroll={() => void enroll(course)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
