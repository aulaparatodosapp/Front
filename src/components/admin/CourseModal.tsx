"use client";
import { useState, type SyntheticEvent } from "react";
import { useCourses } from "@/context/CourseContext";
import { courseLevelCode } from "@/services/courses/courseService";
import type { Course, CourseLevel } from "@/types";
import type { CourseModality, CoursePayload } from "@/types/catalog";

interface Props {
  onClose: () => void;
  onSave: (id: string | undefined, payload: CoursePayload) => Promise<void>;
  course: Course | null;
}
const inputClass = "rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-blue-500";
export default function CourseModal({ onClose, onSave, course }: Props) {
  const { categories } = useCourses();
  const [name, setName] = useState(course?.nombre ?? "");
  const [description, setDescription] = useState(course?.descripcion ?? "");
  const [level, setLevel] = useState<CourseLevel | "">(course?.nivel ?? "");
  const [category, setCategory] = useState(course?.categoryId ?? "");
  const [image, setImage] = useState(course?.imagen?.startsWith("http") ? course.imagen : "");
  const [duration, setDuration] = useState(String(course?.duracionHoras ?? ""));
  const [modality, setModality] = useState<CourseModality | "">(course?.modalidad ?? "");
  const [slots, setSlots] = useState(String(course?.cuposDisponibles ?? 5));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || !level || !modality) return;
    if (!name.trim() || !description.trim()) {
      setError("Completá el nombre y la descripción.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await onSave(course?.id, {
        titulo: name.trim(),
        descripcion: description.trim(),
        nivel: courseLevelCode[level],
        categoryId: category,
        imagenUrl: image.trim() || null,
        duracionHoras: Number(duration),
        modalidad: modality,
        cuposDisponibles: Number(slots),
      });
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : "No se pudo guardar el curso.");
    } finally {
      setPending(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-bold text-slate-800">{course ? "Editar curso" : "Crear nuevo curso"}</h2>
        <form onSubmit={submit}>
          <fieldset disabled={pending} className="mt-4 flex flex-col gap-3">
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Nombre del curso
              <input
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Descripción
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Categoría
              <select required value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                <option value="">Seleccionar categoría</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Nivel
              <select
                required
                value={level}
                onChange={(e) => setLevel(e.target.value as CourseLevel)}
                className={inputClass}
              >
                <option value="">Seleccionar nivel</option>
                {(["Básico", "Intermedio", "Avanzado"] as const).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Duración en horas
              <input
                required
                type="number"
                min={1}
                step={1}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Modalidad
              <select
                required
                value={modality}
                onChange={(e) => setModality(e.target.value as CourseModality)}
                className={inputClass}
              >
                <option value="">Seleccionar modalidad</option>
                <option value="virtual">Virtual</option>
                <option value="presencial">Presencial</option>
                <option value="hibrida">Híbrida</option>
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Cupos disponibles
              <input
                required
                type="number"
                min={0}
                max={5}
                step={1}
                value={slots}
                onChange={(e) => setSlots(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Imagen del curso (URL opcional)
              <input
                type="url"
                pattern="https?://.+"
                maxLength={500}
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className={inputClass}
                placeholder="https://..."
              />
            </label>
            {!course && (
              <p className="text-sm text-slate-600">
                El curso se crea deshabilitado. Podés habilitarlo desde el listado.
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            <div className="mt-4 flex justify-end gap-3">
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {pending ? "Guardando..." : course ? "Guardar cambios" : "Crear curso"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Cancelar
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
