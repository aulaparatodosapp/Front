
import type { Course, Enrollment, CourseCategory } from "@/types";
import { LevelBadge, StatusBadge } from "./Badges";
import CourseCover from "./CourseCover";

interface Props {
  course: Course;
  enrollment: Enrollment;
  onOpen: () => void;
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

export default function EnrolledCourseCard({
  course,
  enrollment,
  onOpen,
}: Props) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">

      {/* IMAGEN DEL CURSO */}

      <CourseCover
        src={course.imagen}
        alt={course.nombre}
      />

      {/* INFORMACIÓN DEL CURSO */}

      <div className="flex flex-1 flex-col p-4">

        {/* ETIQUETAS */}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >

          {/* NIVEL Y CATEGORÍA */}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
            }}
          >

            <LevelBadge level={course.nivel} />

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

          {/* ESTADO DE LA INSCRIPCIÓN */}

          <StatusBadge status={enrollment.status} />

        </div>

        {/* NOMBRE DEL CURSO */}

        <h3 className="mt-2 font-bold text-slate-900">
          {course.nombre}
        </h3>

        {/* PROGRESO DEL ESTUDIANTE */}

        <div className="mt-4">

          <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>Progreso</span>
            <span>{enrollment.progress}%</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-slate-900"
              style={{
                width: `${enrollment.progress}%`,
              }}
            />
          </div>

        </div>

        {/* BOTÓN DE ACCESO AL CURSO */}

        <button
          onClick={onOpen}
          className="mt-4 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Acceder al curso
        </button>

      </div>

    </article>
  );
}
