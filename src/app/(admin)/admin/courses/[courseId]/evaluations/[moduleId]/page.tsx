"use client";

import AlertMessage from "@/components/AlertMessage";
import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { evaluationService } from "@/services/evaluations/evaluationService";
import { showConfirm } from "@/lib/alerts";

import type {
  Evaluation,
  EvaluationPayload,
  EvaluationQuestion,
  QuestionPayload,
  AdminEvaluationResultsResponse,
  EvaluationResultStatus,
} from "@/types/evaluation";

const inputClass =
  "mt-1 block w-full border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-700";

const buttonClass =
  "bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryClass =
  "border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50";

const dangerClass =
  "bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50";

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "No se pudo completar la operación.";
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("es-EC");
}

function localDate(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 16);
}

// =====================================================
// FORMULARIO DE EVALUACIONES
// =====================================================

function EvaluationDateTimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [date, setDate] = useState(() =>
    value
      ? value.slice(8, 10) + "/" +
        value.slice(5, 7) + "/" +
        value.slice(0, 4)
      : ""
  );

  const [time, setTime] = useState(() => value.slice(11, 16));

  function update(nextDate: string, nextTime: string) {
    if (nextDate.length !== 10 || nextTime.length !== 5) {
      onChange("");
      return;
    }

    const [day, month, year] = nextDate.split("/");
    onChange(year + "-" + month + "-" + day + "T" + nextTime);
  }

  return (
    <fieldset className="min-w-0 space-y-1">
      <legend className="text-sm font-medium text-slate-700">
        {label}
      </legend>

      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          inputMode="numeric"
          placeholder="DD/MM/AAAA"
          aria-label={label + " (DD/MM/AAAA)"}
          required
          maxLength={10}
          value={date}
          onChange={(event) => {
            const digits = event.target.value
              .replace(/\D/g, "")
              .slice(0, 8);

            const formatted = [
              digits.slice(0, 2),
              digits.slice(2, 4),
              digits.slice(4, 8),
            ].filter(Boolean).join("/");

            setDate(formatted);
            update(formatted, time);
          }}
          className={inputClass}
        />

        <input
          type="text"
          inputMode="numeric"
          placeholder="HH:MM (24 h)"
          aria-label={label + " (hora en formato de 24 horas)"}
          required
          maxLength={5}
          pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
          title="Ingresa una hora entre 00:00 y 23:59"
          value={time}
          onChange={(event) => {
            const digits = event.target.value
              .replace(/\D/g, "")
              .slice(0, 4);

            const formatted = digits.length > 2
              ? digits.slice(0, 2) + ":" + digits.slice(2)
              : digits;

            setTime(formatted);
            update(date, formatted);
          }}
          className={inputClass}
        />
      </div>
    </fieldset>
  );
}

function EvaluationForm({
  evaluation,
  onSave,
  onClose,
}: {
  evaluation?: Evaluation;
  onSave: (payload: EvaluationPayload) => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(evaluation?.titulo ?? "");
  const [description, setDescription] = useState(
    evaluation?.descripcion ?? ""
  );

  const [start, setStart] = useState(
    localDate(evaluation?.fechaInicio)
  );

  const [end, setEnd] = useState(
    localDate(evaluation?.fechaFin)
  );

  const [duration, setDuration] = useState(
    String(evaluation?.duracionMinutos ?? 30)
  );

  const [attempts, setAttempts] = useState(
    String(evaluation?.intentosMaximos ?? 1)
  );

  const [percentage, setPercentage] = useState(
    String(evaluation?.porcentajeAprobacion ?? 70)
  );

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending) return;

    setError("");

    if (!title.trim()) {
      setError("Ingresa el título de la evaluación.");
      return;
    }

    const validDateFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

    if (
      !validDateFormat.test(start) ||
      !validDateFormat.test(end) ||
      start.startsWith("0000-") ||
      end.startsWith("0000-")
    ) {
      setError("Ingresa fechas completas con un año de cuatro dígitos.");
      return;
    }

    const startDate = new Date(start);
    const endDate = new Date(end);
    const minutes = Number(duration);
    const maxAttempts = Number(attempts);
    const passPercentage = Number(percentage);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      localDate(startDate.toISOString()) !== start ||
      localDate(endDate.toISOString()) !== end
    ) {
      setError("Ingresa fechas y horas válidas.");
      return;
    }

    if (endDate <= startDate) {
      setError("La fecha de cierre debe ser posterior a la apertura.");
      return;
    }

    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > (endDate.getTime() - startDate.getTime()) / 60000
    ) {
      setError("Revisa la duración de la evaluación.");
      return;
    }

    if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
      setError("Debe permitirse al menos un intento.");
      return;
    }

    if (passPercentage < 0.01 || passPercentage > 100) {
      setError("El porcentaje de aprobación debe estar entre 0,01 y 100.");
      return;
    }

    setPending(true);

    try {
      await onSave({
        titulo: title.trim(),
        descripcion: description.trim(),
        fechaInicio: startDate.toISOString(),
        fechaFin: endDate.toISOString(),
        duracionMinutos: minutes,
        intentosMaximos: maxAttempts,
        porcentajeAprobacion: passPercentage,
      });

      onClose();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 border border-slate-200 bg-white p-5"
    >
      <h2 className="text-lg font-bold text-slate-900">
        {evaluation ? "Editar evaluación" : "Crear evaluación"}
      </h2>

      <fieldset disabled={pending} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Título
          <input
            required
            maxLength={150}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Descripción e instrucciones
          <textarea
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={inputClass}
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <EvaluationDateTimeField
            label="Fecha y hora de apertura"
            value={start}
            onChange={setStart}
          />

          <EvaluationDateTimeField
            label="Fecha y hora de cierre"
            value={end}
            onChange={setEnd}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Duración en minutos
            <input
              type="number"
              required
              min={1}
              step={1}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Intentos permitidos
            <input
              type="number"
              required
              min={1}
              step={1}
              value={attempts}
              onChange={(event) => setAttempts(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Porcentaje de aprobación
            <input
              type="number"
              required
              min={0.01}
              max={100}
              step={0.01}
              value={percentage}
              onChange={(event) => setPercentage(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        {error && (
          <>
            <AlertMessage title={error} />
            <p className="text-sm text-slate-600">{error}</p>
          </>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className={secondaryClass}
          >
            Cancelar
          </button>

          <button type="submit" className={buttonClass}>
            {pending ? "Guardando..." : "Guardar evaluación"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

// =====================================================
// FORMULARIO DE PREGUNTAS
// =====================================================

function QuestionForm({
  question,
  nextOrder,
  onSave,
  onClose,
}: {
  question?: EvaluationQuestion;
  nextOrder: number;
  onSave: (payload: QuestionPayload) => Promise<void>;
  onClose: () => void;
}) {
  const originalOptions = question
    ? [...question.opciones].sort((a, b) => a.orden - b.orden)
    : [];

  const [statement, setStatement] = useState(
    question?.enunciado ?? ""
  );

  const [score, setScore] = useState(
    String(question?.puntaje ?? 10)
  );

  const [order, setOrder] = useState(
    String(question?.orden ?? nextOrder)
  );

  const [options, setOptions] = useState<string[]>(
    question
      ? originalOptions.map((option) => option.texto)
      : ["", ""]
  );

  const [correct, setCorrect] = useState(
    originalOptions.findIndex((option) => option.esCorrecta)
  );

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  function removeOption(index: number) {
    if (options.length <= 2) return;

    setOptions((previous) =>
      previous.filter((_, position) => position !== index)
    );

    setCorrect((previous) =>
      previous === index
        ? -1
        : previous > index
          ? previous - 1
          : previous
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending) return;

    setError("");

    if (!statement.trim() || options.some((option) => !option.trim())) {
      setError("Completa el enunciado y todas las opciones.");
      return;
    }

    if (correct < 0 || correct >= options.length) {
      setError("Selecciona exactamente una respuesta correcta.");
      return;
    }

    const normalized = options.map((option) =>
      option.trim().toLowerCase()
    );

    if (new Set(normalized).size !== options.length) {
      setError("Las opciones de respuesta no pueden repetirse.");
      return;
    }

    const points = Number(score);
    const position = Number(order);

    if (!Number.isFinite(points) || points < 0.01) {
      setError("El puntaje debe ser mayor a cero.");
      return;
    }

    if (
      !Number.isInteger(position) ||
      position < 1 ||
      position > (question ? nextOrder - 1 : nextOrder)
    ) {
      setError("Revisa el orden de la pregunta.");
      return;
    }

    setPending(true);

    try {
      await onSave({
        enunciado: statement.trim(),
        puntaje: points,
        orden: position,
        opciones: options.map((option, index) => ({
          texto: option.trim(),
          esCorrecta: index === correct,
          orden: index + 1,
        })),
      });

      onClose();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 border border-slate-200 bg-slate-50 p-5"
    >
      <h3 className="font-bold text-slate-900">
        {question ? "Editar pregunta" : "Agregar pregunta"}
      </h3>

      <fieldset disabled={pending} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Enunciado
          <textarea
            required
            rows={3}
            value={statement}
            onChange={(event) => setStatement(event.target.value)}
            className={inputClass}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Puntaje
            <input
              required
              type="number"
              min={0.01}
              max={999999.99}
              step={0.01}
              value={score}
              onChange={(event) => setScore(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Orden
            <input
              required
              type="number"
              min={1}
              max={question ? nextOrder - 1 : nextOrder}
              readOnly={!question}
              value={order}
              onChange={(event) => setOrder(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <p className="text-sm font-semibold text-slate-700">
          Opciones de respuesta
        </p>

        <p className="text-xs text-slate-500">
          Marca la opción correcta.
        </p>

        {options.map((option, index) => (
          <div
            key={index}
            className="flex items-center gap-3"
          >
            <input
              type="radio"
              name="correct-option"
              aria-label={`Marcar opción ${index + 1} como correcta`}
              checked={correct === index}
              onChange={() => setCorrect(index)}
            />

            <input
              required
              aria-label={`Opción ${index + 1}`}
              value={option}
              placeholder={`Opción ${index + 1}`}
              onChange={(event) =>
                setOptions((previous) =>
                  previous.map((item, position) =>
                    position === index
                      ? event.target.value
                      : item
                  )
                )
              }
              className="min-w-0 flex-1 border border-slate-300 bg-white px-3 py-2 text-sm"
            />

            <button
              type="button"
              disabled={options.length <= 2}
              onClick={() => removeOption(index)}
              className="text-sm font-semibold text-red-600 disabled:opacity-30"
            >
              Quitar
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setOptions((previous) => [...previous, ""])
          }
          className={secondaryClass}
        >
          + Agregar opción
        </button>

        {error && (
          <>
            <AlertMessage title={error} />
            <p className="text-sm text-slate-600">{error}</p>
          </>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className={secondaryClass}
          >
            Cancelar
          </button>

          <button type="submit" className={buttonClass}>
            {pending ? "Guardando..." : "Guardar pregunta"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

// =====================================================
// RESULTADOS DE EVALUACIONES
// =====================================================

const resultLabels: Record<EvaluationResultStatus, string> = {
  not_started: "Sin rendir",
  in_progress: "En progreso",
  approved: "Aprobado",
  retry_available: "Reintento disponible",
  failed: "No aprobado",
};

function EvaluationResults({
  evaluationId,
  token,
}: {
  evaluationId: string;
  token: string;
}) {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);

  const [result, setResult] = useState<{
    key: string;
    data: AdminEvaluationResultsResponse | null;
    error: string;
  } | null>(null);

  const key = `${evaluationId}:${page}:${retry}:${token}`;

  useEffect(() => {
    let cancelled = false;

    evaluationService
      .getAdminResults(evaluationId, token, page)
      .then((data) => {
        if (!cancelled) {
          setResult({ key, data, error: "" });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setResult({
            key,
            data: null,
            error: errorMessage(error),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [evaluationId, token, page, key]);

  const current = result?.key === key ? result : null;

  if (!current) {
    return <p role="status">Cargando resultados...</p>;
  }

  if (current.error || !current.data) {
    return (
      <div className="space-y-2">
        <>
          <AlertMessage title={current.error} />
          <p className="text-sm text-slate-600">{current.error}</p>
        </>

        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          className={secondaryClass}
        >
          Reintentar
        </button>
      </div>
    );
  }

  const data = current.data;
  const stats = data.estadisticas;

  return (
    <section className="space-y-4">
      <h3 className="font-bold text-slate-900">
        Resultados de estudiantes
      </h3>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Estudiantes", stats.totalEstudiantes],
          ["Aprobados", stats.aprobados],
          ["No aprobados", stats.desaprobados],
          ["En progreso", stats.enProgreso],
          ["Sin rendir", stats.sinRendir],
          ["Reintento disponible", stats.conReintentoDisponible],
          [
            "Promedio",
            stats.promedioCalificaciones === null
              ? "Sin resultados"
              : `${stats.promedioCalificaciones}%`,
          ],
        ].map(([label, value]) => (
          <div
            key={label}
            className="border border-slate-200 bg-slate-50 p-3"
          >
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {value}
            </p>
          </div>
        ))}
      </div>

      {data.data.length === 0 ? (
        <p className="text-sm text-slate-500">
          No hay estudiantes habilitados para esta evaluación.
        </p>
      ) : (
        <div className="overflow-x-auto border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-3">Estudiante</th>
                <th className="p-3">Intentos</th>
                <th className="p-3">Mejor nota</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {data.data.map((student) => (
                <tr key={student.inscripcionId}>
                  <td className="p-3">
                    <p className="font-semibold">
                      {student.nombre} {student.apellido}
                    </p>

                    <p className="text-xs text-slate-500">
                      {student.email}
                    </p>
                  </td>

                  <td className="p-3">
                    {student.intentosRealizados} / {student.intentosMaximos}
                  </td>

                  <td className="p-3">
                    {student.mejorCalificacion === null
                      ? "Sin nota"
                      : `${student.mejorCalificacion}%`}
                  </td>

                  <td className="p-3">
                    {resultLabels[student.estado]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((value) => value - 1)}
          className={secondaryClass}
        >
          Anterior
        </button>

        <p className="text-sm text-slate-500">
          Página {page} de {Math.max(1, data.totalPages)}
        </p>

        <button
          type="button"
          disabled={page >= data.totalPages}
          onClick={() => setPage((value) => value + 1)}
          className={secondaryClass}
        >
          Siguiente
        </button>
      </div>
    </section>
  );
}

// =====================================================
// DETALLE ADMINISTRATIVO
// =====================================================

function EvaluationDetail({
  evaluation,
  token,
  onChanged,
  onDeleted,
}: {
  evaluation: Evaluation;
  token: string;
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const [questionForm, setQuestionForm] = useState<
    EvaluationQuestion | null | undefined
  >(undefined);

  const [questions, setQuestions] = useState<
    EvaluationQuestion[] | null
  >(null);

  const [questionError, setQuestionError] = useState("");
  const [actionError, setActionError] = useState("");
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    evaluationService
      .listQuestions(evaluation.id, token)
      .then((items) => {
        if (!cancelled) {
          setQuestions(items);
          setQuestionError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setQuestionError(errorMessage(error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [evaluation.id, token, revision]);

  function refresh() {
    setRevision((value) => value + 1);
    onChanged();
  }

  async function perform(
    action: () => Promise<unknown>,
    deleted = false
  ) {
    if (pending) return;

    setPending(true);
    setActionError("");

    try {
      await action();

      if (deleted) {
        onDeleted();
      } else {
        refresh();
      }
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-5 border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {evaluation.titulo}
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            {evaluation.descripcion}
          </p>
        </div>

        <span
          className={`px-3 py-1 text-xs font-semibold ${
            evaluation.activo
              ? "bg-green-100 text-green-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {evaluation.activo ? "Publicada" : "Borrador"}
        </span>
      </div>

      <div className="grid gap-2 bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-2">
        <p>Apertura: {formatDate(evaluation.fechaInicio)}</p>
        <p>Cierre: {formatDate(evaluation.fechaFin)}</p>
        <p>Duración: {evaluation.duracionMinutos} minutos</p>
        <p>Intentos: {evaluation.intentosMaximos}</p>
        <p>Aprobación: {evaluation.porcentajeAprobacion}%</p>
        <p>Puntaje máximo: {evaluation.puntajeMaximo}</p>
      </div>

      {actionError && (
        <>
          <AlertMessage title={actionError} />
          <p className="text-sm text-slate-600">{actionError}</p>
        </>
      )}

      <div className="flex flex-wrap gap-2">
        {!evaluation.activo ? (
          <>
            <button
              type="button"
              disabled={pending || editing || questionForm !== undefined}
              onClick={() => setEditing(true)}
              className={secondaryClass}
            >
              Editar evaluación
            </button>

            <button
              type="button"
              disabled={
                pending ||
                editing ||
                questionForm !== undefined ||
                evaluation.cantidadPreguntas === 0
              }
              onClick={() => void (async () => {
                if (await showConfirm({ title: "¿Publicar esta evaluación?", text: "Estará disponible para los estudiantes.", confirmText: "Publicar" })) {
                  await perform(() => evaluationService.publish(evaluation.id, token));
                }
              })()}
              className="bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
            >
              Publicar
            </button>

            <button
              type="button"
              disabled={pending || editing || questionForm !== undefined}
              onClick={() => void (async () => {
                if (await showConfirm({ title: "¿Eliminar esta evaluación?", text: "Esta acción no se puede deshacer.", confirmText: "Eliminar" })) {
                  await perform(() => evaluationService.remove(evaluation.id, token), true);
                }
              })()}
              className={dangerClass}
            >
              Eliminar
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => void (async () => {
              if (await showConfirm({ title: "¿Despublicar esta evaluación?", confirmText: "Despublicar" })) {
                await perform(() => evaluationService.unpublish(evaluation.id, token));
              }
            })()}
            className={secondaryClass}
          >
            Despublicar
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowResults((value) => !value)}
          className={buttonClass}
        >
          {showResults ? "Ocultar resultados" : "Ver resultados"}
        </button>
      </div>

      {editing && (
        <EvaluationForm
          evaluation={evaluation}
          onClose={() => setEditing(false)}
          onSave={async (payload) => {
            await evaluationService.update(
              evaluation.id,
              payload,
              token
            );

            refresh();
          }}
        />
      )}

      <div className="border-t border-slate-200 pt-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-900">
            Preguntas
          </h3>

          {!evaluation.activo && (
            <button
              type="button"
              disabled={
                pending ||
                editing ||
                !questions ||
                !!questionError ||
                questionForm !== undefined
              }
              onClick={() => setQuestionForm(null)}
              className={buttonClass}
            >
              + Agregar pregunta
            </button>
          )}
        </div>

        {questionError ? (
          <div>
            <>
              <AlertMessage title={questionError} />
              <p className="text-sm text-slate-600">{questionError}</p>
            </>

            <button
              type="button"
              onClick={refresh}
              className="mt-2 text-sm font-semibold underline"
            >
              Reintentar
            </button>
          </div>
        ) : !questions ? (
          <p role="status" className="text-sm text-slate-500">
            Cargando preguntas...
          </p>
        ) : questions.length === 0 ? (
          <p className="text-sm text-slate-500">
            Esta evaluación todavía no tiene preguntas.
          </p>
        ) : (
          <div className="space-y-3">
            {[...questions]
              .sort((a, b) => a.orden - b.orden)
              .map((question) => (
                <article
                  key={question.id}
                  className="border border-slate-200 bg-slate-50 p-4"
                >
                  <h4 className="font-semibold text-slate-900">
                    {question.orden}. {question.enunciado}
                  </h4>

                  <p className="mt-1 text-xs text-slate-500">
                    {question.puntaje} puntos
                  </p>

                  <ul className="mt-3 space-y-2">
                    {[...question.opciones]
                      .sort((a, b) => a.orden - b.orden)
                      .map((option) => (
                        <li
                          key={option.id}
                          className={`border px-3 py-2 text-sm ${
                            option.esCorrecta
                              ? "border-green-200 bg-green-50 text-green-800"
                              : "border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          {option.texto}

                          {option.esCorrecta && (
                            <span className="ml-2 font-semibold">
                              ✓ Correcta
                            </span>
                          )}
                        </li>
                      ))}
                  </ul>

                  {!evaluation.activo && (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={
                          pending ||
                          editing ||
                          questionForm !== undefined
                        }
                        onClick={() => setQuestionForm(question)}
                        className={secondaryClass}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        disabled={
                          pending ||
                          editing ||
                          questionForm !== undefined
                        }
                        onClick={() => void (async () => {
                          if (await showConfirm({ title: "¿Eliminar esta pregunta?", text: "La pregunta se quitará de la evaluación.", confirmText: "Eliminar" })) {
                            await perform(() => evaluationService.removeQuestion(question.id, token));
                          }
                        })()}
                        className={dangerClass}
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </article>
              ))}
          </div>
        )}
      </div>

      {questionForm !== undefined && !evaluation.activo && (
        <QuestionForm
          key={questionForm?.id ?? "new"}
          question={questionForm ?? undefined}
          nextOrder={(questions?.length ?? 0) + 1}
          onClose={() => setQuestionForm(undefined)}
          onSave={async (payload) => {
            if (questionForm) {
              await evaluationService.updateQuestion(
                questionForm.id,
                payload,
                token
              );
            } else {
              await evaluationService.createQuestion(
                evaluation.id,
                payload,
                token
              );
            }

            refresh();
          }}
        />
      )}

      {showResults && (
        <div className="border-t border-slate-200 pt-5">
          <EvaluationResults
            evaluationId={evaluation.id}
            token={token}
          />
        </div>
      )}
    </section>
  );
}

// =====================================================
// LISTADO DE EVALUACIONES
// =====================================================

function EvaluationWorkspace({
  moduleId,
  token,
}: {
  moduleId: string;
  token: string;
}) {
  const [data, setData] = useState<{
    items: Evaluation[];
    error: string;
  } | null>(null);

  const [revision, setRevision] = useState(0);
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    evaluationService
      .listAdmin(moduleId, token)
      .then((items) => {
        if (!cancelled) {
          setData({ items, error: "" });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setData({
            items: [],
            error: errorMessage(error),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [moduleId, token, revision]);

  function refresh() {
    setRevision((value) => value + 1);
  }

  const items = data?.items ?? [];

  const selected = items.find(
    (evaluation) => evaluation.id === selectedId
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">
          Evaluaciones del módulo
        </h2>

        <button
          type="button"
          disabled={creating || !data || !!data.error}
          onClick={() => setCreating(true)}
          className={buttonClass}
        >
          + Crear evaluación
        </button>
      </div>

      {creating && (
        <EvaluationForm
          onClose={() => setCreating(false)}
          onSave={async (payload) => {
            const saved = await evaluationService.create(
              moduleId,
              payload,
              token
            );

            setSelectedId(saved.id);
            refresh();
          }}
        />
      )}

      {!data ? (
        <p role="status" className="text-slate-500">
          Cargando evaluaciones...
        </p>
      ) : data.error ? (
        <div className="space-y-3 border border-red-200 bg-red-50 p-4">
          <>
            <AlertMessage title={data.error} />
            <p className="text-sm text-slate-600">{data.error}</p>
          </>

          <button
            type="button"
            onClick={refresh}
            className={secondaryClass}
          >
            Reintentar
          </button>
        </div>
      ) : items.length === 0 ? (
        <p className="border border-slate-200 bg-white p-5 text-sm text-slate-500">
          Este módulo todavía no tiene evaluaciones.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((evaluation) => (
            <button
              key={evaluation.id}
              type="button"
              onClick={() =>
                setSelectedId(
                  selectedId === evaluation.id
                    ? null
                    : evaluation.id
                )
              }
              className={`border p-4 text-left ${
                selectedId === evaluation.id
                  ? "border-slate-900 bg-slate-50"
                  : "border-slate-200 bg-white hover:border-slate-500"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-slate-900">
                  {evaluation.titulo}
                </h3>

                <span
                  className={`px-2 py-1 text-xs font-semibold ${
                    evaluation.activo
                      ? "bg-green-100 text-green-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {evaluation.activo ? "Publicada" : "Borrador"}
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-600">
                {evaluation.cantidadPreguntas} preguntas ·{" "}
                {evaluation.duracionMinutos} minutos
              </p>

              <p className="mt-2 text-sm font-semibold text-slate-900">
                {selectedId === evaluation.id
                  ? "Ocultar detalle"
                  : "Gestionar evaluación"}
              </p>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <EvaluationDetail
          key={selected.id}
          evaluation={selected}
          token={token}
          onChanged={refresh}
          onDeleted={() => {
            setSelectedId(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}

// =====================================================
// PÁGINA PRINCIPAL
// =====================================================

export default function AdminEvaluationsPage() {
  const { courseId, moduleId } = useParams<{
    courseId: string;
    moduleId: string;
  }>();

  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return <p className="p-6">Cargando sesión...</p>;
  }

  if (!user || user.role !== "admin" || !token) {
    return (
      <>
        <AlertMessage icon="warning" title="No tienes permiso para administrar evaluaciones." />
        <p className="p-6 text-slate-600">No tienes permiso para administrar evaluaciones.</p>
      </>
    );
  }

  return (
    <main className="min-h-screen space-y-6 bg-slate-100 p-6">
      <Link
        href={`/admin/courses/${courseId}/content`}
        className="inline-block text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        ← Volver a gestión de contenidos
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Gestión de evaluaciones
        </h1>

        <p className="mt-2 text-slate-600">
          Administra las evaluaciones, preguntas y resultados
          de este módulo.
        </p>
      </div>

      {AUTH_MOCK ? (
        <p className="border bg-white p-5 text-sm text-slate-600">
          La gestión de evaluaciones requiere conexión con la API.
        </p>
      ) : (
        <EvaluationWorkspace
          key={`${moduleId}:${token}`}
          moduleId={moduleId}
          token={token}
        />
      )}
    </main>
  );
}
