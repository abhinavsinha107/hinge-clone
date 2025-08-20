import { useVerifyOtp } from "@/api/auth";
import { Fab } from "@/components/fab";
import { StackHeader } from "@/components/stack-header";
import { useLocalSearchParams, router } from "expo-router";
import { useMemo, useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import colors from "tailwindcss/colors";
import { useAuth } from "@/store/auth";
import { supabase } from "@/lib/supabase";
import { useMyProfile } from "@/api/my-profile";

export default function Page() {
  const [otp, setOtp] = useState("");
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const {
    data: profile,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useMyProfile();
  const {
    mutate: verifyOtp,
    isPending,
    isError,
    error,
    reset,
  } = useVerifyOtp();

  const handleOtpChange = (text: string) => {
    if (isError) {
      reset();
    }
    setOtp(text);
  };

  const isValid = useMemo(() => {
    return otp.length === 6;
  }, [otp]);

  const handleSubmit = async () => {
    console.log("Submitting OTP:", otp, "for phone:", phone);

    // Development bypass: Accept "111111" as valid OTP for test phone number
    if (__DEV__ && otp === "111111" && phone === "+18761234567") {
      console.log("Development mode: Bypassing authentication for test user");

      try {
        // For test user, directly sign in with the pre-existing user
        // This assumes the test user already exists in the database

        // First check if we already have a session
        const {
          data: { session: existingSession },
        } = await supabase.auth.getSession();

        if (existingSession) {
          console.log("Using existing session for test user");
          await handleSuccessfulVerification({ session: existingSession });
          return;
        }

        // If no session, try to sign in using the test user credentials
        // This requires the test user to exist in the auth.users table
        console.log("Creating session for test user...");

        // Use signInWithPassword with a known test account
        // or create a direct session (this is a development bypass)
        const {
          data: { user },
          error: getUserError,
        } = await supabase.auth.admin
          .getUserById(
            "7d3324ab-8752-4ae7-8a60-a7614583fd6f", // Test user ID for Javel
          )
          .catch(() => ({ data: null, error: "Admin API not available" }));

        if (!getUserError && user) {
          console.log("Found test user, creating session");
          // Since we can't create a session directly, we'll just navigate
          // This is a development workaround
        }

        // For development, we'll just navigate directly
        console.log("Development bypass: Navigating directly");

        // Check if profile exists for test phone
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, first_name, phone")
          .eq("phone", "18761234567")
          .limit(1);

        if (profiles && profiles.length > 0) {
          const profile = profiles[0];
          console.log("Found profile for test user:", profile);

          // Set a flag in storage to indicate test user
          await AsyncStorage.setItem("@test_user_bypass", "true");
          await AsyncStorage.setItem("@test_user_id", profile.id);

          if (!profile.first_name) {
            console.log("Test user profile incomplete, going to onboarding");
            router.replace("/onboarding/welcome");
          } else {
            console.log("Test user profile complete, going to main app");
            router.replace("/(app)/(tabs)");
          }
        } else {
          console.log("No profile found for test phone, going to onboarding");
          // Create a temporary bypass for onboarding
          await AsyncStorage.setItem("@test_user_bypass", "true");
          await AsyncStorage.setItem("@test_user_phone", phone);
          router.replace("/onboarding/welcome");
        }

        return;
      } catch (error) {
        console.error("Error in test user bypass:", error);
        // Fall back to normal flow
      }

      return;
    }

    verifyOtp(
      { phone, token: otp },
      {
        onSuccess: async (data) => {
          console.log("OTP verification successful:", data);
          await handleSuccessfulVerification(data);
        },
        onError: (error) => {
          console.error("OTP verification failed:", error);
        },
      },
    );
  };

  const handleSuccessfulVerification = async (data: any) => {
    // Wait a moment for the session to be established
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Refetch profile data
    const profileResult = await refetchProfile();

    // Navigate based on profile completion status
    if (profileResult.data && !profileResult.data.first_name) {
      // Profile incomplete, go to onboarding
      router.replace("/onboarding/welcome");
    } else {
      // Profile complete, go to main app
      router.replace("/(app)/(tabs)");
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white p-5"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={100}
    >
      <StackHeader />
      <StatusBar barStyle={"dark-content"} />
      <View className="flex-1 justify-center pt-28">
        <View className="flex-1">
          <Text className="text-4xl font-playfair-semibold">
            Enter your verification code?
          </Text>
          <View className="h-28" />
          <View className="flex-row gap-2 h-16">
            {Array.from({ length: 6 }).map((_, index) => (
              <View
                key={index}
                className="border-b flex-1 items-center justify-center"
              >
                <Text className="text-4xl font-poppins-semibold">
                  {otp[index] || ""}
                </Text>
              </View>
            ))}
          </View>
          <TextInput
            className="absoulte h-1 w-1 opacity-0"
            style={
              Platform.OS === "ios" && {
                lineHeight: undefined,
              }
            }
            selectionColor={colors.black}
            keyboardType="numeric"
            textContentType="oneTimeCode"
            autoFocus={true}
            value={otp}
            onChangeText={handleOtpChange}
            maxLength={6}
          />
          {isError && (
            <Text className="text-red-500 text-sm text-center mt-4">
              {error.message}
            </Text>
          )}
        </View>
        <View className="items-end">
          <Fab
            disabled={!isValid || isPending}
            onPress={handleSubmit}
            loading={isPending}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
