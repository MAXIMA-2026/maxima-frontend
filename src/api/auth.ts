import type {
  AuthenticatedUser,
  CurrentUserResponse,
  ExternalUser,
  LoginInput,
  LoginResponse,
  MahasiswaRegistrationInput,
  RefreshResponse,
} from "@/types/auth";
import authenticated, { authClient } from "./axios";

export const authenticateWithGoogle = async (credential: string, turnstileToken: string) => {
  const { data } = await authClient.post<LoginResponse>("/auth/google", { credential, turnstileToken });
  return data;
};

export const loginUser = async (input: LoginInput) => {
  const { data } = await authClient.post<LoginResponse>("/auth/login", input);
  return data;
};

export const requestPasswordReset = async (email: string, turnstileToken: string): Promise<void> => {
  await authClient.post("/auth/password-reset/request", { email, turnstileToken });
};

export const confirmPasswordReset = async (token: string, password: string): Promise<void> => {
  await authClient.post("/auth/password-reset/confirm", { token, password });
};

export const refreshUser = async () => {
  const { data } = await authClient.post<RefreshResponse>("/auth/refresh", {});
  return data;
};

export const logoutUser = async () => {
  const { data } = await authClient.post("/auth/logout", {});
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await authenticated.get<CurrentUserResponse>("/auth/me");
  return data.user;
};

export const registerMahasiswa = async (input: MahasiswaRegistrationInput): Promise<void> => {
  await authClient.post("/mahasiswausers", input);
};

export const updateMyWhatsapp = async (whatsapp: string): Promise<ExternalUser> => {
  const { data } = await authenticated.patch<{ user: ExternalUser }>("/auth/me/whatsapp", { whatsapp });
  return data.user;
};

export type { AuthenticatedUser, ExternalUser, MahasiswaRegistrationInput };
