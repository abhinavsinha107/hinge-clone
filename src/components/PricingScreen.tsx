import React, { useState, useEffect } from "react";
import Constants from "expo-constants";
import * as Device from "expo-device";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as RNIap from "react-native-iap";
import { SUBSCRIPTION_TIERS, BOOSTS, DATE_EVENT_PACKS } from "@/config/pricing";
import { subscriptionService } from "@/services/subscriptionService";
import { router } from "expo-router";

interface PricingCardProps {
  tier: any;
  isCurrentPlan: boolean;
  onSelect: () => void;
  isPopular?: boolean;
}

const PricingCard: React.FC<PricingCardProps> = ({
  tier,
  isCurrentPlan,
  onSelect,
  isPopular,
}) => {
  const [selectedDuration, setSelectedDuration] = useState<
    "monthly" | "threeMonths" | "sixMonths" | "yearly"
  >("monthly");

  const getPrice = () => {
    switch (selectedDuration) {
      case "monthly":
        return tier.pricing.monthly || 0;
      case "threeMonths":
        return tier.pricing.threeMonths || 0;
      case "sixMonths":
        return tier.pricing.sixMonths || 0;
      case "yearly":
        return tier.pricing.yearly || 0;
      default:
        return tier.pricing.monthly || 0;
    }
  };

  const getPricePerMonth = () => {
    switch (selectedDuration) {
      case "monthly":
        return tier.pricing.monthly || 0;
      case "threeMonths":
        return (tier.pricing.threeMonths || 0) / 3;
      case "sixMonths":
        return (tier.pricing.sixMonths || 0) / 6;
      case "yearly":
        return (tier.pricing.yearly || 0) / 12;
      default:
        return tier.pricing.monthly || 0;
    }
  };

  const getSavings = () => {
    if (!tier.pricing.monthly || selectedDuration === "monthly") return 0;
    const monthlyTotal = tier.pricing.monthly * getDurationMonths();
    const actualPrice = getPrice();
    return Math.round(((monthlyTotal - actualPrice) / monthlyTotal) * 100);
  };

  const getDurationMonths = () => {
    switch (selectedDuration) {
      case "threeMonths":
        return 3;
      case "sixMonths":
        return 6;
      case "yearly":
        return 12;
      default:
        return 1;
    }
  };

  const gradientColors = {
    free: ["#6B7280", "#4B5563"],
    plus: ["#3B82F6", "#2563EB"],
    gold: ["#F59E0B", "#D97706"],
    premium: ["#8B5CF6", "#7C3AED"],
  };

  return (
    <View className="mb-6 mx-4">
      {isPopular && (
        <View className="bg-red-500 rounded-t-xl py-2">
          <Text className="text-white text-center font-bold">MOST POPULAR</Text>
        </View>
      )}

      <LinearGradient
        colors={gradientColors[tier.id] || gradientColors.free}
        className={`${isPopular ? "rounded-b-xl" : "rounded-xl"} p-6`}
      >
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="text-white text-2xl font-bold">{tier.name}</Text>
            <Text className="text-white/80 text-sm mt-1">
              {tier.description}
            </Text>
          </View>
          {isCurrentPlan && (
            <View className="bg-white/20 px-3 py-1 rounded-full">
              <Text className="text-white text-xs font-semibold">CURRENT</Text>
            </View>
          )}
        </View>

        {tier.id !== "free" && (
          <>
            <View className="mb-4">
              <View className="flex-row flex-wrap gap-2">
                {["monthly", "threeMonths", "sixMonths", "yearly"].map(
                  (duration) => {
                    if (!tier.pricing[duration]) return null;
                    return (
                      <TouchableOpacity
                        key={duration}
                        onPress={() => setSelectedDuration(duration as any)}
                        className={`px-3 py-2 rounded-lg ${
                          selectedDuration === duration
                            ? "bg-white/30"
                            : "bg-white/10"
                        }`}
                      >
                        <Text className="text-white text-xs font-semibold">
                          {duration === "monthly"
                            ? "1 Month"
                            : duration === "threeMonths"
                              ? "3 Months"
                              : duration === "sixMonths"
                                ? "6 Months"
                                : "12 Months"}
                        </Text>
                      </TouchableOpacity>
                    );
                  },
                )}
              </View>
            </View>

            <View className="mb-4">
              <View className="flex-row items-baseline">
                <Text className="text-white text-3xl font-bold">
                  ${getPricePerMonth().toFixed(2)}
                </Text>
                <Text className="text-white/80 text-sm ml-1">/month</Text>
              </View>
              {selectedDuration !== "monthly" && (
                <View className="flex-row items-center mt-1">
                  <Text className="text-white/80 text-sm">
                    Total: ${getPrice().toFixed(2)}
                  </Text>
                  {getSavings() > 0 && (
                    <View className="bg-green-500 ml-2 px-2 py-1 rounded">
                      <Text className="text-white text-xs font-bold">
                        SAVE {getSavings()}%
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          </>
        )}

        <View className="mb-4">
          <Text className="text-white font-semibold mb-2">Features:</Text>
          {tier.features.slice(0, 6).map((feature: string, index: number) => (
            <View key={index} className="flex-row items-center mb-2">
              <Ionicons name="checkmark-circle" size={16} color="white" />
              <Text className="text-white/90 text-sm ml-2">{feature}</Text>
            </View>
          ))}
        </View>

        {tier.limitations && (
          <View className="mb-4 bg-white/10 rounded-lg p-3">
            <Text className="text-white font-semibold mb-2">Limits:</Text>
            {tier.limitations.dailyLikes && (
              <Text className="text-white/80 text-xs">
                • {tier.limitations.dailyLikes} likes/day
              </Text>
            )}
            {tier.limitations.dailyDatePublish && (
              <Text className="text-white/80 text-xs">
                • Create {tier.limitations.dailyDatePublish} events/day
              </Text>
            )}
            {tier.limitations.dailyDateJoin && (
              <Text className="text-white/80 text-xs">
                • Join {tier.limitations.dailyDateJoin} events/day
              </Text>
            )}
            {tier.limitations.monthlyDatePublish && (
              <Text className="text-white/80 text-xs">
                • Create {tier.limitations.monthlyDatePublish} events/month
              </Text>
            )}
            {tier.limitations.monthlyDateJoin && (
              <Text className="text-white/80 text-xs">
                • Join {tier.limitations.monthlyDateJoin} events/month
              </Text>
            )}
          </View>
        )}

        <TouchableOpacity
          onPress={onSelect}
          className={`py-3 rounded-lg ${
            isCurrentPlan ? "bg-white/20" : "bg-white"
          }`}
        >
          <Text
            className={`text-center font-bold ${
              isCurrentPlan ? "text-white" : "text-gray-900"
            }`}
          >
            {isCurrentPlan
              ? "Current Plan"
              : tier.id === "free"
                ? "Downgrade"
                : "Choose Plan"}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
};

export default function PricingScreen() {
  const [loading, setLoading] = useState(true);
  const [currentTier, setCurrentTier] = useState<string>("free");
  const [selectedTab, setSelectedTab] = useState<"subscriptions" | "addons">(
    "subscriptions",
  );
  const [products, setProducts] = useState<RNIap.Product[]>([]);
  const [purchaseLoading, setPurchaseLoading] = useState(false);

  useEffect(() => {
    // Check if we're in a supported environment for IAP
    const isExpoGo = Constants.appOwnership === "expo";
    const isSimulator = Device.isDevice === false;

    if (isExpoGo || isSimulator) {
      console.log(
        "IAP not available in Expo Go or simulator - showing demo mode",
      );
      setLoading(false);
      // Set demo mode flag if needed
      return;
    }

    initializeIAP();
    return () => {
      RNIap.endConnection().catch(() => {
        // Ignore connection end errors
      });
    };
  }, []);

  const initializeIAP = async () => {
    try {
      setLoading(true);

      // Check if IAP is available
      const isExpoGo = Constants.appOwnership === "expo";
      const isSimulator = Device.isDevice === false;

      if (isExpoGo || isSimulator) {
        console.warn("IAP is not available in Expo Go or simulator");
        // Set a flag to show demo pricing
        setCurrentTier("free");
        return;
      }

      // Initialize IAP connection
      const result = await RNIap.initConnection();
      console.log("IAP connection initialized:", result);

      // Load current subscription status
      const tier = subscriptionService.getCurrentTier();
      setCurrentTier(tier);

      // Get all product IDs
      const productIds: string[] = [];
      Object.values(SUBSCRIPTION_TIERS).forEach((tier) => {
        if (tier.productIds) {
          const ids =
            Platform.OS === "ios"
              ? tier.productIds.ios
              : tier.productIds.android;
          Object.values(ids).forEach((id) => {
            if (id) productIds.push(id as string);
          });
        }
      });

      // Load products from store
      if (productIds.length > 0) {
        const availableProducts = await RNIap.getSubscriptions({
          skus: productIds,
        });
        setProducts(availableProducts);
        console.log("Available products:", availableProducts);
      }

      // Check for pending purchases
      await RNIap.getAvailablePurchases();
    } catch (error: any) {
      console.error("Error initializing IAP:", error);

      // Only show alert for real errors, not environment limitations
      if (error.code !== "E_IAP_NOT_AVAILABLE") {
        Alert.alert(
          "Error",
          "Failed to load subscription options. Please try again later.",
        );
      } else {
        console.log("IAP not available - running in demo mode");
        setCurrentTier("free");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (
    tierId: string,
    duration: string = "monthly",
  ) => {
    if (tierId === currentTier) {
      return;
    }

    if (tierId === "free") {
      Alert.alert(
        "Downgrade to Free",
        "Are you sure you want to downgrade to the free plan? You will lose access to premium features.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Downgrade",
            style: "destructive",
            onPress: () => handleDowngrade(),
          },
        ],
      );
    } else {
      await processPurchase(tierId, duration);
    }
  };

  const handleDowngrade = async () => {
    try {
      setPurchaseLoading(true);
      // Cancel current subscription
      // This would typically be handled on the backend
      await subscriptionService.updateSubscription(
        "free",
        "",
        Platform.OS as any,
        undefined,
      );

      Alert.alert(
        "Success",
        "Your subscription has been downgraded to the free plan.",
      );
      setCurrentTier("free");
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to downgrade subscription. Please try again.",
      );
    } finally {
      setPurchaseLoading(false);
    }
  };

  const processPurchase = async (tierId: string, duration: string) => {
    try {
      setPurchaseLoading(true);

      // Check if we're in demo mode (Expo Go or simulator)
      const isExpoGo = Constants.appOwnership === "expo";
      const isSimulator = Device.isDevice === false;

      if (isExpoGo || isSimulator) {
        // Demo mode - just show success message
        Alert.alert(
          "Demo Mode",
          `In a production build, this would purchase the ${tierId} plan (${duration}). IAP is not available in Expo Go or simulators.`,
          [
            {
              text: "OK",
              onPress: () => {
                // Optionally update the UI to show the selected tier
                setCurrentTier(tierId);
              },
            },
          ],
        );
        setPurchaseLoading(false);
        return;
      }

      // Get the product ID for the selected tier and duration
      const tier = SUBSCRIPTION_TIERS[tierId.toUpperCase()];
      if (!tier) {
        throw new Error("Invalid tier selected");
      }

      const productId =
        Platform.OS === "ios"
          ? tier.productIds.ios[duration]
          : tier.productIds.android[duration];

      if (!productId) {
        throw new Error("Product not available");
      }

      // Request subscription purchase
      const purchase = await RNIap.requestSubscription({
        sku: productId,
        ...(Platform.OS === "android" && {
          subscriptionOffers: [
            {
              sku: productId,
              offerToken: "",
            },
          ],
        }),
      });

      console.log("Purchase successful:", purchase);

      // Validate receipt with backend
      const validation = await validateReceipt(purchase);

      if (validation.success) {
        // Update subscription in our service
        const expiresAt = new Date();
        switch (duration) {
          case "monthly":
            expiresAt.setMonth(expiresAt.getMonth() + 1);
            break;
          case "threeMonths":
            expiresAt.setMonth(expiresAt.getMonth() + 3);
            break;
          case "sixMonths":
            expiresAt.setMonth(expiresAt.getMonth() + 6);
            break;
          case "yearly":
            expiresAt.setFullYear(expiresAt.getFullYear() + 1);
            break;
        }

        await subscriptionService.updateSubscription(
          tierId as any,
          productId,
          Platform.OS as any,
          expiresAt,
        );

        // Finish transaction
        await RNIap.finishTransaction({
          purchase,
          isConsumable: false,
        });

        Alert.alert(
          "Success!",
          "Your subscription has been activated. Enjoy your premium features!",
        );
        setCurrentTier(tierId);
      } else {
        throw new Error("Receipt validation failed");
      }
    } catch (error) {
      console.error("Purchase error:", error);
      const errorObj = error as any;
      if (errorObj.code === "E_USER_CANCELLED") {
        // User cancelled, no need to show error
      } else {
        Alert.alert(
          "Purchase Failed",
          error.message || "Something went wrong. Please try again.",
        );
      }
    } finally {
      setPurchaseLoading(false);
    }
  };

  const validateReceipt = async (purchase: any) => {
    try {
      // This should call your backend API to validate the receipt
      // For now, returning success for demonstration
      console.log("Validating receipt:", purchase);

      // TODO: Implement actual backend validation
      // const response = await fetch('https://api.loverspot.com/validate-receipt', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     receipt: purchase.transactionReceipt,
      //     platform: Platform.OS,
      //   }),
      // });
      // return response.json();

      return { success: true };
    } catch (error) {
      console.error("Receipt validation error:", error);
      return { success: false };
    }
  };

  const restorePurchases = async () => {
    try {
      setPurchaseLoading(true);

      // Check if we're in demo mode (Expo Go or simulator)
      const isExpoGo = Constants.appOwnership === "expo";
      const isSimulator = Device.isDevice === false;

      if (isExpoGo || isSimulator) {
        // Demo mode - just show info message
        Alert.alert(
          "Demo Mode",
          "In a production build, this would restore your previous purchases. IAP is not available in Expo Go or simulators.",
        );
        setPurchaseLoading(false);
        return;
      }
      const purchases = await RNIap.getAvailablePurchases();

      if (purchases && purchases.length > 0) {
        // Process restored purchases
        const latestPurchase = purchases[purchases.length - 1];

        // Validate and update subscription
        const validation = await validateReceipt(latestPurchase);
        if (validation.success) {
          Alert.alert("Success", "Your purchases have been restored!");
        }
      } else {
        Alert.alert("No Purchases", "No previous purchases found to restore.");
      }
    } catch (error) {
      console.error("Restore error:", error);
      Alert.alert("Error", "Failed to restore purchases. Please try again.");
    } finally {
      setPurchaseLoading(false);
    }
  };

  const handlePurchaseAddon = async (addonId: string) => {
    try {
      setPurchaseLoading(true);

      // Check if we're in demo mode (Expo Go or simulator)
      const isExpoGo = Constants.appOwnership === "expo";
      const isSimulator = Device.isDevice === false;

      if (isExpoGo || isSimulator) {
        // Find the addon for display purposes
        const boost = BOOSTS.find((b) => b.id === addonId);
        const datePack = DATE_EVENT_PACKS.find((d) => d.id === addonId);
        const addon = boost || datePack;

        // Demo mode - just show info message
        Alert.alert(
          "Demo Mode",
          `In a production build, this would purchase ${addon?.name || "this addon"}. IAP is not available in Expo Go or simulators.`,
        );
        setPurchaseLoading(false);
        return;
      }

      // Find the addon product
      const boost = BOOSTS.find((b) => b.id === addonId);
      const datePack = DATE_EVENT_PACKS.find((d) => d.id === addonId);
      const addon = boost || datePack;

      if (!addon) {
        throw new Error("Addon not found");
      }

      const productId =
        Platform.OS === "ios" ? addon.productIds.ios : addon.productIds.android;

      // Request consumable purchase
      const purchase = await RNIap.requestPurchase({
        sku: productId,
        andDangerouslyFinishTransactionAutomaticallyIOS: false,
      });

      // Validate and consume
      const validation = await validateReceipt(purchase);

      if (validation.success) {
        // Finish transaction
        await RNIap.finishTransaction({
          purchase,
          isConsumable: true,
        });

        Alert.alert(
          "Success!",
          `Your ${addon.name} has been added to your account!`,
        );
      }
    } catch (error) {
      console.error("Addon purchase error:", error);
      const errorObj = error as any;
      if (errorObj.code !== "E_USER_CANCELLED") {
        Alert.alert(
          "Purchase Failed",
          error.message || "Something went wrong. Please try again.",
        );
      }
    } finally {
      setPurchaseLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text className="mt-4 text-gray-600">
          Loading subscription options...
        </Text>
      </View>
    );
  }

  if (purchaseLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text className="mt-4 text-gray-600">Processing your purchase...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row justify-between items-center px-4 py-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="#000" />
        </TouchableOpacity>
        <Text className="text-xl font-bold">Pricing</Text>
        <TouchableOpacity onPress={restorePurchases}>
          <Text className="text-sm text-blue-600">Restore</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-row bg-gray-100 mx-4 mt-4 rounded-lg p-1">
        <TouchableOpacity
          onPress={() => setSelectedTab("subscriptions")}
          className={`flex-1 py-2 rounded-lg ${
            selectedTab === "subscriptions" ? "bg-white" : ""
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              selectedTab === "subscriptions" ? "text-black" : "text-gray-500"
            }`}
          >
            Subscriptions
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSelectedTab("addons")}
          className={`flex-1 py-2 rounded-lg ${
            selectedTab === "addons" ? "bg-white" : ""
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              selectedTab === "addons" ? "text-black" : "text-gray-500"
            }`}
          >
            Add-ons
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 mt-4">
        {selectedTab === "subscriptions" ? (
          <>
            <PricingCard
              tier={SUBSCRIPTION_TIERS.FREE}
              isCurrentPlan={currentTier === "free"}
              onSelect={() => handleSelectPlan("free")}
            />
            <PricingCard
              tier={SUBSCRIPTION_TIERS.PLUS}
              isCurrentPlan={currentTier === "plus"}
              onSelect={() => handleSelectPlan("plus", "monthly")}
            />
            <PricingCard
              tier={SUBSCRIPTION_TIERS.GOLD}
              isCurrentPlan={currentTier === "gold"}
              onSelect={() => handleSelectPlan("gold", "monthly")}
              isPopular
            />
            <PricingCard
              tier={SUBSCRIPTION_TIERS.PREMIUM}
              isCurrentPlan={currentTier === "premium"}
              onSelect={() => handleSelectPlan("premium", "monthly")}
            />
          </>
        ) : (
          <View className="px-4">
            <Text className="text-lg font-bold mb-4">Boosts</Text>
            {BOOSTS.map((boost) => (
              <TouchableOpacity
                key={boost.id}
                onPress={() => handlePurchaseAddon(boost.id)}
                className="bg-gray-100 rounded-lg p-4 mb-3"
              >
                <View className="flex-row justify-between items-center">
                  <View>
                    <Text className="font-semibold">{boost.name}</Text>
                    <Text className="text-sm text-gray-600">
                      {boost.description}
                    </Text>
                  </View>
                  <Text className="font-bold text-lg">${boost.price}</Text>
                </View>
              </TouchableOpacity>
            ))}

            <Text className="text-lg font-bold mb-4 mt-6">
              Date Event Packs
            </Text>
            {DATE_EVENT_PACKS.map((pack) => (
              <TouchableOpacity
                key={pack.id}
                onPress={() => handlePurchaseAddon(pack.id)}
                className="bg-gray-100 rounded-lg p-4 mb-3"
              >
                <View className="flex-row justify-between items-center">
                  <View>
                    <Text className="font-semibold">{pack.name}</Text>
                    <Text className="text-sm text-gray-600">
                      {pack.description}
                    </Text>
                  </View>
                  <Text className="font-bold text-lg">${pack.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
