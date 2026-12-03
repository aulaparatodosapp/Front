"use client";
import { useState, type SyntheticEvent } from "react";
import type { CourseModule } from "@/types";
import type { ModulePayload } from "@/types/catalog";
interface Props {
  onClose: () => void;
  onSave: (payload: ModulePayload) => Promise<void>;
  selectedModule: CourseModule | null;
  nextOrder: number;
}
export default function ModuleModal({ onClose, onSave, selectedModule, nextOrder }: Props) {
  const [title, setTitle] = useState(selectedModule?.title ?? "");
  const [order, setOrder] = useState(String(selectedModule?.orden ?? nextOrder));
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    if (!title.trim()) {
      setError("El nombre del módulo es obligatorio.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await onSave({ titulo: title.trim(), orden: Number(order) });
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : "No se pudo guardar el módulo.");
    } finally {
      setPending(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h2 className="mb-6 text-xl font-bold text-slate-800">{selectedModule ? "Editar módulo" : "Crear módulo"}</h2>
        <form onSubmit={submit}>
          <fieldset disabled={pending}>
            <label className="mb-4 block text-sm font-medium text-slate-700">
              Nombre del módulo
              <input
                required
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="mb-6 block text-sm font-medium text-slate-700">
              Orden del módulo
              <input
                required
                type="number"
                min={1}
                max={selectedModule ? nextOrder - 1 : nextOrder}
                step={1}
                readOnly={!selectedModule}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            {error && (
              <p role="alert" className="mb-4 text-sm text-red-600">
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
                {pending ? "Guardando..." : selectedModule ? "Guardar cambios" : "Crear módulo"}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
