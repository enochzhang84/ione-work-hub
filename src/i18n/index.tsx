import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { dictionaries, en, type Language, type TranslationKey } from "./translations";
import { useProfile } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export { LANGUAGES } from "./translations";
export type { Language, TranslationKey } from "./translations";

const STORAGE_KEY = "toolbox-language";

export function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "zh-CN";
}

type Vars = Record<string, string | number>;

type Ctx = {
  language: Language;
  setLanguage: (next: Language) => void;
  t: (key: TranslationKey, vars?: Vars) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

function translate(language: Language, key: TranslationKey, vars?: Vars) {
  const raw = dictionaries[language]?.[key] ?? en[key] ?? String(key);
  if (!vars) return raw;
  return Object.entries(vars).reduce(
    (acc, [name, value]) => acc.replaceAll(`{${name}}`, String(value)),
    raw,
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();

  // Guests: remember the choice locally.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) setLanguageState(saved);
  }, []);

  // Signed in: the profile preference wins.
  useEffect(() => {
    const fromProfile = profile?.language;
    if (isLanguage(fromProfile)) {
      setLanguageState(fromProfile);
      localStorage.setItem(STORAGE_KEY, fromProfile);
    }
  }, [profile?.language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    (next: Language) => {
      setLanguageState(next);
      localStorage.setItem(STORAGE_KEY, next);
      const userId = profile?.id;
      if (!userId) return;
      void supabase
        .from("profiles")
        .update({ language: next })
        .eq("id", userId)
        .then(() => queryClient.invalidateQueries({ queryKey: ["profile"] }));
    },
    [profile?.id, queryClient],
  );

  const value = useMemo<Ctx>(
    () => ({
      language,
      setLanguage,
      t: (key, vars) => translate(language, key, vars),
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}

/** Shorthand: const t = useT(); t("nav.home") */
export function useT() {
  return useLanguage().t;
}