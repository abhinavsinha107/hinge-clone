import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";

const PUSH_TOKEN_KEY = "@push_token";
const NOTIFICATION_SETTINGS_KEY = "@notification_settings";

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationSettings {
  enabled: boolean;
  matches: boolean;
  messages: boolean;
  likes: boolean;
  dateReminders: boolean;
  dateInvites: boolean;
  profileViews: boolean;
  promotions: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

const defaultSettings: NotificationSettings = {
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
};

class NotificationService {
  private notificationListener: any = null;
  private responseListener: any = null;

  /**
   * Initialize notification service
   */
  async initialize() {
    if (!Device.isDevice) {
      console.log("Push notifications only work on physical devices");
      return;
    }

    // Request permissions
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      console.log("Notification permissions not granted");
      return;
    }

    // Get and save push token
    const token = await this.registerForPushNotifications();
    if (token) {
      await this.savePushToken(token);
    }

    // Set up notification listeners
    this.setupListeners();
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === "granted";
  }

  /**
   * Register for push notifications and get token
   */
  async registerForPushNotifications(): Promise<string | null> {
    try {
      const token = await Notifications.getExpoPushTokenAsync({
        projectId:
          Constants.expoConfig?.extra?.eas?.projectId ||
          "f8e0cbc3-4f7e-4c7a-b9cb-6fc7f9b1f94e",
      });

      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7C",
        });
      }

      return token.data;
    } catch (error) {
      console.error("Error getting push token:", error);
      return null;
    }
  }

  /**
   * Save push token to backend
   */
  async savePushToken(token: string) {
    try {
      // Save to local storage
      await AsyncStorage.setItem(PUSH_TOKEN_KEY, token);

      // Save to backend
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("push_tokens").upsert({
          user_id: user.id,
          token: token,
          platform: Platform.OS,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Error saving push token:", error);
    }
  }

  /**
   * Set up notification listeners
   */
  setupListeners() {
    // Listener for notifications received while app is foregrounded
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("Notification received:", notification);
        this.handleNotification(notification);
      },
    );

    // Listener for when user interacts with notification
    this.responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("Notification response:", response);
        this.handleNotificationResponse(response);
      });
  }

  /**
   * Handle received notification
   */
  handleNotification(notification: Notifications.Notification) {
    const { title, body, data } = notification.request.content;

    // Handle different notification types
    if (data?.type === "match") {
      // Handle new match notification
      this.handleMatchNotification(data);
    } else if (data?.type === "message") {
      // Handle new message notification
      this.handleMessageNotification(data);
    } else if (data?.type === "like") {
      // Handle new like notification
      this.handleLikeNotification(data);
    } else if (data?.type === "date_reminder") {
      // Handle date reminder
      this.handleDateReminderNotification(data);
    }
  }

  /**
   * Handle notification tap/interaction
   */
  handleNotificationResponse(response: Notifications.NotificationResponse) {
    const { data } = response.notification.request.content;

    // Navigate based on notification type
    if (data?.type === "match" && data?.matchId) {
      // Navigate to match screen
      // router.push(`/matches/${data.matchId}`);
    } else if (data?.type === "message" && data?.channelUrl) {
      // Navigate to chat
      // router.push(`/matches/${data.channelUrl}`);
    } else if (data?.type === "like") {
      // Navigate to likes tab
      // router.push('/likes');
    } else if (data?.type === "date_reminder" && data?.dateId) {
      // Navigate to date details
      // router.push(`/date-details?id=${data.dateId}`);
    }
  }

  /**
   * Handle match notification
   */
  private handleMatchNotification(data: any) {
    // Update app state, increment badge, etc.
    console.log("New match:", data);
  }

  /**
   * Handle message notification
   */
  private handleMessageNotification(data: any) {
    // Update message badge, refresh chat list, etc.
    console.log("New message:", data);
  }

  /**
   * Handle like notification
   */
  private handleLikeNotification(data: any) {
    // Update likes badge, refresh likes list, etc.
    console.log("New like:", data);
  }

  /**
   * Handle date reminder notification
   */
  private handleDateReminderNotification(data: any) {
    // Show date reminder, update UI, etc.
    console.log("Date reminder:", data);
  }

  /**
   * Schedule a local notification
   */
  async scheduleLocalNotification(
    title: string,
    body: string,
    data?: any,
    trigger?: Notifications.NotificationTriggerInput,
  ) {
    try {
      const settings = await this.getSettings();
      if (!settings.enabled) return null;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: settings.soundEnabled,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: trigger || null, // null means immediate
      });

      return id;
    } catch (error) {
      console.error("Error scheduling notification:", error);
      return null;
    }
  }

  /**
   * Schedule a date reminder notification
   */
  async scheduleDateReminder(
    dateId: string,
    dateName: string,
    dateTime: Date,
    reminderMinutesBefore: number = 60,
  ) {
    const settings = await this.getSettings();
    if (!settings.enabled || !settings.dateReminders) return null;

    const triggerTime = new Date(dateTime);
    triggerTime.setMinutes(triggerTime.getMinutes() - reminderMinutesBefore);

    return this.scheduleLocalNotification(
      "Date Reminder",
      `Your date "${dateName}" starts in ${reminderMinutesBefore} minutes!`,
      { type: "date_reminder", dateId },
      { date: triggerTime },
    );
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(notificationId: string) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error("Error cancelling notification:", error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Error cancelling all notifications:", error);
    }
  }

  /**
   * Get notification settings
   */
  async getSettings(): Promise<NotificationSettings> {
    try {
      const settingsJson = await AsyncStorage.getItem(
        NOTIFICATION_SETTINGS_KEY,
      );
      return settingsJson ? JSON.parse(settingsJson) : defaultSettings;
    } catch (error) {
      console.error("Error getting notification settings:", error);
      return defaultSettings;
    }
  }

  /**
   * Update notification settings
   */
  async updateSettings(settings: Partial<NotificationSettings>) {
    try {
      const currentSettings = await this.getSettings();
      const newSettings = { ...currentSettings, ...settings };
      await AsyncStorage.setItem(
        NOTIFICATION_SETTINGS_KEY,
        JSON.stringify(newSettings),
      );

      // Update backend preferences
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("notification_preferences").upsert({
          user_id: user.id,
          ...newSettings,
          updated_at: new Date().toISOString(),
        });
      }

      return newSettings;
    } catch (error) {
      console.error("Error updating notification settings:", error);
      throw error;
    }
  }

  /**
   * Check if notifications are enabled
   */
  async areNotificationsEnabled(): Promise<boolean> {
    const { status } = await Notifications.getPermissionsAsync();
    return status === "granted";
  }

  /**
   * Get badge count
   */
  async getBadgeCount(): Promise<number> {
    if (Platform.OS === "ios") {
      return await Notifications.getBadgeCountAsync();
    }
    return 0;
  }

  /**
   * Set badge count
   */
  async setBadgeCount(count: number) {
    if (Platform.OS === "ios") {
      await Notifications.setBadgeCountAsync(count);
    }
  }

  /**
   * Clear badge count
   */
  async clearBadge() {
    await this.setBadgeCount(0);
  }

  /**
   * Send test notification
   */
  async sendTestNotification() {
    await this.scheduleLocalNotification(
      "Test Notification",
      "This is a test notification from LoverSpot!",
      { type: "test" },
    );
  }

  /**
   * Clean up listeners
   */
  cleanup() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService();

// Export notification types for TypeScript
export type NotificationType =
  | "match"
  | "message"
  | "like"
  | "date_reminder"
  | "date_invite"
  | "profile_view";

export interface NotificationData {
  type: NotificationType;
  title: string;
  body: string;
  data?: any;
}

// Helper functions for sending notifications from backend
export const notificationTemplates = {
  newMatch: (matchName: string): NotificationData => ({
    type: "match",
    title: "It's a Match! 🎉",
    body: `You and ${matchName} liked each other!`,
    data: { matchName },
  }),

  newMessage: (senderName: string, message: string): NotificationData => ({
    type: "message",
    title: senderName,
    body: message,
    data: { senderName },
  }),

  newLike: (likerName: string): NotificationData => ({
    type: "like",
    title: "Someone likes you! 💗",
    body: `${likerName} just liked your profile`,
    data: { likerName },
  }),

  dateReminder: (dateName: string, time: string): NotificationData => ({
    type: "date_reminder",
    title: "Date Reminder 📅",
    body: `Your date "${dateName}" is coming up at ${time}`,
    data: { dateName, time },
  }),

  dateInvite: (inviterName: string, dateName: string): NotificationData => ({
    type: "date_invite",
    title: "New Date Invite! 🎊",
    body: `${inviterName} invited you to "${dateName}"`,
    data: { inviterName, dateName },
  }),
};
