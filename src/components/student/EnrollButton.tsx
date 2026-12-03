"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { studentService } from "@/services/studentService";

const BASE =
  "mt-6 block w-full rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700";

type Status = "checking" | "available" | "enrolling" | "enrolled" | "full";

const labels: Record<Status, string> = {
  checking: "Inscribirme al curso",
  available: "Inscribirme al curso",
  enrolling: "Inscribiendo...",
  enrolled: "Ya estás inscripto",
  full: "Sin cupos",
};

interface Props {
  courseId: string;
  courseName: string;
}

/** Con sesión inscribe al alumno; sin sesión lleva a /register. */
export default function EnrollButton({ courseId, courseName }: Props) {
  const { user, isLoading } = useAuth();
  const { notify } = useToast();
  const [status, setStatus] = useState<Status>("checking");

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([studentService.getCourses(), studentService.getEnrollments(userId)])
      .then(([courses, enrollments]) => {
        if (cancelled) return;
        if (enrollments.some((e) => e.courseId === courseId)) setStatus("enrolled");
        else if (courses.find((c) => c.id === courseId)?.availableSlots === 0) setStatus("full");
        else setStatus("available");
      })
      .catch(() => {
        // Si falla la consulta, enroll() vuelve a validar al hacer clic
        if (!cancelled) setStatus("available");
      });
    return () => {
      cancelled = true;
    };
  }, [userId, courseId]);

  if (!isLoading && !user) {
  return (
    <Link href="/register" className={BASE}>
      Inscribirme al curso
    </Link>
  );
}

if (!isLoading && user?.role === "admin") {
  return null;
}

  const enroll = async () => {
    if (!userId) return;
    setStatus("enrolling");
    try {
      await studentService.enroll(userId, courseId);
      setStatus("enrolled");
      notify(`¡Inscripción confirmada! Ya sos parte de «${courseName}».`, "success");
    } catch (err) {
      setStatus("available");
      notify(err instanceof Error ? err.message : "No se pudo completar la inscripción.", "error");
    }
  };

  return (
    <button
      type="button"
      onClick={enroll}
      disabled={status !== "available"}
      className={`${BASE} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-slate-900`}
    >
      {labels[status]}
    </button>
  );
}
