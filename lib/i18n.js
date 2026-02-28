import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

const resources = {
  en: {
    translation: {
      medicineReminder: "Time to take medicine",
      sos: "Emergency"
    }
  },
  hi: {
    translation: {
      medicineReminder: "दवा लेने का समय",
      sos: "आपातकाल"
    }
  },
  mr: {
    translation: {
      medicineReminder: "औषध घेण्याची वेळ",
      sos: "आपत्कालीन"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    lng: Localization.locale.split('-')[0],
    fallbackLng: 'en',
    resources,
    interpolation: { escapeValue: false }
  });

export default i18n;