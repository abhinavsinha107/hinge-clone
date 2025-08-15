import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/hooks/useI18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import colors from 'tailwindcss/colors';

const PRIVACY_SETTINGS_KEY = '@privacy_settings';

interface PrivacySettings {
  profileVisible: boolean;
  showDistance: boolean;
  showLastActive: boolean;
  showReadReceipts: boolean;
  allowScreenshots: boolean;
  shareActivityStatus: boolean;
  showInSearchResults: boolean;
  allowProfileViews: boolean;
  hideAge: boolean;
  hideLocation: boolean;
  incognitoMode: boolean;
}

export default function PrivacySettingsScreen() {
  const { t, isRTL } = useI18n();
  const [settings, setSettings] = useState<PrivacySettings>({
    profileVisible: true,
    showDistance: true,
    showLastActive: true,
    showReadReceipts: true,
    allowScreenshots: true,
    shareActivityStatus: true,
    showInSearchResults: true,
    allowProfileViews: true,
    hideAge: false,
    hideLocation: false,
    incognitoMode: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [blockedCount, setBlockedCount] = useState(0);

  useEffect(() => {
    loadSettings();
    loadBlockedCount();
  }, []);

  const loadSettings = async () => {
    try {
      // Load from local storage first
      const savedSettings = await AsyncStorage.getItem(PRIVACY_SETTINGS_KEY);
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }

      // Then sync with backend
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('privacy_settings')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (data && !error) {
          const backendSettings = {
            profileVisible: data.profile_visible ?? true,
            showDistance: data.show_distance ?? true,
            showLastActive: data.show_last_active ?? true,
            showReadReceipts: data.show_read_receipts ?? true,
            allowScreenshots: data.allow_screenshots ?? true,
            shareActivityStatus: data.share_activity_status ?? true,
            showInSearchResults: data.show_in_search_results ?? true,
            allowProfileViews: data.allow_profile_views ?? true,
            hideAge: data.hide_age ?? false,
            hideLocation: data.hide_location ?? false,
            incognitoMode: data.incognito_mode ?? false,
          };
          setSettings(backendSettings);
          await AsyncStorage.setItem(PRIVACY_SETTINGS_KEY, JSON.stringify(backendSettings));
        }
      }
    } catch (error) {
      console.error('Error loading privacy settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadBlockedCount = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { count } = await supabase
          .from('blocked_users')
          .select('*', { count: 'exact', head: true })
          .eq('blocker_id', user.id);

        setBlockedCount(count || 0);
      }
    } catch (error) {
      console.error('Error loading blocked count:', error);
    }
  };

  const handleToggle = async (key: keyof PrivacySettings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    // Handle special cases
    if (key === 'incognitoMode' && value) {
      Alert.alert(
        t('privacy.incognitoMode'),
        t('privacy.incognitoModeDescription'),
        [
          { text: t('common.cancel'), style: 'cancel', onPress: () => {
            setSettings(settings);
          }},
          { text: t('common.confirm'), onPress: () => saveSettings(newSettings) },
        ]
      );
      return;
    }

    await saveSettings(newSettings);
  };

  const saveSettings = async (newSettings: PrivacySettings) => {
    setIsSaving(true);
    try {
      // Save to local storage
      await AsyncStorage.setItem(PRIVACY_SETTINGS_KEY, JSON.stringify(newSettings));

      // Save to backend
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('privacy_settings')
          .upsert({
            user_id: user.id,
            profile_visible: newSettings.profileVisible,
            show_distance: newSettings.showDistance,
            show_last_active: newSettings.showLastActive,
            show_read_receipts: newSettings.showReadReceipts,
            allow_screenshots: newSettings.allowScreenshots,
            share_activity_status: newSettings.shareActivityStatus,
            show_in_search_results: newSettings.showInSearchResults,
            allow_profile_views: newSettings.allowProfileViews,
            hide_age: newSettings.hideAge,
            hide_location: newSettings.hideLocation,
            incognito_mode: newSettings.incognitoMode,
            updated_at: new Date().toISOString(),
          });

        if (error) throw error;
      }
    } catch (error) {
      console.error('Error saving privacy settings:', error);
      Alert.alert(t('errors.general'), t('errors.settingsUpdateFailed'));
      // Revert on error
      await loadSettings();
    } finally {
      setIsSaving(false);
    }
  };

  const renderSettingRow = (
    key: keyof PrivacySettings,
    title: string,
    subtitle?: string,
    icon?: keyof typeof Ionicons.glyphMap
  ) => (
    <View
      className="flex-row items-center justify-between py-4 px-4"
      style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
    >
      <View
        className="flex-row items-center flex-1"
        style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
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
        disabled={isSaving}
        trackColor={{ false: colors.gray[300], true: colors.purple[600] }}
        thumbColor={settings[key] ? colors.white : colors.gray[100]}
        ios_backgroundColor={colors.gray[300]}
      />
    </View>
  );

  const renderActionButton = (
    title: string,
    subtitle?: string,
    icon?: keyof typeof Ionicons.glyphMap,
    onPress?: () => void,
    badge?: number
  ) => (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center justify-between py-4 px-4"
      style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
    >
      <View
        className="flex-row items-center flex-1"
        style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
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
      <View className="flex-row items-center">
        {badge !== undefined && badge > 0 && (
          <View className="bg-red-500 rounded-full px-2 py-1 mr-2">
            <Text className="text-white text-xs font-medium">{badge}</Text>
          </View>
        )}
        <Ionicons
          name={isRTL ? "chevron-back" : "chevron-forward"}
          size={20}
          color={colors.gray[400]}
        />
      </View>
    </TouchableOpacity>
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
          headerTitle: t('settings.privacy'),
          headerBackTitle: t('common.back'),
          headerStyle: {
            backgroundColor: colors.white,
          },
          headerTintColor: colors.black,
          headerShadowVisible: false,
        }}
      />

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Profile Visibility */}
        <View className="mt-6">
          <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2 px-4 font-medium uppercase">
            {t('privacy.profileVisibility')}
          </Text>
          <View className="bg-white dark:bg-neutral-800 rounded-xl overflow-hidden">
            {renderSettingRow(
              'profileVisible',
              t('privacy.showProfile'),
              t('privacy.showProfileDescription'),
              'person-outline'
            )}
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
            {renderSettingRow(
              'showInSearchResults',
              t('privacy.appearInSearch'),
              t('privacy.appearInSearchDescription'),
              'search-outline'
            )}
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
            {renderSettingRow(
              'incognitoMode',
              t('privacy.incognitoMode'),
              t('privacy.incognitoModeSubtitle'),
              'eye-off-outline'
            )}
          </View>
        </View>

        {/* Information Sharing */}
        <View className="mt-6">
          <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2 px-4 font-medium uppercase">
            {t('privacy.informationSharing')}
          </Text>
          <View className="bg-white dark:bg-neutral-800 rounded-xl overflow-hidden">
            {renderSettingRow(
              'showDistance',
              t('privacy.showDistance'),
              t('privacy.showDistanceDescription'),
              'location-outline'
            )}
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
            {renderSettingRow(
              'showLastActive',
              t('privacy.showLastActive'),
              t('privacy.showLastActiveDescription'),
              'time-outline'
            )}
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
            {renderSettingRow(
              'hideAge',
              t('privacy.hideAge'),
              t('privacy.hideAgeDescription'),
              'calendar-outline'
            )}
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
            {renderSettingRow(
              'hideLocation',
              t('privacy.hideLocation'),
              t('privacy.hideLocationDescription'),
              'location-outline'
            )}
          </View>
        </View>

        {/* Communication */}
        <View className="mt-6">
          <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2 px-4 font-medium uppercase">
            {t('privacy.communication')}
          </Text>
          <View className="bg-white dark:bg-neutral-800 rounded-xl overflow-hidden">
            {renderSettingRow(
              'showReadReceipts',
              t('privacy.readReceipts'),
              t('privacy.readReceiptsDescription'),
              'checkmark-done-outline'
            )}
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
            {renderSettingRow(
              'shareActivityStatus',
              t('privacy.activityStatus'),
              t('privacy.activityStatusDescription'),
              'pulse-outline'
            )}
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mx-4" />
            {renderSettingRow(
              'allowScreenshots',
              t('privacy.allowScreenshots'),
              t('privacy.allowScreenshotsDescription'),
              'camera-outline'
            )}
          </View>
        </View>

        {/* Blocking & Reporting */}
        <View className="mt-6">
          <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2 px-4 font-medium uppercase">
            {t('privacy.blockingAndReporting')}
          </Text>
          <View className="bg-white dark:bg-neutral-800 rounded-xl overflow-hidden">
            {renderActionButton(
              t('privacy.blockedUsers'),
              blockedCount > 0 ? t('privacy.blockedUsersCount', { count: blockedCount }) : t('privacy.noBlockedUsers'),
              'ban-outline',
              () => router.push('/settings/blocked-users'),
              blockedCount
            )}
          </View>
        </View>

        {/* Data & Privacy Info */}
        <View className="mx-4 mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <View
            className="flex-row items-start"
            style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={colors.blue[600]}
              style={{ marginTop: 2, marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 }}
            />
            <View className="flex-1">
              <Text className="text-sm text-blue-800 dark:text-blue-200 font-medium mb-1">
                {t('privacy.dataProtection')}
              </Text>
              <Text className="text-xs text-blue-700 dark:text-blue-300">
                {t('privacy.dataProtectionDescription')}
              </Text>
            </View>
          </View>
        </View>

        {/* Delete Account Button */}
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              t('settings.deleteAccount'),
              t('settings.deleteAccountConfirmation'),
              [
                { text: t('common.cancel'), style: 'cancel' },
                {
                  text: t('common.delete'),
                  style: 'destructive',
                  onPress: () => router.push('/settings/delete-account')
                },
              ]
            );
          }}
          className="mx-4 mt-6 mb-4 bg-red-50 dark:bg-red-900/20 rounded-xl py-4"
        >
          <Text className="text-red-600 dark:text-red-400 text-center font-medium">
            {t('settings.deleteAccount')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
