import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import {
  SUBSCRIPTION_TIERS,
  FEATURES,
  checkFeatureAccess,
  getTierLimitations,
} from "@/config/pricing";
import { Platform } from "react-native";
import * as InAppPurchases from "react-native-iap";

// Storage keys
const SUBSCRIPTION_KEY = "@subscription_status";
const USAGE_KEY = "@usage_tracking";
const LAST_RESET_KEY = "@last_reset_date";

export type SubscriptionTier = "free" | "plus" | "gold" | "premium";

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  expiresAt?: Date;
  isActive: boolean;
  platform?: "ios" | "android" | "web";
  productId?: string;
  originalPurchaseDate?: Date;
}

export interface UsageTracking {
  dailySwipes: number;
  dailyDatePublish: number;
  dailyDateJoin: number;
  dailyDirectDateRequests: number;
  lastResetDaily: string;
}

export interface FeatureAccess {
  canSwipe: boolean;
  canPublishDate: boolean;
  canJoinDate: boolean;
  canSendDirectDateRequest: boolean;
  remainingSwipes: number;
  remainingDatePublish: number;
  remainingDateJoin: number;
  remainingDirectDateRequests: number;
}

class SubscriptionService {
  private currentSubscription: SubscriptionStatus | null = null;
  private usageTracking: UsageTracking | null = null;
  private userId: string | null = null;

  /**
   * Initialize the subscription service
   */
  async initialize(userId: string) {
    this.userId = userId;
    await this.loadSubscriptionStatus();
    await this.loadUsageTracking();
    await this.checkAndResetLimits();
  }

  /**
   * Load subscription status from storage/backend
   */
  private async loadSubscriptionStatus() {
    try {
      console.log(
        "[SubscriptionService] Loading subscription for user:",
        this.userId,
      );

      // Always fetch fresh data from backend first
      if (this.userId) {
        const { data, error } = await supabase
          .from("subscriptions")
          .select("*")
          .eq("user_id", this.userId)
          .single();

        console.log("[SubscriptionService] Database response:", {
          data,
          error,
        });

        if (data && !error) {
          this.currentSubscription = {
            tier: data.tier as SubscriptionTier,
            expiresAt: data.expires_at ? new Date(data.expires_at) : undefined,
            isActive: data.is_active,
            platform: data.platform,
            productId: data.product_id,
            originalPurchaseDate: data.original_purchase_date
              ? new Date(data.original_purchase_date)
              : undefined,
          };

          console.log(
            "[SubscriptionService] Loaded subscription tier:",
            data.tier,
          );

          // Save to local storage for offline use
          await AsyncStorage.setItem(
            SUBSCRIPTION_KEY,
            JSON.stringify(this.currentSubscription),
          );
        } else if (error && error.code === "PGRST116") {
          // No subscription found - this is a free user
          console.log(
            "[SubscriptionService] No subscription found, user is free tier",
          );
          this.currentSubscription = {
            tier: "free",
            isActive: true,
          };
        } else if (
          error &&
          (error.message?.includes("Invalid Refresh Token") ||
            error.message?.includes("JWT"))
        ) {
          // Auth error - token expired or invalid
          console.error(
            "[SubscriptionService] Auth error - session expired:",
            error,
          );
          // Try to refresh the session
          const { data: session, error: refreshError } =
            await supabase.auth.refreshSession();
          if (refreshError || !session) {
            console.error(
              "[SubscriptionService] Failed to refresh session:",
              refreshError,
            );
            // Use cached data if available
            const localStatus = await AsyncStorage.getItem(SUBSCRIPTION_KEY);
            if (localStatus) {
              console.log(
                "[SubscriptionService] Using cached data due to auth error",
              );
              this.currentSubscription = JSON.parse(localStatus);
            } else {
              this.currentSubscription = {
                tier: "free",
                isActive: true,
              };
            }
          } else {
            // Retry with new session
            console.log("[SubscriptionService] Session refreshed, retrying...");
            const { data: retryData, error: retryError } = await supabase
              .from("subscriptions")
              .select("*")
              .eq("user_id", this.userId)
              .single();

            if (retryData && !retryError) {
              this.currentSubscription = {
                tier: retryData.tier as SubscriptionTier,
                expiresAt: retryData.expires_at
                  ? new Date(retryData.expires_at)
                  : undefined,
                isActive: retryData.is_active,
                platform: retryData.platform,
                productId: retryData.product_id,
                originalPurchaseDate: retryData.original_purchase_date
                  ? new Date(retryData.original_purchase_date)
                  : undefined,
              };
              await AsyncStorage.setItem(
                SUBSCRIPTION_KEY,
                JSON.stringify(this.currentSubscription),
              );
            } else {
              // Still failing, use cache or default
              const localStatus = await AsyncStorage.getItem(SUBSCRIPTION_KEY);
              if (localStatus) {
                this.currentSubscription = JSON.parse(localStatus);
              } else {
                this.currentSubscription = {
                  tier: "free",
                  isActive: true,
                };
              }
            }
          }
        } else if (error) {
          console.error("[SubscriptionService] Database error:", error);
          // Try to load from cache if database fails
          const localStatus = await AsyncStorage.getItem(SUBSCRIPTION_KEY);
          if (localStatus) {
            console.log("[SubscriptionService] Using cached subscription data");
            this.currentSubscription = JSON.parse(localStatus);
          } else {
            // Only default to free if we have no data at all
            console.log(
              "[SubscriptionService] No data available, defaulting to free",
            );
            this.currentSubscription = {
              tier: "free",
              isActive: true,
            };
          }
        }
      } else {
        // No user ID - default to free
        console.log("[SubscriptionService] No user ID, defaulting to free");
        this.currentSubscription = {
          tier: "free",
          isActive: true,
        };
      }
    } catch (error) {
      console.error(
        "[SubscriptionService] Unexpected error loading subscription:",
        error,
      );
      // Try to load from cache on error
      try {
        const localStatus = await AsyncStorage.getItem(SUBSCRIPTION_KEY);
        if (localStatus) {
          this.currentSubscription = JSON.parse(localStatus);
        } else {
          this.currentSubscription = {
            tier: "free",
            isActive: true,
          };
        }
      } catch (cacheError) {
        console.error("[SubscriptionService] Cache error:", cacheError);
        this.currentSubscription = {
          tier: "free",
          isActive: true,
        };
      }
    }
  }

  /**
   * Load usage tracking from storage
   */
  private async loadUsageTracking() {
    try {
      const usage = await AsyncStorage.getItem(USAGE_KEY);
      if (usage) {
        this.usageTracking = JSON.parse(usage);
      } else {
        // Initialize with zeros
        this.usageTracking = this.getEmptyUsageTracking();
      }
    } catch (error) {
      console.error("Error loading usage tracking:", error);
      this.usageTracking = this.getEmptyUsageTracking();
    }
  }

  /**
   * Get empty usage tracking object
   */
  private getEmptyUsageTracking(): UsageTracking {
    const today = new Date().toISOString().split("T")[0];
    const thisMonth = new Date().toISOString().slice(0, 7);

    return {
      dailySwipes: 0,
      dailyDatePublish: 0,
      dailyDateJoin: 0,
      dailyDirectDateRequests: 0,
      lastResetDaily: today,
    };
  }

  /**
   * Check and reset daily/monthly limits
   */
  private async checkAndResetLimits() {
    if (!this.usageTracking) return;

    const today = new Date().toISOString().split("T")[0];
    const thisMonth = new Date().toISOString().slice(0, 7);
    let updated = false;

    // Reset daily limits
    if (this.usageTracking.lastResetDaily !== today) {
      this.usageTracking.dailySwipes = 0;
      this.usageTracking.dailyDatePublish = 0;
      this.usageTracking.dailyDateJoin = 0;
      this.usageTracking.dailyDirectDateRequests = 0;
      this.usageTracking.lastResetDaily = today;
      updated = true;
    }

    // Reset monthly limits

    if (updated) {
      await this.saveUsageTracking();
    }
  }

  /**
   * Save usage tracking to storage
   */
  private async saveUsageTracking() {
    if (!this.usageTracking) return;

    try {
      await AsyncStorage.setItem(USAGE_KEY, JSON.stringify(this.usageTracking));

      // Also sync with backend for important metrics
      if (this.userId) {
        await supabase.from("usage_tracking").upsert({
          user_id: this.userId,
          daily_swipes: this.usageTracking.dailySwipes,
          daily_date_publish: this.usageTracking.dailyDatePublish,
          daily_date_join: this.usageTracking.dailyDateJoin,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Error saving usage tracking:", error);
    }
  }

  /**
   * Get current subscription tier
   */
  getCurrentTier(): SubscriptionTier {
    return this.currentSubscription?.tier || "free";
  }

  /**
   * Check if user has access to a specific feature
   */
  hasFeature(featureId: string): boolean {
    const tier = this.getCurrentTier();
    return checkFeatureAccess(tier, featureId);
  }

  /**
   * Get limitations for current tier
   */
  getTierLimitations() {
    const tier = this.getCurrentTier();
    const tierConfig = SUBSCRIPTION_TIERS[tier.toUpperCase()];
    return tierConfig?.limitations || null;
  }

  /**
   * Check feature access with remaining counts
   */
  async getFeatureAccess(): Promise<FeatureAccess> {
    await this.checkAndResetLimits();

    const tier = this.getCurrentTier();
    const limitations = this.getTierLimitations();

    // Ensure usage tracking is initialized
    if (!this.usageTracking) {
      this.usageTracking = this.getEmptyUsageTracking();
    }

    const usage = this.usageTracking;

    if (tier === "free") {
      // Free tier uses monthly limits for dates
      return {
        canSwipe: usage.dailySwipes < (limitations?.dailySwipes || 60),
        canPublishDate:
          usage.dailyDatePublish < (limitations?.dailyDatePublish || 2),
        canJoinDate: usage.dailyDateJoin < (limitations?.dailyDateJoin || 3),
        canSendDirectDateRequest: false, // Free users cannot send direct date requests
        remainingSwipes: Math.max(
          0,
          (limitations?.dailySwipes || 60) - usage.dailySwipes,
        ),
        remainingDatePublish: Math.max(
          0,
          (limitations?.dailyDatePublish || 2) - usage.dailyDatePublish,
        ),
        remainingDateJoin: Math.max(
          0,
          (limitations?.dailyDateJoin || 3) - usage.dailyDateJoin,
        ),
        remainingDirectDateRequests: 0,
      };
    } else {
      // Paid tiers have daily limits for dates and unlimited swipes
      return {
        canSwipe: true, // Unlimited for paid tiers
        canPublishDate:
          usage.dailyDatePublish < (limitations?.dailyDatePublish || 0),
        canJoinDate: usage.dailyDateJoin < (limitations?.dailyDateJoin || 0),
        canSendDirectDateRequest:
          usage.dailyDirectDateRequests <
          (limitations?.dailyDirectDateRequests || 0),
        remainingSwipes: Infinity,
        remainingDatePublish: Math.max(
          0,
          (limitations?.dailyDatePublish || 0) - usage.dailyDatePublish,
        ),
        remainingDateJoin: Math.max(
          0,
          (limitations?.dailyDateJoin || 0) - usage.dailyDateJoin,
        ),
        remainingDirectDateRequests: Math.max(
          0,
          (limitations?.dailyDirectDateRequests || 0) -
            usage.dailyDirectDateRequests,
        ),
      };
    }
  }

  /**
   * Track a swipe action (like or dislike)
   */
  async trackSwipe(): Promise<boolean> {
    await this.checkAndResetLimits();
    const access = await this.getFeatureAccess();

    if (!access.canSwipe) {
      return false;
    }

    this.usageTracking!.dailySwipes++;
    await this.saveUsageTracking();
    return true;
  }

  /**
   * Track date event publish
   */
  async trackDatePublish(): Promise<boolean> {
    const access = await this.getFeatureAccess();
    if (!access.canPublishDate) {
      return false;
    }

    const tier = this.getCurrentTier();
    if (tier === "free") {
      this.usageTracking!.dailyDatePublish++;
    } else {
      this.usageTracking!.dailyDatePublish++;
    }

    await this.saveUsageTracking();
    return true;
  }

  /**
   * Track date event join
   */
  async trackDateJoin(): Promise<boolean> {
    const access = await this.getFeatureAccess();
    if (!access.canJoinDate) {
      return false;
    }

    const tier = this.getCurrentTier();
    if (tier === "free") {
      this.usageTracking!.dailyDateJoin++;
    } else {
      // Paid tiers use daily limits
      this.usageTracking!.dailyDateJoin++;
    }

    await this.saveUsageTracking();
    return true;
  }

  /**
   * Track direct date request
   */
  async trackDirectDateRequest(): Promise<boolean> {
    const access = await this.getFeatureAccess();
    if (!access.canSendDirectDateRequest) {
      return false;
    }

    this.usageTracking!.dailyDirectDateRequests++;
    await this.saveUsageTracking();
    return true;
  }

  /**
   * Update subscription after purchase
   */
  async updateSubscription(
    tier: SubscriptionTier,
    productId: string,
    platform: "ios" | "android" | "web",
    expiresAt?: Date,
  ) {
    this.currentSubscription = {
      tier,
      expiresAt,
      isActive: true,
      platform,
      productId,
      originalPurchaseDate: new Date(),
    };

    // Save locally
    await AsyncStorage.setItem(
      SUBSCRIPTION_KEY,
      JSON.stringify(this.currentSubscription),
    );

    // Save to backend
    if (this.userId) {
      await supabase.from("subscriptions").upsert({
        user_id: this.userId,
        tier,
        product_id: productId,
        platform,
        expires_at: expiresAt?.toISOString(),
        is_active: true,
        original_purchase_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    // Reset usage tracking for upgrade
    await this.resetUsageTracking();
  }

  /**
   * Reset usage tracking (useful after upgrade)
   */
  async resetUsageTracking() {
    this.usageTracking = this.getEmptyUsageTracking();
    await this.saveUsageTracking();
  }

  /**
   * Manually reset daily limits - useful for debugging
   */
  async resetDailyLimits() {
    console.log("[SubscriptionService] Manually resetting daily limits");

    if (!this.usageTracking) {
      this.usageTracking = this.getEmptyUsageTracking();
    } else {
      const today = new Date().toISOString().split("T")[0];
      this.usageTracking.dailySwipes = 0;
      this.usageTracking.dailyDatePublish = 0;
      this.usageTracking.dailyDateJoin = 0;
      this.usageTracking.dailyDirectDateRequests = 0;
      this.usageTracking.lastResetDaily = today;
    }

    await this.saveUsageTracking();
    console.log("[SubscriptionService] Daily limits reset successfully");
  }

  /**
   * Check if subscription is expired
   */
  isSubscriptionExpired(): boolean {
    if (!this.currentSubscription || this.currentSubscription.tier === "free") {
      return false;
    }

    if (!this.currentSubscription.expiresAt) {
      return false;
    }

    return new Date() > new Date(this.currentSubscription.expiresAt);
  }

  /**
   * Force refresh subscription from database (bypasses cache)
   */
  async forceRefresh() {
    console.log("[SubscriptionService] Force refreshing subscription...");

    // Clear local cache first
    await AsyncStorage.removeItem(SUBSCRIPTION_KEY);
    await AsyncStorage.removeItem(USAGE_KEY);

    // Reload everything from database
    if (this.userId) {
      await this.loadSubscriptionStatus();
      await this.loadUsageTracking();
      await this.checkAndResetLimits();
    }

    console.log(
      "[SubscriptionService] Force refresh complete. Current tier:",
      this.currentSubscription?.tier,
    );
    return this.currentSubscription;
  }

  /**
   * Handle subscription expiration
   */
  async handleExpiration() {
    if (this.isSubscriptionExpired()) {
      // Downgrade to free tier
      await this.updateSubscription("free", "", Platform.OS as any);
    }
  }

  /**
   * Get subscription info for display
   */
  getSubscriptionInfo() {
    // Ensure usage tracking is initialized
    if (!this.usageTracking) {
      this.usageTracking = this.getEmptyUsageTracking();
    }

    const tier = this.getCurrentTier();
    const tierConfig = SUBSCRIPTION_TIERS[tier.toUpperCase()];
    const access = this.getFeatureAccess();

    return {
      tier,
      tierName: tierConfig?.name || "Free",
      description: tierConfig?.description || "",
      features: tierConfig?.features || [],
      limitations: this.getTierLimitations(),
      currentUsage: this.usageTracking || this.getEmptyUsageTracking(),
      expiresAt: this.currentSubscription?.expiresAt,
      isActive: this.currentSubscription?.isActive || false,
    };
  }

  /**
   * Clear all subscription data (for logout)
   */
  async clearSubscriptionData() {
    await AsyncStorage.multiRemove([
      SUBSCRIPTION_KEY,
      USAGE_KEY,
      LAST_RESET_KEY,
    ]);
    this.currentSubscription = null;
    this.usageTracking = null;
    this.userId = null;
  }

  /**
   * Complete reset - nuclear option for fixing subscription issues
   */
  async completeReset(userId?: string) {
    console.log("[SubscriptionService] Starting complete reset...");

    // Clear all local storage
    await this.clearSubscriptionData();

    // If userId provided, reinitialize
    if (userId) {
      this.userId = userId;

      // Force create default subscription if none exists
      try {
        const { data: existingSub } = await supabase
          .from("subscriptions")
          .select("*")
          .eq("user_id", userId)
          .single();

        if (!existingSub) {
          console.log(
            "[SubscriptionService] No subscription found, creating default free tier",
          );
          await supabase.from("subscriptions").insert({
            user_id: userId,
            tier: "free",
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }

        // Ensure usage tracking exists
        const { data: existingUsage } = await supabase
          .from("usage_tracking")
          .select("*")
          .eq("user_id", userId)
          .single();

        if (!existingUsage) {
          console.log(
            "[SubscriptionService] No usage tracking found, creating...",
          );
          await supabase.from("usage_tracking").insert({
            user_id: userId,
            daily_swipes: 0,
            daily_date_publish: 0,
            daily_date_join: 0,
            daily_direct_date_requests: 0,
            last_reset_daily: new Date().toISOString().split("T")[0],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }

        // Reload everything fresh
        await this.initialize(userId);
      } catch (error) {
        console.error(
          "[SubscriptionService] Error during complete reset:",
          error,
        );
      }
    }

    console.log(
      "[SubscriptionService] Complete reset finished. Current tier:",
      this.getCurrentTier(),
    );
    return this.currentSubscription;
  }
}

// Export singleton instance
export const subscriptionService = new SubscriptionService();
