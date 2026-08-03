import authenticated, { setAccessToken } from "./axios";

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

export interface AuthResponse {
  accessToken: string;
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

const authenticateWithGoogle = async (
  credential: string,
  turnstileToken: string,
): Promise<AuthResponse> => {
  const { data } = await authenticated.post<AuthResponse>("/auth/google", {
    credential,
    turnstileToken,
  });
  setAccessToken(data.accessToken);
  return data;
};

const loginWithPassword = async (
  email: string,
  password: string,
  turnstileToken: string,
): Promise<AuthResponse> => {
  const { data } = await authenticated.post<AuthResponse>("/auth/login", {
    email,
    password,
    turnstileToken,
  });
  setAccessToken(data.accessToken);
  return data;
};

const registerMahasiswa = async (
  input: MahasiswaRegistrationInput,
): Promise<void> => {
  await authenticated.post("/mahasiswausers", input);
};

const restoreSession = async (): Promise<AuthResponse> => {
  const refreshResponse = await authenticated.post<{ accessToken: string }>(
    "/auth/refresh",
  );
  setAccessToken(refreshResponse.data.accessToken);

  const { data } = await authenticated.get<{ user: AuthenticatedUser }>("/auth/me");
  return { accessToken: refreshResponse.data.accessToken, user: data.user };
};

const updateMyWhatsapp = async (whatsapp: string): Promise<ExternalUser> => {
  const { data } = await authenticated.patch<{ user: ExternalUser }>(
    "/auth/me/whatsapp",
    { whatsapp },
  );
  return data.user;
};

const logout = async (): Promise<void> => {
  try {
    await authenticated.post("/auth/logout");
  } finally {
    setAccessToken(null);
  }
};

export {
  authenticateWithGoogle,
  loginWithPassword,
  logout,
  registerMahasiswa,
  restoreSession,
  updateMyWhatsapp,
};
