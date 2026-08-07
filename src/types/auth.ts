export type Role = "external" | "mahasiswa";

export interface ExternalUser {
  id: string;
  role: "external";
  email: string;
  name: string;
  whatsapp: string | null;
}

export interface MahasiswaUser {
  id: string;
  role: "mahasiswa";
  email: string;
  name: string;
}

export type AuthenticatedUser = ExternalUser | MahasiswaUser;

export interface LoginInput {
  email: string;
  password: string;
  turnstileToken?: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthenticatedUser;
}

export interface RefreshResponse {
  accessToken: string;
}

export interface CurrentUserResponse {
  user: AuthenticatedUser;
}

export interface MahasiswaRegistrationInput {
  nim: string;
  email: string;
  name: string;
  angkatan: 2026;
  prodi: string;
  whatsapp: string;
  lineId: string;
  password: string;
  turnstileToken?: string;
}
