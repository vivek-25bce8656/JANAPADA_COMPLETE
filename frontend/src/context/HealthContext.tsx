import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { fetchHealthStatus } from "../services/api";
import type { HealthCheckResponse } from "../types/api";

interface HealthContextValue {
  health: HealthCheckResponse | null;
  error: string | null;
  loading: boolean;
  isOnline: boolean;
  checkHealth: (force?: boolean) => Promise<void>;
}

const HealthContext = createContext<HealthContextValue | null>(null);

export function HealthProvider({ children }: { children: ReactNode }) {
  const [health, setHealth] = useState<HealthCheckResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const hasFetchedRef = useRef(false);

  const checkHealth = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchHealthStatus(undefined, { force });
      setHealth(result);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setHealth(null);
      setError(err instanceof Error ? err.message : "Health check failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    void checkHealth(false);
  }, [checkHealth]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void checkHealth(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [checkHealth]);

  return (
    <HealthContext.Provider value={{ health, error, loading, isOnline, checkHealth }}>
      {children}
    </HealthContext.Provider>
  );
}

export function useOptionalHealth(): HealthContextValue | null {
  return useContext(HealthContext);
}
