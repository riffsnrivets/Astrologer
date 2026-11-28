import { createContext } from 'react';
import type { LanguageCode } from '../types/astrology';
import { TRANSLATIONS, type TranslationDict } from './translations';

export interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  t: TranslationDict;
}

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => undefined,
  t: TRANSLATIONS.en,
});
