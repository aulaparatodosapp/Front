
import { apiRequest, BAD_RESPONSE } from "@/services/http";

import type {
  CourseEnrollment,
  ModuleAccess,
  CreateEnrollmentPayload,
  EnrollmentFilters,
  PaginatedEnrollmentsResponse,
  UpdateEnrollmentPayload,
  UpdateModuleAccessPayload,
  UpdateCourseStatusPayload,
} from "@/types/enrollment";

const BASE_PATH = "/course-enrollments";

function buildQuery(filters: EnrollmentFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.page !== undefined) {
    params.set("page", String(filters.page));
  }

  if (filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }

  if (filters.courseId) {
    params.set("courseId", filters.courseId);
  }

  if (filters.userId) {
    params.set("userId", filters.userId);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.courseStatus) {
    params.set("courseStatus", filters.courseStatus);
  }

  const query = params.toString();

  return query ? `?${query}` : "";
}

function parseEnrollment(data: unknown): CourseEnrollment {
  if (!data || typeof data !== "object") {
    throw new Error(BAD_RESPONSE);
  }

  const enrollment = data as CourseEnrollment;

  if (
    typeof enrollment.id !== "string" ||
    typeof enrollment.courseId !== "string" ||
    typeof enrollment.userId !== "string" ||
    !["pending", "approved", "rejected", "canceled"].includes(
      enrollment.status
    ) ||
    !Array.isArray(enrollment.moduleAccesses)
  ) {
    throw new Error(BAD_RESPONSE);
  }

  return enrollment;
}

function parsePaginated(
  data: unknown
): PaginatedEnrollmentsResponse {
  if (!data || typeof data !== "object") {
    throw new Error(BAD_RESPONSE);
  }

  const response = data as PaginatedEnrollmentsResponse;

  if (
    !Array.isArray(response.data) ||
    !response.meta ||
    typeof response.meta.total !== "number" ||
    typeof response.meta.page !== "number" ||
    typeof response.meta.limit !== "number" ||
    typeof response.meta.totalPages !== "number"
  ) {
    throw new Error(BAD_RESPONSE);
  }

  return {
    data: response.data.map(parseEnrollment),
    meta: response.meta,
  };
}

export const enrollmentService = {
  async create(
    payload: CreateEnrollmentPayload,
    token: string
  ): Promise<CourseEnrollment> {
    const response = await apiRequest(BASE_PATH, {
      method: "POST",
      token,
      body: payload,
      messages: {
        404: "El curso o módulo solicitado no existe.",
      },
    });

    return parseEnrollment(response);
  },

  async getMyEnrollments(
    token: string,
    filters: EnrollmentFilters = {}
  ): Promise<PaginatedEnrollmentsResponse> {
    const response = await apiRequest(
      `${BASE_PATH}/me${buildQuery(filters)}`,
      { token }
    );

    return parsePaginated(response);
  },

  async getAll(
    token: string,
    filters: EnrollmentFilters = {}
  ): Promise<PaginatedEnrollmentsResponse> {
    const response = await apiRequest(
      `${BASE_PATH}${buildQuery(filters)}`,
      { token }
    );

    return parsePaginated(response);
  },

  async getById(
    id: string,
    token: string
  ): Promise<CourseEnrollment> {
    const response = await apiRequest(
      `${BASE_PATH}/${encodeURIComponent(id)}`,
      {
        token,
        messages: {
          404: "La inscripción no existe.",
        },
      }
    );

    return parseEnrollment(response);
  },

  async updateStatus(
    id: string,
    payload: UpdateEnrollmentPayload,
    token: string
  ): Promise<CourseEnrollment> {
    const response = await apiRequest(
      `${BASE_PATH}/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        token,
        body: payload,
        messages: {
          404: "La inscripción no existe.",
        },
      }
    );

    return parseEnrollment(response);
  },

  /** El alumno cancela su propia solicitud pendiente y libera el cupo. */
  async cancel(id: string, token: string): Promise<CourseEnrollment> {
    const response = await apiRequest(
      `${BASE_PATH}/${encodeURIComponent(id)}/cancel`,
      {
        method: "PATCH",
        token,
        messages: {
          404: "La inscripción no existe.",
        },
      }
    );

    return parseEnrollment(response);
  },

  async updateModuleAccess(
    enrollmentId: string,
    moduleId: string,
    payload: UpdateModuleAccessPayload,
    token: string
  ): Promise<{
    enrollment: CourseEnrollment;
    moduleAccess: ModuleAccess;
  }> {
    const response = await apiRequest(
      `${BASE_PATH}/${encodeURIComponent(enrollmentId)}/modules/${encodeURIComponent(moduleId)}/access`,
      {
        method: "PATCH",
        token,
        body: payload,
        messages: {
          404: "La inscripción o el módulo no existe.",
        },
      }
    );

    if (!response || typeof response !== "object") {
      throw new Error(BAD_RESPONSE);
    }

    const result = response as {
      enrollment: unknown;
      moduleAccess: ModuleAccess;
    };

    if (
      !result.moduleAccess ||
      typeof result.moduleAccess.id !== "string"
    ) {
      throw new Error(BAD_RESPONSE);
    }

    return {
      enrollment: parseEnrollment(result.enrollment),
      moduleAccess: result.moduleAccess,
    };
  },

  async updateCourseStatus(
    enrollmentId: string,
    payload: UpdateCourseStatusPayload,
    token: string
  ): Promise<CourseEnrollment> {
    const response = await apiRequest(
      `${BASE_PATH}/${encodeURIComponent(enrollmentId)}/course-status`,
      {
        method: "PATCH",
        token,
        body: payload,
        messages: {
          404: "La inscripción no existe.",
        },
      }
    );

    return parseEnrollment(response);
  },
};
