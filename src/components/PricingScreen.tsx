import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Platform,
  Dimensions,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as RNIap from "react-native-iap";
import { SUBSCRIPTION_TIERS } from "@/config/pricing";
import { subscriptionService } from "@/services/subscriptionService";
import { router } from "expo-router";
import * as Device from "expo-device";
import { useSubscription } from "@/hooks/useSubscription";

const { width: screenWidth } = Dimensions.get("window");

type Duration = "monthly" | "sixMonths" | "yearly";
type TierType = "plus" | "gold" | "premium";

interface PlanCardProps {
  tier: TierType;
  tierData: any;
  duration: Duration;
  isSelected: boolean;
  isMostPopular?: boolean;
  onSelect: () => void;
  currentUserTier: string;
}

const PlanCard: React.FC<PlanCardProps> = ({
  tier,
  tierData,
  duration,
  isSelected,
  isMostPopular,
  onSelect,
  currentUserTier,
}) => {
  const getPrice = () => {
    switch (duration) {
      case "monthly":
        return tierData.pricing.monthly || 0;
      case "sixMonths":
        return tierData.pricing.sixMonths || 0;
      case "yearly":
        return tierData.pricing.yearly || 0;
    }
  };

  const getPricePerMonth = () => {
    switch (duration) {
      case "monthly":
        return tierData.pricing.monthly || 0;
      case "sixMonths":
        return (tierData.pricing.sixMonths || 0) / 6;
      case "yearly":
        return (tierData.pricing.yearly || 0) / 12;
    }
  };

  const getSavings = () => {
    if (!tierData.pricing.monthly || duration === "monthly") return 0;
    const monthlyPrice = tierData.pricing.monthly;
    const currentPricePerMonth = getPricePerMonth();
    return Math.round(
      ((monthlyPrice - currentPricePerMonth) / monthlyPrice) * 100,
    );
  };

  const gradients: Record<TierType, readonly [string, string]> = {
    plus: ["#60A5FA", "#3B82F6"],
    gold: ["#FCD34D", "#F59E0B"],
    premium: ["#C084FC", "#9333EA"],
  };

  const savings = getSavings();

  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.9}
      style={[styles.planCard, isSelected && styles.planCardSelected]}
    >
      {isMostPopular && (
        <View style={styles.popularBadge}>
          <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
        </View>
      )}

      {savings > 0 && (
        <View style={styles.savingsBadge}>
          <Text style={styles.savingsBadgeText}>Save {savings}%</Text>
        </View>
      )}

      <LinearGradient
        colors={gradients[tier]}
        style={styles.planGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons
          name={
            tier === "plus" ? "rocket" : tier === "gold" ? "star" : "diamond"
          }
          size={18}
          color="white"
        />
      </LinearGradient>

      <Text style={styles.planName}>{tierData.name}</Text>

      <View style={styles.priceContainer}>
        <Text style={styles.currencySymbol}>$</Text>
        <Text style={styles.priceAmount}>{getPricePerMonth().toFixed(2)}</Text>
        <Text style={styles.priceUnit}>/mo</Text>
      </View>

      {duration !== "monthly" && (
        <Text style={styles.totalPrice}>${getPrice().toFixed(2)} total</Text>
      )}

      <View style={styles.planFeatures}>
        {tier === "plus" && (
          <>
            <FeatureRow text="Unlimited Swipes" />
            <FeatureRow text="3 Date Events/Day" />
            <FeatureRow text="Rewind Last Swipe" />
            <FeatureRow text="1 Boost/Month" />
          </>
        )}
        {tier === "gold" && (
          <>
            <FeatureRow text="Everything in Plus" highlight />
            <FeatureRow text="See Who Likes You" highlight />
            <FeatureRow text="5 Date Events/Day" />
            <FeatureRow text="Priority Likes" />
          </>
        )}
        {tier === "premium" && (
          <>
            <FeatureRow text="Everything in Gold" highlight />
            <FeatureRow text="Message Before Match" highlight />
            <FeatureRow text="10 Date Events/Day" />
            <FeatureRow text="3 Boosts/Month" />
          </>
        )}
      </View>

      {isSelected && (
        <View style={styles.selectedIndicator}>
          <Ionicons name="checkmark-circle" size={18} color="#10B981" />
        </View>
      )}
    </TouchableOpacity>
  );
};

const FeatureRow: React.FC<{ text: string; highlight?: boolean }> = ({
  text,
  highlight,
}) => (
  <View style={styles.featureRow}>
    <Ionicons
      name="checkmark"
      size={12}
      color={highlight ? "#8B5CF6" : "#10B981"}
    />
    <Text
      style={[styles.featureText, highlight && styles.featureTextHighlight]}
    >
      {text}
    </Text>
  </View>
);

export default function PricingScreen() {
  const [loading, setLoading] = useState(false);
  const [currentUserTier, setCurrentUserTier] = useState<string>("free");
  const [selectedPlan, setSelectedPlan] = useState<TierType>("gold");
  const [selectedDuration, setSelectedDuration] =
    useState<Duration>("sixMonths");
  const [products, setProducts] = useState<RNIap.Product[]>([]);

  // Get current subscription info from hook
  const { currentTier, tierName, expiresAt } = useSubscription();

  useEffect(() => {
    loadCurrentSubscription();
    initializeIAP();
  }, []);

  const loadCurrentSubscription = async () => {
    try {
      const info = subscriptionService.getSubscriptionInfo();
      setCurrentUserTier(info.tier);
    } catch (error) {
      console.error("Error loading subscription:", error);
    }
  };

  const initializeIAP = async () => {
    if (!Device.isDevice) {
      console.log("IAP not available in simulator");
      return;
    }

    try {
      await RNIap.initConnection();

      const productIds = [
        ...Object.values(SUBSCRIPTION_TIERS).flatMap((tier) =>
          Platform.OS === "ios"
            ? Object.values(tier.productIds.ios)
            : Object.values(tier.productIds.android),
        ),
      ].filter(Boolean) as string[];

      const availableProducts = await RNIap.getProducts({ skus: productIds });
      setProducts(availableProducts);
    } catch (error) {
      console.error("Error initializing IAP:", error);
    }
  };

  const handleSubscribe = async () => {
    if (currentUserTier === selectedPlan) {
      Alert.alert("Already Subscribed", "You already have this plan active.");
      return;
    }

    setLoading(true);

    try {
      const tierData = SUBSCRIPTION_TIERS[selectedPlan.toUpperCase()];
      const productId =
        Platform.OS === "ios"
          ? tierData.productIds.ios[selectedDuration]
          : tierData.productIds.android[selectedDuration];

      if (!productId) {
        throw new Error("Product not available");
      }

      // In production, implement actual IAP purchase flow
      if (Device.isDevice && products.length > 0) {
        await RNIap.requestPurchase({ sku: productId });

        // Verify purchase with backend
        await subscriptionService.updateSubscription(
          selectedPlan as any,
          productId,
          Platform.OS as any,
          new Date(
            Date.now() +
              getDurationDays(selectedDuration) * 24 * 60 * 60 * 1000,
          ),
        );

        Alert.alert(
          "Success! 🎉",
          `Welcome to LoverSpot ${tierData.name}! Your premium features are now active.`,
          [{ text: "OK", onPress: () => router.back() }],
        );
      } else {
        // Dev mode or simulator
        Alert.alert("Dev Mode", "Purchase simulation successful", [
          { text: "OK", onPress: () => router.back() },
        ]);
      }
    } catch (error: any) {
      console.error("Purchase error:", error);
      Alert.alert(
        "Purchase Failed",
        error.message || "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const getDurationDays = (duration: Duration): number => {
    switch (duration) {
      case "monthly":
        return 30;
      case "sixMonths":
        return 180;
      case "yearly":
        return 365;
    }
  };

  const DurationSelector = () => (
    <View style={styles.durationContainer}>
      {[
        { key: "monthly" as Duration, label: "Monthly", save: null },
        { key: "sixMonths" as Duration, label: "6 Months", save: "Save 40%" },
        { key: "yearly" as Duration, label: "12 Months", save: "Save 60%" },
      ].map((item) => (
        <TouchableOpacity
          key={item.key}
          onPress={() => setSelectedDuration(item.key)}
          style={[
            styles.durationButton,
            selectedDuration === item.key && styles.durationButtonActive,
          ]}
        >
          <Text
            style={[
              styles.durationText,
              selectedDuration === item.key && styles.durationTextActive,
            ]}
          >
            {item.label}
          </Text>
          {item.save && selectedDuration === item.key && (
            <Text style={styles.durationSave}>{item.save}</Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeButton}
        >
          <Ionicons name="close" size={28} color="#000" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Upgrade Your Experience</Text>
          <Text style={styles.headerSubtitle}>
            Get more matches and premium features
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Debug Info - Remove this after testing */}
        <View
          style={{
            padding: 20,
            backgroundColor: "#f0f0f0",
            margin: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ fontWeight: "bold", marginBottom: 5 }}>
            Debug Info:
          </Text>
          <Text>Current Tier: {currentTier || "null"}</Text>
          <Text>Tier Name: {tierName || "null"}</Text>
          <Text>
            Expires At:{" "}
            {expiresAt ? new Date(expiresAt).toLocaleDateString() : "null"}
          </Text>
          <Text>Current User Tier (local): {currentUserTier}</Text>
        </View>

        {/* Current Subscription Status */}
        {currentTier !== "free" && (
          <View style={styles.currentPlanCard}>
            <LinearGradient
              colors={
                currentTier === "premium"
                  ? ["#C084FC", "#9333EA"]
                  : currentTier === "gold"
                    ? ["#FCD34D", "#F59E0B"]
                    : ["#60A5FA", "#3B82F6"]
              }
              style={styles.currentPlanGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View style={styles.currentPlanContent}>
                <View style={styles.currentPlanHeader}>
                  <Ionicons name="checkmark-circle" size={24} color="#FFF" />
                  <Text style={styles.currentPlanTitle}>Your Current Plan</Text>
                </View>
                <Text style={styles.currentPlanName}>{tierName}</Text>
                {expiresAt && (
                  <Text style={styles.currentPlanExpiry}>
                    Valid until {new Date(expiresAt).toLocaleDateString()}
                  </Text>
                )}
                <View style={styles.currentPlanFeatures}>
                  {currentTier === "premium" && (
                    <>
                      <Text style={styles.currentPlanFeature}>
                        • 10 Direct Date Requests/day
                      </Text>
                      <Text style={styles.currentPlanFeature}>
                        • Unlimited Swipes
                      </Text>
                      <Text style={styles.currentPlanFeature}>
                        • All Premium Features
                      </Text>
                    </>
                  )}
                  {currentTier === "gold" && (
                    <>
                      <Text style={styles.currentPlanFeature}>
                        • 6 Direct Date Requests/day
                      </Text>
                      <Text style={styles.currentPlanFeature}>
                        • Unlimited Swipes
                      </Text>
                      <Text style={styles.currentPlanFeature}>
                        • See Who Likes You
                      </Text>
                    </>
                  )}
                  {currentTier === "plus" && (
                    <>
                      <Text style={styles.currentPlanFeature}>
                        • 2 Direct Date Requests/day
                      </Text>
                      <Text style={styles.currentPlanFeature}>
                        • Unlimited Swipes
                      </Text>
                      <Text style={styles.currentPlanFeature}>
                        • Rewind & Passport
                      </Text>
                    </>
                  )}
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        <DurationSelector />

        <View style={styles.plansContainer}>
          <ScrollView
            horizontal
            pagingEnabled={false}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.plansScroll}
            snapToAlignment="center"
            snapToInterval={screenWidth * 0.65 + 12}
            decelerationRate="fast"
          >
            <PlanCard
              tier="plus"
              tierData={SUBSCRIPTION_TIERS.PLUS}
              duration={selectedDuration}
              isSelected={selectedPlan === "plus"}
              onSelect={() => setSelectedPlan("plus")}
              currentUserTier={currentUserTier}
            />
            <PlanCard
              tier="gold"
              tierData={SUBSCRIPTION_TIERS.GOLD}
              duration={selectedDuration}
              isSelected={selectedPlan === "gold"}
              isMostPopular
              onSelect={() => setSelectedPlan("gold")}
              currentUserTier={currentUserTier}
            />
            <PlanCard
              tier="premium"
              tierData={SUBSCRIPTION_TIERS.PREMIUM}
              duration={selectedDuration}
              isSelected={selectedPlan === "premium"}
              onSelect={() => setSelectedPlan("premium")}
              currentUserTier={currentUserTier}
            />
          </ScrollView>
        </View>

        <View style={styles.benefitsSection}>
          <Text style={styles.benefitsTitle}>Why Upgrade?</Text>
          <View style={styles.benefitsList}>
            <BenefitItem
              icon="infinite"
              title="Unlimited Swipes"
              description="No daily limits on likes"
            />
            <BenefitItem
              icon="eye"
              title="See Who Likes You"
              description="Match instantly with people who like you"
            />
            <BenefitItem
              icon="calendar"
              title="More Date Events"
              description="Create and join more dates"
            />
            <BenefitItem
              icon="rocket"
              title="Boost Your Profile"
              description="Be seen by more people"
            />
          </View>
        </View>

        <View style={styles.trustSection}>
          <View style={styles.trustItem}>
            <Ionicons name="shield-checkmark" size={20} color="#10B981" />
            <Text style={styles.trustText}>Secure Payment</Text>
          </View>
          <View style={styles.trustItem}>
            <Ionicons name="refresh" size={20} color="#10B981" />
            <Text style={styles.trustText}>Cancel Anytime</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={handleSubscribe}
          disabled={loading}
          style={styles.subscribeButton}
        >
          <LinearGradient
            colors={
              selectedPlan === "plus"
                ? ["#60A5FA", "#3B82F6"]
                : selectedPlan === "gold"
                  ? ["#FCD34D", "#F59E0B"]
                  : ["#C084FC", "#9333EA"]
            }
            style={styles.subscribeGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Text style={styles.subscribeText}>
                  Continue with{" "}
                  {SUBSCRIPTION_TIERS[selectedPlan.toUpperCase()].name}
                </Text>
                <Text style={styles.subscribePrice}>
                  $
                  {(() => {
                    const tier = SUBSCRIPTION_TIERS[selectedPlan.toUpperCase()];
                    const price =
                      selectedDuration === "monthly"
                        ? tier.pricing.monthly
                        : selectedDuration === "sixMonths"
                          ? tier.pricing.sixMonths
                          : tier.pricing.yearly;
                    return price?.toFixed(2);
                  })()}
                </Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.footerDisclaimer}>
          Recurring billing. Cancel anytime in settings.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const BenefitItem: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
  <View style={styles.benefitItem}>
    <View style={styles.benefitIcon}>
      <Ionicons name={icon} size={20} color="#8B5CF6" />
    </View>
    <View style={styles.benefitContent}>
      <Text style={styles.benefitTitle}>{title}</Text>
      <Text style={styles.benefitDescription}>{description}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  currentPlanCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  currentPlanGradient: {
    padding: 20,
  },
  currentPlanContent: {
    alignItems: "flex-start",
  },
  currentPlanHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  currentPlanTitle: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
    opacity: 0.9,
  },
  currentPlanName: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  currentPlanExpiry: {
    color: "#FFF",
    fontSize: 12,
    opacity: 0.8,
    marginBottom: 12,
  },
  currentPlanFeatures: {
    marginTop: 8,
  },
  currentPlanFeature: {
    color: "#FFF",
    fontSize: 13,
    marginBottom: 4,
    opacity: 0.95,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  closeButton: {
    alignSelf: "flex-start",
    padding: 8,
    marginLeft: -8,
  },
  headerContent: {
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  scrollContent: {
    paddingBottom: 120,
  },
  durationContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 4,
  },
  durationButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  durationButtonActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  durationText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  durationTextActive: {
    color: "#111827",
  },
  durationSave: {
    fontSize: 11,
    color: "#10B981",
    marginTop: 2,
    fontWeight: "600",
  },
  plansContainer: {
    height: 335,
    marginBottom: 32,
    paddingVertical: 15,
  },
  plansScroll: {
    paddingHorizontal: 20,
    gap: 12,
    alignItems: "center",
  },
  planCard: {
    width: screenWidth * 0.65,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    marginHorizontal: 6,
    position: "relative",
  },
  planCardSelected: {
    borderColor: "#8B5CF6",
    borderWidth: 2,
  },
  planCardPopular: {
    // Removed scale transform to prevent card from being cut off
  },
  popularBadge: {
    position: "absolute",
    top: -12,
    left: "30%",
    right: "30%",
    backgroundColor: "#EF4444",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 1,
    alignItems: "center",
  },
  popularBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  savingsBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#10B981",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  savingsBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  planGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  planName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 4,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "600",
    color: "#111827",
  },
  priceAmount: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
  },
  priceUnit: {
    fontSize: 16,
    color: "#6B7280",
    marginLeft: 4,
  },
  totalPrice: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 14,
  },
  planFeatures: {
    gap: 8,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  featureText: {
    fontSize: 12,
    color: "#374151",
    flex: 1,
  },
  featureTextHighlight: {
    fontWeight: "600",
    color: "#111827",
    fontSize: 12,
  },
  selectedIndicator: {
    position: "absolute",
    top: 12,
    right: 12,
  },
  benefitsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F3E8FF",
    justifyContent: "center",
    alignItems: "center",
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  benefitDescription: {
    fontSize: 13,
    color: "#6B7280",
  },
  trustSection: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 32,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  trustText: {
    fontSize: 14,
    color: "#6B7280",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  subscribeButton: {
    marginBottom: 8,
  },
  subscribeGradient: {
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  subscribeText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  subscribePrice: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  footerDisclaimer: {
    textAlign: "center",
    fontSize: 12,
    color: "#9CA3AF",
  },
});
