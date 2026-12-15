export interface AdminStudent {
  id: string;
  name: string;
  lastName: string | null;
  email: string;
  phoneCountryCode: string | null;
  phone: string | null;
  birthDate: string | null;
  hasPremiumAccess: boolean;
}

export interface PaginatedStudentsResponse {
  data: AdminStudent[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}
