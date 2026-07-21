import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  authenticateWithGoogle,
  loginWithPassword,
  logout as logoutRequest,
  restoreSession,
  updateMyWhatsapp,
  type AuthenticatedUser,
} from "@/api/auth";
import { setAccessToken, setUnauthorizedHandler } from "@/api/axios";
import { AuthContext } from "./auth-context";

function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setStoredAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let active = true;

    restoreSession()
      .then((session) => {
        if (!active) return;
        setStoredAccessToken(session.accessToken);
        setUser(session.user);
      })
      .catch(() => {
        setAccessToken(null);
      })
      .finally(() => {
        if (active) setIsRestoring(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setStoredAccessToken(null);
      setUser(null);
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  const signInWithGoogle = useCallback(async (credential: string) => {
    const session = await authenticateWithGoogle(credential);
    if (session.user.role !== "external") {
      throw new Error("Google sign-in did not return an external user.");
    }
    setStoredAccessToken(session.accessToken);
    setUser(session.user);
    return session.user;
  }, []);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    const session = await loginWithPassword(email, password);
    setStoredAccessToken(session.accessToken);
    setUser(session.user);
    return session.user;
  }, []);

  const completeWhatsapp = useCallback(async (whatsapp: string) => {
    const updatedUser = await updateMyWhatsapp(whatsapp);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAccessToken(null);
      setStoredAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      accessToken,
      user,
      isRestoring,
      signInWithGoogle,
      signInWithPassword,
      completeWhatsapp,
      logout,
    }),
    [
      accessToken,
      completeWhatsapp,
      isRestoring,
      logout,
      signInWithGoogle,
      signInWithPassword,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthProvider };
