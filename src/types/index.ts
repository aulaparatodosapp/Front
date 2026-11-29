
export type EnrollmentStatus =
  | "Activa"
  | "En curso"
  | "Pendiente"
  | "Completada";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  telefono: string;
  fechaNacimiento: string;
  fechaRegistro: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  telefono: string;
  fechaNacimiento: string;
  password: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  description: string;
}

export type CourseLevel =
  | "Básico"
  | "Intermedio"
  | "Avanzado";

// CATEGORÍAS DE LOS CURSOS
export type CourseCategory =
  | "Informática"
  | "Ofimática y productividad"
  | "Diseño"
  | "Programación"
  | "Análisis de datos"
  | "Tecnología";

export interface Course {
  id: number;
  nombre: string;
  nivel: CourseLevel;
  categoria: CourseCategory;
  descripcion: string;
  imagen: string;

  // Datos mock extra
  availableSlots?: number;
  lessons?: Lesson[];
}

export interface Enrollment {
  id: string;
  courseId: number;
  status: EnrollmentStatus;
  progress: number;
  enrolledAt: string;
}

export interface Donation {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: "Aprobada" | "Pendiente" | "Rechazada";
}

export interface AuthSession {
  user: User;
  token: string;
}
