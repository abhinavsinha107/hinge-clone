import * as RNIap from "react-native-iap";
import { Platform, Alert } from "react-native";
import { supabase } from "@/lib/supabase";
import { subscriptionService, SubscriptionTier } from "./subscriptionService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SUBSCRIPTION_TIERS } from "@/config/pricing";

// Constants
const PURCHASE_STATE_KEY = "@purchase_state";
const RECEIPT_VALIDATION_KEY = "@receipt_validation";

interface PurchaseState {
  lastPurchaseToken?: string;
  lastProductId?: string;
  lastPurchaseTime?: number;
}

interface SubscriptionValidation {
  isValid: boolean;
  tier: SubscriptionTier;
  expiresAt: Date;
  productId: string;
  originalPurchaseDate: Date;
}

class IAPService {
  private purchaseUpdateListener: any = null;
  private purchaseErrorListener: any = null;
  private isInitialized = false;
  private userId: string | null = null;

  /**
   * Initialize IAP service
   */
  async initialize(userId: string) {
    if (this.isInitialized) {
      console.log("[IAPService] Already initialized");
      return;
    }

    this.userId = userId;

    try {
      console.log("[IAPService] Initializing IAP...");

      // Initialize RNIap
      const result = await RNIap.initConnection();
      console.log("[IAPService] Connection initialized:", result);

      // Clear any pending transactions
      await RNIap.flushFailedPurchasesCachedAsPendingAndroid();

      // Setup purchase listeners
      this.setupPurchaseListeners();

      // Check for pending purchases
      await this.checkPendingPurchases();

      // Validate current subscription
      await this.validateCurrentSubscription();

      this.isInitialized = true;
      console.log("[IAPService] Initialization complete");
    } catch (error) {
      // Handle Expo Go gracefully - IAP is not available in Expo Go
      if (error instanceof Error && error.message === "E_IAP_NOT_AVAILABLE") {
        console.log(
          "[IAPService] IAP not available (running in Expo Go). Continuing without IAP functionality.",
        );
        this.isInitialized = false;
        return;
      }
      console.error("[IAPService] Initialization error:", error);
      throw error;
    }
  }

  /**
   * Setup purchase listeners
   */
  private setupPurchaseListeners() {
    // Purchase update listener
    this.purchaseUpdateListener = RNIap.purchaseUpdatedListener(
      async (purchase: RNIap.Purchase) => {
        console.log("[IAPService] Purchase updated:", purchase);

        try {
          await this.handlePurchase(purchase);
        } catch (error) {
          console.error("[IAPService] Error handling purchase:", error);
          Alert.alert(
            "Purchase Error",
            "Failed to process purchase. Please contact support.",
          );
        }
      },
    );

    // Purchase error listener
    this.purchaseErrorListener = RNIap.purchaseErrorListener((error: any) => {
      console.error("[IAPService] Purchase error:", error);

      if (error.code === "E_USER_CANCELLED") {
        // User cancelled - no action needed
        return;
      }

      Alert.alert(
        "Purchase Failed",
        error.message ||
          "Something went wrong with your purchase. Please try again.",
      );
    });
  }

  /**
   * Handle purchase
   */
  private async handlePurchase(purchase: RNIap.Purchase) {
    if (!purchase) return;

    const { productId, purchaseToken, transactionReceipt } = purchase;

    // Save purchase state
    await this.savePurchaseState({
      lastPurchaseToken: purchaseToken,
      lastProductId: productId,
      lastPurchaseTime: Date.now(),
    });

    try {
      // Validate purchase with backend
      const validation = await this.validatePurchaseWithBackend(purchase);

      if (validation.isValid) {
        // Update local subscription
        await subscriptionService.updateSubscription(
          validation.tier,
          validation.productId,
          Platform.OS as "ios" | "android",
          validation.expiresAt,
        );

        // Acknowledge purchase
        await this.acknowledgePurchase(purchase);

        // Show success message
        Alert.alert(
          "Success! 🎉",
          `Your ${SUBSCRIPTION_TIERS[validation.tier.toUpperCase()].name} subscription is now active!`,
          [{ text: "OK" }],
        );
      } else {
        throw new Error("Purchase validation failed");
      }
    } catch (error) {
      console.error("[IAPService] Purchase handling error:", error);

      // Don't acknowledge the purchase if validation failed
      Alert.alert(
        "Validation Error",
        "We could not validate your purchase. Please contact support if the issue persists.",
      );
    }
  }

  /**
   * Validate purchase with backend
   */
  private async validatePurchaseWithBackend(
    purchase: RNIap.Purchase,
  ): Promise<SubscriptionValidation> {
    if (!this.userId) {
      throw new Error("No user ID available");
    }

    const { data, error } = await supabase.functions.invoke(
      "validate-purchase",
      {
        body: {
          userId: this.userId,
          platform: Platform.OS,
          productId: purchase.productId,
          purchaseToken: purchase.purchaseToken || purchase.transactionId,
          receipt: purchase.transactionReceipt,
        },
      },
    );

    if (error) {
      console.error("[IAPService] Backend validation error:", error);
      throw error;
    }

    if (!data || !data.isValid) {
      throw new Error("Invalid purchase validation response");
    }

    return {
      isValid: data.isValid,
      tier: data.tier,
      expiresAt: new Date(data.expiresAt),
      productId: data.productId,
      originalPurchaseDate: new Date(data.originalPurchaseDate),
    };
  }

  /**
   * Acknowledge purchase
   */
  private async acknowledgePurchase(purchase: RNIap.Purchase) {
    try {
      if (Platform.OS === "ios") {
        await RNIap.finishTransaction({ purchase, isConsumable: false });
      } else {
        await RNIap.acknowledgePurchaseAndroid({
          purchaseToken: purchase.purchaseToken!,
        });
      }
      console.log("[IAPService] Purchase acknowledged");
    } catch (error) {
      console.error("[IAPService] Error acknowledging purchase:", error);
    }
  }

  /**
   * Check for pending purchases
   */
  private async checkPendingPurchases() {
    try {
      const purchases = await RNIap.getAvailablePurchases();
      console.log("[IAPService] Pending purchases:", purchases.length);

      for (const purchase of purchases) {
        await this.handlePurchase(purchase);
      }
    } catch (error) {
      console.error("[IAPService] Error checking pending purchases:", error);
    }
  }

  /**
   * Validate current subscription
   */
  async validateCurrentSubscription() {
    if (!this.userId) return;

    try {
      console.log("[IAPService] Validating current subscription...");

      // Get current subscription from database
      const { data: subscription, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", this.userId)
        .single();

      if (error || !subscription) {
        console.log("[IAPService] No subscription found in database");
        return;
      }

      // Check if subscription is expired
      if (
        subscription.expires_at &&
        new Date(subscription.expires_at) < new Date()
      ) {
        console.log("[IAPService] Subscription expired, downgrading to free");
        await this.handleExpiredSubscription(subscription);
        return;
      }

      // Validate with store if not web purchase
      if (subscription.platform !== "web" && subscription.product_id) {
        await this.validateWithStore(subscription);
      }
    } catch (error) {
      console.error("[IAPService] Validation error:", error);
    }
  }

  /**
   * Validate subscription with store
   */
  private async validateWithStore(subscription: any) {
    try {
      // Get available purchases from store
      const purchases = await RNIap.getAvailablePurchases();

      // Find matching purchase
      const matchingPurchase = purchases.find(
        (p) => p.productId === subscription.product_id,
      );

      if (!matchingPurchase) {
        console.log("[IAPService] No matching purchase found in store");
        // Consider downgrading if no valid purchase found
        await this.considerDowngrade(subscription);
        return;
      }

      // Validate the purchase
      const validation =
        await this.validatePurchaseWithBackend(matchingPurchase);

      if (!validation.isValid || validation.expiresAt < new Date()) {
        await this.handleExpiredSubscription(subscription);
      }
    } catch (error) {
      console.error("[IAPService] Store validation error:", error);
    }
  }

  /**
   * Handle expired subscription
   */
  private async handleExpiredSubscription(subscription: any) {
    console.log("[IAPService] Handling expired subscription...");

    // Update database to free tier
    await supabase
      .from("subscriptions")
      .update({
        tier: "free",
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", subscription.user_id);

    // Update local subscription
    await subscriptionService.updateSubscription("free", "", "web");

    // Show expiration message
    Alert.alert(
      "Subscription Expired",
      "Your premium subscription has expired. You can renew it anytime from the pricing page.",
      [{ text: "OK" }],
    );
  }

  /**
   * Consider downgrading subscription
   */
  private async considerDowngrade(subscription: any) {
    // Give 3 days grace period before downgrading
    const gracePeriodDays = 3;
    const expiryDate = new Date(subscription.expires_at);
    const gracePeriodEnd = new Date(
      expiryDate.getTime() + gracePeriodDays * 24 * 60 * 60 * 1000,
    );

    if (new Date() > gracePeriodEnd) {
      await this.handleExpiredSubscription(subscription);
    } else {
      console.log("[IAPService] Still in grace period");
    }
  }

  /**
   * Request subscription purchase
   */
  async requestPurchase(productId: string) {
    if (!this.isInitialized) {
      throw new Error("IAP not initialized");
    }

    try {
      console.log("[IAPService] Requesting purchase:", productId);

      // Get product details
      const products = await RNIap.getSubscriptions({ skus: [productId] });
      const product = products.find((p) => p.productId === productId);

      if (!product) {
        throw new Error("Product not found");
      }

      // Request purchase
      await RNIap.requestPurchase({
        sku: productId,
        ...(Platform.OS === "android" && {
          subscriptionOffers: [
            {
              sku: productId,
              offerToken: product.subscriptionOfferDetails?.[0]?.offerToken,
            },
          ],
        }),
      });
    } catch (error: any) {
      console.error("[IAPService] Purchase request error:", error);

      if (error.code !== "E_USER_CANCELLED") {
        throw error;
      }
    }
  }

  /**
   * Restore purchases
   */
  async restorePurchases() {
    try {
      console.log("[IAPService] Restoring purchases...");

      const purchases = await RNIap.getAvailablePurchases();

      if (purchases.length === 0) {
        Alert.alert(
          "No Purchases Found",
          "No previous purchases found to restore.",
          [{ text: "OK" }],
        );
        return;
      }

      // Find the most recent valid subscription
      let mostRecentPurchase: RNIap.Purchase | null = null;
      let mostRecentDate = 0;

      for (const purchase of purchases) {
        const purchaseDate = purchase.transactionDate || 0;
        if (purchaseDate > mostRecentDate) {
          mostRecentDate = purchaseDate;
          mostRecentPurchase = purchase;
        }
      }

      if (mostRecentPurchase) {
        await this.handlePurchase(mostRecentPurchase);
        Alert.alert(
          "Purchases Restored",
          "Your subscription has been restored successfully!",
          [{ text: "OK" }],
        );
      }
    } catch (error) {
      console.error("[IAPService] Restore error:", error);
      Alert.alert(
        "Restore Failed",
        "Failed to restore purchases. Please try again later.",
        [{ text: "OK" }],
      );
    }
  }

  /**
   * Get subscription products
   */
  async getProducts(): Promise<RNIap.Subscription[]> {
    try {
      const productIds = Object.values(SUBSCRIPTION_TIERS)
        .flatMap((tier) =>
          Platform.OS === "ios"
            ? Object.values(tier.productIds.ios)
            : Object.values(tier.productIds.android),
        )
        .filter(Boolean) as string[];

      const products = await RNIap.getSubscriptions({ skus: productIds });
      return products;
    } catch (error) {
      console.error("[IAPService] Error getting products:", error);
      return [];
    }
  }

  /**
   * Save purchase state
   */
  private async savePurchaseState(state: PurchaseState) {
    try {
      await AsyncStorage.setItem(PURCHASE_STATE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("[IAPService] Error saving purchase state:", error);
    }
  }

  /**
   * Cleanup
   */
  async cleanup() {
    if (this.purchaseUpdateListener) {
      this.purchaseUpdateListener.remove();
      this.purchaseUpdateListener = null;
    }

    if (this.purchaseErrorListener) {
      this.purchaseErrorListener.remove();
      this.purchaseErrorListener = null;
    }

    this.isInitialized = false;
    this.userId = null;
  }
}

// Export singleton instance
export const iapService = new IAPService();
