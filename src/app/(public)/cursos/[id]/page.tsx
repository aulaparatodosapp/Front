
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { mockCourses } from "@/data/mockData";
import type { CourseCategory, CourseLevel } from "@/types";
import CourseEnrollmentButton from "@/components/student/CourseEnrollmentButton";

// DATOS ADICIONALES DE CADA CURSO

type DetalleCurso = {
  requisitos: string[];
  beneficios: string[];
  modulos: string[];
};

// REQUISITOS, BENEFICIOS Y MÓDULOS

const detallesCursos: Record<number, DetalleCurso> = {
  1: {
    requisitos: [
      "No necesitas conocimientos previos.",
      "Tener interés en aprender informática.",
    ],
    beneficios: [
      "Comprender el funcionamiento básico de una computadora.",
      "Identificar los principales componentes informáticos.",
      "Utilizar herramientas digitales básicas.",
    ],
    modulos: [
      "Conociendo la computadora",
      "Hardware y software",
      "Sistema operativo",
      "Archivos y carpetas",
    ],
  },

  2: {
    requisitos: [
      "Conocimientos básicos de informática.",
    ],
    beneficios: [
      "Crear documentos digitales.",
      "Organizar información en hojas de cálculo.",
      "Preparar presentaciones.",
    ],
    modulos: [
      "Introducción a las herramientas de oficina",
      "Procesadores de texto",
      "Hojas de cálculo",
      "Presentaciones digitales",
    ],
  },

  3: {
    requisitos: [
      "Conocimientos básicos de informática.",
    ],
    beneficios: [
      "Navegar por internet de forma segura.",
      "Reconocer riesgos digitales.",
      "Proteger tus cuentas y datos personales.",
    ],
    modulos: [
      "Introducción a internet",
      "Navegadores y buscadores",
      "Privacidad y contraseñas",
      "Prevención de riesgos digitales",
    ],
  },

  4: {
    requisitos: [
      "Conocimientos básicos de informática e internet.",
    ],
    beneficios: [
      "Utilizar herramientas de productividad.",
      "Colaborar en entornos digitales.",
      "Organizar tareas y proyectos.",
    ],
    modulos: [
      "Productividad digital",
      "Almacenamiento en la nube",
      "Herramientas colaborativas",
      "Organización de proyectos",
    ],
  },

  5: {
    requisitos: [
      "Manejo básico de herramientas digitales.",
    ],
    beneficios: [
      "Comprender los fundamentos del diseño.",
      "Crear piezas visuales.",
      "Desarrollar proyectos creativos.",
    ],
    modulos: [
      "Fundamentos del diseño",
      "Color y tipografía",
      "Herramientas de diseño",
      "Proyecto visual",
    ],
  },

  6: {
    requisitos: [
      "Conocimientos básicos de informática.",
    ],
    beneficios: [
      "Comprender la lógica de programación.",
      "Identificar variables y estructuras de control.",
      "Resolver problemas mediante algoritmos.",
    ],
    modulos: [
      "Pensamiento computacional",
      "Algoritmos y diagramas de flujo",
      "Variables y operadores",
      "Condicionales y ciclos",
    ],
  },

  7: {
    requisitos: [
      "Conocimientos básicos de programación.",
    ],
    beneficios: [
      "Crear estructuras web con HTML.",
      "Aplicar estilos con CSS.",
      "Agregar interactividad con JavaScript.",
    ],
    modulos: [
      "Fundamentos del desarrollo web",
      "HTML",
      "CSS",
      "JavaScript",
      "Proyecto web final",
    ],
  },

  8: {
    requisitos: [
      "Manejo de hojas de cálculo.",
      "Conocimientos básicos de herramientas digitales.",
    ],
    beneficios: [
      "Organizar conjuntos de datos.",
      "Interpretar información.",
      "Crear visualizaciones de datos.",
    ],
    modulos: [
      "Introducción al análisis de datos",
      "Preparación de datos",
      "Análisis exploratorio",
      "Visualización de información",
    ],
  },

  9: {
    requisitos: [
      "Conocimientos intermedios de herramientas digitales.",
    ],
    beneficios: [
      "Planificar proyectos digitales.",
      "Organizar actividades y recursos.",
      "Presentar soluciones tecnológicas.",
    ],
    modulos: [
      "Identificación de necesidades",
      "Planificación de proyectos",
      "Desarrollo de soluciones",
      "Evaluación y presentación final",
    ],
  },
};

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

// GENERAR LAS RUTAS DE LOS CURSOS

export function generateStaticParams() {
  return mockCourses.map((curso) => ({
    id: String(curso.id),
  }));
}

// PÁGINA DE DETALLE

export default async function DetalleCursoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // BUSCAR EL CURSO

  const cursoBase = mockCourses.find(
    (item) => item.id === Number(id)
  );

  // BUSCAR SUS DATOS ADICIONALES

  const detalle = detallesCursos[Number(id)];

  if (!cursoBase || !detalle) {
    notFound();
  }

  // COMBINAR LOS DATOS DEL CURSO

  const curso = {
    ...cursoBase,
    ...detalle,
  };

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

          {/* ETIQUETAS DE NIVEL Y CATEGORÍA */}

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

            <Link
              href={`/cursos?categoria=${encodeURIComponent(
                curso.categoria
              )}`}
              style={{
                ...estiloEtiqueta,
                ...coloresCategoria[curso.categoria],
                textDecoration: "none",
              }}
            >
              {curso.categoria}
            </Link>

          </div>

          {/* NOMBRE DEL CURSO */}

          <h1 className="mt-5 max-w-3xl text-4xl font-bold text-slate-900 md:text-5xl">
            {curso.nombre}
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            {curso.descripcion}
          </p>

        </div>
      </section>

      {/* CONTENIDO PRINCIPAL */}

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

          {/* BENEFICIOS */}

          <div>

            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              ¿Qué aprenderás?
            </h2>

            <ul className="space-y-3">

              {curso.beneficios.map((beneficio) => (
                <li
                  key={beneficio}
                  className="flex items-start gap-3 text-slate-600"
                >

                  <span
                    className="font-bold"
                    style={{ color: "#15803d" }}
                  >
                    ✓
                  </span>

                  <span>{beneficio}</span>

                </li>
              ))}

            </ul>

          </div>

          {/* MÓDULOS */}

          <div>

            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              Contenido del curso
            </h2>

            <div className="space-y-3">

              {curso.modulos.map((modulo, index) => (
                <div
                  key={modulo}
                  className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-5"
                >

                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 font-semibold text-white">
                    {index + 1}
                  </span>

                  <div>

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Módulo {index + 1}
                    </p>

                    <h3 className="font-semibold text-slate-900">
                      {modulo}
                    </h3>

                  </div>

                </div>
              ))}

            </div>

          </div>

          {/* REQUISITOS */}

          <div>

            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              Requisitos
            </h2>

            <ul className="list-disc space-y-3 pl-6 text-slate-600">

              {curso.requisitos.map((requisito) => (
                <li key={requisito}>
                  {requisito}
                </li>
              ))}

            </ul>

          </div>

        </div>

        {/* TARJETA LATERAL */}

        <aside>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">

            {/* FOTOGRAFÍA */}

            <Image
              src={curso.imagen}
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

              {/* INFORMACIÓN GENERAL DEL CURSO */}

              <div
                className="mt-6 rounded-xl p-5"
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >

                {/* CATEGORÍA */}

                <div className="border-b border-slate-200 pb-4">

                  <p className="mb-2 text-sm text-slate-600">
                    Categoría del curso
                  </p>

                  <Link
                    href={`/cursos?categoria=${encodeURIComponent(
                      curso.categoria
                    )}`}
                    style={{
                      ...estiloEtiqueta,
                      ...coloresCategoria[curso.categoria],
                      textDecoration: "none",
                    }}
                  >
                    {curso.categoria}
                  </Link>

                </div>

                {/* NIVEL */}

                <div className="border-b border-slate-200 py-4">

                  <p className="mb-2 text-sm text-slate-600">
                    Nivel del curso
                  </p>

                  <span
                    style={{
                      ...estiloEtiqueta,
                      ...coloresNivel[curso.nivel],
                    }}
                  >
                    {curso.nivel}
                  </span>

                </div>

                {/* CANTIDAD DE MÓDULOS */}

                <div className="pt-4">

                  <p className="text-sm text-slate-600">
                    Contenido del curso
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {curso.modulos.length} módulos de aprendizaje
                  </p>

                </div>

              </div>

              {/* COMPONENTE DE INSCRIPCIÓN */}

              <CourseEnrollmentButton courseId={curso.id} />

            </div>

          </div>

        </aside>

      </section>

    </main>
  );
}
