import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from '@/lib/supabase';
import { format, subHours, subDays, isAfter } from 'date-fns';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface DateNotificationData {
  dateId: string;
  dateTime: Date;
  venueName: string;
  dateType: string;
  participantCount: number;
  creatorName?: string;
}

export class DateNotificationService {
  private static instance: DateNotificationService;

  private constructor() {}

  public static getInstance(): DateNotificationService {
    if (!DateNotificationService.instance) {
      DateNotificationService.instance = new DateNotificationService();
    }
    return DateNotificationService.instance;
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return false;
    }

    return true;
  }

  /**
   * Schedule notifications for an upcoming date
   */
  async scheduleUpcomingDateNotifications(data: DateNotificationData): Promise<void> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return;

    const dateTime = new Date(data.dateTime);

    // Cancel any existing notifications for this date
    await this.cancelDateNotifications(data.dateId);

    // Schedule notifications only if date is in the future
    if (!isAfter(dateTime, new Date())) {
      return;
    }

    // 24 hours before reminder
    const dayBefore = subDays(dateTime, 1);
    if (isAfter(dayBefore, new Date())) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📅 Date Tomorrow!',
          body: `Your ${data.dateType} date at ${data.venueName} is tomorrow at ${format(dateTime, 'h:mm a')}`,
          data: {
            type: 'date_reminder',
            dateId: data.dateId,
            timeframe: '24h',
          },
          sound: 'default',
          badge: 1,
        },
        trigger: dayBefore,
        identifier: `date-${data.dateId}-24h`,
      });
    }

    // 2 hours before reminder
    const twoHoursBefore = subHours(dateTime, 2);
    if (isAfter(twoHoursBefore, new Date())) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Date Starting Soon!',
          body: `Your date at ${data.venueName} starts in 2 hours. Time to get ready!`,
          data: {
            type: 'date_reminder',
            dateId: data.dateId,
            timeframe: '2h',
          },
          sound: 'default',
          badge: 1,
        },
        trigger: twoHoursBefore,
        identifier: `date-${data.dateId}-2h`,
      });
    }

    // 30 minutes before reminder
    const thirtyMinBefore = subHours(dateTime, 0.5);
    if (isAfter(thirtyMinBefore, new Date())) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 Date Alert!',
          body: `Your date at ${data.venueName} starts in 30 minutes! Head out now!`,
          data: {
            type: 'date_reminder',
            dateId: data.dateId,
            timeframe: '30m',
          },
          sound: 'default',
          badge: 1,
        },
        trigger: thirtyMinBefore,
        identifier: `date-${data.dateId}-30m`,
      });
    }
  }

  /**
   * Send immediate notification for date events
   */
  async sendDateNotification(
    type: 'request_accepted' | 'request_rejected' | 'new_request' | 'date_cancelled' | 'participant_joined',
    data: any
  ): Promise<void> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return;

    let content: Notifications.NotificationContentInput;

    switch (type) {
      case 'request_accepted':
        content = {
          title: '✅ Request Accepted!',
          body: `Your request to join the date at ${data.venueName} has been accepted!`,
          data: { type, dateId: data.dateId },
          sound: 'default',
        };
        break;

      case 'request_rejected':
        content = {
          title: '❌ Request Declined',
          body: `Your request to join the date at ${data.venueName} was declined.`,
          data: { type, dateId: data.dateId },
          sound: 'default',
        };
        break;

      case 'new_request':
        content = {
          title: '🙋 New Join Request!',
          body: `${data.requesterName} wants to join your date at ${data.venueName}`,
          data: { type, dateId: data.dateId, requestId: data.requestId },
          sound: 'default',
        };
        break;

      case 'date_cancelled':
        content = {
          title: '🚫 Date Cancelled',
          body: `The date at ${data.venueName} has been cancelled${data.reason ? `: ${data.reason}` : ''}`,
          data: { type, dateId: data.dateId },
          sound: 'default',
        };
        break;

      case 'participant_joined':
        content = {
          title: '👥 New Participant!',
          body: `${data.participantName} just joined your date at ${data.venueName}`,
          data: { type, dateId: data.dateId },
          sound: 'default',
        };
        break;

      default:
        return;
    }

    await Notifications.scheduleNotificationAsync({
      content,
      trigger: null, // Send immediately
    });
  }

  /**
   * Cancel all notifications for a specific date
   */
  async cancelDateNotifications(dateId: string): Promise<void> {
    const identifiers = [
      `date-${dateId}-24h`,
      `date-${dateId}-2h`,
      `date-${dateId}-30m`,
    ];

    for (const identifier of identifiers) {
      try {
        await Notifications.cancelScheduledNotificationAsync(identifier);
      } catch (error) {
        console.log(`Failed to cancel notification ${identifier}:`, error);
      }
    }
  }

  /**
   * Get all scheduled notifications (for debugging)
   */
  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Store push token in database
   */
  async registerPushToken(userId: string): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      let token: string | null = null;

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }

      const { data: expoPushToken } = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
      });

      token = expoPushToken;

      // Store token in database
      const { error } = await supabase
        .from('push_tokens')
        .upsert({
          user_id: userId,
          token: token,
          platform: Platform.OS,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id',
        });

      if (error) {
        console.error('Error storing push token:', error);
      }

      return token;
    } catch (error) {
      console.error('Error registering push token:', error);
      return null;
    }
  }

  /**
   * Handle notification response (when user taps on notification)
   */
  setupNotificationResponseListener(
    onDateReminder?: (dateId: string) => void,
    onRequestUpdate?: (dateId: string, requestId?: string) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;

      if (data?.type === 'date_reminder' && onDateReminder) {
        onDateReminder(data.dateId as string);
      } else if (
        ['request_accepted', 'request_rejected', 'new_request', 'date_cancelled', 'participant_joined'].includes(data?.type as string) &&
        onRequestUpdate
      ) {
        onRequestUpdate(data.dateId as string, data.requestId as string);
      }
    });
  }

  /**
   * Setup listener for foreground notifications
   */
  setupForegroundNotificationListener(): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received in foreground:', notification);
    });
  }
}

// Export singleton instance
export const dateNotificationService = DateNotificationService.getInstance();
