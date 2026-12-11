import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ApiRequestError,
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerProviderAccount,
  registerSeekerAccount,
  subscribeUnauthorized,
} from "../services/api";
import type { ProviderType, TokenResponse, UserRead } from "../types/api";

const TOKEN_STORAGE_KEY = "janapada_auth_token";

interface AuthContextValue {
  token: string | null;
  user: UserRead | null;
  hasProviderProfile: boolean;
  hasSeekerProfile: boolean;
  loading: boolean;
  authError: string | null;
  sessionExpired: boolean;
  login: (identifier: string, password: string) => Promise<TokenResponse>;
  register: (payload: {
    full_name: string;
    phone_number?: string | null;
    email?: string | null;
    password: string;
    preferred_language: string;
    organization_name?: string | null;
    provider_type?: ProviderType | null;
    consent_accepted: boolean;
    consent_policy_version?: string;
  }) => Promise<TokenResponse>;
  registerSeeker: (payload: {
    full_name: string;
    phone_number?: string | null;
    email?: string | null;
    password: string;
    preferred_language: string;
    consent_accepted: boolean;
    consent_policy_version?: string;
  }) => Promise<TokenResponse>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  setHasProviderProfile: (value: boolean) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<UserRead | null>(null);
  const [hasProviderProfile, setHasProviderProfile] = useState(false);
  const [hasSeekerProfile, setHasSeekerProfile] = useState(false);
  const [loading, setLoading] = useState<boolean>(Boolean(token));
  const [authError, setAuthError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const authEpochRef = useRef(0);
  const inFlightRefreshRef = useRef<Promise<void> | null>(null);

  const clearSession = useCallback((options?: { expired?: boolean }) => {
    authEpochRef.current += 1;
    inFlightRefreshRef.current = null;
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setHasProviderProfile(false);
    setHasSeekerProfile(false);
    setAuthError(null);
    setSessionExpired(Boolean(options?.expired));
    setLoading(false);
  }, []);

  const refreshAuth = useCallback(async () => {
    if (inFlightRefreshRef.current) {
      return inFlightRefreshRef.current;
    }

    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!activeToken) {
      setToken(null);
      setUser(null);
      setHasProviderProfile(false);
      setHasSeekerProfile(false);
      setAuthError(null);
      setLoading(false);
      return;
    }

    const startEpoch = authEpochRef.current;
    setLoading(true);
    setAuthError(null);

    let task: Promise<void> | null = null;
    const runRefresh = async () => {
      try {
        const me = await fetchCurrentUser(activeToken);
        if (startEpoch !== authEpochRef.current) {
          return;
        }
        setToken(activeToken);
        setUser(me.user);
        setHasProviderProfile(me.has_provider_profile);
        setHasSeekerProfile(Boolean(me.has_seeker_profile));
        setAuthError(null);
        setSessionExpired(false);
      } catch (err) {
        if (startEpoch !== authEpochRef.current) {
          return;
        }
        if (err instanceof ApiRequestError && err.status === 401) {
          clearSession({ expired: true });
        } else {
          // Preserve the stored token on network errors, timeouts, or 5xx outages.
          setToken(activeToken);
          setAuthError(
            err instanceof Error
              ? err.message
              : "Could not verify your session right now. Please try again."
          );
        }
      } finally {
        if (startEpoch === authEpochRef.current) {
          setLoading(false);
        }
        if (inFlightRefreshRef.current === task) {
          inFlightRefreshRef.current = null;
        }
      }
    };

    task = runRefresh();
    inFlightRefreshRef.current = task;
    return task;
  }, [clearSession]);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    return subscribeUnauthorized(() => {
      clearSession({ expired: true });
    });
  }, [clearSession]);

  const applyTokenResponse = useCallback((res: TokenResponse) => {
    authEpochRef.current += 1;
    inFlightRefreshRef.current = null;
    localStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
    setToken(res.access_token);
    setUser(res.user);
    setHasProviderProfile(res.has_provider_profile);
    setHasSeekerProfile(Boolean(res.has_seeker_profile));
    setAuthError(null);
    setSessionExpired(false);
    setLoading(false);
  }, []);

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await loginUser({ identifier, password });
      applyTokenResponse(res);
      return res;
    },
    [applyTokenResponse]
  );

  const register = useCallback(
    async (payload: {
      full_name: string;
      phone_number?: string | null;
      email?: string | null;
      password: string;
      preferred_language: string;
      organization_name?: string | null;
      provider_type?: ProviderType | null;
      consent_accepted: boolean;
      consent_policy_version?: string;
    }) => {
      const res = await registerProviderAccount(payload);
      applyTokenResponse(res);
      return res;
    },
    [applyTokenResponse]
  );

  const registerSeeker = useCallback(
    async (payload: {
      full_name: string;
      phone_number?: string | null;
      email?: string | null;
      password: string;
      preferred_language: string;
      consent_accepted: boolean;
      consent_policy_version?: string;
    }) => {
      const res = await registerSeekerAccount(payload);
      applyTokenResponse(res);
      return res;
    },
    [applyTokenResponse]
  );

  const logout = useCallback(async () => {
    const activeToken = token ?? localStorage.getItem(TOKEN_STORAGE_KEY);
    clearSession({ expired: false });
    if (activeToken) {
      try {
        await logoutUser(activeToken);
      } catch {
        // Session is already cleared locally even if logout API fails
      }
    }
  }, [clearSession, token]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        hasProviderProfile,
        hasSeekerProfile,
        loading,
        authError,
        sessionExpired,
        login,
        register,
        registerSeeker,
        logout,
        refreshAuth,
        setHasProviderProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
