"use client";

import { useState, type SyntheticEvent } from "react";
import { useCourses } from "@/context/CourseContext";
import { AUTH_MOCK } from "@/config/api";
import { courseLevelCode } from "@/services/courses/courseService";
import type { Course, CourseLevel } from "@/types";
import type {
  CourseModality,
  CoursePayload,
} from "@/types/catalog";

interface Props {
  onClose: () => void;
  onSave: (
    id: string | undefined,
    payload: CoursePayload,
    mockImageUrl?: string | null
  ) => Promise<Course>;
  onUploadImage: (id: string, file: File) => Promise<Course>;
  onDeleteImage: (id: string) => Promise<Course>;
  course: Course | null;
}

const inputClass =
  "w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-blue-500";

interface ListFieldProps {
  title: string;
  description: string;
  placeholder: string;
  buttonText: string;
  values: string[];
  onChange: (values: string[]) => void;
}

function ListField({
  title,
  description,
  placeholder,
  buttonText,
  values,
  onChange,
}: ListFieldProps) {
  const updateItem = (index: number, value: string) => {
    onChange(
      values.map((item, position) =>
        position === index ? value : item
      )
    );
  };

  const removeItem = (index: number) => {
    onChange(
      values.filter((_, position) => position !== index)
    );
  };

  const addItem = () => {
    onChange([...values, ""]);
  };

  return (
    <div className="border border-slate-200 bg-slate-50 p-4">

      <h3 className="text-sm font-semibold text-slate-800">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        {description}
      </p>

      <div className="mt-4 space-y-3">

        {values.map((value, index) => (
          <div
            key={index}
            className="flex items-start gap-2"
          >
            <span className="mt-2 shrink-0 text-sm font-medium text-slate-500">
              {index + 1}.
            </span>

            <input
              type="text"
              value={value}
              onChange={(e) =>
                updateItem(index, e.target.value)
              }
              placeholder={placeholder}
              aria-label={`${title} ${index + 1}`}
              className={inputClass}
            />

            <button
              type="button"
              onClick={() => removeItem(index)}
              aria-label={`Eliminar elemento ${index + 1} de ${title}`}
              className="shrink-0 cursor-pointer border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
            >
              ×
            </button>
          </div>
        ))}

        {values.length === 0 && (
          <p className="text-xs text-slate-500">
            No hay elementos registrados.
          </p>
        )}

      </div>

      <button
        type="button"
        onClick={addItem}
        className="mt-4 cursor-pointer border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
      >
        + {buttonText}
      </button>

    </div>
  );
}

export default function CourseModal({
  onClose,
  onSave,
  onUploadImage,
  onDeleteImage,
  course,
}: Props) {
  const { categories } = useCourses();
  const [courseId, setCourseId] = useState(course?.id);

  const [name, setName] = useState(
    course?.nombre ?? ""
  );

  const [description, setDescription] = useState(
    course?.descripcion ?? ""
  );

  const [detailedDescription, setDetailedDescription] =
    useState(course?.descripcionDetallada ?? "");

  const [objectives, setObjectives] = useState<string[]>(
    course?.objetivos ?? []
  );

  const [requirements, setRequirements] = useState<string[]>(
    course?.requisitos ?? []
  );

  const [level, setLevel] = useState<CourseLevel | "">(
    course?.nivel ?? ""
  );

  const [category, setCategory] = useState(
    course?.categoryId ?? ""
  );

  const [imageUrl, setImageUrl] = useState(
    course?.imagen?.startsWith("http")
      ? course.imagen
      : ""
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const [duration, setDuration] = useState(
    String(course?.duracionHoras ?? "")
  );

  const [modality, setModality] = useState<
    CourseModality | ""
  >(course?.modalidad ?? "");

  const [slots, setSlots] = useState(
    String(course?.cuposDisponibles ?? 5)
  );

  const [pending, setPending] = useState(false);

  const [error, setError] = useState("");

  const submit = async (
    event: SyntheticEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (pending || !level || !modality) return;

    if (!name.trim() || !description.trim()) {
      setError("Completá el nombre y la descripción.");
      return;
    }

    if (!category) {
      setError("Seleccioná una categoría.");
      return;
    }

    const cleanObjectives = objectives
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const cleanRequirements = requirements
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const cleanDetailedDescription =
      detailedDescription.trim() || null;

    setPending(true);
    setError("");

    try {
      const saved = await onSave(courseId, {
        titulo: name.trim(),

        descripcion: description.trim(),

        ...(!course ||
        cleanDetailedDescription !==
          (course.descripcionDetallada?.trim() || null)
          ? {
              descripcionDetallada: cleanDetailedDescription,
            }
          : {}),

        ...(!course ||
        JSON.stringify(cleanObjectives) !==
          JSON.stringify(course.objetivos ?? [])
          ? { objetivos: cleanObjectives }
          : {}),

        ...(!course ||
        JSON.stringify(cleanRequirements) !==
          JSON.stringify(course.requisitos ?? [])
          ? { requisitos: cleanRequirements }
          : {}),

        nivel: courseLevelCode[level],

        categoryId: category,

        duracionHoras: Number(duration),

        modalidad: modality,

        cuposDisponibles: Number(slots),
      }, AUTH_MOCK ? imageUrl.trim() || null : undefined);

      setCourseId(saved.id);

      if (!AUTH_MOCK) {
        let updated = saved;
        if (imageFile) {
          updated = await onUploadImage(saved.id, imageFile);
          setImageFile(null);
        } else if (removeImage && imageUrl) {
          updated = await onDeleteImage(saved.id);
          setRemoveImage(false);
        }
        setImageUrl(updated.imagen?.startsWith("http") ? updated.imagen : "");
      }

      onClose();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el curso."
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-modal-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >

        {/* ENCABEZADO */}
        <div className="mb-6 border-b border-slate-200 pb-4">

          <h2
            id="course-modal-title"
            className="text-xl font-bold text-slate-800"
          >
            {courseId
              ? "Editar curso"
              : "Crear nuevo curso"}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Completá la información que se mostrará a los
            estudiantes en el catálogo de cursos.
          </p>

        </div>

        <form onSubmit={submit}>

          <fieldset
            disabled={pending}
            className="flex flex-col gap-6"
          >

            {/* INFORMACIÓN GENERAL */}
            <section className="space-y-4">

              <h3 className="text-base font-bold text-slate-800">
                Información general
              </h3>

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
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  className={inputClass}
                />

                <span className="text-xs font-normal text-slate-500">
                  Descripción breve que aparecerá en el
                  catálogo de cursos.
                </span>
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Descripción detallada (opcional)

                <textarea
                  rows={5}
                  value={detailedDescription}
                  onChange={(e) =>
                    setDetailedDescription(e.target.value)
                  }
                  className={inputClass}
                  placeholder="Describe el contenido, propósito y alcance del curso..."
                />

                <span className="text-xs font-normal text-slate-500">
                  Esta información aparecerá en la sección
                  Acerca de este curso.
                </span>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">

                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                  Categoría

                  <select
                    required
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Seleccionar categoría
                    </option>

                    {categories.map((item) => (
                      <option
                        key={item.id}
                        value={item.id}
                      >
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
                    onChange={(e) =>
                      setLevel(
                        e.target.value as CourseLevel | ""
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Seleccionar nivel
                    </option>

                    {(
                      [
                        "Básico",
                        "Intermedio",
                        "Avanzado",
                      ] as const
                    ).map((item) => (
                      <option key={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

              </div>

            </section>

            {/* OBJETIVOS Y REQUISITOS */}
            <section className="space-y-4 border-t border-slate-200 pt-5">

              <h3 className="text-base font-bold text-slate-800">
                Información académica
              </h3>

              <ListField
                title="Objetivos de aprendizaje"
                description="Indica qué conocimientos y habilidades adquirirá el estudiante al completar el curso."
                placeholder="Escribe un objetivo de aprendizaje..."
                buttonText="Agregar objetivo"
                values={objectives}
                onChange={setObjectives}
              />

              <ListField
                title="Requisitos"
                description="Indica los conocimientos, herramientas o condiciones necesarias para realizar el curso."
                placeholder="Escribe un requisito..."
                buttonText="Agregar requisito"
                values={requirements}
                onChange={setRequirements}
              />

            </section>

            {/* CONFIGURACIÓN DEL CURSO */}
            <section className="space-y-4 border-t border-slate-200 pt-5">

              <h3 className="text-base font-bold text-slate-800">
                Configuración del curso
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                  Duración en horas

                  <input
                    required
                    type="number"
                    min={1}
                    step={1}
                    value={duration}
                    onChange={(e) =>
                      setDuration(e.target.value)
                    }
                    className={inputClass}
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                  Modalidad

                  <select
                    required
                    value={modality}
                    onChange={(e) =>
                      setModality(
                        e.target.value as CourseModality | ""
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Seleccionar modalidad
                    </option>

                    <option value="virtual">
                      Virtual
                    </option>

                    <option value="presencial">
                      Presencial
                    </option>

                    <option value="hibrida">
                      Híbrida
                    </option>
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
                    onChange={(e) =>
                      setSlots(e.target.value)
                    }
                    className={inputClass}
                  />
                </label>

              </div>

              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Imagen del curso

                {AUTH_MOCK ? (
                  <input
                    type="url"
                    pattern="https?://.+"
                    maxLength={500}
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className={inputClass}
                    placeholder="https://..."
                  />
                ) : (
                  <>
                    {imageUrl && !removeImage && (
                      <div className="flex flex-wrap items-center gap-3">
                        <a href={imageUrl} target="_blank" rel="noreferrer" className="break-all text-sm text-blue-700 underline">
                          Ver imagen actual
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setRemoveImage(true);
                            setImageFile(null);
                          }}
                          className="text-sm font-semibold text-red-700 underline"
                        >
                          Eliminar imagen
                        </button>
                      </div>
                    )}
                    {removeImage && (
                      <p className="text-sm text-amber-700">
                        La imagen se eliminarÃ¡ de Cloudinary al guardar el curso.
                      </p>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0] ?? null;
                        if (!file) return;
                        if (file.size > 5 * 1024 * 1024) {
                          setError("La imagen no puede superar los 5 MB.");
                          setImageFile(null);
                          event.currentTarget.value = "";
                          return;
                        }
                        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                          setError("La imagen debe ser JPG, PNG o WEBP.");
                          setImageFile(null);
                          event.currentTarget.value = "";
                          return;
                        }
                        setError("");
                        setImageFile(file);
                        setRemoveImage(false);
                      }}
                      className={inputClass}
                    />
                    {imageFile && (
                      <p className="text-xs text-slate-600">
                        Nueva imagen: {imageFile.name} (se carga al guardar el curso).
                      </p>
                    )}
                    {!imageUrl && !imageFile && !removeImage && (
                      <p className="text-xs font-normal text-slate-500">
                        Formatos JPG, PNG o WEBP; mÃ¡ximo 5 MB. Si el curso es nuevo, primero se crea y luego se carga la imagen.
                      </p>
                    )}
                  </>
                )}

                <span className="text-xs font-normal text-slate-500">
                  Si no se proporciona una URL, se utilizará
                  la imagen correspondiente al curso o la
                  imagen predeterminada.
                </span>
              </label>

            </section>

            {/* INFORMACIÓN PARA CURSOS NUEVOS */}
            {!courseId && (
              <p className="border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
                El curso se crea deshabilitado. Podés
                habilitarlo desde el listado.
              </p>
            )}

            {/* MENSAJES DE ERROR */}
            {error && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            {/* BOTONES */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">

              <button
                type="submit"
                className="cursor-pointer bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
              >
                {pending
                  ? "Guardando..."
                  : course
                    ? "Guardar cambios"
                    : "Crear curso"}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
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
