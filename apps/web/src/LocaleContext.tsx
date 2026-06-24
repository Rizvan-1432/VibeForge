import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  getStoredLocale,
  getUi,
  storeLocale,
  type Locale,
  type UiStrings,
} from "./i18n";

type LocaleContextValue = {
  locale: Locale;
  t: UiStrings;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => getStoredLocale());

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    storeLocale(next);
  };

  const toggleLocale = () => setLocale(locale === "en" ? "ru" : "en");

  const value = useMemo(
    () => ({
      locale,
      t: getUi(locale),
      setLocale,
      toggleLocale,
    }),
    [locale],
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
