export type ApiCourseLevel = "basico" | "intermedio" | "avanzado";

export type CourseModality = "virtual" | "presencial" | "hibrida";

export interface Category {
  id: string;
  nombre: string;
  descripcion: string | null;
}

export interface CoursePayload {
  titulo: string;
  descripcion: string;
  descripcionDetallada?: string | null;
  imagenUrl?: string | null;
  nivel: ApiCourseLevel;
  objetivos?: string[];
  requisitos?: string[];
  duracionHoras: number;
  modalidad: CourseModality;
  cuposDisponibles: number;
  categoryId: string;
}

export interface ModulePayload {
  titulo: string;
  orden: number;
}

export interface LessonPayload {
  titulo: string;
  descripcion?: string | null;
  contenido?: string | null;
  videoUrl?: string | null;
  esPremium: boolean;
  orden: number;
}