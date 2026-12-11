import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import {
  normalizeUiLanguage,
  translate,
  type UiLanguage,
} from "../i18n/translations";

export const UI_LANGUAGE_STORAGE_KEY = "janapada_ui_language";

interface LanguageContextValue {
  language: UiLanguage;
  setLanguage: (lang: UiLanguage) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readPersistedLanguage(): UiLanguage | null {
  try {
    return normalizeUiLanguage(localStorage.getItem(UI_LANGUAGE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<UiLanguage>(
    () => readPersistedLanguage() ?? "en"
  );
  const initializedFromProfileRef = useRef(false);

  // Sync <html lang="..."> whenever UI language changes
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Initialize from provider's saved preferred_language only once if the user
  // has not explicitly chosen a language in localStorage yet.
  useEffect(() => {
    if (!user) {
      initializedFromProfileRef.current = false;
      return;
    }
    if (initializedFromProfileRef.current) {
      return;
    }
    const explicitSaved = readPersistedLanguage();
    if (explicitSaved) {
      initializedFromProfileRef.current = true;
      return;
    }
    const profileUiLang = normalizeUiLanguage(user.preferred_language);
    if (profileUiLang) {
      setLanguageState(profileUiLang);
      initializedFromProfileRef.current = true;
    }
  }, [user]);

  const setLanguage = useCallback((nextLang: UiLanguage) => {
    setLanguageState(nextLang);
    initializedFromProfileRef.current = true;
    try {
      localStorage.setItem(UI_LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(language, key, vars),
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Safe fallback if a component is tested standalone outside AppRoutes
    return {
      language: "en",
      setLanguage: () => {},
      t: (key: string, vars?: Record<string, string | number>) =>
        translate("en", key, vars),
    };
  }
  return ctx;
}
