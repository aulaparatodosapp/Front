import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { courseService } from "@/services/courses/courseService";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import { ApiError } from "@/services/http";
import type { CourseModule } from "@/types";
import type { ApiEnrollmentStatus } from "@/types/enrollment";

export interface OutlineModule extends CourseModule {
  /** `locked`: sin permiso para ver las clases; `error`: no se pudieron cargar */
  access: "open" | "locked" | "error";
}

export interface CourseOutline {
  modules: OutlineModule[];
  /** Inscripción del alumno: `null` si no tiene, `undefined` si no aplica o no se pudo consultar */
  enrollment?: ApiEnrollmentStatus | null;
  error: string;
}

/**
 * Contenido visible en el detalle público de un curso. Los módulos son públicos;
 * las clases solo llegan con sesión y módulo autorizado.
 */
export function useCourseOutline(courseId: string) {
  const { user, token, isLoading } = useAuth();
  const role = user?.role;
  const [result, setResult] = useState<(CourseOutline & { key: string }) | null>(null);
  const [version, setVersion] = useState(0);
  const key = `${courseId}:${user?.id ?? ""}`;

  useEffect(() => {
    if (isLoading) return;
    let cancelled = false;

    async function lessonsOf(courseModule: CourseModule): Promise<OutlineModule> {
      if (AUTH_MOCK) return { ...courseModule, access: "open" };
      if (!token) return { ...courseModule, access: "locked" };
      try {
        const classes = await courseService.studentLessons(courseModule.id, token);
        return { ...courseModule, classes, access: "open" };
      } catch (e) {
        const denied = e instanceof ApiError && (e.status === 401 || e.status === 403);
        return { ...courseModule, access: denied ? "locked" : "error" };
      }
    }

    async function enrollmentStatus() {
      if (AUTH_MOCK || !token || role !== "student") return undefined;
      try {
        const { data } = await enrollmentService.getMyEnrollments(token, { courseId, page: 1, limit: 1 });
        return data.find((e) => e.courseId === courseId)?.status ?? null;
      } catch {
        return undefined;
      }
    }

    async function load() {
      try {
        const [modules, enrollment] = await Promise.all([
          courseService.publicModules(courseId).then((list) => Promise.all(list.map(lessonsOf))),
          enrollmentStatus(),
        ]);
        if (!cancelled) setResult({ key, modules, enrollment, error: "" });
      } catch (e) {
        if (cancelled) return;
        setResult({ key, modules: [], error: e instanceof Error ? e.message : "No se pudo cargar el contenido." });
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [courseId, token, role, isLoading, key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // `null` mientras carga (o si lo guardado es de otro curso o usuario)
  return { outline: result?.key === key ? result : null, reload };
}
