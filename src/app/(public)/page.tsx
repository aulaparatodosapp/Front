
"use client";

import Image from "next/image";
import Link from "next/link";
import DonationsLink from "@/components/layout/DonationsLink";
import { useCourses } from "@/context/CourseContext";
import { obtenerImagenCurso } from "@/lib/courseImage";
import type { CourseLevel } from "@/types";

// COLORES DE LOS NIVELES

const coloresNivel: Record<CourseLevel, string> = {
  Básico: "bg-green-100 text-green-800",
  Intermedio: "bg-blue-100 text-blue-800",
  Avanzado: "bg-purple-100 text-purple-800",
};

// COLORES DE LAS CATEGORÍAS

const coloresCategoria: Record<string, string> = {
  informatica: "bg-sky-100 text-sky-800",
  ofimatica: "bg-amber-100 text-amber-800",
  "ofimatica y productividad": "bg-amber-100 text-amber-800",
  diseno: "bg-pink-100 text-pink-800",
  programacion: "bg-indigo-100 text-indigo-800",
  "analisis de datos": "bg-teal-100 text-teal-800",
  tecnologia: "bg-orange-100 text-orange-800",
};

// IMÁGENES DE LAS CATEGORÍAS

const imagenesCategoria: Record<string, string> = {
  informatica: "/images/courses/informatica.jpg",
  ofimatica: "/images/courses/ofimatica.jpg",
  "ofimatica y productividad": "/images/courses/ofimatica.jpg",
  diseno: "/images/courses/diseño-digital.jpg",
  programacion: "/images/courses/programación.jpg",
  "analisis de datos": "/images/courses/análisis-de-datos.jpg",
  tecnologia: "/images/courses/proyectos-digitales.jpg",
};

function normalizarTexto(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obtenerColorCategoria(nombre: string) {
  return (
    coloresCategoria[normalizarTexto(nombre)] ??
    "bg-slate-100 text-slate-700"
  );
}

function obtenerImagenCategoria(nombre: string) {
  return (
    imagenesCategoria[normalizarTexto(nombre)] ??
    "/images/home/hero-educacion.jpg"
  );
}

export default function HomePage() {
  const { courses, categories, loading, error } = useCourses();

  // CURSOS REALES Y PUBLICADOS

  const cursos = courses.filter(
    (curso) => curso.isActive === true
  );

  const niveles: {
    nombre: CourseLevel;
    descripcion: string;
    estilo: string;
  }[] = [
    {
      nombre: "Básico",
      descripcion: "Comienza desde cero",
      estilo: "border-green-200 bg-green-50",
    },
    {
      nombre: "Intermedio",
      descripcion: "Amplía tus conocimientos",
      estilo: "border-blue-200 bg-blue-50",
    },
    {
      nombre: "Avanzado",
      descripcion: "Perfecciona tus habilidades",
      estilo: "border-purple-200 bg-purple-50",
    },
  ];

  return (
    <div className="w-full bg-white">
      {/* BIENVENIDA */}

      <section className="w-full bg-slate-100">
        <div className="home-hero mx-auto max-w-7xl px-6 py-16">
          <div className="home-hero-text">
            <span className="inline-block rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
              Educación para todos
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-slate-900 md:text-5xl">
              Aprende hoy,
              <span className="block text-slate-600">
                construye tu futuro.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Descubre nuevas oportunidades de aprendizaje con
              nuestros cursos organizados en diferentes
              categorías y tres niveles: básico, intermedio
              y avanzado.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/cursos"
                className="rounded-lg bg-slate-900 px-7 py-3 font-semibold text-white transition hover:bg-slate-700"
              >
                Explorar cursos
              </Link>

              <Link
                href="/#nosotros"
                className="rounded-lg border border-slate-300 bg-white px-7 py-3 font-semibold text-slate-900 transition hover:bg-slate-50"
              >
                Conoce nuestra misión
              </Link>
            </div>
          </div>

          <div className="home-hero-image overflow-hidden rounded-2xl shadow-md">
            <Image
              src="/images/home/hero-educacion.jpg"
              alt="Estudiantes aprendiendo juntos"
              width={600}
              height={400}
              priority
              className="block h-80 w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* ESTADO DE CARGA */}

      {loading ? (
        <section className="mx-auto max-w-7xl px-6 py-12 text-center">
          <p role="status" className="text-slate-600">
            Cargando cursos y categorías...
          </p>
        </section>
      ) : error ? (
        <section className="mx-auto max-w-7xl px-6 py-12 text-center">
          <p role="alert" className="font-semibold text-red-600">
            {error}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white"
          >
            Volver a intentar
          </button>
        </section>
      ) : (
        <>
          {/* NIVELES DE APRENDIZAJE */}

          <section className="mx-auto max-w-7xl px-6 py-12">
            <div className="grid gap-5 md:grid-cols-3">
              {niveles.map((nivel) => {
                const cantidad = cursos.filter(
                  (curso) => curso.nivel === nivel.nombre
                ).length;

                return (
                  <div
                    key={nivel.nombre}
                    className={`rounded-xl border p-6 text-center ${nivel.estilo}`}
                  >
                    <h2 className="font-bold text-slate-900">
                      {cantidad}{" "}
                      {cantidad === 1 ? "curso" : "cursos"}{" "}
                      de nivel {nivel.nombre.toLowerCase()}
                    </h2>

                    <p className="mt-2 text-sm text-slate-600">
                      {nivel.descripcion}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* CATEGORÍAS DE APRENDIZAJE */}

          <section
            id="categorias"
            className="border-t border-slate-200 bg-slate-50 py-16"
          >
            <div className="mx-auto max-w-7xl px-6">
              <div className="mb-10 text-center">
                <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
                  Explora nuestras categorías
                </h2>

                <p className="mx-auto mt-4 max-w-2xl text-slate-600">
                  Encuentra el área de aprendizaje que mejor
                  se adapte a tus intereses y objetivos.
                </p>
              </div>

              {categories.length === 0 && (
                <p className="text-center text-slate-600">
                  No hay categorías disponibles por el momento.
                </p>
              )}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                  gap: "24px",
                }}
              >
                {categories.map((categoria) => {
                  const cantidadCursos = cursos.filter(
                    (curso) =>
                      curso.categoryId === categoria.id
                  ).length;

                  return (
                    <Link
                      key={categoria.id}
                      href={`/cursos?categoria=${encodeURIComponent(categoria.id)}`}
                      className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      {/* IMAGEN DE LA CATEGORÍA */}

                      <div className="h-40 w-full overflow-hidden">
                        <Image
                          src={obtenerImagenCategoria(categoria.nombre)}
                          alt={categoria.nombre}
                          width={600}
                          height={350}
                          className="block h-40 w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>

                      {/* INFORMACIÓN DE LA CATEGORÍA */}

                      <div className="flex flex-1 flex-col p-6">
                        <span
                          className={`mb-3 w-fit rounded-full px-3 py-1 text-xs font-semibold ${obtenerColorCategoria(categoria.nombre)}`}
                        >
                          {cantidadCursos}{" "}
                          {cantidadCursos === 1
                            ? "curso"
                            : "cursos"}
                        </span>

                        <h3 className="mb-3 text-xl font-bold text-slate-900">
                          {categoria.nombre}
                        </h3>

                        <p className="mb-5 text-sm leading-6 text-slate-600">
                          {categoria.descripcion ||
                            "Descubre los cursos disponibles en esta categoría."}
                        </p>

                        <span className="mt-auto font-semibold text-slate-900">
                          Explorar categoría →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CURSOS ORGANIZADOS POR CATEGORÍA */}

          <section className="border-t border-slate-200 bg-white py-16">
            <div className="mx-auto max-w-7xl px-6">
              <div className="mb-12 text-center">
                <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
                  Descubre nuestros cursos
                </h2>

                <p className="mx-auto mt-4 max-w-2xl text-slate-600">
                  Encuentra el curso ideal para desarrollar tus
                  habilidades digitales, según tus intereses
                  y nivel de conocimiento.
                </p>
              </div>

              {cursos.length === 0 && (
                <p className="text-center text-slate-600">
                  No hay cursos disponibles por el momento.
                </p>
              )}

              {categories.map((categoria) => {
                const cursosCategoria = cursos.filter(
                  (curso) =>
                    curso.categoryId === categoria.id
                );

                if (cursosCategoria.length === 0) {
                  return null;
                }

                return (
                  <div key={categoria.id} className="mb-12">
                    {/* ENCABEZADO DE LA CATEGORÍA */}

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-2xl font-bold text-slate-900">
                          {categoria.nombre}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${obtenerColorCategoria(categoria.nombre)}`}
                        >
                          {cursosCategoria.length}{" "}
                          {cursosCategoria.length === 1
                            ? "curso"
                            : "cursos"}
                        </span>
                      </div>

                      <Link
                        href={`/cursos?categoria=${encodeURIComponent(categoria.id)}`}
                        className="text-sm font-semibold text-slate-600 transition hover:text-slate-900"
                      >
                        Ver categoría →
                      </Link>
                    </div>

                    {/* TARJETAS DE LOS CURSOS */}

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
                        gap: "24px",
                      }}
                    >
                      {cursosCategoria.map((curso) => (
                        <article
                          key={curso.id}
                          className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                        >
                          {/* IMAGEN DEL CURSO */}

                          <div className="h-44 w-full overflow-hidden">
                            <Image
                              unoptimized
                              src={obtenerImagenCurso(
                                curso.nombre,
                                curso.imagen
                              )}
                              alt={curso.nombre}
                              width={600}
                              height={350}
                              className="block h-44 w-full object-cover"
                            />
                          </div>

                          {/* INFORMACIÓN DEL CURSO */}

                          <div className="flex min-h-64 flex-1 flex-col p-6">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${coloresNivel[curso.nivel]}`}
                              >
                                {curso.nivel}
                              </span>

                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${obtenerColorCategoria(categoria.nombre)}`}
                              >
                                {categoria.nombre}
                              </span>
                            </div>

                            <h4 className="mb-3 text-xl font-bold text-slate-900">
                              {curso.nombre}
                            </h4>

                            <p className="mb-5 line-clamp-3 text-sm leading-6 text-slate-600">
                              {curso.descripcion}
                            </p>

                            <Link
                              href={`/cursos/${curso.id}`}
                              className="mt-auto block rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700"
                            >
                              Ver curso
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="mt-12 text-center">
                <Link
                  href="/cursos"
                  className="inline-block rounded-lg border border-slate-300 px-8 py-3 font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Ver catálogo de cursos
                </Link>
              </div>
            </div>
          </section>
        </>
      )}

      {/* SOBRE NOSOTROS */}

      <section id="nosotros" className="bg-slate-50 py-20">
        <div
          className="mx-auto max-w-7xl px-6"
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
            gap: "40px",
            alignItems: "center",
          }}
        >
          <div className="overflow-hidden rounded-2xl shadow-md">
            <Image
              src="/images/home/sobre-nosotros.jpg"
              alt="Docente ayudando a estudiantes"
              width={600}
              height={400}
              className="block h-80 w-full object-cover"
            />
          </div>

          <div>
            <span className="font-semibold text-slate-600">
              Nuestra organización
            </span>

            <h2 className="mt-4 text-3xl font-bold text-slate-900 md:text-4xl">
              Educación que transforma vidas
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              En Aula para Todos creemos que la educación debe
              estar al alcance de todas las personas. Nuestro
              objetivo es ofrecer oportunidades de aprendizaje
              que permitan desarrollar habilidades digitales.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Queremos acompañarte en cada etapa de tu
              formación, desde tus primeros conocimientos
              hasta el desarrollo de proyectos digitales.
            </p>

            <Link
              href="/cursos"
              className="mt-8 inline-block rounded-lg bg-slate-900 px-7 py-3 font-semibold text-white transition hover:bg-slate-700"
            >
              Conoce nuestros cursos
            </Link>
          </div>
        </div>
      </section>

      {/* COMUNIDAD */}

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
          <div className="min-w-0">
            <span className="font-semibold text-slate-600">
              Aprendemos juntos
            </span>

            <h2 className="mt-4 text-3xl font-bold text-slate-900 md:text-4xl">
              Una comunidad que crece contigo
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              El aprendizaje es una oportunidad para compartir
              conocimientos, descubrir nuevas habilidades y
              construir un mejor futuro.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Nuestra comunidad busca impulsar el acceso a la
              educación digital y fomentar el crecimiento
              personal y profesional.
            </p>

            <Link
              href="/cursos"
              className="mt-8 inline-block rounded-lg border border-slate-300 px-7 py-3 font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Empieza a aprender
            </Link>
          </div>

          <div className="w-full overflow-hidden rounded-2xl shadow-md">
            <Image
              src="/images/home/comunidad.jpg"
              alt="Comunidad de estudiantes"
              width={600}
              height={400}
              className="block h-72 w-full object-cover sm:h-96"
            />
          </div>
        </div>
      </section>

      {/* DONACIONES */}

      <section className="bg-slate-900 py-20 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">
            Ayúdanos a transformar vidas
          </h2>

          <p className="mx-auto mt-6 max-w-2xl leading-8 text-slate-300">
            Tu apoyo puede ayudar a que más personas tengan
            acceso a oportunidades de educación y desarrollen
            habilidades para su futuro.
          </p>

          <DonationsLink className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-semibold text-slate-900 transition hover:bg-slate-200">
            Quiero donar
          </DonationsLink>
        </div>
      </section>
    </div>
  );
}
