import { useAuth } from "@/store/auth";
import { OnboardingProvider } from "@/store/onboarding";
import { Redirect, Stack, usePathname } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useMyProfile } from "@/api/my-profile";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OnboardingDebugPanel } from "@/components/OnboardingDebugPanel";

export default function Layout() {
  const { session, isLoading } = useAuth();
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const pathname = usePathname();
  const [hasOnboardingProgress, setHasOnboardingProgress] = useState(false);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  // Check for saved onboarding progress
  useEffect(() => {
    const checkOnboardingProgress = async () => {
      try {
        const savedData = await AsyncStorage.getItem("@loverspot_onboarding");
        if (savedData) {
          const parsed = JSON.parse(savedData);
          // If there's saved data and onboarding is not completed
          // Check if completedSteps exists and doesn't include 'completion'
          if (
            parsed.completedSteps &&
            Array.isArray(parsed.completedSteps) &&
            !parsed.completedSteps.includes("completion")
          ) {
            setHasOnboardingProgress(true);
          }
        }
      } catch (error) {
        console.error("Error checking onboarding progress:", error);
      } finally {
        setCheckingOnboarding(false);
      }
    };

    if (session) {
      checkOnboardingProgress();
    } else {
      setCheckingOnboarding(false);
    }
  }, [session]);

  // If there's an auth error, we're already on the auth screens, so just continue

  if (isLoading || (session && profileLoading) || checkingOnboarding) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (session) {
    // Check if we're still in the auth flow (phone, otp, sign-in screens)
    const isInAuthFlow =
      pathname?.includes("/phone") ||
      pathname?.includes("/otp") ||
      pathname?.includes("/sign-in");

    // Don't redirect if user is still completing auth
    if (isInAuthFlow) {
      // Let the auth flow complete
    } else {
      // Check if we're already in onboarding flow
      const isInOnboarding = pathname?.includes("/onboarding");

      // If already in onboarding flow, let the user continue
      if (isInOnboarding) {
        // Already in onboarding, don't redirect
        // The OnboardingProvider will handle navigation
      } else if (profile && profile.first_name && !hasOnboardingProgress) {
        // Profile is complete and no saved onboarding progress
        return <Redirect href={"/(app)/(tabs)"} />;
      } else if (!profile || !profile.first_name || hasOnboardingProgress) {
        // Need to complete onboarding
        // Only redirect to welcome if not already in onboarding
        return <Redirect href={"/onboarding/welcome"} />;
      }
    }
  }

  return (
    <OnboardingProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="phone" />
        <Stack.Screen name="otp" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen
          name="onboarding"
          options={{
            animation: "slide_from_right",
          }}
        />
      </Stack>
      {/* Debug panel - remove this in production */}
      {__DEV__ && <OnboardingDebugPanel />}
    </OnboardingProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  errorText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#e74c3c",
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
});
