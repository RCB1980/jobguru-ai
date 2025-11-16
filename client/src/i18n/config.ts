import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enUS from './locales/en-US.json';
import ptBR from './locales/pt-BR.json';

const resources = {
  'en-US': { translation: enUS },
  'en': { translation: enUS },
  'pt-BR': { translation: ptBR },
  'pt': { translation: ptBR },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next);

if (!i18n.isInitialized) {
  i18n.init({
    resources,
    fallbackLng: 'en-US',
    supportedLngs: ['en-US', 'en', 'pt-BR', 'pt'],
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });
}

export default i18n;
