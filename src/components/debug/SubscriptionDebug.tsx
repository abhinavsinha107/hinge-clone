import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { useSubscription } from "@/hooks/useSubscription";
import { subscriptionService } from "@/services/subscriptionService";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/store/auth";

export default function SubscriptionDebug() {
  const { session } = useAuth();
  const {
    currentTier,
    tierName,
    expiresAt,
    remainingDirectDateRequests,
    canSendDirectDateRequest,
    debugSubscriptionStatus,
    refreshSubscription,
  } = useSubscription();

  const handleResetDailyLimits = async () => {
    try {
      await subscriptionService.resetDailyLimits();
      await refreshSubscription();
      Alert.alert("Success", "Daily limits have been reset");
    } catch (error) {
      Alert.alert("Error", "Failed to reset daily limits");
    }
  };

  const handleDebugLog = async () => {
    await debugSubscriptionStatus();
    Alert.alert("Debug Info", "Check console logs for detailed information");
  };

  const handleFixProfile = async () => {
    if (!session?.user?.id) {
      Alert.alert("Error", "No user session found");
      return;
    }

    console.log("=== PROFILE FIX DEBUG ===");
    console.log("User ID:", session.user.id);

    try {
      // First, let's check what's in the profiles table
      console.log("Checking if profile exists...");
      const { data: existingProfile, error: checkError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .maybeSingle();

      console.log("Profile check result:", { existingProfile, checkError });

      if (!existingProfile && !checkError) {
        // Profile doesn't exist, create it
        console.log("Profile not found, attempting to create...");

        const profileData = {
          id: session.user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          // Add any other required fields here
        };

        console.log("Creating profile with data:", profileData);

        const { data: newProfile, error: createError } = await supabase
          .from("profiles")
          .insert(profileData)
          .select()
          .single();

        console.log("Create result:", { newProfile, createError });

        if (createError) {
          console.error("Profile creation error:", createError);
          Alert.alert(
            "Error",
            `Failed to create profile: ${createError.message}\n\nCode: ${createError.code}\nDetails: ${createError.details}`,
          );
        } else {
          console.log("Profile created successfully:", newProfile);
          Alert.alert(
            "Success",
            "Profile created successfully! Please refresh and try again.",
          );
        }
      } else if (existingProfile) {
        console.log("Profile already exists:", existingProfile);
        Alert.alert(
          "Info",
          `Profile already exists with ID: ${existingProfile.id}`,
        );
      } else if (checkError) {
        console.error("Error checking profile:", checkError);
        Alert.alert(
          "Error",
          `Failed to check profile: ${checkError.message}\n\nCode: ${checkError.code}`,
        );
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      Alert.alert("Error", `Unexpected error: ${error}`);
    }

    console.log("=== END PROFILE FIX DEBUG ===");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Subscription Debug Info</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Current Tier:</Text>
          <Text style={styles.value}>
            {tierName} ({currentTier})
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Expires At:</Text>
          <Text style={styles.value}>
            {expiresAt ? new Date(expiresAt).toLocaleDateString() : "N/A"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Can Send Direct Date:</Text>
          <Text
            style={[
              styles.value,
              { color: canSendDirectDateRequest ? "green" : "red" },
            ]}
          >
            {canSendDirectDateRequest ? "YES" : "NO"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Remaining Direct Dates:</Text>
          <Text style={styles.value}>{remainingDirectDateRequests}</Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleResetDailyLimits}
        >
          <Text style={styles.buttonText}>Reset Daily Limits</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={refreshSubscription}>
          <Text style={styles.buttonText}>Refresh Subscription</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleDebugLog}>
          <Text style={styles.buttonText}>Log Debug Info</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#DC2626" }]}
          onPress={handleFixProfile}
        >
          <Text style={styles.buttonText}>Fix Missing Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#059669" }]}
          onPress={async () => {
            // Quick profile check
            const { data, error } = await supabase
              .from("profiles")
              .select("id, created_at, updated_at")
              .eq("id", session?.user?.id || "")
              .maybeSingle();

            console.log("Quick profile check:", { data, error });
            Alert.alert(
              "Profile Check",
              data
                ? `Profile exists:\nID: ${data.id}\nCreated: ${data.created_at}`
                : `No profile found for user: ${session?.user?.id}`,
            );
          }}
        >
          <Text style={styles.buttonText}>Quick Profile Check</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#7C3AED" }]}
          onPress={async () => {
            // Check auth.uid() vs session.user.id
            const { data: authData, error: authError } = await supabase.rpc(
              "get_current_user_id",
            );

            // Get debug profile check
            const { data: debugData, error: debugError } = await supabase.rpc(
              "debug_profile_check",
            );

            console.log("=== AUTH ID CHECK ===");
            console.log("Session User ID:", session?.user?.id);
            console.log("Auth UID from RPC:", authData);
            console.log("Debug Profile Data:", debugData);
            console.log("Errors:", { authError, debugError });
            console.log("===================");

            Alert.alert(
              "Auth ID Check",
              `Session ID: ${session?.user?.id}\n` +
                `Auth UID: ${authData || "null"}\n` +
                `Match: ${session?.user?.id === authData ? "YES" : "NO"}\n\n` +
                `Profile Exists: ${debugData?.profile_exists ? "YES" : "NO"}\n` +
                `Profile ID: ${debugData?.profile_data?.id || "N/A"}`,
            );
          }}
        >
          <Text style={styles.buttonText}>Check Auth IDs</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#0891B2" }]}
          onPress={async () => {
            try {
              const { data, error } = await supabase.rpc(
                "create_profile_for_current_user",
              );

              console.log("Create profile result:", { data, error });

              if (error) {
                Alert.alert(
                  "Error",
                  `Failed to create profile: ${error.message}`,
                );
              } else if (data?.success) {
                Alert.alert("Success", data.message);
              } else {
                Alert.alert("Info", data?.error || "Unknown result");
              }
            } catch (err) {
              Alert.alert("Error", `Unexpected error: ${err}`);
            }
          }}
        >
          <Text style={styles.buttonText}>Create Profile (RPC)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#EA580C" }]}
          onPress={async () => {
            if (!session?.user?.id) {
              Alert.alert("Error", "No user session found");
              return;
            }

            try {
              const { data, error } = await supabase.rpc(
                "force_create_profile",
                { p_user_id: session.user.id },
              );

              console.log("Force create profile result:", { data, error });

              if (error) {
                Alert.alert(
                  "Error",
                  `Failed to force create profile: ${error.message}`,
                );
              } else if (data?.success) {
                Alert.alert("Success", data.message);
              } else {
                Alert.alert("Info", data?.error || "Unknown result");
              }
            } catch (err) {
              Alert.alert("Error", `Unexpected error: ${err}`);
            }
          }}
        >
          <Text style={styles.buttonText}>Force Create Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#16A34A" }]}
          onPress={async () => {
            if (!session?.user?.id) {
              Alert.alert("Error", "No user session found");
              return;
            }

            try {
              const { data, error } = await supabase.rpc(
                "check_profile_exists",
                { p_user_id: session.user.id },
              );

              console.log("Check profile exists result:", { data, error });

              Alert.alert(
                "Profile Check (No RLS)",
                data?.exists
                  ? `Profile EXISTS!\nID: ${data.user_id}\nCreated: ${data.profile_data?.created_at}`
                  : `Profile DOES NOT EXIST for ID: ${session.user.id}`,
              );
            } catch (err) {
              Alert.alert("Error", `Unexpected error: ${err}`);
            }
          }}
        >
          <Text style={styles.buttonText}>Check Profile (No RLS)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#EC4899" }]}
          onPress={async () => {
            try {
              // Test direct date request to Bhanu (seed profile)
              const { data, error } = await supabase.rpc(
                "send_direct_date_request",
                {
                  p_recipient_id: "00000000-0000-0000-0000-000000000004", // Bhanu
                  p_date_type_id: 1,
                  p_venue_type_id: 1,
                  p_proposed_date: new Date(
                    Date.now() + 24 * 60 * 60 * 1000,
                  ).toISOString(), // Tomorrow
                  p_proposed_time_flexibility: "evening",
                  p_message: "Test date request from debug tools",
                },
              );

              console.log("Direct Date Request Test:", { data, error });

              if (error) {
                Alert.alert(
                  "Error",
                  `Failed: ${error.message}\n\nDetails: ${error.details || ""}`,
                );
              } else if (data?.success) {
                Alert.alert(
                  "Success!",
                  `Date request sent!\nRequest ID: ${data.request_id}`,
                );
              } else {
                Alert.alert(
                  "Failed",
                  data?.error || "Unknown error",
                  data?.debug_info
                    ? [
                        { text: "OK" },
                        {
                          text: "Show Debug",
                          onPress: () =>
                            Alert.alert(
                              "Debug Info",
                              JSON.stringify(data.debug_info, null, 2),
                            ),
                        },
                      ]
                    : undefined,
                );
              }
            } catch (err) {
              Alert.alert("Error", `Unexpected error: ${err}`);
            }
          }}
        >
          <Text style={styles.buttonText}>Test Direct Date Request</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  card: {
    backgroundColor: "white",
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  label: {
    fontSize: 16,
    color: "#666",
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  button: {
    backgroundColor: "#8B5CF6",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
