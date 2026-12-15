
export type ApiEnrollmentStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "canceled";

export type CourseApprovalStatus =
  | "in_progress"
  | "approved"
  | "failed";

export type ModuleAccessStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface EnrollmentModule {
  id: string;
  titulo: string;
  cursoId: string;
  orden: number;
}

export interface ModuleAccess {
  id: string;
  enrollmentId: string;
  userId: string;
  moduleId: string;
  status: ModuleAccessStatus;
  grantedBy: string | null;
  grantedAt: string | null;
  createdAt: string;
  updatedAt: string;
  module: EnrollmentModule;
}

export interface EnrollmentUser {
  id: string;
  name: string;
  lastName: string | null;
  email: string;
}

export interface EnrollmentCourse {
  id: string;
  titulo: string;
  descripcion: string;
  descripcionDetallada?: string | null;
  imagenUrl: string | null;
  nivel: "basico" | "intermedio" | "avanzado";
  duracionHoras: number;
  modalidad: "virtual" | "presencial" | "hibrida";
  activo: boolean;
  cuposDisponibles: number;
}

export interface CourseEnrollment {
  id: string;
  userId: string;
  courseId: string;
  status: ApiEnrollmentStatus;
  courseStatus: CourseApprovalStatus;
  finalScore: number | string | null;
  certificateCode: string | null;
  enrolledAt: string;
  approvedAt: string | null;
  certificateGeneratedAt: string | null;
  canceledAt: string | null;
  canceledBy: string | null;
  updatedAt: string;
  user: EnrollmentUser;
  course: EnrollmentCourse;
  moduleAccesses: ModuleAccess[];
}

export interface CreateEnrollmentPayload {
  courseId: string;
  userId?: string;
  moduleId?: string;
}

export interface EnrollmentFilters {
  page?: number;
  limit?: number;
  courseId?: string;
  userId?: string;
  status?: ApiEnrollmentStatus;
  courseStatus?: CourseApprovalStatus;
}

export interface PaginatedEnrollmentsResponse {
  data: CourseEnrollment[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface UpdateEnrollmentPayload {
  status: ApiEnrollmentStatus;
}

export interface UpdateModuleAccessPayload {
  status: ModuleAccessStatus;
}

export interface UpdateCourseStatusPayload {
  courseStatus: CourseApprovalStatus;
  finalScore?: number;
}
