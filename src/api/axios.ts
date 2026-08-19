import axios, { type InternalAxiosRequestConfig } from "axios";
import type { RefreshResponse } from "@/types/auth";
import { clearAccessToken, getAccessToken, setAccessToken } from "./token-store";

const apiConfig = {
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10_000,
  withCredentials: true,
  headers: { "X-Auth-Portal": "main" },
};

const authenticated = axios.create(apiConfig);
const authClient = axios.create(apiConfig);

type RetriableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };
type AuthFailureHandler = () => void | Promise<void>;

let refreshPromise: Promise<string> | null = null;
let authFailureHandler: AuthFailureHandler | null = null;

export const setAuthFailureHandler = (handler: AuthFailureHandler | null): void => {
  authFailureHandler = handler;
};

authenticated.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

authenticated.interceptors.response.use(
  (response) => response,
  async (error) => {
    const responseStatus = error.response?.status;
    const config = error.config as RetriableRequestConfig | undefined;
    const isExcludedAuthRequest = ["/auth/login", "/auth/refresh", "/auth/logout", "/auth/google"].includes(config?.url ?? "");

    if (responseStatus !== 401 || !config || config._retry || isExcludedAuthRequest) {
      return Promise.reject(error);
    }

    config._retry = true;
    try {
      if (!refreshPromise) {
        refreshPromise = authClient
          .post<RefreshResponse>("/auth/refresh", {})
          .then(({ data }) => {
            setAccessToken(data.accessToken);
            return data.accessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const token = await refreshPromise;
      config.headers.Authorization = `Bearer ${token}`;
      return authenticated(config);
    } catch (refreshError) {
      clearAccessToken();
      await authFailureHandler?.();
      return Promise.reject(refreshError);
    }
  },
);

export default authenticated;
export { authClient };
