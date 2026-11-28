import { useContext } from 'react';
import { LanguageContext, type LanguageContextValue } from './languageContextDef';

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
