
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { studentService } from "@/services/studentService";

interface CourseEnrollmentButtonProps {
  courseId: number;
}

export default function CourseEnrollmentButton({
  courseId,
}: CourseEnrollmentButtonProps) {
  const { user } = useAuth();
  const { notify } = useToast();

  const userId = user?.id;

  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [availableSlots, setAvailableSlots] =
    useState<number | undefined>(undefined);

  const [error, setError] = useState(false);

  // CARGAR CUPOS E INSCRIPCIONES

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(false);
    setEnrolled(false);

    Promise.all([
      studentService.getCourses(),
      userId
        ? studentService.getEnrollments(userId)
        : Promise.resolve([]),
    ])
      .then(([courses, enrollments]) => {
        if (cancelled) return;

        const course = courses.find(
          (item) => item.id === courseId
        );

        if (!course) {
          setError(true);
          return;
        }

        setAvailableSlots(course.availableSlots);

        setEnrolled(
          enrollments.some(
            (item) => item.courseId === courseId
          )
        );
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, userId]);

  // INSCRIBIR AL ESTUDIANTE

  const handleEnroll = async () => {
    if (!userId || enrolling || enrolled) return;

    if (
      availableSlots !== undefined &&
      availableSlots <= 0
    ) {
      return;
    }

    setEnrolling(true);

    try {
      const { course } =
        await studentService.enroll(
          userId,
          courseId
        );

      setEnrolled(true);
      setAvailableSlots(course.availableSlots);

      notify(
        "¡Te inscribiste correctamente al curso!",
        "success"
      );
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "No se pudo completar la inscripción.",
        "error"
      );
    } finally {
      setEnrolling(false);
    }
  };

  const noSlots =
    availableSlots !== undefined &&
    availableSlots <= 0;

  const buttonClass =
    "block w-full rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500";

  // ESTADO DE CARGA

  if (loading) {
    return (
      <div className="mt-6">
        <button
          type="button"
          disabled
          className={buttonClass}
        >
          Cargando disponibilidad...
        </button>
      </div>
    );
  }

  // ERROR AL CONSULTAR EL CURSO

  if (error) {
    return (
      <div className="mt-6 space-y-3">
        <p className="text-sm text-red-600">
          No se pudo consultar la disponibilidad
          del curso.
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className={buttonClass}
        >
          Volver a intentar
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">

      {/* CUPOS DISPONIBLES */}

      {availableSlots !== undefined && (
        <div
          className="rounded-xl p-4 text-center"
          style={{
            backgroundColor: noSlots
              ? "#fee2e2"
              : "#dcfce7",
            color: noSlots
              ? "#991b1b"
              : "#166534",
          }}
        >
          <p className="text-sm font-semibold">
            {noSlots
              ? "Sin cupos disponibles"
              : availableSlots === 1
                ? "1 cupo disponible"
                : `${availableSlots} cupos disponibles`}
          </p>
        </div>
      )}

      {/* ESTUDIANTE YA INSCRITO */}

      {user && enrolled ? (
        <>
          <div
            className="rounded-lg p-3 text-center text-sm font-semibold"
            style={{
              backgroundColor: "#dbeafe",
              color: "#1e40af",
            }}
          >
            Ya estás inscrito en este curso
          </div>

          <Link
            href="/dashboard/cursos"
            className={buttonClass}
          >
            Ir a mis cursos
          </Link>
        </>

      ) : noSlots ? (

        /* CURSO SIN CUPOS */

        <button
          type="button"
          disabled
          className={buttonClass}
        >
          Sin cupos disponibles
        </button>

      ) : user ? (

        /* ESTUDIANTE CON SESIÓN */

        <button
          type="button"
          onClick={handleEnroll}
          disabled={enrolling}
          className={buttonClass}
        >
          {enrolling
            ? "Inscribiendo..."
            : "Inscribirme al curso"}
        </button>

      ) : (

        /* VISITANTE SIN SESIÓN */

        <>
          <Link
            href="/register"
            className={buttonClass}
          >
            Registrarme para inscribirme
          </Link>

          <p className="text-center text-sm text-slate-600">
            ¿Ya tienes una cuenta?{" "}

            <Link
              href="/login"
              className="font-semibold text-slate-900 underline"
            >
              Inicia sesión
            </Link>
          </p>
        </>

      )}

    </div>
  );
}
