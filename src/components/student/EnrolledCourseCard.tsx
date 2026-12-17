"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import { progressService } from "@/services/progress/progressService";
import type { CourseProgress } from "@/types/progress";
import type { Course, Enrollment } from "@/types";

import type {
  CourseEnrollment,
  ApiEnrollmentStatus,
} from "@/types/enrollment";

import { obtenerImagenCurso } from "@/lib/courseImage";
import { confirmAlert, errorAlert, successAlert } from "@/lib/alerts";
import { LevelBadge, StatusBadge } from "./Badges";
import CourseCover from "./CourseCover";

interface Props {
  course: Course;
  enrollment: Enrollment | CourseEnrollment;
  onOpen: () => void;
  /** Se canceló la solicitud: hay que volver a consultar las inscripciones */
  onCancelled: () => void;
}

interface ProgressResult {
  key: string;
  data?: CourseProgress;
  error?: string;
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
  onCancelled,
}: Props) {
  const { token, user } = useAuth();
  const [cancelling, setCancelling] = useState(false);

  const [progressResult, setProgressResult] =
    useState<ProgressResult | null>(null);

  const [retry, setRetry] = useState(0);

  const isApiEnrollment = "moduleAccesses" in enrollment;

  const approvedModules = isApiEnrollment
    ? enrollment.moduleAccesses.filter(
        (access) => access.status === "approved"
      ).length
    : 0;

  const totalModules = isApiEnrollment
    ? enrollment.moduleAccesses.length
    : 0;

  const canAccess = isApiEnrollment
    ? enrollment.status === "approved" && approvedModules > 0
    : enrollment.status !== "Pendiente";

  const shouldLoadProgress =
    isApiEnrollment && enrollment.status === "approved";

  const progressKey =
    `${course.id}:${enrollment.id}:${token}:${user?.hasPremiumAccess}:${retry}`;

  useEffect(() => {
    if (!shouldLoadProgress || !token) return;

    let cancelled = false;

    progressService
      .getCourseProgress(course.id, token)
      .then((data) => {
        if (!cancelled) {
          setProgressResult({
            key: progressKey,
            data,
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setProgressResult({
            key: progressKey,
            error:
              error instanceof Error
                ? error.message
                : "No se pudo cargar el progreso.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [course.id, token, shouldLoadProgress, progressKey]);

  const currentProgress =
    progressResult?.key === progressKey
      ? progressResult
      : null;

  const progress = currentProgress?.data;

  async function cancelRequest() {
    if (!token) return;

    const confirmed = await confirmAlert({
      title: "¿Cancelar la solicitud?",
      text: `Se cancelará tu solicitud de inscripción en «${course.nombre}».`,
      confirmText: "Sí, cancelar",
    });
    if (!confirmed) return;

    setCancelling(true);

    try {
      await enrollmentService.cancel(enrollment.id, token);
      await successAlert("Solicitud cancelada", "El cupo quedó libre.");
    } catch (error) {
      await errorAlert(
        "No se pudo cancelar la solicitud",
        error instanceof Error ? error.message : "Intentá nuevamente más tarde.",
      );
    } finally {
      setCancelling(false);
      // También ante un error: el estado puede haber cambiado en el servidor
      onCancelled();
    }
  }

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
              <p className="mt-4 text-sm text-slate-600">
                Módulos autorizados:{" "}
                <strong>
                  {approvedModules} de {totalModules}
                </strong>
              </p>
            )}

            {shouldLoadProgress && (
              <div className="mt-4 space-y-2">
                {progress ? (
                  <>
                    <div className="flex justify-between gap-2 text-sm font-semibold text-slate-700">
                      <span>Progreso del curso</span>

                      <span>
                        {progress.porcentajeProgreso}%
                      </span>
                    </div>

                    <progress
                      max={100}
                      value={progress.porcentajeProgreso}
                      aria-label={`Progreso de ${course.nombre}`}
                      className="h-2 w-full accent-green-600"
                    />

                    <p className="text-xs text-slate-500">
                      {progress.clasesCompletadas} de{" "}
                      {progress.clasesAccesibles} clases accesibles
                      completadas
                    </p>

                    {progress.clasesBloqueadas > 0 && (
                      <p className="text-xs text-slate-500">
                        Clases bloqueadas:{" "}
                        {progress.clasesBloqueadas}
                      </p>
                    )}
                  </>
                ) : currentProgress?.error ? (
                  <div className="text-sm text-amber-700">
                    <p>No se pudo consultar el progreso.</p>

                    <button
                      type="button"
                      onClick={() =>
                        setRetry((value) => value + 1)
                      }
                      className="font-semibold underline"
                    >
                      Reintentar
                    </button>
                  </div>
                ) : (
                  <p role="status" className="text-xs text-slate-500">
                    Consultando progreso...
                  </p>
                )}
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
                <p>
                  Tu inscripción ha sido cancelada.{" "}
                  {enrollment.canceledBy === user?.id && (
                    <Link
                      href={`/cursos/${enrollment.courseId}`}
                      className="font-semibold underline"
                    >
                      Volver a solicitarla
                    </Link>
                  )}
                </p>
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
                  <strong>
                    {enrollment.finalScore}/100
                  </strong>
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

            <progress
              max={100}
              value={enrollment.progress}
              aria-label="Progreso del curso"
              className="h-2 w-full accent-slate-900"
            />
          </div>
        )}

        {isApiEnrollment &&
          enrollment.courseStatus === "approved" && (
            <Link
              href={`/cursos/${enrollment.courseId}/certificado`}
              className="mt-4 bg-green-700 px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-green-800"
            >
              Ver certificado
            </Link>
          )}

        {isApiEnrollment && enrollment.status === "pending" && (
          <button
            type="button"
            onClick={() => void cancelRequest()}
            disabled={cancelling}
            className="mt-4 border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelling ? "Cancelando..." : "Cancelar solicitud"}
          </button>
        )}

        {isApiEnrollment && enrollment.status === "approved" && (
          <Link
            href={`/cursos/${enrollment.courseId}/foro`}
            className="mt-4 border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Foro del curso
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
