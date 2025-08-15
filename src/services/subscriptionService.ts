import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { SUBSCRIPTION_TIERS, FEATURES, checkFeatureAccess, getTierLimitations } from '@/config/pricing';
import { Platform } from 'react-native';
import * as InAppPurchases from 'react-native-iap';

// Storage keys
const SUBSCRIPTION_KEY = '@subscription_status';
const USAGE_KEY = '@usage_tracking';
const LAST_RESET_KEY = '@last_reset_date';

export type SubscriptionTier = 'free' | 'plus' | 'gold' | 'premium';

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  expiresAt?: Date;
  isActive: boolean;
  platform?: 'ios' | 'android' | 'web';
  productId?: string;
  originalPurchaseDate?: Date;
}

export interface UsageTracking {
  dailyLikes: number;
  dailyDislikes: number;
  dailyDatePublish: number;
  dailyDateJoin: number;
  monthlyDatePublish: number;
  monthlyDateJoin: number;
  lastResetDaily: string;
  lastResetMonthly: string;
}

export interface FeatureAccess {
  canLike: boolean;
  canDislike: boolean;
  canPublishDate: boolean;
  canJoinDate: boolean;
  remainingLikes: number;
  remainingDislikes: number;
  remainingDatePublish: number;
  remainingDateJoin: number;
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
      // First check local storage
      const localStatus = await AsyncStorage.getItem(SUBSCRIPTION_KEY);
      if (localStatus) {
        this.currentSubscription = JSON.parse(localStatus);
      }

      // Then sync with backend
      if (this.userId) {
        const { data, error } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', this.userId)
          .single();

        if (data && !error) {
          this.currentSubscription = {
            tier: data.tier as SubscriptionTier,
            expiresAt: data.expires_at ? new Date(data.expires_at) : undefined,
            isActive: data.is_active,
            platform: data.platform,
            productId: data.product_id,
            originalPurchaseDate: data.original_purchase_date ? new Date(data.original_purchase_date) : undefined,
          };

          // Save to local storage
          await AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(this.currentSubscription));
        }
      }

      // Default to free tier if no subscription found
      if (!this.currentSubscription) {
        this.currentSubscription = {
          tier: 'free',
          isActive: true,
        };
      }
    } catch (error) {
      console.error('Error loading subscription status:', error);
      // Default to free tier on error
      this.currentSubscription = {
        tier: 'free',
        isActive: true,
      };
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
      console.error('Error loading usage tracking:', error);
      this.usageTracking = this.getEmptyUsageTracking();
    }
  }

  /**
   * Get empty usage tracking object
   */
  private getEmptyUsageTracking(): UsageTracking {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7);

    return {
      dailyLikes: 0,
      dailyDislikes: 0,
      dailyDatePublish: 0,
      dailyDateJoin: 0,
      monthlyDatePublish: 0,
      monthlyDateJoin: 0,
      lastResetDaily: today,
      lastResetMonthly: thisMonth,
    };
  }

  /**
   * Check and reset daily/monthly limits
   */
  private async checkAndResetLimits() {
    if (!this.usageTracking) return;

    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7);
    let updated = false;

    // Reset daily limits
    if (this.usageTracking.lastResetDaily !== today) {
      this.usageTracking.dailyLikes = 0;
      this.usageTracking.dailyDislikes = 0;
      this.usageTracking.dailyDatePublish = 0;
      this.usageTracking.dailyDateJoin = 0;
      this.usageTracking.lastResetDaily = today;
      updated = true;
    }

    // Reset monthly limits
    if (this.usageTracking.lastResetMonthly !== thisMonth) {
      this.usageTracking.monthlyDatePublish = 0;
      this.usageTracking.monthlyDateJoin = 0;
      this.usageTracking.lastResetMonthly = thisMonth;
      updated = true;
    }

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
        await supabase
          .from('usage_tracking')
          .upsert({
            user_id: this.userId,
            daily_likes: this.usageTracking.dailyLikes,
            daily_dislikes: this.usageTracking.dailyDislikes,
            daily_date_publish: this.usageTracking.dailyDatePublish,
            daily_date_join: this.usageTracking.dailyDateJoin,
            monthly_date_publish: this.usageTracking.monthlyDatePublish,
            monthly_date_join: this.usageTracking.monthlyDateJoin,
            updated_at: new Date().toISOString(),
          });
      }
    } catch (error) {
      console.error('Error saving usage tracking:', error);
    }
  }

  /**
   * Get current subscription tier
   */
  getCurrentTier(): SubscriptionTier {
    return this.currentSubscription?.tier || 'free';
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
    const usage = this.usageTracking!;

    if (tier === 'free') {
      // Free tier uses monthly limits for dates
      return {
        canLike: usage.dailyLikes < (limitations?.dailyLikes || 10),
        canDislike: usage.dailyDislikes < (limitations?.dailyDislikes || 50),
        canPublishDate: usage.monthlyDatePublish < (limitations?.monthlyDatePublish || 2),
        canJoinDate: usage.monthlyDateJoin < (limitations?.monthlyDateJoin || 3),
        remainingLikes: Math.max(0, (limitations?.dailyLikes || 10) - usage.dailyLikes),
        remainingDislikes: Math.max(0, (limitations?.dailyDislikes || 50) - usage.dailyDislikes),
        remainingDatePublish: Math.max(0, (limitations?.monthlyDatePublish || 2) - usage.monthlyDatePublish),
        remainingDateJoin: Math.max(0, (limitations?.monthlyDateJoin || 3) - usage.monthlyDateJoin),
      };
    } else {
      // Paid tiers have daily limits for dates and unlimited likes/dislikes (except Plus has daily date limits)
      return {
        canLike: true, // Unlimited for paid tiers
        canDislike: true, // Unlimited for paid tiers
        canPublishDate: usage.dailyDatePublish < (limitations?.dailyDatePublish || 0),
        canJoinDate: usage.dailyDateJoin < (limitations?.dailyDateJoin || 0),
        remainingLikes: Infinity,
        remainingDislikes: Infinity,
        remainingDatePublish: Math.max(0, (limitations?.dailyDatePublish || 0) - usage.dailyDatePublish),
        remainingDateJoin: Math.max(0, (limitations?.dailyDateJoin || 0) - usage.dailyDateJoin),
      };
    }
  }

  /**
   * Track a like action
   */
  async trackLike(): Promise<boolean> {
    const access = await this.getFeatureAccess();
    if (!access.canLike) {
      return false;
    }

    this.usageTracking!.dailyLikes++;
    await this.saveUsageTracking();
    return true;
  }

  /**
   * Track a dislike action
   */
  async trackDislike(): Promise<boolean> {
    const access = await this.getFeatureAccess();
    if (!access.canDislike) {
      return false;
    }

    this.usageTracking!.dailyDislikes++;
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
    if (tier === 'free') {
      this.usageTracking!.monthlyDatePublish++;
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
    if (tier === 'free') {
      this.usageTracking!.monthlyDateJoin++;
    } else {
      this.usageTracking!.dailyDateJoin++;
    }

    await this.saveUsageTracking();
    return true;
  }

  /**
   * Update subscription after purchase
   */
  async updateSubscription(
    tier: SubscriptionTier,
    productId: string,
    platform: 'ios' | 'android' | 'web',
    expiresAt?: Date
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
    await AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(this.currentSubscription));

    // Save to backend
    if (this.userId) {
      await supabase
        .from('subscriptions')
        .upsert({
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
   * Check if subscription is expired
   */
  isSubscriptionExpired(): boolean {
    if (!this.currentSubscription || this.currentSubscription.tier === 'free') {
      return false;
    }

    if (!this.currentSubscription.expiresAt) {
      return false;
    }

    return new Date() > new Date(this.currentSubscription.expiresAt);
  }

  /**
   * Handle subscription expiration
   */
  async handleExpiration() {
    if (this.isSubscriptionExpired()) {
      // Downgrade to free tier
      await this.updateSubscription('free', '', Platform.OS as any);
    }
  }

  /**
   * Get subscription info for display
   */
  getSubscriptionInfo() {
    const tier = this.getCurrentTier();
    const tierConfig = SUBSCRIPTION_TIERS[tier.toUpperCase()];
    const access = this.getFeatureAccess();

    return {
      tier,
      tierName: tierConfig?.name || 'Free',
      description: tierConfig?.description || '',
      features: tierConfig?.features || [],
      limitations: this.getTierLimitations(),
      currentUsage: this.usageTracking,
      expiresAt: this.currentSubscription?.expiresAt,
      isActive: this.currentSubscription?.isActive || false,
    };
  }

  /**
   * Clear all subscription data (for logout)
   */
  async clearSubscriptionData() {
    await AsyncStorage.multiRemove([SUBSCRIPTION_KEY, USAGE_KEY, LAST_RESET_KEY]);
    this.currentSubscription = null;
    this.usageTracking = null;
    this.userId = null;
  }
}

// Export singleton instance
export const subscriptionService = new SubscriptionService();
