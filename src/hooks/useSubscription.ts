import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { subscriptionService, SubscriptionTier, FeatureAccess } from '@/services/subscriptionService';
import { useAuth } from '@/hooks/useAuth';

interface UseSubscriptionReturn {
  // Subscription info
  currentTier: SubscriptionTier;
  tierName: string;
  isLoading: boolean;
  expiresAt?: Date;

  // Feature access
  canLike: boolean;
  canDislike: boolean;
  canPublishDate: boolean;
  canJoinDate: boolean;

  // Remaining counts
  remainingLikes: number;
  remainingDislikes: number;
  remainingDatePublish: number;
  remainingDateJoin: number;

  // Usage percentages (for UI progress bars)
  likesUsagePercent: number;
  dislikesUsagePercent: number;
  datePublishUsagePercent: number;
  dateJoinUsagePercent: number;

  // Actions
  performLike: () => Promise<boolean>;
  performDislike: () => Promise<boolean>;
  publishDate: () => Promise<boolean>;
  joinDate: () => Promise<boolean>;

  // Navigation
  showUpgradePrompt: (feature: string) => void;
  navigateToPricing: () => void;

  // Utilities
  refreshSubscription: () => Promise<void>;
  hasFeature: (featureId: string) => boolean;
  getFeatureAccess: () => Promise<FeatureAccess>;
}

export function useSubscription(): UseSubscriptionReturn {
  const { user } = useAuth();
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>('free');
  const [tierName, setTierName] = useState<string>('Free');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>();
  const [featureAccess, setFeatureAccess] = useState<FeatureAccess>({
    canLike: true,
    canDislike: true,
    canPublishDate: true,
    canJoinDate: true,
    remainingLikes: 10,
    remainingDislikes: 50,
    remainingDatePublish: 2,
    remainingDateJoin: 3,
  });

  // Initialize subscription service when user changes
  useEffect(() => {
    if (user?.id) {
      initializeSubscription();
    }
  }, [user?.id]);

  // Refresh feature access every minute (to handle daily resets)
  useEffect(() => {
    const interval = setInterval(() => {
      if (user?.id) {
        refreshFeatureAccess();
      }
    }, 60000); // 1 minute

    return () => clearInterval(interval);
  }, [user?.id]);

  const initializeSubscription = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      await subscriptionService.initialize(user.id);
      await refreshSubscription();
    } catch (error) {
      console.error('Error initializing subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshSubscription = async () => {
    try {
      const tier = subscriptionService.getCurrentTier();
      const info = subscriptionService.getSubscriptionInfo();
      const access = await subscriptionService.getFeatureAccess();

      setCurrentTier(tier);
      setTierName(info.tierName);
      setExpiresAt(info.expiresAt);
      setFeatureAccess(access);

      // Check for expiration
      await subscriptionService.handleExpiration();
    } catch (error) {
      console.error('Error refreshing subscription:', error);
    }
  };

  const refreshFeatureAccess = async () => {
    try {
      const access = await subscriptionService.getFeatureAccess();
      setFeatureAccess(access);
    } catch (error) {
      console.error('Error refreshing feature access:', error);
    }
  };

  const performLike = useCallback(async (): Promise<boolean> => {
    if (!featureAccess.canLike) {
      showUpgradePrompt('likes');
      return false;
    }

    const success = await subscriptionService.trackLike();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt('likes');
      return false;
    }
  }, [featureAccess.canLike]);

  const performDislike = useCallback(async (): Promise<boolean> => {
    if (!featureAccess.canDislike) {
      showUpgradePrompt('dislikes');
      return false;
    }

    const success = await subscriptionService.trackDislike();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt('dislikes');
      return false;
    }
  }, [featureAccess.canDislike]);

  const publishDate = useCallback(async (): Promise<boolean> => {
    if (!featureAccess.canPublishDate) {
      showUpgradePrompt('date publishing');
      return false;
    }

    const success = await subscriptionService.trackDatePublish();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt('date publishing');
      return false;
    }
  }, [featureAccess.canPublishDate]);

  const joinDate = useCallback(async (): Promise<boolean> => {
    if (!featureAccess.canJoinDate) {
      showUpgradePrompt('date joining');
      return false;
    }

    const success = await subscriptionService.trackDateJoin();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt('date joining');
      return false;
    }
  }, [featureAccess.canJoinDate]);

  const showUpgradePrompt = useCallback((feature: string) => {
    const messages = {
      likes: {
        title: "You've reached your daily like limit!",
        message: "Upgrade to LoverSpot Plus for unlimited likes and more features.",
      },
      dislikes: {
        title: "You've reached your daily dislike limit!",
        message: "Upgrade to LoverSpot Plus for unlimited dislikes.",
      },
      'date publishing': {
        title: currentTier === 'free'
          ? "You've reached your monthly date creation limit!"
          : "You've reached your daily date creation limit!",
        message: currentTier === 'free'
          ? "Upgrade to create more date events and meet more people."
          : "Upgrade to a higher tier to create more date events per day.",
      },
      'date joining': {
        title: currentTier === 'free'
          ? "You've reached your monthly date join limit!"
          : "You've reached your daily date join limit!",
        message: currentTier === 'free'
          ? "Upgrade to join more date events and expand your social circle."
          : "Upgrade to a higher tier to join more date events per day.",
      },
    };

    const config = messages[feature] || {
      title: "Upgrade Required",
      message: "This feature requires a premium subscription.",
    };

    Alert.alert(
      config.title,
      config.message,
      [
        { text: "Not Now", style: "cancel" },
        {
          text: "View Plans",
          onPress: navigateToPricing,
          style: "default"
        }
      ]
    );
  }, [currentTier]);

  const navigateToPricing = useCallback(() => {
    router.push('/pricing');
  }, []);

  const hasFeature = useCallback((featureId: string): boolean => {
    return subscriptionService.hasFeature(featureId);
  }, []);

  const getFeatureAccess = useCallback(async (): Promise<FeatureAccess> => {
    return await subscriptionService.getFeatureAccess();
  }, []);

  // Calculate usage percentages for UI progress bars
  const calculateUsagePercent = (used: number, limit: number): number => {
    if (limit === Infinity || limit === 0) return 0;
    return Math.min(100, Math.round((used / limit) * 100));
  };

  const limitations = subscriptionService.getTierLimitations();
  const usage = subscriptionService.getSubscriptionInfo().currentUsage;

  const likesUsagePercent = usage && limitations?.dailyLikes
    ? calculateUsagePercent(usage.dailyLikes, limitations.dailyLikes)
    : 0;

  const dislikesUsagePercent = usage && limitations?.dailyDislikes
    ? calculateUsagePercent(usage.dailyDislikes, limitations.dailyDislikes)
    : 0;

  const datePublishUsagePercent = usage
    ? currentTier === 'free' && limitations?.monthlyDatePublish
      ? calculateUsagePercent(usage.monthlyDatePublish, limitations.monthlyDatePublish)
      : limitations?.dailyDatePublish
      ? calculateUsagePercent(usage.dailyDatePublish, limitations.dailyDatePublish)
      : 0
    : 0;

  const dateJoinUsagePercent = usage
    ? currentTier === 'free' && limitations?.monthlyDateJoin
      ? calculateUsagePercent(usage.monthlyDateJoin, limitations.monthlyDateJoin)
      : limitations?.dailyDateJoin
      ? calculateUsagePercent(usage.dailyDateJoin, limitations.dailyDateJoin)
      : 0
    : 0;

  return {
    // Subscription info
    currentTier,
    tierName,
    isLoading,
    expiresAt,

    // Feature access
    canLike: featureAccess.canLike,
    canDislike: featureAccess.canDislike,
    canPublishDate: featureAccess.canPublishDate,
    canJoinDate: featureAccess.canJoinDate,

    // Remaining counts
    remainingLikes: featureAccess.remainingLikes,
    remainingDislikes: featureAccess.remainingDislikes,
    remainingDatePublish: featureAccess.remainingDatePublish,
    remainingDateJoin: featureAccess.remainingDateJoin,

    // Usage percentages
    likesUsagePercent,
    dislikesUsagePercent,
    datePublishUsagePercent,
    dateJoinUsagePercent,

    // Actions
    performLike,
    performDislike,
    publishDate,
    joinDate,

    // Navigation
    showUpgradePrompt,
    navigateToPricing,

    // Utilities
    refreshSubscription,
    hasFeature,
    getFeatureAccess,
  };
}
