import { useState, type ReactNode } from 'react';
import type { LanguageCode } from '../types/astrology';
import { LanguageContext } from './languageContextDef';
import { TRANSLATIONS } from './translations';

const STORAGE_KEY = 'astrologer_lite_lang';

function readStoredLang(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'tr' || saved === 'en' || saved === 'fr') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'tr';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(readStoredLang);

  const setLang = (next: LanguageCode) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
