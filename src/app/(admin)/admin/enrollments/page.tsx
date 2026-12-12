
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import { courseService } from "@/services/courses/courseService";
import type { Course } from "@/types";
import type {
  CourseEnrollment,
  ApiEnrollmentStatus,
} from "@/types/enrollment";

const statusLabels: Record<ApiEnrollmentStatus, string> = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada",
  canceled: "Cancelada",
};

const statusColors: Record<ApiEnrollmentStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  canceled: "bg-slate-200 text-slate-700",
};

const academicLabels = {
  in_progress: "En curso",
  approved: "Aprobado",
  failed: "No aprobado",
};

export default function EnrollmentsPage() {
  const { token, isLoading: authLoading } = useAuth();

  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const [status, setStatus] = useState<ApiEnrollmentStatus | "">("");
  const [courseId, setCourseId] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coursesError, setCoursesError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (authLoading || AUTH_MOCK || !token) return;

    let cancelled = false;

    setCoursesError("");

    courseService
      .listAdmin(token)
      .then((result) => {
        if (!cancelled) setCourses(result);
      })
      .catch(() => {
        if (!cancelled) {
          setCoursesError("No se pudieron cargar los filtros de cursos.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, token, retry]);

  useEffect(() => {
    if (authLoading) return;

    if (AUTH_MOCK || !token) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError("");
    setEnrollments([]);

    enrollmentService
      .getAll(token, {
        page,
        limit: 10,
        status: status || undefined,
        courseId: courseId || undefined,
      })
      .then((response) => {
        if (cancelled) return;

        setEnrollments(response.data);
        setTotal(response.meta.total);
        setTotalPages(Math.max(1, response.meta.totalPages));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar las inscripciones."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, token, page, status, courseId, retry]);

  function resetFilters() {
    setStatus("");
    setCourseId("");
    setPage(1);
  }

  return (
    <div className="space-y-6 bg-slate-100 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Gestión de inscripciones
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Consulta las inscripciones y los estados académicos
          de los estudiantes.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-800">
          Filtrar inscripciones
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="enrollment-course"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Curso
            </label>

            <select
              id="enrollment-course"
              value={courseId}
              onChange={(event) => {
                setCourseId(event.target.value);
                setPage(1);
              }}
              className="w-full border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Todos los cursos</option>

              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="enrollment-status"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Estado de inscripción
            </label>

            <select
              id="enrollment-status"
              value={status}
              onChange={(event) => {
                setStatus(
                  event.target.value as ApiEnrollmentStatus | ""
                );
                setPage(1);
              }}
              className="w-full border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="approved">Aprobada</option>
              <option value="rejected">Rechazada</option>
              <option value="canceled">Cancelada</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="w-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Limpiar filtros
            </button>
          </div>
        </div>

        {coursesError && (
          <p className="text-sm text-red-600">
            {coursesError}
          </p>
        )}
      </section>

      {AUTH_MOCK ? (
        <div className="border border-slate-200 bg-white p-6 text-sm text-slate-500">
          La gestión de inscripciones requiere conexión con la API.
        </div>
      ) : authLoading || loading ? (
        <div className="border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          Cargando inscripciones...
        </div>
      ) : !token ? (
        <div className="border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Inicia sesión para consultar las inscripciones.
        </div>
      ) : error ? (
        <div
          role="alert"
          className="space-y-3 border border-red-200 bg-red-50 p-5"
        >
          <h2 className="font-semibold text-red-800">
            No se pudieron cargar las inscripciones
          </h2>

          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <section className="space-y-4">
          <p className="text-sm text-slate-600">
            Inscripciones encontradas:{" "}
            <strong>{total}</strong>
          </p>

          {enrollments.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="font-semibold text-slate-700">
                No se encontraron inscripciones
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Prueba cambiando los filtros seleccionados.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-4 py-3">Estudiante</th>
                    <th className="px-4 py-3">Curso</th>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Inscripción</th>
                    <th className="px-4 py-3">Estado académico</th>
                    <th className="px-4 py-3">Módulos autorizados</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {enrollments.map((enrollment) => {
                    const approvedModules =
                      enrollment.moduleAccesses.filter(
                        (module) => module.status === "approved"
                      ).length;

                    return (
                      <tr
                        key={enrollment.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-800">
                            {enrollment.user
                              ? `${enrollment.user.name} ${enrollment.user.lastName ?? ""}`
                              : "Estudiante no informado"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {enrollment.user?.email}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-slate-700">
                          {enrollment.course?.titulo ??
                            "Curso no informado"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                          {new Date(
                            enrollment.enrolledAt
                          ).toLocaleDateString("es-EC")}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusColors[enrollment.status]}`}
                          >
                            {statusLabels[enrollment.status]}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-slate-700">
                          {academicLabels[enrollment.courseStatus]}
                        </td>

                        <td className="px-4 py-4 text-slate-700">
                          {approvedModules} de{" "}
                          {enrollment.moduleAccesses.length}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              className="border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Anterior
            </button>

            <p className="text-sm text-slate-600">
              Página {page} de {totalPages}
            </p>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((value) => value + 1)}
              className="border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
