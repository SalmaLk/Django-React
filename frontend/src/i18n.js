import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en/translation.json';
import fr from './locales/fr/translation.json';
import ar from './locales/ar/translation.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
    fallbackLng: 'fr',
    lng: localStorage.getItem('i18n-language') || 'fr',
    interpolation: { escapeValue: false },
    detection: { order: ['localStorage'], lookupLocalStorage: 'i18n-language' },
  });

export const applyDocumentDirection = (lang) => {
  const isRTL = lang === 'ar';
  document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
};

// Apply on first load
applyDocumentDirection(i18n.language);

i18n.on('languageChanged', (lang) => {
  localStorage.setItem('i18n-language', lang);
  applyDocumentDirection(lang);
});

export default i18n;
