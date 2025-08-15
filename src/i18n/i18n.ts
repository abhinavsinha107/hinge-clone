import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { getLocales } from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import translation files
import en from "./locales/en.json";
import fr from "./locales/fr.json";
import ar from "./locales/ar.json";

const LANGUAGE_KEY = "@app_language";

// Define available languages
export const LANGUAGES = {
  en: { label: "English", value: "en", rtl: false },
  fr: { label: "Français", value: "fr", rtl: false },
  ar: { label: "العربية", value: "ar", rtl: true },
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

// Get saved language or device language
const getInitialLanguage = async (): Promise<LanguageCode> => {
  try {
    // Try to get saved language
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLanguage && savedLanguage in LANGUAGES) {
      return savedLanguage as LanguageCode;
    }

    // Fall back to device language
    try {
      const locales = getLocales();
      if (locales && locales.length > 0) {
        const deviceLanguage =
          locales[0].languageCode || locales[0].languageTag?.split("-")[0];
        if (deviceLanguage && deviceLanguage in LANGUAGES) {
          return deviceLanguage as LanguageCode;
        }
      }
    } catch (localeError) {
      console.warn(
        "Could not detect device language:",
        localeError instanceof Error ? localeError.message : localeError,
      );
    }

    // Default to English
    return "en";
  } catch (error) {
    console.error(
      "Error getting initial language:",
      error instanceof Error ? error.message : error,
    );
    return "en";
  }
};

// Save language preference
export const saveLanguagePreference = async (language: LanguageCode) => {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
  } catch (error) {
    console.error(
      "Error saving language preference:",
      error instanceof Error ? error.message : error,
    );
  }
};

// Initialize i18n
const initI18n = async () => {
  const initialLanguage = await getInitialLanguage();

  await i18n.use(initReactI18next).init({
    compatibilityJSON: "v3",
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
    lng: initialLanguage,
    fallbackLng: "en",
    debug: __DEV__,
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

  return initialLanguage;
};

// Change language function
export const changeLanguage = async (language: LanguageCode) => {
  await i18n.changeLanguage(language);
  await saveLanguagePreference(language);

  // Return RTL status for the selected language
  return LANGUAGES[language].rtl;
};

// Get current language
export const getCurrentLanguage = (): LanguageCode => {
  return i18n.language as LanguageCode;
};

// Check if current language is RTL
export const isRTL = (): boolean => {
  const currentLang = getCurrentLanguage();
  return LANGUAGES[currentLang]?.rtl || false;
};

// Initialize and export
export default i18n;
export { initI18n };
