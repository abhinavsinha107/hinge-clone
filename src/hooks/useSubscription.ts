import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import {
  subscriptionService,
  SubscriptionTier,
  FeatureAccess,
} from "@/services/subscriptionService";
import { useAuth } from "@/store/auth";
import { iapService } from "@/services/iapService";
import Constants from "expo-constants";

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
  canSendDirectDateRequest: boolean;

  // Remaining counts
  remainingSwipes: number;
  remainingDatePublish: number;
  remainingDateJoin: number;
  remainingDirectDateRequests: number;

  // Usage percentages (for UI)
  swipesUsagePercent: number;
  datePublishUsagePercent: number;
  dateJoinUsagePercent: number;
  directDateRequestUsagePercent: number;

  // Actions
  performSwipe: () => Promise<boolean>;
  performLike: () => Promise<boolean>; // For backward compatibility
  performDislike: () => Promise<boolean>; // For backward compatibility
  publishDate: () => Promise<boolean>;
  joinDate: () => Promise<boolean>;
  sendDirectDateRequest: () => Promise<boolean>;

  // Navigation
  showUpgradePrompt: (feature: string) => void;
  navigateToPricing: () => void;

  // Utilities
  refreshSubscription: () => Promise<void>;
  hasFeature: (featureId: string) => boolean;
  getFeatureAccess: () => Promise<FeatureAccess>;
}

export function useSubscription(): UseSubscriptionReturn {
  const { session } = useAuth();
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>("free");
  const [tierName, setTierName] = useState<string>("Free");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>();
  const [featureAccess, setFeatureAccess] = useState<FeatureAccess>({
    canSwipe: true,
    canPublishDate: true,
    canJoinDate: true,
    canSendDirectDateRequest: true,
    remainingSwipes: 0,
    remainingDatePublish: 0,
    remainingDateJoin: 0,
    remainingDirectDateRequests: 0,
  });

  // Initialize subscription service when user changes
  useEffect(() => {
    console.log("[useSubscription] User changed:", session?.user?.id);
    if (session?.user?.id) {
      initializeSubscription();
    }
  }, [session?.user?.id]);

  // Refresh feature access every minute (to handle daily resets)
  useEffect(() => {
    const interval = setInterval(() => {
      if (session?.user?.id) {
        refreshFeatureAccess();
      }
    }, 60000); // 1 minute

    return () => clearInterval(interval);
  }, [session?.user?.id]);

  // Validate subscription with store every 30 minutes
  useEffect(() => {
    if (!session?.user?.id) return;

    const validateInterval = setInterval(
      async () => {
        try {
          console.log(
            "[useSubscription] Running periodic subscription validation",
          );
          await iapService.validateCurrentSubscription();
          await refreshSubscription();
        } catch (error) {
          console.error("[useSubscription] Periodic validation error:", error);
        }
      },
      30 * 60 * 1000,
    ); // 30 minutes

    return () => clearInterval(validateInterval);
  }, [session?.user?.id]);

  const initializeSubscription = async () => {
    if (!session?.user?.id) return;

    console.log(
      "[useSubscription] Initializing subscription for user:",
      session.user.id,
    );
    try {
      setIsLoading(true);

      // Initialize subscription service
      await subscriptionService.initialize(session.user.id);

      // Initialize IAP service for real purchases (skip in Expo Go)
      const isExpoGo = Constants.executionEnvironment === "storeClient";

      if (!isExpoGo) {
        try {
          await iapService.initialize(session.user.id);

          // Validate current subscription with store
          await iapService.validateCurrentSubscription();
        } catch (iapError) {
          // Silently handle IAP not available error (Expo Go, simulator, etc.)
          if (
            iapError instanceof Error &&
            iapError.message === "E_IAP_NOT_AVAILABLE"
          ) {
            console.log(
              "[useSubscription] Running without IAP (Expo Go or simulator)",
            );
          } else {
            console.warn(
              "[useSubscription] IAP initialization warning:",
              iapError,
            );
          }
          // Continue without IAP - might be simulator or web
        }
      } else {
        console.log("[useSubscription] Skipping IAP initialization in Expo Go");
      }

      await refreshSubscription();
    } catch (error) {
      console.error("Error initializing subscription:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshSubscription = async () => {
    try {
      console.log("[useSubscription] Refreshing subscription...");
      const tier = subscriptionService.getCurrentTier();
      const info = subscriptionService.getSubscriptionInfo();
      const access = await subscriptionService.getFeatureAccess();

      console.log("[useSubscription] Subscription data:", {
        tier,
        tierName: info.tierName,
        expiresAt: info.expiresAt,
        userId: session?.user?.id,
      });

      setCurrentTier(tier);
      setTierName(info.tierName);
      setExpiresAt(info.expiresAt);
      setFeatureAccess(access);

      // Check for expiration
      const isExpired = await subscriptionService.handleExpiration();

      // If subscription expired, show appropriate message
      if (isExpired && tier === "free") {
        console.log(
          "[useSubscription] Subscription has expired, user downgraded to free",
        );
      }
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
        "direct date request": {
          title: "Direct Date Requests",
          message:
            currentTier === "free"
              ? "Direct date requests are available for Plus, Gold, and Premium members. Upgrade to request one-on-one dates!"
              : "You've reached your daily limit for direct date requests. Upgrade to send more requests per day.",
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

  const sendDirectDateRequest = useCallback(async (): Promise<boolean> => {
    // Free users cannot send direct date requests
    if (currentTier === "free") {
      showUpgradePrompt("direct date request");
      return false;
    }

    if (!featureAccess.canSendDirectDateRequest) {
      showUpgradePrompt("direct date request");
      return false;
    }

    const success = await subscriptionService.trackDirectDateRequest();
    if (success) {
      await refreshFeatureAccess();
      return true;
    } else {
      showUpgradePrompt("direct date request");
      return false;
    }
  }, [currentTier, featureAccess.canSendDirectDateRequest, showUpgradePrompt]);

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

  const directDateRequestUsagePercent =
    usage && limitations?.dailyDirectDateRequests
      ? calculateUsagePercent(
          usage.dailyDirectDateRequests,
          limitations.dailyDirectDateRequests,
        )
      : 0;

  // Debug function to check subscription status
  const debugSubscriptionStatus = async () => {
    console.log("=== SUBSCRIPTION DEBUG ===");
    console.log("Current Tier:", currentTier);
    console.log("Tier Name:", tierName);
    console.log("Expires At:", expiresAt);
    console.log("Usage Tracking:", usage);
    console.log("Feature Access:", featureAccess);
    console.log("Limitations:", limitations);
    console.log(
      "Direct Date Requests Used:",
      usage?.dailyDirectDateRequests || 0,
    );
    console.log(
      "Direct Date Requests Limit:",
      limitations?.dailyDirectDateRequests || 0,
    );
    console.log(
      "Can Send Direct Date Request:",
      featureAccess.canSendDirectDateRequest,
    );
    console.log(
      "Remaining Direct Date Requests:",
      featureAccess.remainingDirectDateRequests,
    );
    console.log("=========================");

    // Also try to reset daily limits if needed
    if (
      usage?.dailyDirectDateRequests &&
      usage.dailyDirectDateRequests >=
        (limitations?.dailyDirectDateRequests || 0)
    ) {
      console.log("Daily limit reached, attempting manual reset...");
      await subscriptionService.resetDailyLimits();
      await refreshSubscription();
    }
  };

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
    canSendDirectDateRequest: featureAccess.canSendDirectDateRequest,

    // Remaining counts
    remainingSwipes: featureAccess.remainingSwipes,
    remainingDatePublish: featureAccess.remainingDatePublish,
    remainingDateJoin: featureAccess.remainingDateJoin,
    remainingDirectDateRequests: featureAccess.remainingDirectDateRequests,

    // Usage percentages
    swipesUsagePercent,
    datePublishUsagePercent,
    dateJoinUsagePercent,
    directDateRequestUsagePercent,

    // Actions
    performSwipe,
    performLike,
    performDislike,
    publishDate,
    joinDate,
    sendDirectDateRequest,

    // Navigation
    showUpgradePrompt,
    navigateToPricing,

    // Utilities
    refreshSubscription,
    hasFeature,
    getFeatureAccess,
    debugSubscriptionStatus,

    // IAP functions
    restorePurchases: async () => {
      try {
        await iapService.restorePurchases();
        await refreshSubscription();
      } catch (error) {
        console.error("Error restoring purchases:", error);
        Alert.alert(
          "Restore Failed",
          "Could not restore purchases. Please try again later.",
        );
      }
    },
  };
}
