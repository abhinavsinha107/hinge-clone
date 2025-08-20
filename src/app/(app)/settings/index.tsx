import { useSignOut } from "@/api/auth";
import { StackHeaderV2 } from "@/components/stack-header-v2";
import { router } from "expo-router";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useI18n } from "@/hooks/useI18n";
import { useSubscription } from "@/hooks/useSubscription";
import colors from "tailwindcss/colors";
// import SubscriptionDebug from "@/components/debug/SubscriptionDebug";

const Page = () => {
  const { mutate, isPending } = useSignOut();
  const { t, currentLanguageInfo, isRTL } = useI18n();
  const { tierName, currentTier } = useSubscription();

  const renderSettingItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    showChevron: boolean = true,
  ) => (
    <TouchableOpacity
      className="flex-row items-center justify-between bg-white dark:bg-neutral-800 px-4 py-4 mb-2 rounded-xl"
      onPress={onPress}
      style={{
        flexDirection: isRTL ? "row-reverse" : "row",
      }}
    >
      <View
        className="flex-row items-center flex-1"
        style={{
          flexDirection: isRTL ? "row-reverse" : "row",
        }}
      >
        <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-neutral-700 items-center justify-center mr-3">
          <Ionicons name={icon} size={20} color={colors.gray[600]} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-medium text-gray-900 dark:text-white">
            {title}
          </Text>
          {subtitle && (
            <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {showChevron && (
        <Ionicons
          name={isRTL ? "chevron-back" : "chevron-forward"}
          size={20}
          color={colors.gray[400]}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-gray-50 dark:bg-neutral-900">
      <StackHeaderV2 title={t("settings.title")} />

      <ScrollView className="flex-1 px-4 pt-4">
        {/* Account Section */}
        <Text className="text-sm text-gray-600 dark:text-gray-400 mb-3 px-2 font-medium">
          {t("settings.account")}
        </Text>

        {renderSettingItem(
          "person-outline",
          t("settings.editProfile"),
          undefined,
          () => router.push("/profile"),
        )}

        {renderSettingItem(
          "card-outline",
          "Subscription",
          `${tierName} ${currentTier === "free" ? "• Upgrade" : ""}`,
          () => router.push("/pricing"),
        )}

        {renderSettingItem(
          "settings-outline",
          t("settings.preferences"),
          undefined,
          () => router.push("/preferences"),
        )}

        {renderSettingItem(
          "notifications-outline",
          t("settings.notifications"),
          undefined,
          () => router.push("/settings/notifications"),
        )}

        {/* App Settings Section */}
        <Text className="text-sm text-gray-600 dark:text-gray-400 mb-3 px-2 font-medium mt-6">
          {t("settings.appSettings")}
        </Text>

        {renderSettingItem(
          "language-outline",
          t("settings.language"),
          currentLanguageInfo.label,
          () => router.push("/settings/language"),
        )}

        {renderSettingItem(
          "shield-checkmark-outline",
          t("settings.privacy"),
          undefined,
          () => router.push("/settings/privacy"),
        )}

        {/* Support Section */}
        <Text className="text-sm text-gray-600 dark:text-gray-400 mb-3 px-2 font-medium mt-6">
          {t("settings.help")}
        </Text>

        {renderSettingItem(
          "help-circle-outline",
          t("settings.faq"),
          undefined,
          () => router.push("/settings/faq"),
        )}

        {renderSettingItem(
          "mail-outline",
          t("settings.contactUs"),
          undefined,
          () => router.push("/settings/contact"),
        )}

        {renderSettingItem(
          "document-text-outline",
          t("settings.terms"),
          undefined,
          () => router.push("/settings/terms"),
        )}

        {renderSettingItem(
          "lock-closed-outline",
          t("settings.privacyPolicy"),
          undefined,
          () => router.push("/settings/privacy-policy"),
        )}

        {/* Logout Button */}
        <TouchableOpacity
          className="bg-red-50 dark:bg-red-900/20 px-4 py-4 rounded-xl mt-8 mb-4"
          disabled={isPending}
          onPress={() => {
            Alert.alert(
              t("settings.logout"),
              t("settings.logoutConfirmation"),
              [
                {
                  text: t("common.cancel"),
                  style: "cancel",
                },
                {
                  text: t("settings.logout"),
                  style: "destructive",
                  onPress: () => {
                    mutate(undefined, {
                      onSuccess: () => {
                        setTimeout(() => {
                          router.replace("/sign-in");
                        }, 100);
                      },
                      onError: (error) => {
                        Alert.alert(
                          t("errors.general"),
                          error.message || t("errors.logoutFailed"),
                          [{ text: t("common.ok") }],
                        );
                      },
                    });
                  },
                },
              ],
            );
          }}
        >
          <Text className="text-red-600 dark:text-red-400 text-center font-medium text-base">
            {isPending ? t("settings.loggingOut") : t("settings.logout")}
          </Text>
        </TouchableOpacity>

        {/* Debug Section - Remove in production */}
        {/* <View className="mt-8">
          <Text className="text-gray-600 dark:text-gray-400 font-semibold text-base px-4 mb-2">
            Debug Tools
          </Text>
          <SubscriptionDebug />
        </View> */}

        {/* App Version */}
        <View className="items-center py-4 mb-8">
          <Text className="text-gray-400 text-sm">
            {t("settings.version", { version: "1.0.0" })}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default Page;
