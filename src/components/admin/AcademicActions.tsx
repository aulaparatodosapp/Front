"use client";

import { useState } from "react";
import type { CourseEnrollment, UpdateCourseStatusPayload } from "@/types/enrollment";

interface Props {
  enrollment: CourseEnrollment;
  saving: boolean;
  onChange: (payload: UpdateCourseStatusPayload) => void;
}

const button = "rounded px-3 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

/** Aprobación académica del curso: es lo que habilita el certificado. */
export default function AcademicActions({ enrollment, saving, onChange }: Props) {
  const { status, courseStatus, finalScore } = enrollment;
  const [score, setScore] = useState("");

  const student = `${enrollment.user?.name ?? ""} ${enrollment.user?.lastName ?? ""}`.trim() || "este estudiante";
  // El backend acepta de 0 a 100 con hasta 2 decimales
  const value = Number(score.replace(",", "."));
  const validScore = score === "" || (/^\d{1,3}([.,]\d{1,2})?$/.test(score) && value <= 100);

  function change(next: UpdateCourseStatusPayload["courseStatus"], question: string) {
    if (!window.confirm(question)) return;
    onChange({
      courseStatus: next,
      ...(next !== "in_progress" && score !== "" && { finalScore: value }),
    });
    setScore("");
  }

  return (
    <div className="mt-2 space-y-2">
      {finalScore !== null && <p className="text-xs text-slate-500">Nota: {Number(finalScore)}/100</p>}

      {courseStatus === "approved" ? (
        <button
          type="button"
          disabled={saving}
          onClick={() => change("in_progress", `¿Quitar la aprobación a ${student}? Ya no podrá descargar el certificado.`)}
          className={`${button} border border-slate-300 text-slate-700 hover:bg-slate-100`}
        >
          Quitar aprobación
        </button>
      ) : status === "approved" ? (
        <>
          <input
            type="text"
            inputMode="decimal"
            value={score}
            onChange={(event) => setScore(event.target.value.trim())}
            placeholder="Nota (opcional)"
            aria-label={`Nota final de ${student}, de 0 a 100`}
            aria-invalid={!validScore}
            className={`block w-32 border bg-white px-2 py-1 text-xs ${validScore ? "border-slate-300" : "border-red-500"}`}
          />
          {!validScore && <p className="text-xs text-red-600">Ingresá un número de 0 a 100.</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving || !validScore}
              onClick={() => change("approved", `¿Aprobar el curso de ${student}? Se le enviará el certificado por correo.`)}
              className={`${button} bg-green-700 text-white hover:bg-green-800`}
            >
              Aprobar curso
            </button>
            {courseStatus !== "failed" && (
              <button
                type="button"
                disabled={saving || !validScore}
                onClick={() => change("failed", `¿Marcar el curso de ${student} como no aprobado?`)}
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
