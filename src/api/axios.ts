import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

const authenticated = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10_000,
  withCredentials: true,
});

let accessToken: string | null = null;
let refreshRequest: Promise<string> | null = null;
let unauthorizedHandler: (() => void) | null = null;

const setAccessToken = (token: string | null) => {
  accessToken = token;
};

const setUnauthorizedHandler = (handler: (() => void) | null) => {
  unauthorizedHandler = handler;
};

authenticated.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

authenticated.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const isRefreshRequest = request?.url?.endsWith("/auth/refresh");
    const skipsRefresh =
      isRefreshRequest ||
      request?.url?.endsWith("/auth/google") ||
      request?.url?.endsWith("/auth/logout");

    if (
      error.response?.status !== 401 ||
      !request ||
      request._retry ||
      skipsRefresh
    ) {
      if (error.response?.status === 401 && isRefreshRequest) {
        setAccessToken(null);
        unauthorizedHandler?.();
      }
      return Promise.reject(error);
    }

    request._retry = true;
    refreshRequest ??= authenticated
      .post<{ accessToken: string }>("/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        return data.accessToken;
      })
      .finally(() => {
        refreshRequest = null;
      });

    try {
      const token = await refreshRequest;
      request.headers.Authorization = `Bearer ${token}`;
      return authenticated(request);
    } catch (refreshError) {
      setAccessToken(null);
      unauthorizedHandler?.();
      return Promise.reject(refreshError);
    }
  },
);

export { setAccessToken, setUnauthorizedHandler };
export default authenticated;
