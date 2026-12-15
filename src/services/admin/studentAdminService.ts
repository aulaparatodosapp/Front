import { apiRequest, BAD_RESPONSE } from "@/services/http";
import type { PaginatedStudentsResponse } from "@/types/admin/student";

export const studentAdminService = {
  /** Alumnos registrados, tengan o no inscripciones. */
  async list(
    token: string,
    { page = 1, limit = 10, search = "" }: { page?: number; limit?: number; search?: string } = {}
  ): Promise<PaginatedStudentsResponse> {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) query.set("search", search);

    const response = (await apiRequest(`/users/admin/students?${query}`, { token })) as PaginatedStudentsResponse | null;

    if (!response || !Array.isArray(response.data) || typeof response.meta?.totalPages !== "number") {
      throw new Error(BAD_RESPONSE);
    }

    return response;
  },
};
