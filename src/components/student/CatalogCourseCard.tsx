
import type { Course, CourseCategory } from "@/types";
import CourseCover from "./CourseCover";
import { LevelBadge } from "./Badges";

interface Props {
  course: Course;
  enrolled: boolean;
  loading: boolean;
  onEnroll: () => void;
}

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

export default function CatalogCourseCard({
  course,
  enrolled,
  loading,
  onEnroll,
}: Props) {
  const noSlots = course.availableSlots === 0;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">

      {/* IMAGEN DEL CURSO */}

      <CourseCover
        src={course.imagen}
        alt={course.nombre}
      />

      {/* INFORMACIÓN DEL CURSO */}

      <div className="flex flex-1 flex-col p-4">

        {/* ETIQUETAS DE NIVEL Y CATEGORÍA */}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "8px",
          }}
        >

          {/* NIVEL */}

          <LevelBadge level={course.nivel} />

          {/* CATEGORÍA */}

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              width: "fit-content",
              borderRadius: "9999px",
              padding: "4px 12px",
              fontSize: "12px",
              fontWeight: 600,
              lineHeight: "18px",
              ...coloresCategoria[course.categoria],
            }}
          >
            {course.categoria}
          </span>

        </div>

        {/* NOMBRE */}

        <h3 className="mt-2 font-bold text-slate-900">
          {course.nombre}
        </h3>

        {/* DESCRIPCIÓN */}

        <p className="mt-1 flex-1 text-sm leading-6 text-slate-600">
          {course.descripcion}
        </p>

        {/* DISPONIBILIDAD DE CUPOS */}

        {noSlots && !enrolled && (
          <p
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            No hay cupos disponibles para este curso.
          </p>
        )}

        {/* BOTÓN DE INSCRIPCIÓN */}

        <button
          onClick={onEnroll}
          disabled={enrolled || noSlots || loading}
          className="mt-3 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {enrolled
            ? "Ya inscripto"
            : noSlots
              ? "Sin cupos"
              : loading
                ? "Inscribiendo..."
                : "Inscribirme"}
        </button>

      </div>
    </article>
  );
}
