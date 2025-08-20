import {
  useLikeProfile,
  useProfiles,
  useReviewProfiles,
  useSkipProfile,
} from "@/api/profiles";
import { Empty } from "@/components/empty";
import { Fab } from "@/components/fab";
import { Loader } from "@/components/loader";
import { ProfileView } from "@/components/profile-view";
import TopBar from "@/components/TopBar";
import DirectDateRequest from "@/components/DirectDateRequest";
import { useRefreshOnFocus } from "@/hooks/refetch";
import { useSubscription } from "@/hooks/useSubscription";
import { transformPublicProfile } from "@/utils/profile";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, View, TouchableOpacity, Text } from "react-native";
import { subscriptionService } from "@/services/subscriptionService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/store/auth";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  runOnJS,
} from "react-native-reanimated";

export default function Page() {
  const { data, isFetching, error, refetch } = useProfiles();
  useRefreshOnFocus(refetch);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showDateRequest, setShowDateRequest] = useState(false);
  const { mutate: skip, isPending: skipPending } = useSkipProfile();
  const { mutate: review, isPending: reviewPending } = useReviewProfiles();
  const { mutate: like, isPending: likePending } = useLikeProfile();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  // Use subscription hook for swipe limits
  const {
    performSwipe,
    remainingSwipes,
    showUpgradePrompt,
    currentTier,
    refreshSubscription,
    canSendDirectDateRequest,
    sendDirectDateRequest,
  } = useSubscription();
  const [refreshing, setRefreshing] = useState(false);
  const [dbTier, setDbTier] = useState<string | null>(null);

  const handleForceRefresh = async () => {
    setRefreshing(true);
    try {
      await subscriptionService.forceRefresh();
      await refreshSubscription();
      Alert.alert("Success", "Subscription refreshed from database");
    } catch (error) {
      Alert.alert("Error", "Failed to refresh subscription");
    } finally {
      setRefreshing(false);
    }
  };

  const handleClearCache = async () => {
    setRefreshing(true);
    try {
      // Clear all subscription-related cache
      await AsyncStorage.multiRemove([
        "@subscription_status",
        "@usage_tracking",
        "@last_reset_date",
      ]);
      console.log("[ClearCache] Cleared all subscription cache");

      // Force reload from database
      await subscriptionService.forceRefresh();
      await refreshSubscription();

      // Reload the page
      Alert.alert(
        "Cache Cleared",
        "Subscription cache cleared. Your Premium status should now be active.",
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("[ClearCache] Error:", error);
      Alert.alert("Error", "Failed to clear cache");
    } finally {
      setRefreshing(false);
    }
  };

  const handleFixAuth = async () => {
    try {
      Alert.alert(
        "Authentication Issue",
        "Your session has expired. You need to log in again.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Logout & Fix",
            onPress: async () => {
              // Clear all auth data
              await supabase.auth.signOut();
              await AsyncStorage.clear();
              // The auth provider will handle navigation
            },
          },
        ],
      );
    } catch (error) {
      console.error("[FixAuth] Error:", error);
    }
  };

  const handleCheckAuthSession = async () => {
    try {
      const {
        data: { session: currentSession },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        Alert.alert("Auth Error", `Error getting session: ${error.message}`);
        return;
      }

      if (!currentSession) {
        Alert.alert(
          "No Session",
          "No active session found. Please login again.",
        );
        return;
      }

      const userId = currentSession.user.id;
      const userPhone = currentSession.user.phone;

      Alert.alert(
        "Session Info",
        `User ID: ${userId}\nPhone: ${userPhone || "N/A"}\n\nWould you like to fix subscription with this ID?`,
        [
          {
            text: "Fix Subscription",
            onPress: async () => {
              // Initialize subscription service with correct user ID
              await subscriptionService.initialize(userId);
              await refreshSubscription();

              // Also check database
              const { data: subData } = await supabase
                .from("subscriptions")
                .select("*")
                .eq("user_id", userId)
                .single();

              if (subData) {
                Alert.alert(
                  "Subscription Found",
                  `Tier: ${subData.tier}\nActive: ${subData.is_active}`,
                );
              } else {
                Alert.alert(
                  "No Subscription",
                  "No subscription found in database",
                );
              }
            },
          },
          { text: "Cancel", style: "cancel" },
        ],
      );
    } catch (error) {
      Alert.alert("Error", `Failed to check session: ${error}`);
    }
  };

  const handleForcePremium = async () => {
    setRefreshing(true);
    try {
      // Force set to Premium tier
      await subscriptionService.updateSubscription(
        "premium",
        "forced_premium",
        "web",
        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      );

      // Clear cache and reload
      await AsyncStorage.multiRemove([
        "@subscription_status",
        "@usage_tracking",
        "@last_reset_date",
      ]);

      await subscriptionService.forceRefresh();
      await refreshSubscription();

      Alert.alert("Success!", "Forced Premium subscription active.", [
        { text: "OK" },
      ]);
    } catch (error) {
      console.error("[ForcePremium] Error:", error);
      Alert.alert("Error", "Failed to force Premium status");
    } finally {
      setRefreshing(false);
    }
  };

  const handleDirectDbCheck = async () => {
    setRefreshing(true);
    try {
      if (!session?.user?.id) {
        Alert.alert("Error", "No user ID found");
        return;
      }

      console.log(
        "[DirectDbCheck] Checking subscription for user:",
        session.user.id,
      );

      // Direct database query
      const { data: subData, error: subError } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", session.user.id)
        .single();

      const { data: usageData, error: usageError } = await supabase
        .from("usage_tracking")
        .select("*")
        .eq("user_id", session.user.id)
        .single();

      console.log("[DirectDbCheck] Results:", {
        subscription: subData,
        usage: usageData,
        errors: { subError, usageError },
      });

      if (subData) {
        setDbTier(subData.tier);
        Alert.alert(
          "Database Check Complete",
          `Database Tier: ${subData.tier}\n` +
            `Active: ${subData.is_active}\n` +
            `Expires: ${subData.expires_at ? new Date(subData.expires_at).toLocaleDateString() : "N/A"}\n` +
            `Daily Direct Requests Available: ${subData.tier === "premium" ? 10 : subData.tier === "gold" ? 6 : subData.tier === "plus" ? 2 : 0}`,
          [
            {
              text: "Force Load This Tier",
              onPress: async () => {
                // Force set the subscription in service
                await subscriptionService.updateSubscription(
                  subData.tier,
                  subData.product_id || "",
                  subData.platform || "web",
                  subData.expires_at ? new Date(subData.expires_at) : undefined,
                );
                await refreshSubscription();
              },
            },
            { text: "OK", style: "cancel" },
          ],
        );
      } else {
        Alert.alert(
          "No Subscription Found",
          "No subscription found in database. Creating Premium subscription...",
          [
            {
              text: "Create Premium",
              onPress: async () => {
                const { error } = await supabase.from("subscriptions").insert({
                  user_id: session.user.id,
                  tier: "premium",
                  is_active: true,
                  expires_at: new Date(
                    Date.now() + 365 * 24 * 60 * 60 * 1000,
                  ).toISOString(),
                  platform: "web",
                });

                if (!error) {
                  await handleDirectDbCheck();
                } else {
                  Alert.alert(
                    "Error",
                    "Failed to create subscription: " + error.message,
                  );
                }
              },
            },
            { text: "Cancel", style: "cancel" },
          ],
        );
      }
    } catch (error) {
      console.error("[DirectDbCheck] Error:", error);
      Alert.alert("Error", "Failed to check database: " + error);
    } finally {
      setRefreshing(false);
    }
  };

  const hasProfiles = data && data.length > 0;

  const profile = hasProfiles
    ? transformPublicProfile(data[currentIndex])
    : null;

  const handleSkip = async () => {
    if (profile) {
      // Check swipe limit first
      const canProceed = await performSwipe();
      if (!canProceed) {
        return; // Limit reached, upgrade prompt shown
      }

      skip(profile?.id, {
        onSuccess: () => {
          if (hasProfiles && currentIndex < data.length - 1) {
            setCurrentIndex(currentIndex + 1);
          } else if (hasProfiles) {
            queryClient.invalidateQueries({
              queryKey: ["profiles"],
            });
            setCurrentIndex(0);
          }
        },
        onError: () => {
          Alert.alert("Error", "Something went wrong, please try again later");
        },
      });
    }
  };

  const handleReview = async () => {
    review(undefined, {
      onSuccess: async () => {
        // Reset the current index to start from the beginning
        setCurrentIndex(0);

        // Show success message first
        Alert.alert(
          "Success!",
          "Your skipped profiles have been reset. Loading profiles...",
        );

        // Invalidate the profiles cache
        await queryClient.invalidateQueries({
          queryKey: ["profiles"],
        });

        // Force refetch to get the updated list
        await refetch();
      },
      onError: (error) => {
        console.error("Review profiles error:", error);
        Alert.alert(
          "Error",
          "Unable to reset skipped profiles. Please try again later.",
        );
      },
    });
  };

  const handleLike = async (id: string, type: "answer" | "photo") => {
    if (profile) {
      // Check swipe limit first
      const canProceed = await performSwipe();
      if (!canProceed) {
        return; // Limit reached, upgrade prompt shown
      }

      like(
        {
          profile: profile?.id,
          answer: type === "answer" ? id : undefined,
          photo: type === "photo" ? id : undefined,
        },
        {
          onSuccess: () => {
            if (hasProfiles && currentIndex < data.length - 1) {
              setCurrentIndex(currentIndex + 1);
            } else if (hasProfiles) {
              queryClient.invalidateQueries({
                queryKey: ["profiles"],
              });
              setCurrentIndex(0);
            }
          },
          onError: () => {
            Alert.alert(
              "Error",
              "Something went wrong, please try again later",
            );
          },
        },
      );
    }
  };

  if (isFetching || skipPending || reviewPending || likePending) {
    return <Loader />;
  }

  if (error) {
    return (
      <Empty
        title="Something went wrong"
        subTitle="We ran into a problem loading new people, sorry about that!"
        onPrimaryPress={refetch}
        primaryText="Try again"
      />
    );
  }

  if (!hasProfiles && !reviewPending) {
    return (
      <Empty
        title="You've seen everyone for now"
        subTitle="Try changing your filters so more people match your criteria - or check back later!"
        primaryText="Change filters"
        secondaryText="Review skipped profiles"
        onPrimaryPress={() => router.push("/preferences")}
        onSecondaryPress={handleReview}
      />
    );
  }

  return (
    <View className="flex-1 bg-white">
      <TopBar
        logo
        rightElement={
          <Link href={"/preferences"} suppressHighlighting>
            <Ionicons name="options-outline" className="text-3xl" />
          </Link>
        }
      />
      {/* Debug: Current Subscription Tier */}
      <View
        style={{
          backgroundColor:
            currentTier === "premium"
              ? "#9333EA"
              : currentTier === "gold"
                ? "#F59E0B"
                : currentTier === "plus"
                  ? "#3B82F6"
                  : "#6B7280",
          padding: 8,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold" }}>
          Current Tier: {currentTier.toUpperCase()}
          {currentTier === "premium" && " - 10 Date Requests/day"}
          {currentTier === "gold" && " - 6 Date Requests/day"}
          {currentTier === "plus" && " - 2 Date Requests/day"}
          {currentTier === "free" && " - No Direct Date Requests"}
        </Text>
        {dbTier && (
          <Text style={{ color: "white", fontSize: 10, marginTop: 4 }}>
            DB Tier: {dbTier.toUpperCase()}
          </Text>
        )}
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            marginTop: 8,
            flexWrap: "wrap",
          }}
        >
          <TouchableOpacity
            onPress={handleForceRefresh}
            disabled={refreshing}
            style={{
              backgroundColor: "white",
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text
              style={{ color: "#8B5CF6", fontWeight: "bold", fontSize: 12 }}
            >
              {refreshing ? "Refreshing..." : "Force Refresh"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleClearCache}
            disabled={refreshing}
            style={{
              backgroundColor: "#EF4444",
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 12 }}>
              Clear Cache & Fix
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleFixAuth}
            style={{
              backgroundColor: "#F59E0B",
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 12 }}>
              Fix Auth Error
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDirectDbCheck}
            disabled={refreshing}
            style={{
              backgroundColor: "#10B981",
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 12 }}>
              DB Check
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleForcePremium}
            disabled={refreshing}
            style={{
              backgroundColor: "#9333EA",
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 12 }}>
              Force Premium
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCheckAuthSession}
            style={{
              backgroundColor: "#06B6D4",
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 12 }}>
              Check Auth
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView className="flex-1">
        <View className="px-5">
          {profile && <ProfileView profile={profile} onLike={handleLike} />}
        </View>
      </ScrollView>
      <Fab
        onPress={handleSkip}
        iconName="close"
        className="bg-white shadow-sm active:h-[4.75rem] h-20 absolute bottom-5 left-5"
        iconClassName="text-black text-4xl"
        loaderClassName="text-black"
        loading={skipPending}
      />
      {currentTier !== "free" && profile && (
        <Fab
          onPress={async () => {
            console.log("=== DIRECT DATE REQUEST BUTTON PRESSED ===");
            console.log("Current Profile:", profile);
            console.log("Profile ID:", profile.id);
            console.log("Profile Name:", profile.first_name);
            console.log("========================================");

            // Refresh subscription data to ensure we have the latest usage counts
            await refreshSubscription();

            // Check if user can send direct date requests
            const canSend = await sendDirectDateRequest();
            if (canSend) {
              setShowDateRequest(true);
            }
            // If not, the upgrade prompt will be shown by sendDirectDateRequest
          }}
          iconName="calendar"
          className="bg-purple-600 shadow-sm active:h-[4.75rem] h-20 absolute bottom-5 right-5"
          iconClassName="text-white text-4xl"
          loaderClassName="text-white"
        />
      )}
      {profile && (
        <DirectDateRequest
          visible={showDateRequest}
          onClose={() => {
            console.log("=== CLOSING DIRECT DATE REQUEST ===");
            setShowDateRequest(false);
          }}
          recipientId={profile.id}
          recipientName={profile.first_name || "User"}
          recipientPhoto={profile.photos?.[0]?.url}
          onSuccess={() => {
            setShowDateRequest(false);
            Alert.alert(
              "Date Request Sent!",
              "Your date request has been sent. You'll be notified when they respond.",
            );
          }}
        />
      )}
    </View>
  );
}
