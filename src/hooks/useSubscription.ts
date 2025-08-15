import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import {
  subscriptionService,
  SubscriptionTier,
  FeatureAccess,
} from "@/services/subscriptionService";
import { useAuth } from "@/hooks/useAuth";

interface UseSubscriptionReturn {
  // Subscription info
  currentTier: SubscriptionTier;
  tierName: string;
  isLoading: boolean;
  expiresAt?: Date;

  // Feature access
  canSwipe: boolean;
  canPublishDate: boolean;
  canJoinDate: boolean;

  // Remaining counts
  remainingSwipes: number;
  remainingDatePublish: number;
  remainingDateJoin: number;

  // Usage percentages (for UI)
  swipesUsagePercent: number;
  datePublishUsagePercent: number;
  dateJoinUsagePercent: number;

  // Actions
  performSwipe: () => Promise<boolean>;
  performLike: () => Promise<boolean>; // For backward compatibility
  performDislike: () => Promise<boolean>; // For backward compatibility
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
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>("free");
  const [tierName, setTierName] = useState<string>("Free");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>();
  const [featureAccess, setFeatureAccess] = useState<FeatureAccess>({
    canSwipe: true,
    canPublishDate: true,
    canJoinDate: true,
    remainingSwipes: 0,
    remainingDatePublish: 0,
    remainingDateJoin: 0,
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
      console.error("Error initializing subscription:", error);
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
      console.error("Error refreshing subscription:", error);
    }
  };

  const refreshFeatureAccess = async () => {
    try {
      const access = await subscriptionService.getFeatureAccess();
      setFeatureAccess(access);
    } catch (error) {
      console.error("Error refreshing feature access:", error);
    }
  };

  const navigateToPricing = useCallback(() => {
    router.push("/pricing");
  }, []);

  const showUpgradePrompt = useCallback(
    (feature: string) => {
      const messages: Record<string, { title: string; message: string }> = {
        swipes: {
          title: "You've reached your daily swipe limit!",
          message:
            "Upgrade to LoverSpot Plus for unlimited swipes and more features.",
        },
        "date publishing": {
          title:
            currentTier === "free"
              ? "You've reached your monthly date creation limit!"
              : "You've reached your daily date creation limit!",
          message:
            currentTier === "free"
              ? "Upgrade to create more date events and meet more people."
              : "Upgrade to a higher tier to create more date events per day.",
        },
        "date joining": {
          title:
            currentTier === "free"
              ? "You've reached your monthly date join limit!"
              : "You've reached your daily date join limit!",
          message:
            currentTier === "free"
              ? "Upgrade to join more date events and expand your social circle."
              : "Upgrade to a higher tier to join more date events per day.",
        },
      };

      const config = messages[feature] || {
        title: "Upgrade Required",
        message: "This feature requires a premium subscription.",
      };

      Alert.alert(config.title, config.message, [
        { text: "Not Now", style: "cancel" },
        {
          text: "View Plans",
          onPress: navigateToPricing,
          style: "default",
        },
      ]);
    },
    [currentTier, navigateToPricing],
  );

  const performSwipe = useCallback(async (): Promise<boolean> => {
    if (!featureAccess.canSwipe) {
      showUpgradePrompt("swipes");
      return false;
    }

    const success = await subscriptionService.trackSwipe();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt("swipes");
      return false;
    }
  }, [featureAccess.canSwipe, showUpgradePrompt]);

  // Backward compatibility - both like and dislike use the same swipe limit
  const performLike = useCallback(async (): Promise<boolean> => {
    return performSwipe();
  }, [performSwipe]);

  const performDislike = useCallback(async (): Promise<boolean> => {
    return performSwipe();
  }, [performSwipe]);

  const publishDate = useCallback(async (): Promise<boolean> => {
    if (!featureAccess.canPublishDate) {
      showUpgradePrompt("date publishing");
      return false;
    }

    const success = await subscriptionService.trackDatePublish();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt("date publishing");
      return false;
    }
  }, [featureAccess.canPublishDate, showUpgradePrompt]);

  const joinDate = useCallback(async (): Promise<boolean> => {
    if (!featureAccess.canJoinDate) {
      showUpgradePrompt("date joining");
      return false;
    }

    const success = await subscriptionService.trackDateJoin();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt("date joining");
      return false;
    }
  }, [featureAccess.canJoinDate, showUpgradePrompt]);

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

  const swipesUsagePercent =
    usage && limitations?.dailySwipes
      ? calculateUsagePercent(usage.dailySwipes, limitations.dailySwipes)
      : 0;

  const datePublishUsagePercent =
    usage && limitations?.dailyDatePublish
      ? calculateUsagePercent(
          usage.dailyDatePublish,
          limitations.dailyDatePublish,
        )
      : 0;

  const dateJoinUsagePercent =
    usage && limitations?.dailyDateJoin
      ? calculateUsagePercent(usage.dailyDateJoin, limitations.dailyDateJoin)
      : 0;

  return {
    // Subscription info
    currentTier,
    tierName,
    isLoading,
    expiresAt,

    // Feature access
    canSwipe: featureAccess.canSwipe,
    canPublishDate: featureAccess.canPublishDate,
    canJoinDate: featureAccess.canJoinDate,

    // Remaining counts
    remainingSwipes: featureAccess.remainingSwipes,
    remainingDatePublish: featureAccess.remainingDatePublish,
    remainingDateJoin: featureAccess.remainingDateJoin,

    // Usage percentages
    swipesUsagePercent,
    datePublishUsagePercent,
    dateJoinUsagePercent,

    // Actions
    performSwipe,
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
