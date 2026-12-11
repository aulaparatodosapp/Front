
import type { Enrollment } from "@/types";
import type { CourseEnrollment } from "@/types/enrollment";

interface Props {
  enrollments: (Enrollment | CourseEnrollment)[];
}

export default function SummaryCards({ enrollments }: Props) {
  const pending = enrollments.filter((enrollment) =>
    "moduleAccesses" in enrollment
      ? enrollment.status === "pending"
      : enrollment.status === "Pendiente"
  ).length;

  const approved = enrollments.filter((enrollment) =>
    "moduleAccesses" in enrollment
      ? enrollment.status === "approved"
      : ["Activa", "En curso", "Completada"].includes(
          enrollment.status
        )
  ).length;

  const completed = enrollments.filter((enrollment) =>
    "moduleAccesses" in enrollment
      ? enrollment.courseStatus === "approved"
      : enrollment.status === "Completada"
  ).length;

  const stats = [
    {
      label: "Total de inscripciones",
      value: enrollments.length,
      color: "text-slate-900",
      background: "bg-white border-slate-200",
    },
    {
      label: "Inscripciones pendientes",
      value: pending,
      color: "text-amber-800",
      background: "bg-amber-50 border-amber-200",
    },
    {
      label: "Inscripciones aprobadas",
      value: approved,
      color: "text-green-800",
      background: "bg-green-50 border-green-200",
    },
    {
      label: "Cursos aprobados académicamente",
      value: completed,
      color: "text-blue-800",
      background: "bg-blue-50 border-blue-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`rounded-xl border p-4 ${stat.background}`}
        >
          <p className={`text-sm font-medium ${stat.color}`}>
            {stat.label}
          </p>

          <p className={`mt-2 text-3xl font-bold ${stat.color}`}>
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}
