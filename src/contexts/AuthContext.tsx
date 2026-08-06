import { createContext, useContext, useEffect, useMemo } from "react";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { getCurrentUser, logoutUser, refreshUser } from "@/api/auth";
import { setAuthFailureHandler } from "@/api/axios";
import { clearAccessToken, setAccessToken } from "@/api/token-store";
import type { AuthenticatedUser } from "@/types/auth";

const sessionQueryKey = ["auth", "session"] as const;

const clearRemoteSession = async (): Promise<void> => {
  try {
    await logoutUser();
  } catch {
    // The local session is already cleared; cookie cleanup is best effort.
  }
};

const bootstrapSession = async (): Promise<AuthenticatedUser | null> => {
  try {
    const { accessToken } = await refreshUser();
    setAccessToken(accessToken);
    return await getCurrentUser();
  } catch {
    clearAccessToken();
    await clearRemoteSession();
    return null;
  }
};

const sessionQueryOptions = queryOptions({
  queryKey: sessionQueryKey,
  queryFn: bootstrapSession,
  retry: false,
  staleTime: Infinity,
  refetchOnWindowFocus: false,
});

export type AuthContextType = {
  user: AuthenticatedUser | null;
  isInitialized: boolean;
  isAuthenticated: boolean;
  ensureSession: () => Promise<AuthenticatedUser | null>;
  completeLogin: (user: AuthenticatedUser, token: string) => void;
  updateUser: (user: AuthenticatedUser) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const sessionQuery = useQuery({ ...sessionQueryOptions, enabled: false });
  const user = sessionQuery.data ?? null;

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearAccessToken();
      queryClient.setQueryData(sessionQueryKey, null);
      void clearRemoteSession();
    });

    return () => setAuthFailureHandler(null);
  }, [queryClient]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isInitialized: sessionQuery.isFetched,
      isAuthenticated: user !== null,
      ensureSession: () => queryClient.fetchQuery(sessionQueryOptions),
      completeLogin: (authenticatedUser, token) => {
        setAccessToken(token);
        queryClient.setQueryData(sessionQueryKey, authenticatedUser);
      },
      updateUser: (authenticatedUser) => queryClient.setQueryData(sessionQueryKey, authenticatedUser),
      logout: async () => {
        clearAccessToken();
        queryClient.setQueryData(sessionQueryKey, null);
        await clearRemoteSession();
      },
    }),
    [queryClient, sessionQuery.isFetched, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
