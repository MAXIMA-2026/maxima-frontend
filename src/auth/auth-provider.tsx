import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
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
  const [isRestoring, setIsRestoring] = useState(false);
  const userRef = useRef<AuthenticatedUser | null>(null);
  const sessionPromiseRef = useRef<Promise<AuthenticatedUser | null> | null>(null);

  const ensureSession = useCallback(async () => {
    if (userRef.current) return userRef.current;
    if (sessionPromiseRef.current) return sessionPromiseRef.current;

    setIsRestoring(true);
    sessionPromiseRef.current = restoreSession()
      .then((session) => {
        setStoredAccessToken(session.accessToken);
        userRef.current = session.user;
        setUser(session.user);
        return session.user;
      })
      .catch(() => {
        setAccessToken(null);
        setStoredAccessToken(null);
        userRef.current = null;
        setUser(null);
        return null;
      })
      .finally(() => {
        setIsRestoring(false);
        sessionPromiseRef.current = null;
      });

    return sessionPromiseRef.current;
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setStoredAccessToken(null);
      userRef.current = null;
      setUser(null);
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  const signInWithGoogle = useCallback(async (credential: string, turnstileToken: string) => {
    const session = await authenticateWithGoogle(credential, turnstileToken);
    if (session.user.role !== "external") {
      throw new Error("Google sign-in did not return an external user.");
    }
    setStoredAccessToken(session.accessToken);
    userRef.current = session.user;
    setUser(session.user);
    return session.user;
  }, []);

  const signInWithPassword = useCallback(async (email: string, password: string, turnstileToken: string) => {
    const session = await loginWithPassword(email, password, turnstileToken);
    setStoredAccessToken(session.accessToken);
    userRef.current = session.user;
    setUser(session.user);
    return session.user;
  }, []);

  const completeWhatsapp = useCallback(async (whatsapp: string) => {
    const updatedUser = await updateMyWhatsapp(whatsapp);
    userRef.current = updatedUser;
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAccessToken(null);
      setStoredAccessToken(null);
      userRef.current = null;
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      accessToken,
      user,
      isRestoring,
      ensureSession,
      signInWithGoogle,
      signInWithPassword,
      completeWhatsapp,
      logout,
    }),
    [
      accessToken,
      completeWhatsapp,
      ensureSession,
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
