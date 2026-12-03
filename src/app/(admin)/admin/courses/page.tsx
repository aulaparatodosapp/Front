"use client";
import { useState } from "react";

import { useToast } from "@/context/ToastContext";
import type { CoursePayload } from "@/types/catalog";
import CourseModal from "@/components/admin/CourseModal";
import type { Course } from "@/types";
import Link from "next/link";
import { useCourses } from "@/context/CourseContext";

const Courses = () => {
  const { courses, categories, loading, error, saveCourse, toggleCourse } = useCourses();
  const { notify } = useToast();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);


  const handleSaveCourse = async (id: string | undefined, payload: CoursePayload) => {
    await saveCourse(id, payload);
    notify("Curso guardado correctamente.", "success");
  };
  const handleToggleCourse = async (id: string) => {
    const course = courses.find(item => item.id === id);
    if (!course || pendingId) return;
    if (!window.confirm(course.isActive ? "¿Estás seguro de que querés deshabilitar este curso?" : "¿Querés volver a habilitar este curso?")) return;
    setPendingId(id);
    try { await toggleCourse(course); }
    catch (error) { notify(error instanceof Error ? error.message : "No se pudo cambiar el estado.", "error"); }
    finally { setPendingId(null); }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Gestión de cursos
          </h1>

          <h2 className="mt-2 text-slate-600">
            Administrá los cursos, sus contenidos y niveles de Aula para Todos.
          </h2>
        </div>

        <button
          disabled={loading || !!error || categories.length === 0}
          onClick={() => {setSelectedCourse(null); setIsModalOpen(true)}}
          className="rounded-md bg-slate-900 px-2 py-2 text-sm font-semibold text-white cursor-pointer shadow-md transition hover:bg-slate-700"
        >
          + Crear curso
        </button>
      </div>

      {isModalOpen && (
        <CourseModal
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveCourse}
          course={selectedCourse}
        />
      )}

      <section className="mt-6">
        {loading && <p role="status">Cargando cursos...</p>}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((curso) => (
            <div
              key={curso.id}
              className={`rounded-xl border p-3 shadow-md ${curso.isActive ? "border-blue-200 bg-white" : "border-slate-400 bg-slate-300" }`}>                                                  
              <p className="min-h-14 text-lg font-semibold text-slate-800">
                {curso.nombre}
              </p>

              <p className="mt-2 min-h-20 text-sm text-slate-600">
                {curso.descripcion}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Categoría: {categories.find((cat) => cat.id === curso.categoryId)?.nombre ?? curso.categoryName}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Nivel: {curso.nivel}
              </p>

              <img
                src={curso.imagen}
                alt={`Imagen del curso ${curso.nombre}`}
                className="mt-4 h-32 w-full rounded-lg object-cover"
              />

              <button
                onClick={() => {
                  setSelectedCourse(curso);
                  setIsModalOpen(true);
                }}
                className="mt-4 rounded-lg bg-slate-700 px-4 py-2 text-white cursor-pointer"
              >
                Editar
              </button>

              <button
                disabled={pendingId !== null}
                onClick={() => void handleToggleCourse(curso.id)}
                className={`${curso.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                    } text-white px-4 py-2 ml-2 cursor-pointer rounded-lg transition-colors`}
                  >
                {curso.isActive ? "Deshabilitar" : "Habilitar"}
              </button>

              <button><Link href={`/admin/courses/${curso.id}/content`}
               className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
                Gestionar contenidos
                </Link></button>
                </div>
          ))}
            </div>
      </section>
    </main>
  );
};

export default Courses;
