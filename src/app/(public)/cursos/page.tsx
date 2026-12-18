
"use client";

import AlertMessage from "@/components/AlertMessage";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCourses } from "@/context/CourseContext";
import { obtenerImagenCurso } from "@/lib/courseImage";
import type { CourseLevel } from "@/types";

const niveles = [
  "Todos",
  "Básico",
  "Intermedio",
  "Avanzado",
] as const;

type FiltroNivel = (typeof niveles)[number];

// COLORES DE LOS NIVELES

const estilosNivel: Record<CourseLevel, string> = {
  Básico: "bg-green-100 text-green-800",
  Intermedio: "bg-blue-100 text-blue-800",
  Avanzado: "bg-purple-100 text-purple-800",
};

// COLORES DE LAS CATEGORÍAS

const estilosCategoria: Record<string, string> = {
  informatica: "bg-sky-100 text-sky-800",
  ofimatica: "bg-amber-100 text-amber-800",
  "ofimatica y productividad": "bg-amber-100 text-amber-800",
  diseno: "bg-pink-100 text-pink-800",
  programacion: "bg-indigo-100 text-indigo-800",
  "analisis de datos": "bg-teal-100 text-teal-800",
  tecnologia: "bg-orange-100 text-orange-800",
};

function normalizarTexto(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obtenerEstiloCategoria(nombre: string) {
  return (
    estilosCategoria[normalizarTexto(nombre)] ??
    "bg-slate-100 text-slate-700"
  );
}

function CatalogoCursos() {
  const { courses, categories, loading, error } = useCourses();

  const searchParams = useSearchParams();

  const [busqueda, setBusqueda] = useState("");
  const [nivel, setNivel] = useState<FiltroNivel>("Todos");

  // CATEGORÍAS REALES DEL BACKEND

  const categoriaUrl = searchParams.get("categoria");

  const categoriaSeleccionada =
    categories.find(
      (categoria) =>
        categoria.id === categoriaUrl ||
        normalizarTexto(categoria.nombre) ===
          normalizarTexto(categoriaUrl ?? "")
    )?.id ?? "";

  const categoriasPorId = useMemo(
    () =>
      new Map(
        categories.map((categoria) => [
          categoria.id,
          categoria.nombre,
        ])
      ),
    [categories]
  );

  // CAMBIAR CATEGORÍA

  const cambiarCategoria = (categoryId: string) => {
    const params = new URLSearchParams(
      searchParams.toString()
    );

    if (categoryId === "") {
      params.delete("categoria");
    } else {
      params.set("categoria", categoryId);
    }

    const query = params.toString();

    window.history.replaceState(
      null,
      "",
      query ? `/cursos?${query}` : "/cursos"
    );
  };

  // CURSOS PUBLICADOS

  const cursosPublicados = useMemo(
    () => courses.filter((curso) => curso.isActive === true),
    [courses]
  );

  // FILTRAR CURSOS

  const cursosFiltrados = useMemo(() => {
    const texto = normalizarTexto(busqueda);

    return cursosPublicados.filter((curso) => {
      const nombreCategoria =
        curso.categoryName ||
        categoriasPorId.get(curso.categoryId ?? "") ||
        "";

      const coincideBusqueda =
        normalizarTexto(curso.nombre).includes(texto) ||
        normalizarTexto(curso.descripcion).includes(texto) ||
        normalizarTexto(nombreCategoria).includes(texto);

      const coincideNivel =
        nivel === "Todos" || curso.nivel === nivel;

      const coincideCategoria =
        categoriaSeleccionada === "" ||
        curso.categoryId === categoriaSeleccionada;

      return (
        coincideBusqueda &&
        coincideNivel &&
        coincideCategoria
      );
    });
  }, [
    cursosPublicados,
    busqueda,
    nivel,
    categoriaSeleccionada,
    categoriasPorId,
  ]);

  // LIMPIAR FILTROS

  const limpiarFiltros = () => {
    setBusqueda("");
    setNivel("Todos");
    cambiarCategoria("");
  };

  const hayFiltrosActivos =
    busqueda.trim() !== "" ||
    nivel !== "Todos" ||
    categoriaSeleccionada !== "";

  return (
    <main className="min-h-screen bg-white text-slate-700">
      {/* ENCABEZADO */}

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <span className="font-semibold text-slate-600">
            Aula para Todos
          </span>

          <h1 className="mt-3 text-4xl font-bold text-slate-900">
            Explora nuestros cursos
          </h1>

          <p className="mt-5 max-w-2xl leading-8 text-slate-600">
            Descubre oportunidades de aprendizaje y desarrolla
            nuevas habilidades digitales a tu propio ritmo.
            Explora nuestras categorías y encuentra el curso
            ideal para ti.
          </p>
        </div>
      </section>

      {/* CATÁLOGO */}

      <section className="mx-auto max-w-7xl px-6 py-14">
        {/* PANEL DE FILTROS */}

        <div className="mb-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
          {/* BUSCADOR */}

          <div className="mb-6">
            <label
              htmlFor="buscar-cursos"
              className="mb-2 block font-semibold text-slate-900"
            >
              Buscar cursos
            </label>

            <input
              id="buscar-cursos"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Busca por nombre, descripción o categoría..."
              className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 outline-none focus:border-slate-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* FILTRO POR CATEGORÍA */}

            <div>
              <label
                htmlFor="filtro-categoria"
                className="mb-2 block font-semibold text-slate-900"
              >
                Categoría
              </label>

              <select
                id="filtro-categoria"
                value={categoriaSeleccionada}
                onChange={(e) =>
                  cambiarCategoria(e.target.value)
                }
                className="min-h-12 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 outline-none focus:border-slate-600"
              >
                <option value="">
                  Todas las categorías
                </option>

                {categories.map((categoria) => (
                  <option
                    key={categoria.id}
                    value={categoria.id}
                  >
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* FILTRO POR NIVEL */}

            <div>
              <label
                htmlFor="filtro-nivel"
                className="mb-2 block font-semibold text-slate-900"
              >
                Nivel de aprendizaje
              </label>

              <select
                id="filtro-nivel"
                value={nivel}
                onChange={(e) =>
                  setNivel(e.target.value as FiltroNivel)
                }
                className="min-h-12 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 outline-none focus:border-slate-600"
              >
                {niveles.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion === "Todos"
                      ? "Todos los niveles"
                      : opcion}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* LIMPIAR FILTROS */}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              Combina las categorías y los niveles para
              encontrar el curso que necesitas.
            </p>

            <button
              type="button"
              onClick={limpiarFiltros}
              disabled={!hayFiltrosActivos}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Limpiar filtros
            </button>
          </div>
        </div>

        {/* ESTADOS DE CARGA */}

        {loading ? (
          <p
            role="status"
            className="py-12 text-center text-slate-500"
          >
            Cargando cursos...
          </p>
        ) : error ? (
          <div className="rounded-xl bg-slate-50 px-6 py-12 text-center">
            <>
              <AlertMessage title={error} />
              <p className="font-semibold text-slate-600">{error}</p>
            </>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white"
            >
              Volver a intentar
            </button>
          </div>
        ) : (
          <>
            {/* RESULTADOS */}

            <p
              className="mb-6 text-sm text-slate-500"
              aria-live="polite"
            >
              {cursosFiltrados.length} de{" "}
              {cursosPublicados.length} cursos disponibles
            </p>

            {cursosFiltrados.length === 0 ? (
              <div className="rounded-xl bg-slate-50 px-6 py-12 text-center">
                <h2 className="text-xl font-bold text-slate-900">
                  No encontramos cursos
                </h2>

                <p className="mt-3 text-slate-600">
                  Prueba con otra búsqueda, categoría o nivel
                  de aprendizaje.
                </p>

                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-6 rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-700"
                >
                  Ver todos los cursos
                </button>
              </div>
            ) : (
              /* TARJETAS DE CURSOS */

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
                  gap: "24px",
                  alignItems: "stretch",
                }}
              >
                {cursosFiltrados.map((curso) => {
                  const nombreCategoria =
                    curso.categoryName ||
                    categoriasPorId.get(
                      curso.categoryId ?? ""
                    ) ||
                    "Sin categoría";

                  return (
                    <article
                      key={curso.id}
                      className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
                    >
                      {/* IMAGEN */}

                      <div className="shrink-0 overflow-hidden">
                        <Image
  unoptimized
  src={obtenerImagenCurso(curso.nombre, curso.imagen)}
  alt={curso.nombre}
  width={600}
  height={350}
  className="block h-48 w-full object-cover"
/>
                      </div>

                      {/* INFORMACIÓN */}

                      <div className="flex flex-1 flex-col items-start p-6">
                        {/* ETIQUETAS */}

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${estilosNivel[curso.nivel]}`}
                          >
                            {curso.nivel}
                          </span>

                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${obtenerEstiloCategoria(nombreCategoria)}`}
                          >
                            {nombreCategoria}
                          </span>
                        </div>

                        <h2 className="mt-4 text-xl font-bold text-slate-900">
                          {curso.nombre}
                        </h2>

                        <p className="mt-3 mb-4 leading-7 text-slate-600">
                          {curso.descripcion}
                        </p>

                        {/* CUPOS DISPONIBLES */}

                        {curso.cuposDisponibles !== undefined && (
                          <p
                            className={`mb-5 text-sm font-semibold ${
                              curso.cuposDisponibles === 0
                                ? "text-red-700"
                                : "text-green-700"
                            }`}
                          >
                            {curso.cuposDisponibles === 0
                              ? "Sin cupos disponibles"
                              : `${curso.cuposDisponibles} cupos disponibles`}
                          </p>
                        )}

                        {/* VER CURSO */}

                        <Link
                          href={`/cursos/${curso.id}`}
                          className="mt-auto block w-full rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700"
                        >
                          Ver curso
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default function CursosPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white py-20 text-center">
          <p className="text-slate-600">
            Cargando cursos...
          </p>
        </main>
      }
    >
      <CatalogoCursos />
    </Suspense>
  );
}