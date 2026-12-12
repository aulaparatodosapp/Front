export type EnrollmentStatus = "Activa" | "En curso" | "Pendiente" | "Completada";
export type UserRole = "admin" | "student";

/** Mismos campos que `GET /users/me`. Los `null` aparecen en cuentas creadas con Google. */
export interface User {
  id: string;
  role: UserRole;
  name: string;
  lastName: string | null;
  email: string;
  phoneCountryCode: string | null;
  phone: string | null; // número nacional, sin código de país
  birthDate: string | null; // yyyy-mm-dd
  /** `true` si donó o es admin. Falta en el modo mock y en sesiones guardadas antes. */
  hasPremiumAccess?: boolean;
}

/** Cuerpo de `POST /auth/register` (`RegisterDto` del backend) */
export interface RegisterPayload {
  name: string;
  lastName: string;
  email: string;
  phoneCountryCode: string;
  phone: string;
  birthDate: string; // yyyy-mm-dd
  password: string;
  confirmPassword: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  description: string;
}

export interface CourseClass {
  id: string;
  title: string;
  description?: string | null;
  videoUrl?: string | null;
  content?: string | null;
  orden: number;
  esPremium: boolean;
  /** Clase premium que este alumno todavía no puede abrir (llega sin contenido) */
  bloqueada?: boolean;
  contentAvailable?: boolean;
}

export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  orden: number;
  classes: CourseClass[];
}

export type CourseLevel = "Básico" | "Intermedio" | "Avanzado";

export interface Course {
  id: string;

  // Información del curso
  nombre: string;
  nivel: CourseLevel;
  descripcion: string;
  descripcionDetallada?: string | null;
  imagen: string;

  // Objetivos y requisitos
  objetivos?: string[];
  requisitos?: string[];

  // Datos administrativos
  categoryId?: string;
  teacherId?: number;
  isActive?: boolean;
  duracionHoras?: number;
  modalidad?: "virtual" | "presencial" | "hibrida";
  cuposDisponibles?: number;
  categoryName?: string;

  // Contenido del curso
  modules?: CourseModule[];

  // Compatibilidad temporal con el área del alumno
  availableSlots?: number;
  lessons?: Lesson[];
}

export interface Enrollment {
  id: string;
  courseId: string;
  status: EnrollmentStatus;
  progress: number; // 0-100
  enrolledAt: string; // ISO
}

export type {
  CheckoutSessionResponse,
  CreateDonationPayload,
  Donation,
  DonationStatus,
  PaginatedDonationsResponse
} from "./donation";

export interface AuthSession {
  user: User;
  token: string; // `access_token` del backend (JWT, 2 horas, sin refresh)
}