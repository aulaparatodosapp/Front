"use client";

import AlertMessage from "@/components/AlertMessage";
import { useId, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { progressService } from "@/services/progress/progressService";
import { showConfirm } from "@/lib/alerts";
import type { AdminCourseProgress } from "@/types/progress";

import type {
  CourseEnrollment,
  UpdateCourseStatusPayload,
} from "@/types/enrollment";

interface Props {
  enrollment: CourseEnrollment;
  saving: boolean;
  onChange: (payload: UpdateCourseStatusPayload) => void;
}

const button =
  "rounded px-3 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

function EnrollmentProgress({
  enrollmentId,
}: {
  enrollmentId: string;
}) {
  const { token } = useAuth();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const [progress, setProgress] =
    useState<AdminCourseProgress | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadProgress() {
    if (!token || loading) return;

    setLoading(true);
    setError("");
    setProgress(null);

    try {
      const result =
        await progressService.getAdminProgress(
          enrollmentId,
          token
        );

      setProgress(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo consultar el progreso del estudiante."
      );
    } finally {
      setLoading(false);
    }
  }

  function openDialog() {
    dialogRef.current?.showModal();
    void loadProgress();
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className={`${button} border border-slate-300 bg-white text-slate-700 hover:bg-slate-100`}
      >
        Ver progreso
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl backdrop:bg-black/50"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2
            id={titleId}
            className="text-xl font-bold text-slate-900"
          >
            Progreso del estudiante
          </h2>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar progreso"
            className="text-2xl leading-none text-slate-500 hover:text-slate-900"
          >
            ×
          </button>
        </div>

        {loading ? (
          <p role="status" className="text-sm text-slate-500">
            Consultando progreso...
          </p>
        ) : error ? (
          <div className="space-y-3 border border-slate-200 bg-white p-4 text-slate-600">
            <AlertMessage title={error} />
            <p className="text-sm">{error}</p>

            <button
              type="button"
              onClick={() => void loadProgress()}
              className="text-sm font-semibold underline"
            >
              Reintentar
            </button>
          </div>
        ) : progress ? (
          <div className="space-y-6">
            <div className="border border-slate-200 bg-slate-50 p-4">
              <p className="font-semibold text-slate-900">
                {progress.nombreEstudiante}
              </p>

              <p className="break-all text-sm text-slate-500">
                {progress.emailEstudiante}
              </p>

              <p className="mt-2 text-sm text-slate-700">
                Curso: {progress.titulo}
              </p>

              <p className="mt-1 text-sm text-slate-700">
                Acceso premium:{" "}
                {progress.accesoPremium ? "Sí" : "No"}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="border border-slate-200 p-4">
                <p className="text-sm text-slate-500">
                  Total de clases
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {progress.totalClases}
                </p>
              </div>

              <div className="border border-green-200 bg-green-50 p-4">
                <p className="text-sm text-green-700">
                  Clases completadas accesibles
                </p>

                <p className="mt-1 text-2xl font-bold text-green-800">
                  {progress.clasesCompletadas}
                </p>
              </div>

              <div className="border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm text-amber-700">
                  Clases pendientes accesibles
                </p>

                <p className="mt-1 text-2xl font-bold text-amber-800">
                  {progress.clasesPendientes}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-semibold text-slate-700">
                <span>Progreso general</span>

                <span>{progress.porcentajeProgreso}%</span>
              </div>

              <progress
                value={progress.porcentajeProgreso}
                max={100}
                aria-label="Progreso general del estudiante"
                className="h-3 w-full accent-green-600"
              />

              <p className="text-xs text-slate-500">
                Clases accesibles:{" "}
                {progress.clasesAccesibles}
                {" · "}
                Clases bloqueadas:{" "}
                {progress.clasesBloqueadas}
              </p>

              <p className="text-xs text-slate-500">
                El porcentaje se calcula sobre las clases
                actualmente accesibles.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-bold text-slate-900">
                Progreso por módulo
              </h3>

              {progress.modulos.length === 0 && (
                <p className="text-sm text-slate-500">
                  Este curso todavía no tiene módulos.
                </p>
              )}

              {progress.modulos.map((item) => (
                <section
                  key={item.moduloId}
                  className="space-y-3 border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-semibold text-slate-900">
                      {item.orden}. {item.titulo}
                    </h4>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.accesoHabilitado
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {item.accesoHabilitado
                        ? "Autorizado"
                        : "Bloqueado"}
                    </span>
                  </div>

                  <div className="flex justify-between text-xs text-slate-600">
                    <span>
                      {item.clasesCompletadas} de{" "}
                      {item.clasesAccesibles} clases accesibles
                    </span>

                    <span>{item.porcentajeProgreso}%</span>
                  </div>

                  <progress
                    value={item.porcentajeProgreso}
                    max={100}
                    aria-label={`Progreso de ${item.titulo}`}
                    className="h-2 w-full accent-green-600"
                  />

                  {item.clases.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      El módulo no tiene clases.
                    </p>
                  ) : (
                    <ul className="space-y-2 border-t border-slate-200 pt-3">
                      {item.clases.map((lesson) => (
                        <li
                          key={lesson.lessonId}
                          className="flex flex-wrap items-center justify-between gap-3 bg-white p-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-medium text-slate-700">
                              {lesson.orden}. {lesson.titulo}
                            </p>

                            {lesson.esPremium && (
                              <span className="text-xs font-semibold text-amber-700">
                                Premium
                              </span>
                            )}

                            {lesson.fechaCompletada && (
                              <p className="mt-1 text-xs text-slate-500">
                                Completada el{" "}
                                {new Date(
                                  lesson.fechaCompletada
                                ).toLocaleString("es")}
                              </p>
                            )}
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              lesson.completada
                                ? "bg-green-100 text-green-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {lesson.completada
                              ? "✓ Completada"
                              : "No completada"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadProgress()}
              className="border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Actualizar progreso
            </button>
          </div>
        ) : null}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}

export default function AcademicActions({
  enrollment,
  saving,
  onChange,
}: Props) {
  const {
    status,
    courseStatus,
    finalScore,
  } = enrollment;

  const [score, setScore] = useState("");

  const student =
    `${enrollment.user?.name ?? ""} ${enrollment.user?.lastName ?? ""}`.trim() ||
    "este estudiante";

  const value = Number(score.replace(",", "."));

  const validScore =
    score === "" ||
    (
      /^\d{1,3}([.,]\d{1,2})?$/.test(score) &&
      value <= 100
    );

  async function change(
    next: UpdateCourseStatusPayload["courseStatus"],
    question: string
  ) {
    const confirmed = await showConfirm({ title: question });
    if (!confirmed) return;

    onChange({
      courseStatus: next,
      ...(
        next !== "in_progress" &&
        score !== "" && {
          finalScore: value,
        }
      ),
    });

    setScore("");
  }

  return (
    <div className="mt-2 space-y-2">
      {finalScore !== null && (
        <p className="text-xs text-slate-500">
          Nota: {Number(finalScore)}/100
        </p>
      )}

      <EnrollmentProgress
        enrollmentId={enrollment.id}
      />

      {courseStatus === "approved" ? (
        <div>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              void change(
                "in_progress",
                `¿Quitar la aprobación a ${student}? Ya no podrá descargar el certificado.`
              )
            }
            className={`${button} border border-slate-300 text-slate-700 hover:bg-slate-100`}
          >
            Quitar aprobación
          </button>
        </div>
      ) : status === "approved" ? (
        <>
          <input
            type="text"
            inputMode="decimal"
            value={score}
            onChange={(event) =>
              setScore(event.target.value.trim())
            }
            placeholder="Nota (opcional)"
            aria-label={`Nota final de ${student}, de 0 a 100`}
            aria-invalid={!validScore}
            className={`block w-32 border bg-white px-2 py-1 text-xs ${
              validScore
                ? "border-slate-300"
                : "border-red-500"
            }`}
          />

          {!validScore && (
            <p className="text-xs text-red-600">
              Ingresá un número de 0 a 100.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving || !validScore}
              onClick={() =>
                void change(
                  "approved",
                  `¿Aprobar el curso de ${student}? Se le enviará el certificado por correo.`
                )
              }
              className={`${button} bg-green-700 text-white hover:bg-green-800`}
            >
              Aprobar curso
            </button>

            {courseStatus !== "failed" && (
              <button
                type="button"
                disabled={saving || !validScore}
                onClick={() =>
                  void change(
                    "failed",
                    `¿Marcar el curso de ${student} como no aprobado?`
                  )
                }
                className={`${button} border border-red-300 text-red-700 hover:bg-red-50`}
              >
                No aprobado
              </button>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
