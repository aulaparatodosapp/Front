
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCourses } from "@/context/CourseContext";
import type { CourseLevel } from "@/types";

const niveles = [
  "Todos",
  "Básico",
  "Intermedio",
  "Avanzado",
] as const;

type FiltroNivel = (typeof niveles)[number];

const estilosNivel: Record<CourseLevel, string> = {
  Básico: "bg-green-100 text-green-800",
  Intermedio: "bg-blue-100 text-blue-800",
  Avanzado: "bg-purple-100 text-purple-800",
};

export default function CursosPage() {
  const [busqueda, setBusqueda] = useState("");
  const [nivel, setNivel] = useState<FiltroNivel>("Todos");
  const { courses } = useCourses();

const cursosFiltrados = useMemo(() => {
  const texto = busqueda.trim().toLowerCase();

  return courses.filter((curso) => {
    const tieneModuloObligatorio = (curso.modules ?? []).some(
      (modulo) =>
        modulo.type === "obligatorio" &&
        modulo.classes.length > 0
    );

    const estaPublicado =
      curso.isActive === true && tieneModuloObligatorio;

    const coincideBusqueda =
      curso.nombre.toLowerCase().includes(texto) ||
      curso.descripcion.toLowerCase().includes(texto);

    const coincideNivel =
      nivel === "Todos" || curso.nivel === nivel;

    return estaPublicado && coincideBusqueda && coincideNivel;
  });
}, [courses, busqueda, nivel]);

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
          </p>
        </div>
      </section>

      {/* CATÁLOGO */}
      <section className="mx-auto max-w-7xl px-6 py-14">
        {/* BUSCADOR */}
        <div className="mb-8">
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
            placeholder="Busca un curso por nombre o descripción..."
            className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 outline-none focus:border-slate-600"
          />
        </div>

        {/* FILTROS */}
        <div className="mb-10 flex flex-wrap gap-3">
          {niveles.map((opcion) => (
            <button
              key={opcion}
              type="button"
              onClick={() => setNivel(opcion)}
              aria-pressed={nivel === opcion}
              className={
                nivel === opcion
                  ? "rounded-full bg-slate-900 px-5 py-2 font-semibold text-white"
                  : "rounded-full border border-slate-300 bg-white px-5 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
              }
            >
              {opcion}
            </button>
          ))}
        </div>

        {/* RESULTADOS */}
        <p className="mb-6 text-sm text-slate-500">
          {cursosFiltrados.length}{" "}
          {cursosFiltrados.length === 1
            ? "curso encontrado"
            : "cursos encontrados"}
        </p>

        {cursosFiltrados.length === 0 ? (
          <div className="rounded-xl bg-slate-50 px-6 py-12 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              No encontramos cursos
            </h2>

            <p className="mt-3 text-slate-600">
              Prueba con otra búsqueda o selecciona otro nivel.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
              gap: "24px",
              alignItems: "stretch",
            }}
          >
            {cursosFiltrados.map((curso) => (
              <article
                key={curso.id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
              >
                {/* FOTOGRAFÍA */}
                <div className="shrink-0 overflow-hidden">
                  <Image
                    src={curso.imagen}
                    alt={curso.nombre}
                    width={600}
                    height={350}
                    className="block h-48 w-full object-cover"
                  />
                </div>

                {/* INFORMACIÓN */}
                <div className="flex flex-1 flex-col items-start p-6">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${estilosNivel[curso.nivel]}`}
                  >
                    {curso.nivel}
                  </span>

                  <h2 className="mt-4 text-xl font-bold text-slate-900">
                    {curso.nombre}
                  </h2>

                  <p className="mt-3 mb-6 leading-7 text-slate-600">
                    {curso.descripcion}
                  </p>

                  <Link
                    href={`/cursos/${curso.id}`}
                    className="mt-auto inline-block rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700"
                  >
                    Ver curso
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
