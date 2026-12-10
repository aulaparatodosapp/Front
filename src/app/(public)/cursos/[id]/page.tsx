"use client";
import { useEffect, useState } from "react";
import { courseService } from "@/services/courses/courseService";
import type { CourseModule } from "@/types";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCourses } from "@/context/CourseContext";
import type { CourseLevel } from "@/types";
import EnrollButton from "@/components/student/EnrollButton";
import { obtenerImagenCurso } from "@/lib/courseImage";


const estilosNivel: Record<CourseLevel, string> = {
  Básico: "bg-green-100 text-green-800",
  Intermedio: "bg-blue-100 text-blue-800",
  Avanzado: "bg-purple-100 text-purple-800",
};

export default function DetalleCursoPage() {
  const params = useParams<{ id: string }>();
  const { courses, loading, error } = useCourses();
  const [content, setContent] = useState<{ id: string; modules: CourseModule[]; error: string } | null>(null);
  useEffect(() => {
    let cancelled = false;
    courseService.content(params.id).then(modules => {
      if (!cancelled) setContent({ id: params.id, modules, error: "" });
    }).catch((error: unknown) => {
      if (!cancelled) setContent({ id: params.id, modules: [], error: error instanceof Error ? error.message : "No se pudo cargar el contenido." });
    });
    return () => { cancelled = true; };
  }, [params.id]);
  const currentContent = content?.id === params.id ? content : null;

  const curso = courses.find(
    (item) => item.id === params.id
  );

  if (loading) return <main className="p-6" role="status">Cargando curso...</main>;
  if (error) return <main className="p-6 text-red-600" role="alert">{error}</main>;

  if (!curso || curso.isActive !== true) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white text-slate-700">
      {/* ENCABEZADO */}
      <section className="bg-slate-50 px-6 py-14">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/cursos"
            className="mb-6 inline-block text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            ← Volver a cursos
          </Link>

          <span
            className={`block w-fit rounded-full px-3 py-1 text-sm font-semibold ${estilosNivel[curso.nivel]}`}
          >
            {curso.nivel}
          </span>

          <h1 className="mt-5 max-w-3xl text-4xl font-bold text-slate-900 md:text-5xl">
            {curso.nombre}
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            {curso.descripcion}
          </p>
        </div>
      </section>

      {/* CONTENIDO */}
      <section
        className="mx-auto max-w-7xl px-6 py-14"
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
          gap: "40px",
          alignItems: "start",
        }}
      >
        {/* INFORMACIÓN DEL CURSO */}
        <div className="space-y-10">
          {/* DESCRIPCIÓN */}
          <div>
            <h2 className="mb-4 text-2xl font-bold text-slate-900">
              Acerca de este curso
            </h2>

            <p className="leading-8 text-slate-600">
              {curso.descripcion} Este curso está diseñado
              para ayudarte a desarrollar nuevas habilidades
              mediante contenidos organizados por módulos.
            </p>
          </div>

          {/* BENEFICIOS PENDIENTES */}
          <div>
            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              ¿Qué aprenderás?
            </h2>

            <p className="leading-7 text-slate-600">
              Próximamente vas a poder conocer los objetivos y
              aprendizajes que ofrece este curso.
            </p>
          </div>

          {/* MÓDULOS */}
          <div>
            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              Contenido del curso
            </h2>

            <div className="space-y-4">
              {!currentContent && <p role="status">Cargando contenido...</p>}
              {currentContent?.error && <p role="alert" className="text-red-600">{currentContent.error}</p>}
              {currentContent?.modules.map((modulo, index) => (
                <div
                  key={modulo.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 font-semibold text-white">
                      {index + 1}
                    </span>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Módulo {modulo.orden}
                      </p>

                      <h3 className="font-semibold text-slate-900">
                        {modulo.title}
                      </h3>
                    </div>
                  </div>

                  {modulo.classes.length > 0 && (
                    <ul className="mt-4 space-y-2 border-t border-slate-200 pt-4">
                      {modulo.classes.map((clase) => (
                        <li
                          key={clase.id}
                          className="flex items-center gap-2 text-sm text-slate-600"
                        >
                          <span className="text-violet-600">✓</span>
                          {clase.title}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* REQUISITOS PENDIENTES */}
          <div>
            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              Requisitos
            </h2>

            <p className="leading-7 text-slate-600">
              Próximamente se informarán los requisitos necesarios
              para realizar este curso.
            </p>
          </div>
        </div>

        {/* TARJETA LATERAL */}
        <aside>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
            {/* FOTOGRAFÍA */}
            <Image
  unoptimized
  src={obtenerImagenCurso(curso.nombre, curso.imagen)}
  alt={curso.nombre}
  width={600}
  height={350}
  className="block h-64 w-full object-cover"
/>

            {/* INFORMACIÓN DE INSCRIPCIÓN */}
            <div className="p-6">
              <h2 className="text-xl font-bold text-slate-900">
                Comienza a aprender
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Explora el contenido de este curso y prepárate
                para desarrollar nuevas habilidades.
              </p>

              <div className="mt-6 rounded-lg bg-slate-100 p-4">
                <p className="text-sm text-slate-600">
                  Nivel del curso
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {curso.nivel}
                </p>
              </div>

              <EnrollButton
                key={curso.id}
                courseId={curso.id}
                courseName={curso.nombre}
              />
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
