export type EnrollmentStatus = "Activa" | "En curso" | "Pendiente" | "Completada";
export type UserRole = "admin" | "student";

export interface User {
  id: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  email: string;
  telefono: string;
  fechaNacimiento: string; // ISO yyyy-mm-dd
  fechaRegistro: string; // ISO, generado al registrarse
}

/** Datos que envía el formulario de registro (sin id ni fechaRegistro: los genera el backend) */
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

export interface CourseClass {
  id: number;
  title: string;
  videoUrl?: string;
  content?: string;
}

export type ModuleType = "obligatorio" | "adicional";

export interface CourseModule {
  id: number;
  courseId: number;
  title: string;
  type: ModuleType;
  classes: CourseClass[];
}

export type CourseLevel = "Básico" | "Intermedio" | "Avanzado";

export interface Course {
  id: number;

  // Información del curso
  nombre: string;
  nivel: CourseLevel;
  descripcion: string;
  imagen: string;

  // Datos administrativos
  categoryId?: number;
  teacherId?: number;
  isActive?: boolean;

  // Contenido del curso
  modules?: CourseModule[];

  // Compatibilidad temporal con el área del alumno
  availableSlots?: number;
  lessons?: Lesson[];
}

export interface Enrollment {
  id: string;
  courseId: number;
  status: EnrollmentStatus;
  progress: number; // 0-100
  enrolledAt: string; // ISO
}

export type { CreatePaymentResponse, Donation, DonationHistoryItem, Payment } from "./donation";

export interface AuthSession {
  user: User;
  token?: string; // ausente si el backend maneja la sesión con cookie httpOnly
}
