import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/hooks/useI18n';
import { notificationService, NotificationSettings } from '@/services/notifications';
import colors from 'tailwindcss/colors';
import * as Linking from 'expo-linking';

export default function NotificationSettingsScreen() {
  const { t, isRTL } = useI18n();
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: true,
    matches: true,
    messages: true,
    likes: true,
    dateReminders: true,
    dateInvites: true,
    profileViews: false,
    promotions: false,
    soundEnabled: true,
    vibrationEnabled: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    loadSettings();
    checkPermissions();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await notificationService.getSettings();
      setSettings(savedSettings);
    } catch (error) {
      console.error('Error loading notification settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkPermissions = async () => {
    const enabled = await notificationService.areNotificationsEnabled();
    setHasPermission(enabled);
  };

  const handleToggle = async (key: keyof NotificationSettings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    try {
      await notificationService.updateSettings({ [key]: value });

      // If turning on main notifications and no permission, request it
      if (key === 'enabled' && value && !hasPermission) {
        const granted = await notificationService.requestPermissions();
        if (!granted) {
          // Revert the change if permission not granted
          setSettings({ ...settings, enabled: false });
          Alert.alert(
            t('settings.notifications'),
            t('settings.notificationPermissionRequired'),
            [
              { text: t('common.cancel'), style: 'cancel' },
              {
                text: t('settings.openSettings'),
                onPress: () => Linking.openSettings(),
              },
            ]
          );
        } else {
          setHasPermission(true);
          await notificationService.initialize();
        }
      }
    } catch (error) {
      console.error('Error updating notification settings:', error);
      // Revert on error
      setSettings(settings);
      Alert.alert(t('errors.general'), t('errors.settingsUpdateFailed'));
    }
  };

  const testNotification = async () => {
    if (!settings.enabled) {
      Alert.alert(
        t('settings.notifications'),
        t('settings.enableNotificationsFirst')
      );
      return;
    }

    try {
      await notificationService.sendTestNotification();
      Alert.alert(t('success.success'), t('settings.testNotificationSent'));
    } catch (error) {
      Alert.alert(t('errors.general'), t('errors.notificationTestFailed'));
    }
  };

  const renderSettingRow = (
    key: keyof NotificationSettings,
    title: string,
    subtitle?: string,
    icon?: keyof typeof Ionicons.glyphMap,
    disabled: boolean = false
  ) => (
    <View
      className="flex-row items-center justify-between py-4 px-4 bg-white dark:bg-neutral-800"
      style={{
        flexDirection: isRTL ? 'row-reverse' : 'row',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View
        className="flex-row items-center flex-1"
        style={{
          flexDirection: isRTL ? 'row-reverse' : 'row',
        }}
      >
        {icon && (
          <View className="w-8 h-8 rounded-full bg-gray-100 dark:bg-neutral-700 items-center justify-center mr-3">
            <Ionicons name={icon} size={18} color={colors.gray[600]} />
          </View>
        )}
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
      <Switch
        value={settings[key]}
        onValueChange={(value) => handleToggle(key, value)}
        disabled={disabled || (key !== 'enabled' && !settings.enabled)}
        trackColor={{ false: colors.gray[300], true: colors.purple[600] }}
        thumbColor={settings[key] ? colors.white : colors.gray[100]}
        ios_backgroundColor={colors.gray[300]}
      />
    </View>
  );

  const renderSection = (
    title: string,
    children: React.ReactNode,
    showDivider: boolean = true
  ) => (
    <View className="mb-6">
      <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2 px-4 font-medium uppercase">
        {title}
      </Text>
      <View className="bg-white dark:bg-neutral-800 rounded-xl overflow-hidden">
        {children}
      </View>
      {showDivider && <View className="h-px bg-gray-200 dark:bg-neutral-700" />}
    </View>
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-neutral-900">
        <Text className="text-gray-500 dark:text-gray-400">
          {t('common.loading')}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-neutral-900">
      <Stack.Screen
        options={{
          headerTitle: t('settings.notifications'),
          headerBackTitle: t('common.back'),
          headerStyle: {
            backgroundColor: colors.white,
          },
          headerTintColor: colors.black,
          headerShadowVisible: false,
        }}
      />

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Permission Warning */}
        {!hasPermission && (
          <TouchableOpacity
            onPress={() => Linking.openSettings()}
            className="mx-4 mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl flex-row items-center"
            style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
          >
            <Ionicons
              name="warning"
              size={24}
              color={colors.yellow[600]}
              style={{ marginRight: isRTL ? 0 : 12, marginLeft: isRTL ? 12 : 0 }}
            />
            <View className="flex-1">
              <Text className="text-yellow-800 dark:text-yellow-200 font-medium">
                {t('settings.notificationPermissionRequired')}
              </Text>
              <Text className="text-yellow-700 dark:text-yellow-300 text-sm mt-1">
                {t('settings.tapToOpenSettings')}
              </Text>
            </View>
          </TouchableOpacity>
        )}

        <View className="mt-6">
          {/* Main Toggle */}
          {renderSection(
            t('settings.general'),
            renderSettingRow(
              'enabled',
              t('settings.enableNotifications'),
              t('settings.masterNotificationToggle'),
              'notifications-outline'
            )
          )}

          {/* Activity Notifications */}
          {renderSection(
            t('settings.activity'),
            <>
              {renderSettingRow(
                'matches',
                t('settings.newMatches'),
                t('settings.notifyNewMatches'),
                'heart-outline'
              )}
              <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
              {renderSettingRow(
                'messages',
                t('settings.messages'),
                t('settings.notifyNewMessages'),
                'chatbox-outline'
              )}
              <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
              {renderSettingRow(
                'likes',
                t('settings.likes'),
                t('settings.notifyNewLikes'),
                'heart-circle-outline'
              )}
              <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
              {renderSettingRow(
                'profileViews',
                t('settings.profileViews'),
                t('settings.notifyProfileViews'),
                'eye-outline'
              )}
            </>
          )}

          {/* Date Notifications */}
          {renderSection(
            t('settings.dates'),
            <>
              {renderSettingRow(
                'dateReminders',
                t('settings.dateReminders'),
                t('settings.notifyUpcomingDates'),
                'calendar-outline'
              )}
              <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
              {renderSettingRow(
                'dateInvites',
                t('settings.dateInvites'),
                t('settings.notifyDateInvites'),
                'calendar-outline'
              )}
            </>
          )}

          {/* Other Settings */}
          {renderSection(
            t('settings.other'),
            <>
              {renderSettingRow(
                'promotions',
                t('settings.promotions'),
                t('settings.notifyPromotions'),
                'megaphone-outline'
              )}
              <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
              {renderSettingRow(
                'soundEnabled',
                t('settings.soundEnabled'),
                t('settings.playNotificationSound'),
                'volume-high-outline'
              )}
              <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
              {Platform.OS === 'android' && renderSettingRow(
                'vibrationEnabled',
                t('settings.vibrationEnabled'),
                t('settings.vibrateOnNotification'),
                'phone-portrait-outline'
              )}
            </>
          )}

          {/* Test Notification Button */}
          <TouchableOpacity
            onPress={testNotification}
            className="mx-4 mt-6 bg-purple-600 rounded-xl py-4 items-center"
          >
            <Text className="text-white font-medium text-base">
              {t('settings.sendTestNotification')}
            </Text>
          </TouchableOpacity>

          {/* Info Text */}
          <View className="mx-4 mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <View
              className="flex-row items-start"
              style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
            >
              <Ionicons
                name="information-circle"
                size={20}
                color={colors.blue[600]}
                style={{ marginTop: 2, marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 }}
              />
              <View className="flex-1">
                <Text className="text-sm text-blue-800 dark:text-blue-200 font-medium mb-1">
                  {t('settings.notificationInfo')}
                </Text>
                <Text className="text-xs text-blue-700 dark:text-blue-300">
                  {t('settings.notificationInfoDescription')}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
