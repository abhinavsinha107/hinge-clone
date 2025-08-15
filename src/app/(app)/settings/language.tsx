import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/hooks/useI18n';
import { LANGUAGES, type LanguageCode } from '@/i18n/i18n';
import colors from 'tailwindcss/colors';

export default function LanguageSettingsScreen() {
  const { t, currentLanguage, changeLanguage, isRTL } = useI18n();
  const [isChanging, setIsChanging] = React.useState(false);
  const [selectedLanguage, setSelectedLanguage] = React.useState<LanguageCode>(currentLanguage);

  const handleLanguageChange = async (language: LanguageCode) => {
    if (language === currentLanguage) return;

    setSelectedLanguage(language);

    // Show confirmation for RTL languages
    if (LANGUAGES[language].rtl !== isRTL) {
      Alert.alert(
        t('settings.language'),
        t('settings.languageChangeRequiresRestart'),
        [
          {
            text: t('common.cancel'),
            style: 'cancel',
            onPress: () => setSelectedLanguage(currentLanguage),
          },
          {
            text: t('common.confirm'),
            onPress: async () => {
              setIsChanging(true);
              try {
                await changeLanguage(language);
              } catch (error) {
                console.error('Failed to change language:', error);
                Alert.alert(t('errors.general'), t('errors.languageChangeFailed'));
                setSelectedLanguage(currentLanguage);
              } finally {
                setIsChanging(false);
              }
            },
          },
        ]
      );
    } else {
      setIsChanging(true);
      try {
        await changeLanguage(language);
      } catch (error) {
        console.error('Failed to change language:', error);
        Alert.alert(t('errors.general'), t('errors.languageChangeFailed'));
        setSelectedLanguage(currentLanguage);
      } finally {
        setIsChanging(false);
      }
    }
  };

  const renderLanguageOption = (languageCode: LanguageCode) => {
    const language = LANGUAGES[languageCode];
    const isSelected = selectedLanguage === languageCode;

    return (
      <TouchableOpacity
        key={languageCode}
        onPress={() => handleLanguageChange(languageCode)}
        disabled={isChanging}
        className="flex-row items-center justify-between bg-white dark:bg-neutral-800 px-4 py-4 mb-2 rounded-xl"
        style={{
          flexDirection: isRTL ? 'row-reverse' : 'row',
        }}
      >
        <View
          className="flex-row items-center flex-1"
          style={{
            flexDirection: isRTL ? 'row-reverse' : 'row',
          }}
        >
          <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-neutral-700 items-center justify-center mr-3">
            <Text className="text-lg font-semibold dark:text-white">
              {languageCode.toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-gray-900 dark:text-white">
              {language.label}
            </Text>
            {language.rtl && (
              <Text className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {t('settings.rtlLayout')}
              </Text>
            )}
          </View>
        </View>
        {isSelected && (
          <View className="ml-3">
            {isChanging ? (
              <ActivityIndicator size="small" color={colors.purple[600]} />
            ) : (
              <Ionicons name="checkmark-circle" size={24} color={colors.purple[600]} />
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-gray-50 dark:bg-neutral-900">
      <Stack.Screen
        options={{
          headerTitle: t('settings.language'),
          headerBackTitle: t('common.back'),
          headerStyle: {
            backgroundColor: colors.white,
          },
          headerTintColor: colors.black,
          headerShadowVisible: false,
        }}
      />

      <ScrollView className="flex-1 px-4 pt-4">
        <View className="mb-6">
          <Text className="text-sm text-gray-600 dark:text-gray-400 mb-4 px-2">
            {t('settings.selectLanguageDescription')}
          </Text>

          {Object.keys(LANGUAGES).map((lang) =>
            renderLanguageOption(lang as LanguageCode)
          )}
        </View>

        {/* Language Features Info */}
        <View className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl mb-6">
          <View
            className="flex-row items-start"
            style={{
              flexDirection: isRTL ? 'row-reverse' : 'row',
            }}
          >
            <Ionicons
              name="information-circle"
              size={20}
              color={colors.blue[600]}
              style={{ marginTop: 2, marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 }}
            />
            <View className="flex-1">
              <Text className="text-sm text-blue-800 dark:text-blue-200 font-medium mb-2">
                {t('settings.languageInfo')}
              </Text>
              <Text className="text-xs text-blue-700 dark:text-blue-300">
                {t('settings.languageInfoDescription')}
              </Text>
            </View>
          </View>
        </View>

        {/* Current Language Info */}
        <View className="bg-white dark:bg-neutral-800 p-4 rounded-xl mb-6">
          <Text className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            {t('settings.currentLanguage')}
          </Text>
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            {LANGUAGES[currentLanguage].label}
          </Text>
        </View>

        {/* RTL Warning for Arabic */}
        {LANGUAGES[selectedLanguage].rtl && selectedLanguage !== currentLanguage && (
          <View className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-xl mb-6">
            <View
              className="flex-row items-start"
              style={{
                flexDirection: isRTL ? 'row-reverse' : 'row',
              }}
            >
              <Ionicons
                name="warning"
                size={20}
                color={colors.yellow[600]}
                style={{ marginTop: 2, marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 }}
              />
              <View className="flex-1">
                <Text className="text-sm text-yellow-800 dark:text-yellow-200 font-medium mb-1">
                  {t('settings.rtlWarning')}
                </Text>
                <Text className="text-xs text-yellow-700 dark:text-yellow-300">
                  {t('settings.rtlWarningDescription')}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Loading Overlay */}
      {isChanging && (
        <View className="absolute inset-0 bg-black/50 items-center justify-center">
          <View className="bg-white dark:bg-neutral-800 rounded-xl p-6 items-center">
            <ActivityIndicator size="large" color={colors.purple[600]} />
            <Text className="text-gray-900 dark:text-white mt-3 font-medium">
              {t('settings.changingLanguage')}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
