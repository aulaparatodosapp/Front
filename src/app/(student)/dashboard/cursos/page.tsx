"use client";

import AlertMessage from "@/components/AlertMessage";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { studentService } from "@/services/studentService";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import { obtenerImagenCurso } from "@/lib/courseImage";
import type { Course, Enrollment, CourseLevel } from "@/types";
import type { CourseEnrollment } from "@/types/enrollment";
import EnrolledCourseCard from "@/components/student/EnrolledCourseCard";
import LessonList from "@/components/student/LessonList";
import ModuleLessons from "@/components/student/ModuleLessons";

interface EnrolledCourse {
  course: Course;
  enrollment: Enrollment | CourseEnrollment;
}

const levels: Record<string, CourseLevel> = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

function mapEnrollmentCourse(
  enrollment: CourseEnrollment
): Course {
  const course = enrollment.course;

  if (!course || !levels[course.nivel]) {
    throw new Error(
      "No se pudo obtener la información del curso inscrito."
    );
  }

  return {
    id: course.id,
    nombre: course.titulo,
    descripcion: course.descripcion,
    descripcionDetallada: course.descripcionDetallada,
    nivel: levels[course.nivel],
    imagen: obtenerImagenCurso(
      course.titulo,
      course.imagenUrl
    ),
    isActive: course.activo,
    duracionHoras: course.duracionHoras,
    modalidad: course.modalidad,
    cuposDisponibles: course.cuposDisponibles,
    availableSlots: course.cuposDisponibles,
  };
}

export default function MyCoursesPage() {
  const {
    user,
    token,
    isLoading: authLoading,
  } = useAuth();

  const [retry, setRetry] = useState(0);
  const userId = user?.id;

  const request = useMemo(
    () => ({ userId, token, authLoading, retry }),
    [userId, token, authLoading, retry]
  );

  const [result, setResult] = useState<{
    request: typeof request;
    items: EnrolledCourse[];
    error: string | null;
  } | null>(null);

  const [opened, setOpened] = useState<{
    request: typeof request;
    item: EnrolledCourse;
  } | null>(null);
  const [refreshModuleId, setRefreshModuleId] = useState<string | null>(null);

  const current = result?.request === request ? result : null;
  const enrolledCourses = current?.items ?? [];
  const loading = !current;
  const error = current?.error ?? null;

  const openCourse =
    opened?.request === request ? opened.item : null;

  function setOpenCourse(item: EnrolledCourse | null) {
    setOpened(item ? { request, item } : null);
  }

  useEffect(() => {
    const { userId, token, authLoading } = request;

    if (authLoading) return;

    let cancelled = false;

    async function loadEnrollments(): Promise<EnrolledCourse[]> {
      if (!userId) {
        throw new Error(
          "Debes iniciar sesión para consultar tus cursos."
        );
      }

      if (AUTH_MOCK) {
        const [courses, enrollments] = await Promise.all([
          studentService.getCourses(),
          studentService.getEnrollments(userId),
        ]);

        const items: EnrolledCourse[] = [];

        for (const enrollment of enrollments) {
          const course = courses.find(
            (c) => c.id === enrollment.courseId
          );

          if (course) {
            items.push({ course, enrollment });
          }
        }

        return items;
      }

      if (!token) {
        throw new Error(
          "Tu sesión no está disponible. Inicia sesión nuevamente."
        );
      }

      const items: EnrolledCourse[] = [];
      let page = 1;
      let totalPages = 1;

      do {
        const response =
          await enrollmentService.getMyEnrollments(
            token,
            { page, limit: 10 }
          );

        if (cancelled) return [];

        for (const enrollment of response.data) {
          items.push({
            enrollment,
            course: mapEnrollmentCourse(enrollment),
          });
        }

        totalPages = response.meta.totalPages;
        page += 1;
      } while (page <= totalPages);

      return items;
    }

    void loadEnrollments()
      .then((items) => {
        if (cancelled) return;

        setResult({
          request,
          items,
          error: null,
        });

        if (!AUTH_MOCK) {
          const courseId = new URLSearchParams(
            window.location.search
          ).get("curso");
          const moduleId = new URLSearchParams(
            window.location.search
          ).get("progresoModulo");

          const item = items.find(
            (entry) => entry.course.id === courseId
          );

          setOpened(item ? { request, item } : null);
          setRefreshModuleId(item ? moduleId : null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResult({
            request,
            items: [],
            error:
              err instanceof Error
                ? err.message
                : "No se pudieron cargar tus inscripciones.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [request]);

  const pendingCount = enrolledCourses.filter(
    ({ enrollment }) =>
      enrollment.status === "pending" ||
      enrollment.status === "Pendiente"
  ).length;

  const approvedCount = enrolledCourses.filter(
    ({ enrollment }) =>
      enrollment.status === "approved" ||
      enrollment.status === "Activa" ||
      enrollment.status === "En curso" ||
      enrollment.status === "Completada"
  ).length;

  return (
    <>
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Mis cursos
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Consulta tus inscripciones y accede a tus cursos.
            </p>
          </div>

          <Link
            href="/cursos"
            className="bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Explorar cursos
          </Link>
        </div>

        {loading || authLoading ? (
          <p className="border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Cargando tus inscripciones...
          </p>
        ) : error ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <AlertMessage title="No se pudieron cargar tus cursos" text={error} />
            <h3 className="font-semibold text-slate-800">
              No se pudieron cargar tus cursos
            </h3>

            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">
                  Total de inscripciones
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {enrolledCourses.length}
                </p>
              </div>

              <div className="border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm text-amber-800">
                  Pendientes
                </p>

                <p className="mt-1 text-2xl font-bold text-amber-800">
                  {pendingCount}
                </p>
              </div>

              <div className="border border-green-200 bg-green-50 p-4">
                <p className="text-sm text-green-800">
                  Aprobadas
                </p>

                <p className="mt-1 text-2xl font-bold text-green-800">
                  {approvedCount}
                </p>
              </div>
            </div>

            {enrolledCourses.length === 0 ? (
              <div className="space-y-4 border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="text-slate-500">
                  Todavía no estás inscripto en ningún curso.
                </p>

                <Link
                  href="/cursos"
                  className="inline-block bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Ver cursos disponibles
                </Link>
              </div>
            ) : (
              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                {enrolledCourses.map((item) => (
                  <EnrolledCourseCard
                    key={item.enrollment.id}
                    course={item.course}
                    enrollment={item.enrollment}
                    onOpen={() => setOpenCourse(item)}
                    onCancelled={() => setRetry((value) => value + 1)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {openCourse &&
        ("moduleAccesses" in openCourse.enrollment ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modules-title"
          >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="modules-title"
                    className="text-lg font-bold text-slate-900"
                  >
                    {openCourse.course.nombre}
                  </h2>

                  <p className="text-sm text-slate-500">
                    Módulos de tu inscripción
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOpenCourse(null);
                    setRefreshModuleId(null);

                    window.history.replaceState(
                      null,
                      "",
                      "/dashboard/cursos"
                    );
                  }}
                  aria-label="Cerrar"
                  className="text-2xl text-slate-500 hover:text-slate-900"
                >
                  ×
                </button>
              </div>

              <div className="space-y-3">
                {[...openCourse.enrollment.moduleAccesses]
                  .sort(
                    (a, b) =>
                      (a.module?.orden ?? 0) -
                      (b.module?.orden ?? 0)
                  )
                  .map((access) => (
                    <div
                      key={access.id}
                      className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 p-4"
                    >
                      <h3 className="font-semibold text-slate-900">
                        {access.module?.titulo ?? "Módulo"}
                      </h3>

                      <span
                        className={`px-3 py-1 text-xs font-semibold ${
                          access.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : access.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {access.status === "approved"
                          ? "Autorizado"
                          : access.status === "rejected"
                            ? "Rechazado"
                            : "Pendiente"}
                      </span>

                      {openCourse.enrollment.status === "approved" &&
                        access.status === "approved" && (
                          <ModuleLessons
                            moduleId={access.moduleId}
                            courseId={openCourse.course.id}
                            refreshOnMount={refreshModuleId === access.moduleId}
                          />
                        )}
                    </div>
                  ))}

                {openCourse.enrollment.moduleAccesses.length === 0 && (
                  <p className="p-4 text-center text-sm text-slate-500">
                    No hay módulos asociados a esta inscripción.
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <LessonList
            course={openCourse.course}
            onClose={() => setOpenCourse(null)}
          />
        ))}
    </>
  );
}
