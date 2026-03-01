import { I18n } from 'i18n-js';

const translations = {
  en: {
    register: "Register",
    selectLanguage: "Select Language",
    profileDetails: "Profile Details",
    finish: "Finish",
    home: "Home Screen",
    name: "Name",
    age: "Age",
    medicalCondition: "Medical Condition",
    emergencyContact1: "Emergency Contact 1",
    emergencyContact2: "Emergency Contact 2",
    phone: "Phone",
  },
  hi: {
    register: "रजिस्टर",
    selectLanguage: "भाषा चुनें",
    profileDetails: "प्रोफाइल विवरण",
    finish: "समाप्त",
    home: "होम स्क्रीन",
    name: "नाम",
    age: "आयु",
    medicalCondition: "चिकित्सा स्थिति",
    emergencyContact1: "आपातकालीन संपर्क 1",
    emergencyContact2: "आपातकालीन संपर्क 2",
    phone: "फोन",
  },
  mr: {
    register: "नोंदणी करा",
    selectLanguage: "भाषा निवडा",
    profileDetails: "प्रोफाइल तपशील",
    finish: "पूर्ण करा",
    home: "मुख्य पृष्ठ",
    name: "नाव",
    age: "वय",
    medicalCondition: "वैद्यकीय स्थिती",
    emergencyContact1: "आपत्कालीन संपर्क 1",
    emergencyContact2: "आपत्कालीन संपर्क 2",
    phone: "फोन",
  },
};

const i18n = new I18n(translations);
i18n.enableFallback = true;
i18n.locale = "en";

export default i18n;