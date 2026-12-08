"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { courseService } from "@/services/courses/courseService";
import type { Course } from "@/types";

const Students = () => {
  const { token, isLoading: authLoading } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (AUTH_MOCK || !token) return;

    let active = true;

    courseService
      .listAdmin(token)
      .then((result) => {
        if (active) setCourses(result);
      })
      .catch(() => {
        if (active) setCoursesError("No se pudieron cargar los cursos.");
      })
      .finally(() => {
        if (active) setCoursesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, token]);

  return (
    <div className="p-6 bg-slate-100 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Gestión de alumnos
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Consultá los alumnos registrados y sus beneficios.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          El listado de alumnos estará disponible cuando exista el endpoint administrativo correspondiente.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Disponibilidad de cupos
          </h2>
          <p className="text-sm text-slate-500">
            Cupos disponibles informados por cada curso.
          </p>
        </div>

        {AUTH_MOCK ? (
          <p className="rounded-xl border border-blue-100 bg-white p-5 text-sm text-slate-500 shadow-sm">
            La disponibilidad real requiere conectar el Frontend con la API.
          </p>
        ) : authLoading || coursesLoading ? (
          <p className="rounded-xl border border-blue-100 bg-white p-5 text-sm text-slate-500 shadow-sm">
            Cargando cursos...
          </p>
        ) : !token ? (
          <p className="rounded-xl border border-blue-100 bg-white p-5 text-sm text-slate-500 shadow-sm">
            Iniciá sesión para consultar la disponibilidad de cupos.
          </p>
        ) : coursesError ? (
          <p className="rounded-xl border border-red-100 bg-white p-5 text-sm text-red-600 shadow-sm">
            {coursesError}
          </p>
        ) : courses.length === 0 ? (
          <p className="rounded-xl border border-blue-100 bg-white p-5 text-sm text-slate-500 shadow-sm">
            No hay cursos disponibles para mostrar.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <section
                key={course.id}
                className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-slate-800">
                  {course.nombre}
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Cupos disponibles: {course.cuposDisponibles ?? "No informado"}
                </p>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Students;
