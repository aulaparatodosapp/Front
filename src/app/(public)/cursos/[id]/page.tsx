"use client";

import type { CourseLevel } from "@/types";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCourses } from "@/context/CourseContext";
import EnrollButton from "@/components/student/EnrollButton";
import AccessNotice from "@/components/courses/AccessNotice";
import { useAuth } from "@/context/AuthContext";
import { useCourseOutline } from "@/hooks/useCourseOutline";
import { obtenerImagenCurso } from "@/lib/courseImage";

const estilosNivel: Record<CourseLevel, string> = {
  Básico: "bg-green-100 text-green-800",
  Intermedio: "bg-blue-100 text-blue-800",
  Avanzado: "bg-purple-100 text-purple-800",
};

const estilosCategoria: Record<string, string> = {
  informatica: "bg-blue-100 text-blue-800",
  ofimatica: "bg-amber-100 text-amber-800",
  "ofimatica y productividad": "bg-amber-100 text-amber-800",
  diseno: "bg-pink-100 text-pink-800",
  programacion: "bg-violet-100 text-violet-800",
  "analisis de datos": "bg-cyan-100 text-cyan-800",
  tecnologia: "bg-emerald-100 text-emerald-800",
};

const modalidades = {
  virtual: "Virtual",
  presencial: "Presencial",
  hibrida: "Híbrida",
};

function normalizarTexto(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function DetalleCursoPage() {
  const params = useParams<{ id: string }>();

  const { courses, categories, loading, error } = useCourses();
  const { user } = useAuth();

  const { outline: currentContent, reload } =
    useCourseOutline(params.id);

  const curso = courses.find(
    (item) => item.id === params.id
  );

  if (loading) {
    return (
      <main className="p-6" role="status">
        Cargando curso...
      </main>
    );
  }

  if (error) {
    return (
      <main className="p-6 text-red-600" role="alert">
        {error}
      </main>
    );
  }

  if (!curso || curso.isActive !== true) {
    notFound();
  }

  const categoria =
    categories.find(
      (item) => item.id === curso.categoryId
    )?.nombre ||
    curso.categoryName ||
    "";

  const objetivos = curso.objetivos ?? [];
  const requisitos = curso.requisitos ?? [];
  const modulos = currentContent?.modules ?? [];

  const hayBloqueados = modulos.some(
    (modulo) => modulo.access === "locked"
  );

  const hayTotalClases = modulos.every(
    (modulo) => modulo.titlesAvailable
  );

  const totalClases = modulos.reduce(
    (total, modulo) => total + modulo.classes.length,
    0
  );

  const totalPremium = modulos.reduce(
    (total, modulo) =>
      total +
      modulo.classes.filter((clase) => clase.esPremium).length,
    0
  );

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

          <div className="flex flex-wrap items-center gap-3">
            {categoria && (
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  estilosCategoria[normalizarTexto(categoria)] ??
                  "bg-slate-200 text-slate-700"
                }`}
              >
                {categoria}
              </span>
            )}

            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                estilosNivel[curso.nivel]
              }`}
            >
              {curso.nivel}
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl text-4xl font-bold text-slate-900 md:text-5xl">
            {curso.nombre}
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            {curso.descripcion}
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
            {curso.duracionHoras !== undefined && (
              <span>
                Duración: {curso.duracionHoras} horas
              </span>
            )}

            {curso.modalidad && (
              <span>
                Modalidad: {modalidades[curso.modalidad]}
              </span>
            )}

            {curso.cuposDisponibles !== undefined && (
              <span>
                Cupos disponibles: {curso.cuposDisponibles}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* CONTENIDO PRINCIPAL */}
      <section className="mx-auto grid max-w-7xl items-start gap-10 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_360px]">

        {/* INFORMACIÓN DEL CURSO */}
        <div className="min-w-0 space-y-10">

          {/* DESCRIPCIÓN DETALLADA */}
          <div>
            <h2 className="mb-4 text-2xl font-bold text-slate-900">
              Acerca de este curso
            </h2>

            <p className="whitespace-pre-line leading-8 text-slate-600">
              {curso.descripcionDetallada?.trim() ||
                curso.descripcion}
            </p>
          </div>

          {/* OBJETIVOS DE APRENDIZAJE */}
          <div>
            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              ¿Qué aprenderás?
            </h2>

            {objetivos.length > 0 ? (
              <div className="border border-slate-200 bg-slate-50 p-6">
                <ul className="grid gap-5 sm:grid-cols-2">
                  {objetivos.map((objetivo, index) => (
                    <li
                      key={`${objetivo}-${index}`}
                      className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-700"
                      >
                        ✓
                      </span>

                      <span>{objetivo}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="leading-7 text-slate-600">
                Este curso todavía no tiene objetivos de
                aprendizaje registrados.
              </p>
            )}
          </div>

          {/* CONTENIDO DEL CURSO */}
          <div>
            <h2 className="mb-3 text-2xl font-bold text-slate-900">
              Contenido del curso
            </h2>

            {currentContent && !currentContent.error && (
              <p className="mb-5 text-sm text-slate-500">
                {modulos.length}{" "}
                {modulos.length === 1 ? "módulo" : "módulos"}

                {hayTotalClases &&
                  ` · ${totalClases} ${
                    totalClases === 1 ? "clase" : "clases"
                  }`}

                {hayTotalClases && totalPremium > 0 && (
                  <> · {totalPremium} premium</>
                )}
              </p>
            )}

            {hayBloqueados && (
              <AccessNotice
                courseId={curso.id}
                signedIn={!!user}
                enrollment={currentContent?.enrollment}
              />
            )}

            {!currentContent && (
              <p role="status" className="text-slate-600">
                Cargando contenido...
              </p>
            )}

            {currentContent?.error && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {currentContent.error}
              </p>
            )}

            {currentContent &&
              !currentContent.error &&
              modulos.length === 0 && (
                <div className="border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                  Este curso todavía no tiene módulos registrados.
                </div>
              )}

            <div className="space-y-4">
              {modulos.map((modulo, index) => (
                <div
                  key={modulo.id}
                  className="border border-slate-200 bg-slate-50 p-5"
                >
                  {/* ENCABEZADO DEL MÓDULO */}
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 font-semibold text-white">
                      {index + 1}
                    </span>

                    <div className="flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Módulo {modulo.orden}
                      </p>

                      <h3 className="mt-1 font-semibold text-slate-900">
                        {modulo.title}
                      </h3>

                      {modulo.titlesAvailable && (
                        <p className="mt-1 text-xs text-slate-500">
                          {modulo.classes.length}{" "}
                          {modulo.classes.length === 1
                            ? "clase"
                            : "clases"}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ESTADO DE ACCESO */}
                  {modulo.access === "locked" && (
                    <p className="mt-4 text-sm text-slate-500">
                      {currentContent?.enrollment === "approved"
                        ? "🔒 Todavía no tenés autorizado este módulo."
                        : "🔒 Contenido disponible con una inscripción aprobada."}
                    </p>
                  )}

                  {modulo.access === "error" && (
                    <p
                      role="alert"
                      className="mt-4 text-sm text-red-600"
                    >
                      No pudimos verificar el acceso a este módulo.
                    </p>
                  )}

                  {/* TÍTULOS DE LAS CLASES */}
                  {!modulo.titlesAvailable ? (
                    <div className="mt-4 border-t border-slate-200 pt-4">
                      <p className="text-sm text-slate-500">
                        No pudimos cargar el temario de este módulo.
                      </p>

                      <button
                        type="button"
                        onClick={reload}
                        className="mt-3 bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                      >
                        Reintentar
                      </button>
                    </div>
                  ) : modulo.classes.length > 0 ? (
                    <ul className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                      {modulo.classes.map((clase) => {
                        const bloqueada =
                          modulo.access !== "open" ||
                          (clase.bloqueada ?? clase.esPremium);

                        return (
                          <li
                            key={clase.id}
                            className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white p-3"
                          >
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              <span
                                aria-hidden="true"
                                className="shrink-0 text-lg"
                              >
                                {bloqueada ? "🔒" : "▷"}
                              </span>

                              <div className="min-w-0">
                                <p className="break-words text-sm font-medium text-slate-700">
                                  {clase.title}
                                </p>

                                {modulo.access === "open" &&
                                  clase.description && (
                                    <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                                      {clase.description}
                                    </p>
                                  )}
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                clase.esPremium
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {clase.esPremium
                                ? "Premium"
                                : "Gratuito"}
                            </span>

                            {modulo.access === "open" &&
                              clase.bloqueada &&
                              user?.role === "student" && (
                                <Link
                                  href="/dashboard/donaciones"
                                  aria-label={`Donar para desbloquear ${clase.title}`}
                                  className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                                >
                                  Donar para desbloquear
                                </Link>
                              )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-500">
                      Este módulo todavía no tiene clases registradas.
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* INFORMACIÓN PREMIUM */}
            {totalPremium > 0 && (
              <div className="mt-5 border border-amber-200 bg-amber-50 p-5">
                <h3 className="font-semibold text-amber-900">
                  🔒 Contenido premium
                </h3>

                <p className="mt-2 text-sm leading-6 text-amber-800">
                  Algunas clases de este curso están reservadas
                  para estudiantes con acceso premium.
                </p>
              </div>
            )}
          </div>

          {/* REQUISITOS */}
          <div>
            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              Requisitos
            </h2>

            {requisitos.length > 0 ? (
              <ul className="space-y-4">
                {requisitos.map((requisito, index) => (
                  <li
                    key={`${requisito}-${index}`}
                    className="flex items-start gap-3 leading-7 text-slate-600"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-slate-700"
                    />

                    <span>{requisito}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="leading-7 text-slate-600">
                Este curso todavía no tiene requisitos registrados.
              </p>
            )}
          </div>
        </div>

        {/* TARJETA LATERAL */}
        <aside id="inscripcion" className="scroll-mt-24 lg:sticky lg:top-24">
          <div className="overflow-hidden border border-slate-200 bg-white shadow-md">
            <Image
              unoptimized
              src={obtenerImagenCurso(
                curso.nombre,
                curso.imagen
              )}
              alt={curso.nombre}
              width={600}
              height={350}
              className="block h-56 w-full object-cover"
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

              <div className="my-6 divide-y divide-slate-200 bg-slate-50 px-4">
                {categoria && (
                  <div className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span>Categoría</span>

                    <span className="text-right font-semibold text-slate-900">
                      {categoria}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span>Nivel</span>

                  <span className="font-semibold text-slate-900">
                    {curso.nivel}
                  </span>
                </div>

                {curso.duracionHoras !== undefined && (
                  <div className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span>Duración</span>

                    <span className="font-semibold text-slate-900">
                      {curso.duracionHoras} horas
                    </span>
                  </div>
                )}

                {curso.modalidad && (
                  <div className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span>Modalidad</span>

                    <span className="font-semibold text-slate-900">
                      {modalidades[curso.modalidad]}
                    </span>
                  </div>
                )}

                {currentContent && !currentContent.error && (
                  <>
                    <div className="flex items-center justify-between gap-4 py-3 text-sm">
                      <span>Módulos</span>

                      <span className="font-semibold text-slate-900">
                        {modulos.length}
                      </span>
                    </div>

                    {hayTotalClases && (
                      <div className="flex items-center justify-between gap-4 py-3 text-sm">
                        <span>Clases</span>

                        <span className="font-semibold text-slate-900">
                          {totalClases}
                        </span>
                      </div>
                    )}
                  </>
                )}

                {curso.cuposDisponibles !== undefined && (
                  <div className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span>Cupos disponibles</span>

                    <span
                      className={`font-semibold ${
                        curso.cuposDisponibles > 0
                          ? "text-green-700"
                          : "text-red-600"
                      }`}
                    >
                      {curso.cuposDisponibles}
                    </span>
                  </div>
                )}
              </div>

              <EnrollButton
                key={curso.id}
                courseId={curso.id}
                courseName={curso.nombre}
                onEnrolled={reload}
              />
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}