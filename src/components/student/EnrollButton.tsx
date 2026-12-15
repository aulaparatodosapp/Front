
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useCourses } from "@/context/CourseContext";
import { AUTH_MOCK } from "@/config/api";
import { studentService } from "@/services/studentService";
import { enrollmentService } from "@/services/enrollment/enrollmentService";

const BASE =
  "mt-6 block w-full px-5 py-3 text-center font-semibold transition";

type Status =
  | "checking"
  | "available"
  | "enrolling"
  | "pending"
  | "approved"
  | "rejected"
  | "canceled"
  | "full"
  | "error";

const labels: Record<Status, string> = {
  checking: "Consultando inscripción...",
  available: "Inscribirme al curso",
  enrolling: "Enviando solicitud...",
  pending: "Solicitud pendiente",
  approved: "Ir a mis cursos",
  rejected: "Inscripción rechazada",
  canceled: "Inscripción cancelada",
  full: "Sin cupos disponibles",
  error: "Reintentar consulta",
};

const styles: Record<Status, string> = {
  checking: "bg-slate-200 text-slate-600",
  available: "bg-slate-900 text-white hover:bg-slate-700",
  enrolling: "bg-slate-500 text-white",
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-700 text-white hover:bg-green-800",
  rejected: "bg-red-100 text-red-800",
  canceled: "bg-slate-200 text-slate-600",
  full: "bg-slate-200 text-slate-600",
  error: "bg-red-100 text-red-800 hover:bg-red-200",
};

interface Props {
  courseId: string;
  courseName: string;
  /** Aviso de que se envió la solicitud */
  onEnrolled?: () => void;
}

export default function EnrollButton({
  courseId,
  courseName,
  onEnrolled,
}: Props) {
  const { user, token, isLoading } = useAuth();
  const { notify } = useToast();
  const { courses, loading: coursesLoading, error: coursesError } =
    useCourses();

  const [status, setStatus] = useState<Status>("checking");
  const [retry, setRetry] = useState(0);

  const userId = user?.id;
  const role = user?.role;

  const course = courses.find((c) => c.id === courseId);
  const availableSlots =
    course?.cuposDisponibles ?? course?.availableSlots;

  useEffect(() => {
    if (isLoading || !userId || role !== "student") return;

    let cancelled = false;

    async function checkEnrollment() {
      setStatus("checking");

      try {
        if (AUTH_MOCK) {
          const enrollments =
            await studentService.getEnrollments(userId!);

          if (cancelled) return;

          const existing = enrollments.find(
            (e) => e.courseId === courseId
          );

          if (existing) {
            setStatus(
              existing.status === "Pendiente"
                ? "pending"
                : "approved"
            );
            return;
          }
        } else {
          if (!token) {
            throw new Error("No se encontró una sesión válida.");
          }

          const response =
            await enrollmentService.getMyEnrollments(token, {
              courseId,
              page: 1,
              limit: 1,
            });

          if (cancelled) return;

          const existing = response.data.find(
            (e) => e.courseId === courseId
          );

          // Si la canceló el propio alumno, puede volver a pedirla
          const canReapply =
            existing?.status === "canceled" &&
            existing.canceledBy === userId;

          if (existing && !canReapply) {
            setStatus(existing.status);
            return;
          }
        }

        if (cancelled) return;

        if (coursesLoading) {
          setStatus("checking");
        } else if (coursesError || !course || availableSlots === undefined) {
          setStatus("error");
        } else if (availableSlots <= 0) {
          setStatus("full");
        } else {
          setStatus("available");
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
        }
      }
    }

    void checkEnrollment();

    return () => {
      cancelled = true;
    };
  }, [
    userId,
    role,
    token,
    isLoading,
    courseId,
    course,
    availableSlots,
    coursesLoading,
    coursesError,
    retry,
  ]);

  async function enroll() {
    if (!userId || status !== "available") return;

    setStatus("enrolling");

    try {
      if (AUTH_MOCK) {
        const result = await studentService.enroll(
          userId,
          courseId
        );

        setStatus(
          result.enrollment.status === "Pendiente"
            ? "pending"
            : "approved"
        );

        notify(
          `¡Inscripción registrada en «${courseName}»!`,
          "success"
        );

        return;
      }

      if (!token) {
        throw new Error("Tu sesión no es válida.");
      }

      const enrollment = await enrollmentService.create(
        { courseId },
        token
      );

      setStatus(enrollment.status);
      onEnrolled?.();

      if (enrollment.status === "pending") {
        notify(
          `¡Solicitud enviada! Tu inscripción en «${courseName}» está pendiente de aprobación.`,
          "success"
        );
      } else if (enrollment.status === "approved") {
        notify(
          `¡Inscripción aprobada en «${courseName}»!`,
          "success"
        );
      } else {
        notify(
          "La solicitud fue registrada. Consulta su estado.",
          "info"
        );
      }
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : "No se pudo completar la inscripción.",
        "error"
      );

      // Volvemos a consultar el servidor para comprobar
      // si la inscripción ya existe.
      setStatus("checking");
      setRetry((value) => value + 1);
    }
  }

  if (isLoading) {
    return (
      <button
        type="button"
        disabled
        className={`${BASE} ${styles.checking}`}
      >
        Consultando sesión...
      </button>
    );
  }

  if (!user) {
    return (
      <Link
        href="/register"
        className={`${BASE} ${styles.available}`}
      >
        Inscribirme al curso
      </Link>
    );
  }

  const forumLink = (
    <Link
      href={`/cursos/${courseId}/foro`}
      className="mt-3 block w-full border border-slate-200 px-5 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-100"
    >
      Foro del curso
    </Link>
  );

  if (role === "admin") {
    return AUTH_MOCK ? null : forumLink;
  }

  if (status === "approved") {
    return (
      <div>
        <Link
          href="/dashboard/cursos"
          className={`${BASE} ${styles.approved}`}
        >
          {labels.approved}
        </Link>
        {!AUTH_MOCK && forumLink}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div>
        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          className={`${BASE} ${styles.error} cursor-pointer`}
        >
          {labels.error}
        </button>

        <p className="mt-2 text-center text-sm text-red-700">
          No pudimos verificar tu inscripción.
          Intenta nuevamente.
        </p>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={enroll}
        disabled={status !== "available"}
        className={`${BASE} ${styles[status]} cursor-pointer disabled:cursor-not-allowed`}
      >
        {labels[status]}
      </button>

      {status === "pending" && (
        <p className="mt-3 text-center text-sm text-slate-600">
          Tu solicitud está pendiente de aprobación.
        </p>
      )}

      {status === "rejected" && (
        <p className="mt-3 text-center text-sm text-slate-600">
          Contacta con la administración para obtener
          más información.
        </p>
      )}

      {status === "canceled" && (
        <p className="mt-3 text-center text-sm text-slate-600">
          Contacta con la administración si deseas
          retomar el curso.
        </p>
      )}
    </div>
  );
}
