"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { confirmAlert } from "@/lib/alerts";
import { AUTH_MOCK } from "@/config/api";
import { evaluationService } from "@/services/evaluations/evaluationService";
import { progressService } from "@/services/progress/progressService";

import type {
  Evaluation,
  EvaluationAttempt,
  EvaluationAttemptDetail,
  EvaluationResult,
} from "@/types/evaluation";
import type { ModuleProgress } from "@/types/progress";

interface EvaluationData {
  evaluation: Evaluation;
  result: EvaluationResult;
  attempts: EvaluationAttempt[];
  attempt: EvaluationAttemptDetail | null;
  deadline: number | null;
  moduleProgress: ModuleProgress | null;
  moduleProgressError: string | null;
}

interface LoadState {
  revision: number;
  data?: EvaluationData;
  error?: string;
}

interface Props {
  evaluationId: string;
  token: string;
  backHref: string;
}

const primaryButton =
  "cursor-pointer bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "cursor-pointer border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

const loadingText = (
  <p role="status" className="text-slate-500">
    Cargando evaluación...
  </p>
);

function formatDate(value: string) {
  return new Date(value).toLocaleString("es");
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

function EvaluationScreen({
  evaluationId,
  token,
  backHref,
}: Props) {
  const { notify } = useToast();

  const [revision, setRevision] = useState(0);
  const [loaded, setLoaded] = useState<LoadState | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");

  const current =
    loaded?.revision === revision ? loaded : null;

  const data = current?.data;
  const attempt = data?.attempt;
  const deadline = data?.deadline ?? null;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const evaluation =
          await evaluationService.getStudent(
            evaluationId,
            token
          );

        let moduleProgress: ModuleProgress | null = null;
        let moduleProgressError: string | null = null;
        try {
          moduleProgress = await progressService.getModuleProgress(
            evaluation.moduloId,
            token
          );
        } catch {
          moduleProgressError = "No se pudo verificar el progreso requerido.";
        }

        let result =
          await evaluationService.getResult(
            evaluationId,
            token
          );

        let attempts =
          await evaluationService.getAttempts(
            evaluationId,
            token
          );

        let activeAttempt: EvaluationAttemptDetail | null = null;

        if (result.intentoEnProgresoId) {
          const existing =
            await evaluationService.getAttempt(
              result.intentoEnProgresoId,
              token
            );

          if (existing.estado === "in_progress") {
            activeAttempt = existing;
          } else {
            result = await evaluationService.getResult(
              evaluationId,
              token
            );

            attempts = await evaluationService.getAttempts(
              evaluationId,
              token
            );
          }
        }

        if (cancelled) return;

        setSeconds(activeAttempt?.segundosRestantes ?? 0);

        setLoaded({
          revision,
          data: {
            evaluation,
            result,
            attempts,
            attempt: activeAttempt,
            deadline: activeAttempt
              ? Date.now() + activeAttempt.segundosRestantes * 1000
              : null,
            moduleProgress,
            moduleProgressError,
          },
        });
      } catch (error) {
        if (cancelled) return;

        setLoaded({
          revision,
          error:
            error instanceof Error
              ? error.message
              : "No se pudo cargar la evaluación.",
        });
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [evaluationId, token, revision]);

  useEffect(() => {
    if (deadline === null) return;

    const interval = window.setInterval(() => {
      setSeconds(
        Math.max(
          0,
          Math.ceil((deadline - Date.now()) / 1000)
        )
      );
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [deadline]);

  function reload() {
    setActionError("");
    setRevision((value) => value + 1);
  }

  async function startAttempt() {
    const moduleReady =
      !!data?.moduleProgress &&
      data.moduleProgress.clasesAccesibles > 0 &&
      data.moduleProgress.clasesPendientes === 0;

    if (
      pending ||
      !data ||
      !moduleReady ||
      !data.result.puedeIniciarNuevoIntento
    ) {
      return;
    }

    const confirmed = await confirmAlert({
      title: "¿Iniciar el intento?",
      text: "El tiempo de la evaluación comenzará a correr.",
      confirmText: "Iniciar evaluación",
    });

    if (!confirmed) return;

    setPending(true);
    setActionError("");

    try {
      const started =
        await evaluationService.startAttempt(
          evaluationId,
          token
        );

      if (started.estado !== "in_progress") {
        reload();
        return;
      }

      setSeconds(started.segundosRestantes);

      setLoaded((previous) =>
        previous?.data
          ? {
              ...previous,
              data: {
                ...previous.data,
                attempt: started,
                deadline:
                  Date.now() +
                  started.segundosRestantes * 1000,
              },
            }
          : previous
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar la evaluación."
      );
    } finally {
      setPending(false);
    }
  }

  async function saveAnswer(
    questionId: string,
    optionId: string | null
  ) {
    if (!attempt || pending || seconds <= 0) return;

    const attemptId = attempt.id;

    setPending(true);
    setActionError("");

    try {
      if (optionId === null) {
        await evaluationService.removeAnswer(
          attemptId,
          questionId,
          token
        );
      } else {
        await evaluationService.saveAnswer(
          attemptId,
          questionId,
          optionId,
          token
        );
      }

      setLoaded((previous) => {
        const previousAttempt = previous?.data?.attempt;

        if (
          !previous?.data ||
          previousAttempt?.id !== attemptId
        ) {
          return previous;
        }

        return {
          ...previous,
          data: {
            ...previous.data,
            attempt: {
              ...previousAttempt,
              preguntas: previousAttempt.preguntas.map(
                (question) =>
                  question.id === questionId
                    ? {
                        ...question,
                        opcionSeleccionadaId: optionId,
                      }
                    : question
              ),
            },
          },
        };
      });
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la respuesta."
      );
    } finally {
      setPending(false);
    }
  }

  async function finishAttempt() {
    if (!attempt || pending) return;

    if (seconds > 0 && !await confirmAlert({
      title: "¿Finalizar la evaluación?",
      text: "No podrás modificar tus respuestas.",
      confirmText: "Finalizar evaluación",
    })) {
      return;
    }

    setPending(true);
    setActionError("");

    try {
      const finished =
        await evaluationService.finishAttempt(
          attempt.id,
          token
        );

      if (finished.aprobado) {
        notify(
          "¡Felicitaciones! Aprobaste la evaluación.",
          "success"
        );
      } else {
        notify(
          "Evaluación finalizada. Puedes consultar tu resultado.",
          "info"
        );
      }

      setRevision((value) => value + 1);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "No se pudo finalizar la evaluación."
      );
    } finally {
      setPending(false);
    }
  }

  const answeredQuestions =
    attempt?.preguntas.filter(
      (question) => question.opcionSeleccionadaId !== null
    ).length ?? 0;

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <Link
        href={backHref}
        className="inline-block text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        ← Volver a mis cursos
      </Link>

      {!current ? (
        loadingText
      ) : current.error || !data ? (
        <div
          role="alert"
          className="space-y-4 border border-red-200 bg-red-50 p-6"
        >
          <p className="text-sm text-red-700">
            {current.error ?? "No se encontró la evaluación."}
          </p>

          <button
            type="button"
            onClick={reload}
            className={secondaryButton}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <header className="border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">
              {data.evaluation.titulo}
            </h2>

            {data.evaluation.descripcion && (
              <p className="mt-3 whitespace-pre-line text-slate-600">
                {data.evaluation.descripcion}
              </p>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Duración",
                  value: `${data.evaluation.duracionMinutos} min`,
                },
                {
                  label: "Preguntas",
                  value: data.evaluation.cantidadPreguntas,
                },
                {
                  label: "Intentos permitidos",
                  value: data.evaluation.intentosMaximos,
                },
                {
                  label: "Nota mínima",
                  value: `${data.evaluation.porcentajeAprobacion}%`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-slate-100 p-4"
                >
                  <p className="text-xs text-slate-500">
                    {item.label}
                  </p>

                  <p className="mt-1 font-bold text-slate-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-1 text-sm text-slate-600">
              <p>
                Disponible desde:{" "}
                {formatDate(data.evaluation.fechaInicio)}
              </p>

              <p>
                Disponible hasta:{" "}
                {formatDate(data.evaluation.fechaFin)}
              </p>
            </div>
          </header>

          {actionError && (
            <div
              role="alert"
              className="space-y-2 border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <p>{actionError}</p>

              <button
                type="button"
                disabled={pending}
                onClick={reload}
                className="font-semibold underline"
              >
                Actualizar evaluación
              </button>
            </div>
          )}

          {attempt ? (
            <>
              <div className="sticky top-2 z-10 flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white p-4 shadow-sm">
                <div>
                  <p className="font-semibold text-slate-900">
                    Intento {attempt.numeroIntento}
                  </p>

                  <p className="text-sm text-slate-500">
                    {answeredQuestions} de{" "}
                    {attempt.preguntas.length} respuestas guardadas
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    Tiempo restante
                  </p>

                  <p
                    className={`text-2xl font-bold tabular-nums ${
                      seconds <= 60
                        ? "text-red-600"
                        : "text-slate-900"
                    }`}
                  >
                    {formatTime(seconds)}
                  </p>
                </div>
              </div>

              {seconds === 0 && (
                <p
                  role="alert"
                  className="border border-amber-200 bg-amber-50 p-4 text-amber-800"
                >
                  Se agotó el tiempo. Consulta tu resultado.
                </p>
              )}

              {attempt.preguntas.map((question, index) => (
                <fieldset
                  key={question.id}
                  disabled={pending || seconds === 0}
                  className="space-y-3 border border-slate-200 bg-white p-5 shadow-sm disabled:opacity-80"
                >
                  <legend className="sr-only">
                    Pregunta {index + 1}
                  </legend>

                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-slate-900">
                      {index + 1}. {question.enunciado}
                    </h3>

                    <span className="shrink-0 text-xs text-slate-500">
                      {question.puntaje} pts.
                    </span>
                  </div>

                  {question.opciones.map((option) => (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-center gap-3 border p-3 text-sm ${
                        question.opcionSeleccionadaId === option.id
                          ? "border-blue-500 bg-blue-50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={
                          question.opcionSeleccionadaId === option.id
                        }
                        onChange={() =>
                          void saveAnswer(
                            question.id,
                            option.id
                          )
                        }
                        className="accent-slate-900"
                      />

                      <span>{option.texto}</span>
                    </label>
                  ))}

                  {question.opcionSeleccionadaId && (
                    <button
                      type="button"
                      onClick={() =>
                        void saveAnswer(question.id, null)
                      }
                      className="text-sm text-slate-500 underline"
                    >
                      Quitar respuesta
                    </button>
                  )}
                </fieldset>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-slate-500">
                  Las respuestas se guardan al seleccionarlas.
                </p>

                <button
                  type="button"
                  onClick={() => void finishAttempt()}
                  disabled={pending}
                  className={primaryButton}
                >
                  {pending
                    ? "Procesando..."
                    : seconds === 0
                      ? "Consultar resultado"
                      : "Finalizar evaluación"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4 border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">
                  Estado de la evaluación
                </h3>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="bg-slate-100 p-4">
                    <p className="text-sm text-slate-500">
                      Intentos realizados
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {data.result.intentosRealizados}
                    </p>
                  </div>

                  <div className="bg-slate-100 p-4">
                    <p className="text-sm text-slate-500">
                      Intentos restantes
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {data.result.intentosRestantes}
                    </p>
                  </div>

                  <div className="bg-slate-100 p-4">
                    <p className="text-sm text-slate-500">
                      Mejor calificación
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {data.result.mejorCalificacion === null
                        ? "—"
                        : `${data.result.mejorCalificacion}%`}
                    </p>
                  </div>
                </div>

                {data.result.aprobado ? (
                  <div className="border border-green-200 bg-green-50 p-4 font-semibold text-green-800">
                    Evaluación aprobada.
                  </div>
                ) : data.moduleProgressError || !data.moduleProgress || data.moduleProgress.clasesAccesibles === 0 || data.moduleProgress.clasesPendientes > 0 ? (
                  <div className="space-y-3 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="status">
                    <p className="font-semibold">Evaluación bloqueada por progreso.</p>
                    <p>
                      {data.moduleProgressError ?? (!data.moduleProgress
                        ? "No se pudo confirmar el progreso requerido."
                        : data.moduleProgress.clasesAccesibles === 0
                          ? "Este módulo no tiene clases accesibles requeridas para habilitar la evaluación."
                          : `Completaste ${data.moduleProgress.clasesCompletadas} de ${data.moduleProgress.clasesAccesibles} clases requeridas; quedan ${data.moduleProgress.clasesPendientes} pendientes.`)}
                    </p>
                    <button type="button" onClick={reload} className={secondaryButton}>
                      Actualizar estado
                    </button>
                  </div>
                ) : data.result.puedeIniciarNuevoIntento ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => void startAttempt()}
                    className={primaryButton}
                  >
                    {pending
                      ? "Iniciando..."
                      : data.result.intentosRealizados > 0
                        ? "Iniciar nuevo intento"
                        : "Iniciar evaluación"}
                  </button>
                ) : (
                  <div className="space-y-3 border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                    <p>
                      {data.result.intentosRestantes === 0
                        ? "Agotaste los intentos disponibles."
                        : "La evaluación no está disponible para iniciar un intento en este momento."}
                    </p>

                    <button
                      type="button"
                      onClick={reload}
                      className={secondaryButton}
                    >
                      Actualizar estado
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4 border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">
                  Historial de intentos
                </h3>

                {data.attempts.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Todavía no realizaste ningún intento.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[460px] text-left text-sm">
                      <thead className="bg-slate-100 text-slate-600">
                        <tr>
                          <th className="p-3">Intento</th>
                          <th className="p-3">Fecha</th>
                          <th className="p-3">Calificación</th>
                          <th className="p-3">Resultado</th>
                        </tr>
                      </thead>

                      <tbody>
                        {[...data.attempts]
                          .sort(
                            (a, b) =>
                              b.numeroIntento - a.numeroIntento
                          )
                          .map((item) => (
                            <tr
                              key={item.id}
                              className="border-b border-slate-200"
                            >
                              <td className="p-3">
                                {item.numeroIntento}
                              </td>

                              <td className="p-3">
                                {formatDate(item.fechaInicio)}
                              </td>

                              <td className="p-3">
                                {item.calificacion === null
                                  ? "—"
                                  : `${item.calificacion}%`}
                              </td>

                              <td className="p-3">
                                <span
                                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                                    item.aprobado
                                      ? "bg-green-100 text-green-800"
                                      : item.estado === "in_progress"
                                        ? "bg-blue-100 text-blue-800"
                                        : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {item.aprobado
                                    ? "Aprobado"
                                    : item.estado === "in_progress"
                                      ? "En curso"
                                      : item.estado === "expired"
                                        ? "Tiempo agotado · No aprobado"
                                        : "No aprobado"}
                                </span>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}

function EvaluationPageContent() {
  const { token, isLoading, user } = useAuth();

  const { evaluationId } = useParams<{
    evaluationId: string;
  }>();

  const courseId = useSearchParams().get("curso");

  const backHref = courseId
    ? `/dashboard/cursos?curso=${encodeURIComponent(courseId)}`
    : "/dashboard/cursos";

  if (isLoading) return loadingText;

  if (AUTH_MOCK) {
    return (
      <p className="text-slate-600">
        Las evaluaciones requieren conexión con la API.
      </p>
    );
  }

  if (!token || user?.role !== "student") {
    return (
      <p className="text-slate-600">
        Necesitas una sesión de estudiante para acceder.
      </p>
    );
  }

  return (
    <EvaluationScreen
      key={`${evaluationId}:${token}`}
      evaluationId={evaluationId}
      token={token}
      backHref={backHref}
    />
  );
}

export default function EvaluationPage() {
  return (
    <Suspense fallback={loadingText}>
      <EvaluationPageContent />
    </Suspense>
  );
}
