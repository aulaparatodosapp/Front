export interface CompleteLessonResponse {
  lessonId: string;
  inscripcionId: string;
  completada: boolean;
  fechaCompletada: string;
}

export interface LessonProgress {
  lessonId: string;
  titulo: string;
  orden: number;
  esPremium: boolean;
  completada: boolean;
  fechaCompletada: string | null;
}

export interface ProgressSummary {
  totalClases: number;
  clasesAccesibles: number;
  clasesBloqueadas: number;
  clasesCompletadas: number;
  clasesPendientes: number;
  porcentajeProgreso: number;
}

export interface ModuleProgress extends ProgressSummary {
  moduloId: string;
  titulo: string;
  orden: number;
  accesoHabilitado: boolean;
  clases: LessonProgress[];
}

export interface CourseProgress extends ProgressSummary {
  cursoId: string;
  inscripcionId: string;
  titulo: string;
  accesoPremium: boolean;
  modulos: ModuleProgress[];
}

export interface AdminCourseProgress extends CourseProgress {
  estudianteId: string;
  nombreEstudiante: string;
  emailEstudiante: string;
  estadoInscripcion: string;
}