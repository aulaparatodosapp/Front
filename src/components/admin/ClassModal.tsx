"use client";
import { useState, type SyntheticEvent } from "react";
import type { CourseClass } from "@/types";
import type { LessonPayload } from "@/types/catalog";
interface Props {
  onClose: () => void;
  onSave: (payload: LessonPayload) => Promise<void>;
  selectedClass: CourseClass | null;
  nextOrder: number;
}
export default function ClassModal({ onClose, onSave, selectedClass, nextOrder }: Props) {
  const [title, setTitle] = useState(selectedClass?.title ?? "");
  const [description, setDescription] = useState(selectedClass?.description ?? "");
  const [videoUrl, setVideoUrl] = useState(selectedClass?.videoUrl ?? "");
  const [content, setContent] = useState(selectedClass?.content ?? "");
  const [order, setOrder] = useState(String(selectedClass?.orden ?? nextOrder));
  const [premium, setPremium] = useState(selectedClass?.esPremium ?? false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const metadataOnly = selectedClass !== null && selectedClass.contentAvailable === false;
  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    if (!title.trim()) {
      setError("El título de la clase es obligatorio.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await onSave({
        titulo: title.trim(),
        descripcion: description.trim() || null,
        orden: Number(order),
        esPremium: premium,
        ...(!metadataOnly || videoUrl.trim() ? { videoUrl: videoUrl.trim() || null } : {}),
        ...(!metadataOnly || content.trim() ? { contenido: content.trim() || null } : {}),
      });
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : "No se pudo guardar la clase.");
    } finally {
      setPending(false);
    }
  };
  const field = "mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="mb-6 text-xl font-bold text-slate-800">{selectedClass ? "Editar clase" : "Crear clase"}</h2>
        <form onSubmit={submit}>
          <fieldset disabled={pending} className="flex flex-col gap-4">
            <label className="text-sm font-medium text-slate-700">
              Título de la clase
              <input
                required
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={field}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Descripción (opcional)
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className={field}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Orden de la clase
              <input
                required
                type="number"
                min={1}
                max={selectedClass ? nextOrder - 1 : nextOrder}
                readOnly={!selectedClass}
                step={1}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className={field}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={premium} onChange={(e) => setPremium(e.target.checked)} /> Clase Premium
            </label>
            {metadataOnly && (
              <p className="text-sm text-slate-600">
                Esta consulta no incluye el video ni el contenido guardados. Si dejás esos campos vacíos, se conservarán
                sus valores actuales.
              </p>
            )}
            <label className="text-sm font-medium text-slate-700">
              Video (URL opcional)
              <input
                type="url"
                pattern="https?://.+"
                maxLength={500}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className={field}
                placeholder="https://..."
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Contenido escrito (opcional)
              <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={5} className={field} />
            </label>
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-4 py-2 text-slate-600"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
              >
                {pending ? "Guardando..." : selectedClass ? "Guardar cambios" : "Crear clase"}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
