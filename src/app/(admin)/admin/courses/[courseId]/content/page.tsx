"use client";
import AlertMessage from "@/components/AlertMessage";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ModuleModal from "@/components/admin/ModuleModal";
import ClassModal from "@/components/admin/ClassModal";
import { useCourses } from "@/context/CourseContext";
import { useAuth } from "@/context/AuthContext";
import { courseService } from "@/services/courses/courseService";
import type { CourseModule, CourseClass } from "@/types";
import type { ModulePayload, LessonPayload } from "@/types/catalog";

function reordered<T extends { id: string; orden: number }>(
  items: T[],
  saved: T
): T[] {
  const result = items
    .filter((item) => item.id !== saved.id)
    .sort((a, b) => a.orden - b.orden);

  result.splice(saved.orden - 1, 0, saved);

  return result.map((item, index) => ({
    ...item,
    orden: index + 1,
  }));
}

export default function ContentPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { token } = useAuth();

  const {
    courses,
    loading,
    error: courseError,
  } = useCourses();

  const course = courses.find(
    (item) => item.id === courseId
  );

  const owner = courseId + ":" + (token ?? "");

  const [data, setData] = useState<{
    owner: string;
    modules: CourseModule[];
    error: string;
  } | null>(null);

  const [moduleModal, setModuleModal] = useState<{
    selected: CourseModule | null;
  } | null>(null);

  const [classModal, setClassModal] = useState<{
    moduleId: string;
    selected: CourseClass | null;
  } | null>(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    courseService
      .content(courseId, token)
      .then((modules) => {
        if (!cancelled) {
          setData({
            owner,
            modules,
            error: "",
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setData({
            owner,
            modules: [],
            error:
              error instanceof Error
                ? error.message
                : "No se pudo cargar el contenido.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, token, owner]);

  const current = data?.owner === owner ? data : null;
  const modules = current?.modules ?? [];

  const saveModule = async (payload: ModulePayload) => {
    if (!token) {
      throw new Error("Volvé a iniciar sesión.");
    }

    const saved = await courseService.saveModule(
      courseId,
      moduleModal?.selected?.id,
      payload,
      token
    );

    setData((previous) =>
      previous?.owner === owner
        ? {
            ...previous,
            modules: reordered(previous.modules, {
              ...saved,
              classes:
                previous.modules.find(
                  (item) => item.id === saved.id
                )?.classes ?? saved.classes,
            }),
          }
        : previous
    );
  };

  const saveClass = async (payload: LessonPayload) => {
    if (!token || !classModal) {
      throw new Error("Volvé a iniciar sesión.");
    }

    const saved = await courseService.saveLesson(
      courseId,
      classModal.moduleId,
      classModal.selected?.id,
      payload,
      token
    );

    setData((previous) =>
      previous?.owner === owner
        ? {
            ...previous,
            modules: previous.modules.map((module) =>
              module.id === classModal.moduleId
                ? {
                    ...module,
                    classes: reordered(module.classes, saved),
                  }
                : module
            ),
          }
        : previous
    );
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <Link
        href="/admin/courses"
        className="mb-4 inline-block text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        ← Volver a cursos
      </Link>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          Gestión de contenidos
        </h1>

        <p className="mt-2 text-slate-600">
          Administrá los módulos, clases y evaluaciones de este curso.
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Curso: {course?.nombre}
        </p>

        <button
          disabled={
            loading ||
            !course ||
            !current ||
            !!current.error
          }
          onClick={() =>
            setModuleModal({ selected: null })
          }
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
        >
          Crear módulo
        </button>
      </div>

      {(loading || !current) && (
        <p role="status">
          Cargando contenido...
        </p>
      )}

      {(courseError || current?.error) && (
        <>
          <AlertMessage title={courseError || current?.error} />
          <p className="mb-4 text-slate-600">{courseError || current?.error}</p>
        </>
      )}

      {!loading && !courseError && !course && (
        <p>Curso no encontrado.</p>
      )}

      {current &&
        !current.error &&
        modules.length === 0 && (
          <p className="text-slate-600">
            Este curso todavía no tiene módulos.
          </p>
        )}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <div
            key={module.id}
            className="flex h-full flex-col rounded-xl border border-blue-200 bg-white p-5 shadow-md"
          >
            <h2 className="text-lg font-semibold text-slate-800">
              {module.title}
            </h2>

            <button
              onClick={() =>
                setModuleModal({ selected: module })
              }
              className="mt-2 rounded-lg bg-amber-500 px-3 py-1 text-sm font-semibold text-white hover:bg-amber-600"
            >
              Editar módulo
            </button>

            <p className="mt-2 text-sm text-slate-600">
              Orden: {module.orden}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              Clases: {module.classes.length}
            </p>

            <div className="mt-4 space-y-3">
              {module.classes.length === 0 && (
                <p className="text-sm text-slate-500">
                  Este módulo todavía no tiene clases.
                </p>
              )}

              {module.classes.map((lesson) => (
                <div
                  key={lesson.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <p className="font-medium text-slate-700">
                    {lesson.orden}. {lesson.title}
                  </p>

                  <p className="text-sm text-slate-600">
                    {lesson.esPremium ? "Premium" : "Estándar"}
                  </p>

                  <button
                    onClick={() =>
                      setClassModal({
                        moduleId: module.id,
                        selected: lesson,
                      })
                    }
                    className="mt-2 rounded-lg bg-amber-500 px-3 py-1 text-sm font-semibold text-white hover:bg-amber-600"
                  >
                    Editar
                  </button>

                  {lesson.contentAvailable === false ? (
                    <p className="mt-1 text-sm text-slate-500">
                      El video y el contenido no están incluidos
                      en esta consulta.
                    </p>
                  ) : (
                    <>
                      {lesson.videoUrl && (
                        <p className="mt-1 text-sm text-blue-600">
                          Video: Disponible
                        </p>
                      )}

                      {lesson.content && (
                        <p className="mt-1 text-sm text-slate-600">
                          Contenido escrito: Disponible
                        </p>
                      )}

                      {!lesson.videoUrl && !lesson.content && (
                        <p className="mt-1 text-sm text-slate-500">
                          Sin video ni contenido escrito.
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-auto flex flex-col gap-2 pt-4">
              <button
                onClick={() =>
                  setClassModal({
                    moduleId: module.id,
                    selected: null,
                  })
                }
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Agregar clase
              </button>

              <Link
                href={`/admin/courses/${courseId}/evaluations/${module.id}`}
                className="bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Gestionar evaluaciones
              </Link>
            </div>
          </div>
        ))}
      </section>

      {moduleModal && (
        <ModuleModal
          selectedModule={moduleModal.selected}
          nextOrder={modules.length + 1}
          onSave={saveModule}
          onClose={() => setModuleModal(null)}
        />
      )}

      {classModal && (
        <ClassModal
          selectedClass={classModal.selected}
          nextOrder={
            (modules.find(
              (module) => module.id === classModal.moduleId
            )?.classes.length ?? 0) + 1
          }
          onSave={saveClass}
          onClose={() => setClassModal(null)}
        />
      )}
    </main>
  );
}