
"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { studentService } from "@/services/studentService";
import { mockCategories } from "@/data/mockData";

import type {
  Course,
  CourseCategory,
  CourseLevel,
  Enrollment,
} from "@/types";

// NIVELES

const niveles = [
  "Todos",
  "Básico",
  "Intermedio",
  "Avanzado",
] as const;

// CATEGORÍAS CENTRALIZADAS

const categorias: ("Todas" | CourseCategory)[] = [
  "Todas",
  ...mockCategories.map((categoria) => categoria.name),
];

type FiltroNivel = (typeof niveles)[number];
type FiltroCategoria = (typeof categorias)[number];

// COLORES DE LOS NIVELES

const coloresNivel: Record<
  CourseLevel,
  { backgroundColor: string; color: string }
> = {
  Básico: {
    backgroundColor: "#dcfce7",
    color: "#166534",
  },
  Intermedio: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
  },
  Avanzado: {
    backgroundColor: "#f3e8ff",
    color: "#6b21a8",
  },
};

// COLORES DE LAS CATEGORÍAS

const coloresCategoria: Record<
  CourseCategory,
  { backgroundColor: string; color: string }
> = {
  Informática: {
    backgroundColor: "#e0f2fe",
    color: "#075985",
  },
  "Ofimática y productividad": {
    backgroundColor: "#fef3c7",
    color: "#92400e",
  },
  Diseño: {
    backgroundColor: "#fce7f3",
    color: "#9d174d",
  },
  Programación: {
    backgroundColor: "#e0e7ff",
    color: "#3730a3",
  },
  "Análisis de datos": {
    backgroundColor: "#ccfbf1",
    color: "#115e59",
  },
  Tecnología: {
    backgroundColor: "#ffedd5",
    color: "#9a3412",
  },
};

// ESTILO GENERAL DE LAS ETIQUETAS

const estiloEtiqueta = {
  display: "inline-flex",
  alignItems: "center",
  width: "fit-content",
  borderRadius: "9999px",
  padding: "4px 12px",
  fontSize: "12px",
  fontWeight: 600,
  lineHeight: "18px",
};

// NORMALIZAR TEXTO

function normalizarTexto(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// CONTENIDO DEL CATÁLOGO

function CatalogoCursos() {
  const { user } = useAuth();
  const { notify } = useToast();

  const searchParams = useSearchParams();

  const [cursos, setCursos] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);

  const [inscribiendo, setInscribiendo] =
    useState<number | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [nivel, setNivel] =
    useState<FiltroNivel>("Todos");

  const categoriaUrl = searchParams.get("categoria");

  const categoria: FiltroCategoria =
    categorias.find(
      (opcion) => opcion === categoriaUrl
    ) ?? "Todas";

  const userId = user?.id;

  // CARGAR CURSOS E INSCRIPCIONES

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setErrorCarga(false);
    setEnrollments([]);

    Promise.all([
      studentService.getCourses(),
      userId
        ? studentService.getEnrollments(userId)
        : Promise.resolve([] as Enrollment[]),
    ])
      .then(([cursosData, enrollmentsData]) => {
        if (cancelled) return;

        setCursos(cursosData);
        setEnrollments(enrollmentsData);
      })
      .catch(() => {
        if (cancelled) return;

        setErrorCarga(true);
        notify(
          "No se pudieron cargar los cursos.",
          "error"
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId, notify]);

  // INSCRIBIR AL ESTUDIANTE

  const handleEnroll = async (courseId: number) => {
    if (!userId || inscribiendo !== null) return;

    setInscribiendo(courseId);

    try {
      const { enrollment, course } =
        await studentService.enroll(
          userId,
          courseId
        );

      setEnrollments((prev) => [
        ...prev,
        enrollment,
      ]);

      setCursos((prev) =>
        prev.map((curso) =>
          curso.id === course.id
            ? course
            : curso
        )
      );

      notify(
        "¡Te inscribiste correctamente al curso!",
        "success"
      );
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "No se pudo completar la inscripción.",
        "error"
      );
    } finally {
      setInscribiendo(null);
    }
  };

  // CAMBIAR CATEGORÍA

  const cambiarCategoria = (
    nuevaCategoria: FiltroCategoria
  ) => {
    const params = new URLSearchParams(
      searchParams.toString()
    );

    if (nuevaCategoria === "Todas") {
      params.delete("categoria");
    } else {
      params.set("categoria", nuevaCategoria);
    }

    const query = params.toString();

    window.history.replaceState(
      null,
      "",
      query ? `/cursos?${query}` : "/cursos"
    );
  };

  // FILTRAR CURSOS

  const cursosFiltrados = useMemo(() => {
    const texto = normalizarTexto(busqueda);

    return cursos.filter((curso) => {
      const coincideBusqueda =
        normalizarTexto(curso.nombre).includes(texto) ||
        normalizarTexto(curso.descripcion).includes(texto) ||
        normalizarTexto(curso.categoria).includes(texto);

      const coincideNivel =
        nivel === "Todos" ||
        curso.nivel === nivel;

      const coincideCategoria =
        categoria === "Todas" ||
        curso.categoria === categoria;

      return (
        coincideBusqueda &&
        coincideNivel &&
        coincideCategoria
      );
    });
  }, [cursos, busqueda, nivel, categoria]);

  // LIMPIAR FILTROS

  const limpiarFiltros = () => {
    setBusqueda("");
    setNivel("Todos");
    cambiarCategoria("Todas");
  };

  const hayFiltrosActivos =
    busqueda.trim() !== "" ||
    nivel !== "Todos" ||
    categoria !== "Todas";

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
            Explora nuestras seis categorías y encuentra el
            curso ideal para ti.
          </p>

          {/* ACCESO AL DASHBOARD */}

          {user && (
            <div className="mt-6 flex flex-wrap gap-3">

              <Link
                href="/dashboard"
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Volver a mi panel
              </Link>

              <Link
                href="/dashboard/cursos"
                className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Mis cursos
              </Link>

            </div>
          )}

        </div>
      </section>

      {/* CATÁLOGO */}

      <section className="mx-auto max-w-7xl px-6 py-14">

        {/* PANEL DE BÚSQUEDA Y FILTROS */}

        <div
          className="mb-8 rounded-2xl p-6"
          style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #e2e8f0",
          }}
        >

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
              onChange={(e) =>
                setBusqueda(e.target.value)
              }
              placeholder="Busca un curso por nombre o descripción..."
              className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 outline-none focus:border-slate-600"
            />

          </div>

          {/* FILTROS */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
              gap: "20px",
            }}
          >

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
                value={categoria}
                onChange={(e) =>
                  cambiarCategoria(
                    e.target.value as FiltroCategoria
                  )
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 outline-none focus:border-slate-600"
                style={{
                  cursor: "pointer",
                  minHeight: "48px",
                }}
              >
                {categorias.map((opcion) => (
                  <option
                    key={opcion}
                    value={opcion}
                  >
                    {opcion === "Todas"
                      ? "Todas las categorías"
                      : opcion}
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
                  setNivel(
                    e.target.value as FiltroNivel
                  )
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 outline-none focus:border-slate-600"
                style={{
                  cursor: "pointer",
                  minHeight: "48px",
                }}
              >
                {niveles.map((opcion) => (
                  <option
                    key={opcion}
                    value={opcion}
                  >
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
              className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              style={{
                cursor: hayFiltrosActivos
                  ? "pointer"
                  : "default",
                opacity: hayFiltrosActivos ? 1 : 0.5,
              }}
            >
              Limpiar filtros
            </button>

          </div>

        </div>

        {/* ESTADO DE CARGA */}

        {loading ? (

          <p className="py-12 text-center text-slate-500">
            Cargando cursos...
          </p>

        ) : errorCarga ? (

          <div className="rounded-xl bg-slate-50 px-6 py-12 text-center">

            <p className="font-semibold text-slate-900">
              No se pudieron cargar los cursos.
            </p>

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

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

              <p
                className="text-sm text-slate-500"
                aria-live="polite"
              >
                {cursosFiltrados.length} de {cursos.length}{" "}
                cursos disponibles
              </p>

              {categoria !== "Todas" && (
                <span
                  style={{
                    ...estiloEtiqueta,
                    ...coloresCategoria[categoria],
                  }}
                >
                  {categoria}
                </span>
              )}

            </div>

            {/* SIN RESULTADOS */}

            {cursosFiltrados.length === 0 ? (

              <div className="rounded-xl bg-slate-50 px-6 py-12 text-center">

                <h2 className="text-xl font-bold text-slate-900">
                  No encontramos cursos
                </h2>

                <p className="mt-3 text-slate-600">
                  Prueba con otra búsqueda, selecciona otra
                  categoría o cambia el nivel de aprendizaje.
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

                  const enrolled = enrollments.some(
                    (enrollment) =>
                      enrollment.courseId === curso.id
                  );

                  const noSlots =
                    curso.availableSlots === 0;

                  return (

                    <article
                      key={curso.id}
                      className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
                    >

                      {/* IMAGEN */}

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

                        {/* ETIQUETAS */}

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >

                          <span
                            style={{
                              ...estiloEtiqueta,
                              ...coloresNivel[curso.nivel],
                            }}
                          >
                            {curso.nivel}
                          </span>

                          <span
                            style={{
                              ...estiloEtiqueta,
                              ...coloresCategoria[curso.categoria],
                            }}
                          >
                            {curso.categoria}
                          </span>

                          {user && enrolled && (
                            <span
                              style={{
                                ...estiloEtiqueta,
                                backgroundColor: "#dcfce7",
                                color: "#166534",
                              }}
                            >
                              Ya inscrito
                            </span>
                          )}

                        </div>

                        {/* NOMBRE */}

                        <h2 className="mt-4 text-xl font-bold text-slate-900">
                          {curso.nombre}
                        </h2>

                        {/* DESCRIPCIÓN */}

                        <p className="mt-3 mb-4 leading-7 text-slate-600">
                          {curso.descripcion}
                        </p>

                        {/* CUPOS DISPONIBLES */}

                        {curso.availableSlots !== undefined && (

                          <p
                            className="mb-5 text-sm font-semibold"
                            style={{
                              color: noSlots
                                ? "#b91c1c"
                                : "#166534",
                            }}
                          >
                            {noSlots
                              ? "Sin cupos disponibles"
                              : `${curso.availableSlots} cupos disponibles`}
                          </p>

                        )}

                        {/* BOTONES */}

                        <div className="mt-auto flex w-full flex-col gap-3">

                          {/* VER DETALLES */}

                          <Link
                            href={`/cursos/${curso.id}`}
                            className="block w-full rounded-lg border border-slate-300 bg-white px-5 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-100"
                          >
                            Ver curso
                          </Link>

                          {/* USUARIO CON SESIÓN */}

                          {user ? (

                            enrolled ? (

                              <Link
                                href="/dashboard/cursos"
                                className="block w-full rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700"
                              >
                                Ir a mis cursos
                              </Link>

                            ) : (

                              <button
                                type="button"
                                onClick={() =>
                                  handleEnroll(curso.id)
                                }
                                disabled={
                                  noSlots ||
                                  inscribiendo !== null
                                }
                                className="w-full rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                              >
                                {noSlots
                                  ? "Sin cupos"
                                  : inscribiendo === curso.id
                                    ? "Inscribiendo..."
                                    : "Inscribirme"}
                              </button>

                            )

                          ) : (

                            /* VISITANTE SIN SESIÓN */

                            noSlots ? (

                              <button
                                type="button"
                                disabled
                                className="w-full cursor-not-allowed rounded-lg bg-slate-200 px-5 py-3 font-semibold text-slate-500"
                              >
                                Sin cupos
                              </button>

                            ) : (

                              <Link
                                href="/register"
                                className="block w-full rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700"
                              >
                                Registrarme para inscribirme
                              </Link>

                            )

                          )}

                        </div>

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

// PÁGINA PRINCIPAL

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

