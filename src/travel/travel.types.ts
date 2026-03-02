export interface Traveler {
  id: string;
  name: string;
  email: string;
  phone: string;
  passportNumber: string;
  destination: string; // ← added
  createdAt: string;
}
// ─── DTOs (Request Bodies) ────────────────────────────────────────────────────

export interface CreateTravelerDto {
  name: string;
  email: string;
  phone: string;
  passportNumber: string;
  destination: string; // ← added
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  statusCode: number;
}
