import { useTranslation } from "react-i18next";
import { I18nManager } from "react-native";
import { useEffect, useCallback } from "react";
import * as Updates from "expo-updates";
import {
  changeLanguage as changeAppLanguage,
  getCurrentLanguage,
  isRTL,
  LANGUAGES,
  type LanguageCode,
} from "@/i18n/i18n";
import {
  getTranslatedPrompt,
  getTranslatedOption,
  profileOptionsTranslations,
} from "@/i18n/prompts-translations";

export const useI18n = () => {
  const { t, i18n } = useTranslation();

  // Handle RTL layout changes
  useEffect(() => {
    const isCurrentlyRTL = isRTL();
    if (I18nManager.isRTL !== isCurrentlyRTL) {
      I18nManager.forceRTL(isCurrentlyRTL);
      I18nManager.allowRTL(isCurrentlyRTL);

      // In production, reload the app to apply RTL changes
      if (!__DEV__) {
        Updates.reloadAsync();
      }
    }
  }, [i18n.language]);

  // Change language with RTL support
  const changeLanguage = useCallback(async (language: LanguageCode) => {
    const isRTLLanguage = await changeAppLanguage(language);

    // Update RTL settings
    if (I18nManager.isRTL !== isRTLLanguage) {
      I18nManager.forceRTL(isRTLLanguage);
      I18nManager.allowRTL(isRTLLanguage);

      // Reload app to apply RTL changes (required for React Native)
      if (!__DEV__) {
        await Updates.reloadAsync();
      } else {
        console.log("RTL change requires app reload in production");
      }
    }
  }, []);

  // Get available languages
  const getLanguages = useCallback(() => {
    return Object.values(LANGUAGES);
  }, []);

  // Get current language info
  const currentLanguage = getCurrentLanguage();
  const currentLanguageInfo = LANGUAGES[currentLanguage];

  // Format date based on current locale
  const formatDate = useCallback(
    (date: Date | string, format?: "short" | "long" | "time") => {
      const dateObj = typeof date === "string" ? new Date(date) : date;
      const locale =
        currentLanguage === "ar"
          ? "ar-SA"
          : currentLanguage === "fr"
            ? "fr-FR"
            : "en-US";

      switch (format) {
        case "short":
          return dateObj.toLocaleDateString(locale, {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        case "long":
          return dateObj.toLocaleDateString(locale, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          });
        case "time":
          return dateObj.toLocaleTimeString(locale, {
            hour: "2-digit",
            minute: "2-digit",
          });
        default:
          return dateObj.toLocaleDateString(locale);
      }
    },
    [currentLanguage],
  );

  // Format number based on current locale
  const formatNumber = useCallback(
    (num: number, options?: Intl.NumberFormatOptions) => {
      const locale =
        currentLanguage === "ar"
          ? "ar-SA"
          : currentLanguage === "fr"
            ? "fr-FR"
            : "en-US";
      return new Intl.NumberFormat(locale, options).format(num);
    },
    [currentLanguage],
  );

  // Get text direction for styling
  const textAlign = isRTL() ? "right" : "left";
  const flexDirection = isRTL() ? "row-reverse" : "row";

  // Translate dynamic prompt
  const translatePrompt = useCallback(
    (prompt: string): string => {
      return getTranslatedPrompt(prompt, currentLanguage as "en" | "fr" | "ar");
    },
    [currentLanguage],
  );

  // Translate dynamic option
  const translateOption = useCallback(
    (
      category: keyof typeof profileOptionsTranslations,
      option: string,
    ): string => {
      return getTranslatedOption(
        category,
        option,
        currentLanguage as "en" | "fr" | "ar",
      );
    },
    [currentLanguage],
  );

  // Translate array of options
  const translateOptions = useCallback(
    (
      category: keyof typeof profileOptionsTranslations,
      options: Array<{ id: string | number; name: string; [key: string]: any }>,
    ) => {
      return options.map((option) => ({
        ...option,
        name: getTranslatedOption(
          category,
          option.name,
          currentLanguage as "en" | "fr" | "ar",
        ),
      }));
    },
    [currentLanguage],
  );

  // Translate prompts array
  const translatePrompts = useCallback(
    (
      prompts: Array<{
        id: string | number;
        question: string;
        [key: string]: any;
      }>,
    ) => {
      return prompts.map((prompt) => ({
        ...prompt,
        question: getTranslatedPrompt(
          prompt.question,
          currentLanguage as "en" | "fr" | "ar",
        ),
      }));
    },
    [currentLanguage],
  );

  return {
    t,
    i18n,
    changeLanguage,
    getLanguages,
    currentLanguage,
    currentLanguageInfo,
    isRTL: isRTL(),
    formatDate,
    formatNumber,
    textAlign,
    flexDirection,
    translatePrompt,
    translateOption,
    translateOptions,
    translatePrompts,
  };
};

// Export type for TypeScript support
export type UseI18nReturn = ReturnType<typeof useI18n>;
