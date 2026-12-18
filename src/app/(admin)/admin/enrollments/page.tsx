"use client";

import AlertMessage from "@/components/AlertMessage";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { showConfirm, showError, showSuccess } from "@/lib/alerts";
import { AUTH_MOCK } from "@/config/api";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import { courseService } from "@/services/courses/courseService";
import AcademicActions from "@/components/admin/AcademicActions";
import type { Course } from "@/types";
import type {
  CourseEnrollment,
  ApiEnrollmentStatus,
  ModuleAccessStatus,
  UpdateCourseStatusPayload,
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

const moduleLabels: Record<ModuleAccessStatus, string> = {
  pending: "Pendiente",
  approved: "Autorizado",
  rejected: "Sin acceso",
};

interface StatusAction {
  label: string;
  status: ApiEnrollmentStatus;
  style: string;
  confirmation?: { title: string; confirmText: string };
}

const approveStyle = "bg-green-700 text-white hover:bg-green-800";
const dangerStyle = "border border-red-300 text-red-700 hover:bg-red-50";

const statusActions: Record<ApiEnrollmentStatus, StatusAction[]> = {
  pending: [
    {
      label: "Aprobar",
      status: "approved",
      style: approveStyle,
    },
    {
      label: "Rechazar",
      status: "rejected",
      style: dangerStyle,
      confirmation: {
        title: "¿Rechazar esta solicitud de inscripción? Se liberará el cupo.",
        confirmText: "Sí, rechazar",
      },
    },
  ],
  approved: [
    {
      label: "Cancelar",
      status: "canceled",
      style: dangerStyle,
      confirmation: {
        title: "¿Cancelar esta inscripción? El estudiante perderá el acceso y se liberará el cupo.",
        confirmText: "Sí, cancelar",
      },
    },
  ],
  rejected: [
    {
      label: "Reactivar",
      status: "approved",
      style: approveStyle,
    },
  ],
  canceled: [
    {
      label: "Reactivar",
      status: "approved",
      style: approveStyle,
    },
  ],
};

const actionStyle =
  "rounded px-3 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

const academicLabels = {
  in_progress: "En curso",
  approved: "Aprobado",
  failed: "No aprobado",
};

export default function EnrollmentsPage() {
  const { token, isLoading: authLoading } = useAuth();

  const [status, setStatus] = useState<ApiEnrollmentStatus | "">("");
  const [courseId, setCourseId] = useState("");
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const coursesRequest = useMemo(
    () => ({ token, authLoading, retry }),
    [token, authLoading, retry]
  );

  const enrollmentsRequest = useMemo(
    () => ({ token, authLoading, page, status, courseId, retry }),
    [token, authLoading, page, status, courseId, retry]
  );

  const [coursesResult, setCoursesResult] = useState<{
    request: typeof coursesRequest;
    courses: Course[];
    error: string;
  } | null>(null);

  const [enrollmentsResult, setEnrollmentsResult] = useState<{
    request: typeof enrollmentsRequest;
    enrollments: CourseEnrollment[];
    total: number;
    totalPages: number;
    error: string;
  } | null>(null);

  const currentCourses =
    coursesResult?.request === coursesRequest
      ? coursesResult
      : null;

  const currentEnrollments =
    enrollmentsResult?.request === enrollmentsRequest
      ? enrollmentsResult
      : null;

  const courses = currentCourses?.courses ?? [];
  const coursesError = currentCourses?.error ?? "";
  const enrollments = currentEnrollments?.enrollments ?? [];
  const total = currentEnrollments?.total ?? 0;
  const totalPages = currentEnrollments?.totalPages ?? 1;
  const error = currentEnrollments?.error ?? "";
  const loading = !AUTH_MOCK && !!token && !currentEnrollments;

  useEffect(() => {
    const { authLoading, token } = coursesRequest;

    if (authLoading || AUTH_MOCK || !token) return;

    let cancelled = false;

    courseService
      .listAdmin(token)
      .then((result) => {
        if (!cancelled) {
          setCoursesResult({
            request: coursesRequest,
            courses: result,
            error: "",
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCoursesResult({
            request: coursesRequest,
            courses: [],
            error: "No se pudieron cargar los filtros de cursos.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [coursesRequest]);

  useEffect(() => {
    const { authLoading, token, page, status, courseId } =
      enrollmentsRequest;

    if (authLoading || AUTH_MOCK || !token) return;

    let cancelled = false;

    enrollmentService
      .getAll(token, {
        page,
        limit: 10,
        status: status || undefined,
        courseId: courseId || undefined,
      })
      .then((response) => {
        if (!cancelled) {
          setEnrollmentsResult({
            request: enrollmentsRequest,
            enrollments: response.data,
            total: response.meta.total,
            totalPages: Math.max(1, response.meta.totalPages),
            error: "",
          });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setEnrollmentsResult({
            request: enrollmentsRequest,
            enrollments: [],
            total: 0,
            totalPages: 1,
            error:
              err instanceof Error
                ? err.message
                : "No se pudieron cargar las inscripciones.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [enrollmentsRequest]);

  function applyUpdate(updated: CourseEnrollment) {
    setEnrollmentsResult((previous) => {
      if (previous?.request !== enrollmentsRequest) return previous;

      return {
        ...previous,
        enrollments: previous.enrollments.map((item) => {
          if (item.id === updated.id) return updated;

          return item.courseId === updated.courseId
            ? { ...item, course: updated.course }
            : item;
        }),
      };
    });
  }

  async function save(
    request: () => Promise<CourseEnrollment>,
    success: string
  ) {
    setSaving(true);

    try {
      applyUpdate(await request());
      await showSuccess(success);
    } catch (err) {
      await showError(
        "No se pudo guardar el cambio",
        err instanceof Error ? err.message : "Intentá nuevamente más tarde.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id: string, action: StatusAction) {
    if (!token) return;
    if (action.confirmation && !(await showConfirm(action.confirmation))) return;

    await save(
      () =>
        enrollmentService.updateStatus(
          id,
          { status: action.status },
          token
        ),
      "Inscripción actualizada."
    );
  }

  function changeModule(
    id: string,
    moduleId: string,
    moduleStatus: ModuleAccessStatus
  ) {
    if (!token) return;

    void save(
      async () =>
        (
          await enrollmentService.updateModuleAccess(
            id,
            moduleId,
            { status: moduleStatus },
            token
          )
        ).enrollment,
      "Acceso al módulo actualizado."
    );
  }

  function changeCourseStatus(
    id: string,
    payload: UpdateCourseStatusPayload
  ) {
    if (!token) return;

    void save(
      () =>
        enrollmentService.updateCourseStatus(id, payload, token),
      "Estado académico actualizado."
    );
  }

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
          Aprueba o rechaza solicitudes, administra el acceso
          a los módulos y aprueba los cursos para emitir certificados.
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
          <>
            <AlertMessage title={coursesError} />
            <p className="text-sm text-slate-600">{coursesError}</p>
          </>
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
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <AlertMessage title="No se pudieron cargar las inscripciones" text={error} />
          <h2 className="font-semibold text-slate-800">
            No se pudieron cargar las inscripciones
          </h2>

          <p className="text-sm text-slate-600">{error}</p>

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
                    <th className="px-4 py-3">Acciones</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {enrollments.map((enrollment) => {
                    const approvedModules =
                      enrollment.moduleAccesses.filter(
                        (module) => module.status === "approved"
                      ).length;

                    const closed =
                      enrollment.status === "rejected" ||
                      enrollment.status === "canceled";

                    const open = openId === enrollment.id;

                    return (
                      <Fragment key={enrollment.id}>
                        <tr className="transition hover:bg-slate-50">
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

                            {enrollment.course && (
                              <p className="mt-1 text-xs text-slate-500">
                                Cupos disponibles:{" "}
                                {enrollment.course.cuposDisponibles}
                              </p>
                            )}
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

                            <AcademicActions
                              enrollment={enrollment}
                              saving={saving}
                              onChange={(payload) =>
                                changeCourseStatus(
                                  enrollment.id,
                                  payload
                                )
                              }
                            />
                          </td>

                          <td className="px-4 py-4 text-slate-700">
                            {approvedModules} de{" "}
                            {enrollment.moduleAccesses.length}

                            {enrollment.moduleAccesses.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenId(open ? null : enrollment.id)
                                }
                                aria-expanded={open}
                                className="mt-1 block text-xs font-semibold text-blue-700 hover:underline"
                              >
                                {open
                                  ? "Ocultar módulos"
                                  : "Ver módulos"}
                              </button>
                            )}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex gap-2">
                              {statusActions[enrollment.status].map(
                                (action) => (
                                  <button
                                    key={action.label}
                                    type="button"
                                    disabled={saving}
                                    onClick={() =>
                                      changeStatus(
                                        enrollment.id,
                                        action
                                      )
                                    }
                                    className={`${actionStyle} ${action.style}`}
                                  >
                                    {action.label}
                                  </button>
                                )
                              )}
                            </div>
                          </td>
                        </tr>

                        {open && (
                          <tr className="bg-slate-50">
                            <td colSpan={7} className="px-4 py-3">
                              <ul className="space-y-2">
                                {[...enrollment.moduleAccesses]
                                  .sort(
                                    (a, b) =>
                                      (a.module?.orden ?? 0) -
                                      (b.module?.orden ?? 0)
                                  )
                                  .map((access) => (
                                    <li
                                      key={access.id}
                                      className="flex flex-wrap items-center gap-3"
                                    >
                                      <span className="font-semibold text-slate-800">
                                        {access.module?.titulo ??
                                          "Módulo"}
                                      </span>

                                      <span className="text-xs text-slate-500">
                                        {moduleLabels[access.status]}
                                      </span>

                                      <button
                                        type="button"
                                        disabled={saving || closed}
                                        onClick={() =>
                                          changeModule(
                                            enrollment.id,
                                            access.moduleId,
                                            access.status === "approved"
                                              ? "rejected"
                                              : "approved"
                                          )
                                        }
                                        className={`${actionStyle} ${
                                          access.status === "approved"
                                            ? dangerStyle
                                            : approveStyle
                                        }`}
                                      >
                                        {access.status === "approved"
                                          ? "Revocar"
                                          : "Autorizar"}
                                      </button>
                                    </li>
                                  ))}
                              </ul>

                              {enrollment.status === "pending" && (
                                <p className="mt-2 text-xs text-slate-500">
                                  Autorizar un módulo también aprueba
                                  la inscripción.
                                </p>
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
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
