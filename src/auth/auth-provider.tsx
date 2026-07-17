import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  authenticateWithGoogle,
  logout as logoutRequest,
  restoreExternalSession,
  updateMyWhatsapp,
  type ExternalUser,
} from "@/api/auth";
import { setAccessToken, setUnauthorizedHandler } from "@/api/axios";
import { AuthContext } from "./auth-context";

function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setStoredAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<ExternalUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let active = true;

    restoreExternalSession()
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
      completeWhatsapp,
      logout,
    }),
    [
      accessToken,
      completeWhatsapp,
      isRestoring,
      logout,
      signInWithGoogle,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthProvider };
