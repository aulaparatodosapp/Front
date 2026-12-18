"use client";

import AlertMessage from "@/components/AlertMessage";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiUrl, AUTH_MOCK } from "@/config/api";
import { loginPath } from "@/lib/loginRedirect";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import type { CourseEnrollment } from "@/types/enrollment";

const primary =
  "inline-block cursor-pointer bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60";

/** Destino del enlace que llega por correo al aprobar un curso. */
export default function CertificadoPage() {
  const { id } = useParams<{ id: string }>();
  const { user, token, isLoading } = useAuth();

  const [result, setResult] = useState<{
    key: string;
    enrollment: CourseEnrollment | null;
    error: string;
  } | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const key = `${id}:${token}`;

  useEffect(() => {
    if (AUTH_MOCK || !token) return;

    let cancelled = false;

    enrollmentService
      .getMyEnrollments(token, { courseId: id, page: 1, limit: 1 })
      .then((response) => {
        if (!cancelled) {
          setResult({ key, enrollment: response.data[0] ?? null, error: "" });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResult({
            key,
            enrollment: null,
            error:
              err instanceof Error
                ? err.message
                : "No pudimos consultar tu certificado.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, token, key]);

  // La respuesta es un PDF, por eso no se usa apiRequest (solo lee JSON)
  async function download(enrollment: CourseEnrollment) {
    setDownloading(true);
    setDownloadError("");

    try {
      const response = await fetch(
        apiUrl(`/course-enrollments/${enrollment.id}/certificate`),
        { method: "POST", headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) throw new Error();

      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `certificado-${enrollment.certificateCode ?? "curso"}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setDownloadError("No pudimos descargar el certificado. Intentá de nuevo.");
    } finally {
      setDownloading(false);
    }
  }

  const current = result?.key === key ? result : null;
  const enrollment = current?.enrollment;

  function content() {
    if (AUTH_MOCK) {
      return <p>El certificado requiere conexión con la API.</p>;
    }

    if (isLoading) return <p>Consultando tu sesión...</p>;

    if (!user || !token) {
      return (
        <>
          <p>Iniciá sesión para ver tu certificado.</p>
          <Link
            href={loginPath(`/cursos/${id}/certificado`)}
            className={primary}
          >
            Iniciar sesión
          </Link>
        </>
      );
    }

    if (!current) return <p>Consultando tu certificado...</p>;

    if (current.error) {
      return (
        <>
          <AlertMessage title={current.error} />
          <p>{current.error}</p>
        </>
      );
    }

    if (!enrollment || enrollment.courseStatus !== "approved") {
      return (
        <p>El certificado está disponible cuando aprobás el curso.</p>
      );
    }

    return (
      <>
        <p className="text-lg font-semibold text-slate-900">
          {enrollment.course.titulo}
        </p>
        <p>
          {enrollment.user.name} {enrollment.user.lastName ?? ""}
        </p>
        {enrollment.finalScore !== null && (
          <p>Calificación final: {Number(enrollment.finalScore)}/100</p>
        )}
        {enrollment.certificateCode && (
          <p className="text-sm">
            Código de verificación: {enrollment.certificateCode}
          </p>
        )}
        <button
          type="button"
          disabled={downloading}
          onClick={() => download(enrollment)}
          className={primary}
        >
          {downloading ? "Generando PDF..." : "Descargar certificado"}
        </button>
        <AlertMessage title={downloadError} />
      </>
    );
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-16">
      <div className="space-y-4 border border-slate-200 bg-white p-8 text-center text-slate-600">
        <h1 className="text-2xl font-bold text-slate-900">
          Certificado del curso
        </h1>
        {content()}
        <Link
          href="/dashboard/cursos"
          className="block text-sm font-semibold text-slate-900 hover:underline"
        >
          Ir a mis cursos
        </Link>
      </div>
    </section>
  );
}
