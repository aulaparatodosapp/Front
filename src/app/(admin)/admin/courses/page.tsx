
"use client";

import AlertMessage from "@/components/AlertMessage";
import { useState } from "react";
import { showConfirm, showError, showSuccess } from "@/lib/alerts";
import type { CoursePayload } from "@/types/catalog";
import CourseModal from "@/components/admin/CourseModal";
import type { Course, CourseLevel } from "@/types";
import Link from "next/link";
import Image from "next/image";
import { useCourses } from "@/context/CourseContext";
import { obtenerImagenCurso } from "@/lib/courseImage";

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

const Courses = () => {
  const {
    courses,
    categories,
    loading,
    error,
    saveCourse,
    uploadCourseImage,
    deleteCourseImage,
    toggleCourse,
  } = useCourses();


  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] =
    useState<Course | null>(null);

  // ESTADOS DE LOS FILTROS

  const [busqueda, setBusqueda] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState("");
  const [nivelSeleccionado, setNivelSeleccionado] =
    useState("");
  const [estadoSeleccionado, setEstadoSeleccionado] =
    useState("");

  // OBTENER EL NOMBRE REAL DE LA CATEGORÍA

  const obtenerNombreCategoria = (curso: Course) => {
    return (
      categories.find(
        (categoria) => categoria.id === curso.categoryId
      )?.nombre ??
      curso.categoryName ??
      "Sin categoría"
    );
  };

  // FILTRAR CURSOS

  const cursosFiltrados = courses.filter((curso) => {
    const textoBusqueda = normalizarTexto(busqueda);

    const textoCurso = normalizarTexto(
      `${curso.nombre} ${curso.descripcion} ${obtenerNombreCategoria(curso)}`
    );

    const coincideBusqueda =
      textoCurso.includes(textoBusqueda);

    const coincideCategoria =
      categoriaSeleccionada === "" ||
      curso.categoryId === categoriaSeleccionada;

    const coincideNivel =
      nivelSeleccionado === "" ||
      curso.nivel === nivelSeleccionado;

    const coincideEstado =
      estadoSeleccionado === "" ||
      (estadoSeleccionado === "activo" &&
        curso.isActive === true) ||
      (estadoSeleccionado === "inactivo" &&
        curso.isActive !== true);

    return (
      coincideBusqueda &&
      coincideCategoria &&
      coincideNivel &&
      coincideEstado
    );
  });

  // LIMPIAR FILTROS

  const limpiarFiltros = () => {
    setBusqueda("");
    setCategoriaSeleccionada("");
    setNivelSeleccionado("");
    setEstadoSeleccionado("");
  };

  // GUARDAR CURSO

  const handleSaveCourse = async (
    id: string | undefined,
    payload: CoursePayload,
    mockImageUrl?: string | null
  ) => {
    const saved = await saveCourse(id, payload, mockImageUrl);

    void showSuccess("Curso guardado correctamente.");
    return saved;
  };

  // HABILITAR O DESHABILITAR CURSO

  const handleToggleCourse = async (id: string) => {
    const course = courses.find(
      (item) => item.id === id
    );

    if (!course || pendingId) return;

    const confirmed = await showConfirm({
      title: course.isActive ? "¿Deshabilitar este curso?" : "¿Habilitar este curso?",
      text: course.isActive
        ? "El curso dejará de estar disponible para los estudiantes."
        : "El curso volverá a estar disponible para los estudiantes.",
      confirmText: course.isActive ? "Deshabilitar" : "Habilitar",
    });
    if (!confirmed) return;

    setPendingId(id);

    try {
      await toggleCourse(course);
    } catch (error) {
      void showError(
        error instanceof Error
          ? error.message
          : "No se pudo cambiar el estado."
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Gestión de cursos
          </h1>

          <h2 className="mt-2 text-slate-600">
            Administrá los cursos, sus contenidos,
            categorías y niveles de Aula para Todos.
          </h2>
        </div>

        <button
          disabled={
            loading ||
            !!error ||
            categories.length === 0
          }
          onClick={() => {
            setSelectedCourse(null);
            setIsModalOpen(true);
          }}
          className="cursor-pointer rounded-md bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Crear curso
        </button>
      </div>

      {/* MODAL DE CREACIÓN Y EDICIÓN */}

      {isModalOpen && (
        <CourseModal
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveCourse}
          onUploadImage={uploadCourseImage}
          onDeleteImage={deleteCourseImage}
          course={selectedCourse}
        />
      )}

      {/* FILTROS */}

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">
          Filtrar cursos
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* BUSCADOR */}

          <div>
            <label
              htmlFor="busqueda"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Buscar curso
            </label>

            <input
              id="busqueda"
              type="text"
              value={busqueda}
              onChange={(e) =>
                setBusqueda(e.target.value)
              }
              placeholder="Buscar por nombre..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-slate-500"
            />
          </div>

          {/* FILTRO POR CATEGORÍA */}

          <div>
            <label
              htmlFor="categoria"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Categoría
            </label>

            <select
              id="categoria"
              value={categoriaSeleccionada}
              onChange={(e) =>
                setCategoriaSeleccionada(e.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-slate-500"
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
              htmlFor="nivel"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Nivel
            </label>

            <select
              id="nivel"
              value={nivelSeleccionado}
              onChange={(e) =>
                setNivelSeleccionado(e.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-slate-500"
            >
              <option value="">Todos los niveles</option>
              <option value="Básico">Básico</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>
          </div>

          {/* FILTRO POR ESTADO */}

          <div>
            <label
              htmlFor="estado"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Estado
            </label>

            <select
              id="estado"
              value={estadoSeleccionado}
              onChange={(e) =>
                setEstadoSeleccionado(e.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-slate-500"
            >
              <option value="">Todos los estados</option>
              <option value="activo">Habilitados</option>
              <option value="inactivo">Deshabilitados</option>
            </select>
          </div>
        </div>

        {/* RESULTADOS Y LIMPIEZA DE FILTROS */}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {!loading && !error && (
            <p className="text-sm text-slate-600">
              Mostrando{" "}
              <strong>{cursosFiltrados.length}</strong>
              {" "}de{" "}
              <strong>{courses.length}</strong>
              {" "}cursos
            </p>
          )}

          <button
            type="button"
            onClick={limpiarFiltros}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Limpiar filtros
          </button>
        </div>
      </section>

      {/* LISTADO DE CURSOS */}

      <section className="mt-6">
        {loading && (
          <p role="status" className="text-slate-600">
            Cargando cursos...
          </p>
        )}

        {error && (
          <>
            <AlertMessage title={error} />
            <p className="text-slate-600">{error}</p>
          </>
        )}

        {!loading &&
          !error &&
          cursosFiltrados.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <h3 className="text-lg font-semibold text-slate-900">
                No se encontraron cursos
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Prueba con otros filtros o realiza una
                nueva búsqueda.
              </p>

              <button
                onClick={limpiarFiltros}
                className="mt-4 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
              >
                Limpiar filtros
              </button>
            </div>
          )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cursosFiltrados.map((curso) => {
            const nombreCategoria =
              obtenerNombreCategoria(curso);

            return (
              <article
                key={curso.id}
                className={`flex h-full flex-col overflow-hidden rounded-xl border shadow-md ${
                  curso.isActive
                    ? "border-blue-200 bg-white"
                    : "border-slate-400 bg-slate-200"
                }`}
              >
                {/* IMAGEN DEL CURSO */}

                <div className="h-40 w-full overflow-hidden">
                  <Image
                    unoptimized
                    src={obtenerImagenCurso(
                      curso.nombre,
                      curso.imagen
                    )}
                    alt={`Imagen del curso ${curso.nombre}`}
                    width={600}
                    height={350}
                    className="block h-40 w-full object-cover"
                  />
                </div>

                {/* INFORMACIÓN DEL CURSO */}

                <div className="flex flex-1 flex-col p-4">
                  {/* ETIQUETAS */}

                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${obtenerColorCategoria(nombreCategoria)}`}
                    >
                      {nombreCategoria}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${coloresNivel[curso.nivel]}`}
                    >
                      {curso.nivel}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        curso.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {curso.isActive
                        ? "Habilitado"
                        : "Deshabilitado"}
                    </span>
                  </div>

                  {/* NOMBRE */}

                  <h3 className="min-h-14 text-lg font-semibold text-slate-800">
                    {curso.nombre}
                  </h3>

                  {/* DESCRIPCIÓN */}

                  <p className="mt-2 min-h-20 text-sm leading-6 text-slate-600">
                    {curso.descripcion}
                  </p>

                  {/* BOTONES DE ADMINISTRACIÓN */}

                  <div className="mt-auto pt-5">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setSelectedCourse(curso);
                          setIsModalOpen(true);
                        }}
                        className="cursor-pointer rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-600"
                      >
                        Editar
                      </button>

                      <button
                        disabled={pendingId !== null}
                        onClick={() =>
                          void handleToggleCourse(curso.id)
                        }
                        className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                          curso.isActive
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {pendingId === curso.id
                          ? "Procesando..."
                          : curso.isActive
                            ? "Deshabilitar"
                            : "Habilitar"}
                      </button>
                    </div>

                    <Link
                      href={`/admin/courses/${curso.id}/content`}
                      className="mt-3 block rounded-lg bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
                    >
                      Gestionar contenidos
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};

export default Courses;
