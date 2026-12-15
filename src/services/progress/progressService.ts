import { apiRequest, BAD_RESPONSE } from "@/services/http";

import type {
  CompleteLessonResponse,
  ProgressSummary,
  ModuleProgress,
  CourseProgress,
  AdminCourseProgress,
} from "@/types/progress";

function parseSummary(data: unknown): ProgressSummary {
  if (!data || typeof data !== "object") {
    throw new Error(BAD_RESPONSE);
  }

  const summary = data as ProgressSummary;

  const values = [
    summary.totalClases,
    summary.clasesAccesibles,
    summary.clasesBloqueadas,
    summary.clasesCompletadas,
    summary.clasesPendientes,
    summary.porcentajeProgreso,
  ];

  if (
    !values.every(
      (value) =>
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0
    ) ||
    summary.porcentajeProgreso > 100
  ) {
    throw new Error(BAD_RESPONSE);
  }

  return summary;
}

function parseModule(data: unknown): ModuleProgress {
  parseSummary(data);

  const moduleProgress = data as ModuleProgress;

  if (
    typeof moduleProgress.moduloId !== "string" ||
    typeof moduleProgress.titulo !== "string" ||
    typeof moduleProgress.orden !== "number" ||
    typeof moduleProgress.accesoHabilitado !== "boolean" ||
    !Array.isArray(moduleProgress.clases)
  ) {
    throw new Error(BAD_RESPONSE);
  }

  for (const lesson of moduleProgress.clases) {
    if (
      !lesson ||
      typeof lesson.lessonId !== "string" ||
      typeof lesson.titulo !== "string" ||
      typeof lesson.completada !== "boolean" ||
      typeof lesson.esPremium !== "boolean" ||
      typeof lesson.orden !== "number" ||
      (
        lesson.fechaCompletada !== null &&
        typeof lesson.fechaCompletada !== "string"
      )
    ) {
      throw new Error(BAD_RESPONSE);
    }
  }

  return moduleProgress;
}

function parseCourse(data: unknown): CourseProgress {
  parseSummary(data);

  const course = data as CourseProgress;

  if (
    typeof course.cursoId !== "string" ||
    typeof course.inscripcionId !== "string" ||
    typeof course.titulo !== "string" ||
    typeof course.accesoPremium !== "boolean" ||
    !Array.isArray(course.modulos)
  ) {
    throw new Error(BAD_RESPONSE);
  }

  return {
    ...course,
    modulos: course.modulos.map(parseModule),
  };
}

export const progressService = {
  async completeLesson(
    lessonId: string,
    token: string
  ): Promise<CompleteLessonResponse> {
    const response = await apiRequest(
      `/lessons/${encodeURIComponent(lessonId)}/complete`,
      {
        method: "PATCH",
        token,
        messages: {
          403: "No tienes acceso para completar esta clase.",
          404: "La clase no está disponible.",
        },
      }
    );

    if (!response || typeof response !== "object") {
      throw new Error(BAD_RESPONSE);
    }

    const result = response as CompleteLessonResponse;

    if (
      typeof result.lessonId !== "string" ||
      typeof result.inscripcionId !== "string" ||
      result.completada !== true ||
      typeof result.fechaCompletada !== "string"
    ) {
      throw new Error(BAD_RESPONSE);
    }

    return result;
  },

  async getModuleProgress(
    moduleId: string,
    token: string
  ): Promise<ModuleProgress> {
    const response = await apiRequest(
      `/modules/${encodeURIComponent(moduleId)}/progress`,
      { token }
    );

    return parseModule(response);
  },

  async getCourseProgress(
    courseId: string,
    token: string
  ): Promise<CourseProgress> {
    const response = await apiRequest(
      `/courses/${encodeURIComponent(courseId)}/progress`,
      { token }
    );

    return parseCourse(response);
  },

  async getAdminProgress(
    enrollmentId: string,
    token: string
  ): Promise<AdminCourseProgress> {
    const response = await apiRequest(
      `/admin/course-enrollments/${encodeURIComponent(enrollmentId)}/progress`,
      { token }
    );

    const course = parseCourse(response);
    const admin = response as AdminCourseProgress;

    if (
      typeof admin.estudianteId !== "string" ||
      typeof admin.nombreEstudiante !== "string" ||
      typeof admin.emailEstudiante !== "string" ||
      typeof admin.estadoInscripcion !== "string"
    ) {
      throw new Error(BAD_RESPONSE);
    }

    return {
      ...course,
      estudianteId: admin.estudianteId,
      nombreEstudiante: admin.nombreEstudiante,
      emailEstudiante: admin.emailEstudiante,
      estadoInscripcion: admin.estadoInscripcion,
    };
  },
};