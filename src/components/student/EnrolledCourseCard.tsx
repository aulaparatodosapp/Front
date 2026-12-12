
import Link from "next/link";
import type { Course, Enrollment } from "@/types";
import type {
  CourseEnrollment,
  ApiEnrollmentStatus,
} from "@/types/enrollment";
import { obtenerImagenCurso } from "@/lib/courseImage";
import { LevelBadge, StatusBadge } from "./Badges";
import CourseCover from "./CourseCover";

interface Props {
  course: Course;
  enrollment: Enrollment | CourseEnrollment;
  onOpen: () => void;
}

const statusLabels: Record<ApiEnrollmentStatus, string> = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada",
  canceled: "Cancelada",
};

const statusStyles: Record<ApiEnrollmentStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  canceled: "bg-slate-200 text-slate-600",
};

export default function EnrolledCourseCard({
  course,
  enrollment,
  onOpen,
}: Props) {
  const isApiEnrollment = "moduleAccesses" in enrollment;

  const approvedModules = isApiEnrollment
    ? enrollment.moduleAccesses.filter(
        (access) => access.status === "approved"
      ).length
    : 0;

  const totalModules = isApiEnrollment
    ? enrollment.moduleAccesses.length
    : 0;

  const accessPercentage =
    totalModules > 0
      ? (approvedModules / totalModules) * 100
      : 0;

  const canAccess = isApiEnrollment
    ? enrollment.status === "approved" && approvedModules > 0
    : enrollment.status !== "Pendiente";

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
      <CourseCover
        src={obtenerImagenCurso(course.nombre, course.imagen)}
        alt={course.nombre}
      />

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <LevelBadge level={course.nivel} />

          {isApiEnrollment ? (
            <span
              className={`px-3 py-1 text-xs font-semibold ${statusStyles[enrollment.status]}`}
            >
              {statusLabels[enrollment.status]}
            </span>
          ) : (
            <StatusBadge status={enrollment.status} />
          )}
        </div>

        <h3 className="mt-2 font-bold text-slate-900">
          {course.nombre}
        </h3>

        {course.categoryName && (
          <p className="mt-1 text-sm text-slate-500">
            {course.categoryName}
          </p>
        )}

        <p className="mt-2 text-sm text-slate-600">
          {course.descripcion}
        </p>

        {isApiEnrollment ? (
          <>
            {totalModules > 0 && (
              <div className="mt-4">
                <div className="mb-1 flex justify-between gap-2 text-xs text-slate-500">
                  <span>Módulos autorizados</span>
                  <span>
                    {approvedModules} de {totalModules}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-green-600"
                    style={{ width: `${accessPercentage}%` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-3 space-y-1 text-sm text-slate-600">
              {enrollment.status === "pending" && (
                <p>
                  Tu solicitud está pendiente de aprobación.
                </p>
              )}

              {enrollment.status === "approved" &&
                approvedModules === 0 && (
                  <p>
                    {totalModules === 0
                      ? "Este curso todavía no tiene módulos publicados. Vas a verlos acá cuando se carguen."
                      : "Tu inscripción fue aprobada, pero todavía no tienes módulos autorizados."}
                  </p>
                )}

              {enrollment.status === "rejected" && (
                <p>
                  Tu inscripción fue rechazada. Contacta con
                  la administración para más información.
                </p>
              )}

              {enrollment.status === "canceled" && (
                <p>Tu inscripción ha sido cancelada.</p>
              )}

              {enrollment.courseStatus === "approved" && (
                <p className="font-semibold text-green-700">
                  Curso aprobado académicamente.
                </p>
              )}

              {enrollment.courseStatus === "failed" && (
                <p className="font-semibold text-red-700">
                  Curso no aprobado académicamente.
                </p>
              )}

              {enrollment.finalScore !== null && (
                <p>
                  Calificación final:{" "}
                  <strong>{enrollment.finalScore}/100</strong>
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-slate-500">
              <span>Progreso</span>
              <span>{enrollment.progress}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-900"
                style={{ width: `${enrollment.progress}%` }}
              />
            </div>
          </div>
        )}

        {isApiEnrollment && enrollment.courseStatus === "approved" && (
          <Link
            href={`/cursos/${enrollment.courseId}/certificado`}
            className="mt-4 bg-green-700 px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-green-800"
          >
            Ver certificado
          </Link>
        )}

        <button
          type="button"
          onClick={onOpen}
          disabled={!canAccess}
          className="mt-4 bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {canAccess
            ? "Acceder al curso"
            : "Acceso no disponible"}
        </button>
      </div>
    </article>
  );
}
