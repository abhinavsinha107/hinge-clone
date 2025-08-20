import { Stack } from "expo-router";
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useOnboardingStore } from "@/store/onboarding";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect } from "react";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from "react-native-reanimated";
import {
  logNavigation,
  logProgress,
  logStepStarted,
} from "@/utils/onboardingLogger";
import { DebugOverlay } from "@/components/onboarding/DebugOverlay";

export default function OnboardingLayout() {
  const { currentStep, totalSteps, canGoBack, goBack, completedSteps } =
    useOnboardingStore();

  useEffect(() => {
    logStepStarted(`onboarding-layout-step-${currentStep}`);
    logProgress(currentStep, completedSteps, totalSteps);
  }, [currentStep, completedSteps, totalSteps]);

  const handleBack = () => {
    if (canGoBack) {
      const previousStep = currentStep - 1;
      logNavigation(`step-${currentStep}`, `step-${previousStep}`, "back");
      goBack();
      router.back();
    }
  };

  // Calculate progress percentage
  const progress = (currentStep / totalSteps) * 100;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: "white" },
        }}
      >
        <Stack.Screen
          name="welcome"
          options={{
            title: "Welcome",
          }}
        />
        <Stack.Screen
          name="first-name"
          options={{
            title: "First Name",
          }}
        />
        <Stack.Screen
          name="birthday"
          options={{
            title: "Birthday",
          }}
        />
        <Stack.Screen
          name="gender"
          options={{
            title: "Gender",
          }}
        />

        <Stack.Screen
          name="sexual-orientation"
          options={{
            title: "Sexual Orientation",
          }}
        />
        <Stack.Screen
          name="looking-for"
          options={{
            title: "Looking For",
          }}
        />
        <Stack.Screen
          name="location"
          options={{
            title: "Location",
          }}
        />
        <Stack.Screen
          name="photos"
          options={{
            title: "Photos",
          }}
        />
        <Stack.Screen
          name="prompts"
          options={{
            title: "Prompts",
          }}
        />
        <Stack.Screen
          name="interests"
          options={{
            title: "Interests",
          }}
        />
        <Stack.Screen
          name="lifestyle"
          options={{
            title: "Lifestyle",
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            title: "Notifications",
          }}
        />
        <Stack.Screen
          name="completion"
          options={{
            title: "Complete",
          }}
        />
      </Stack>

      {/* Progress Bar and Navigation Header */}
      {currentStep > 0 && currentStep < totalSteps && (
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          className="absolute top-0 left-0 right-0 bg-white"
          style={{ paddingTop: 60 }}
        >
          {/* Navigation Header */}
          <View className="flex-row items-center justify-between px-5 pb-3">
            <Pressable
              onPress={handleBack}
              disabled={!canGoBack}
              className="p-2"
              style={{ opacity: canGoBack ? 1 : 0 }}
            >
              <Ionicons name="chevron-back" size={24} color="#000" />
            </Pressable>

            <Text className="text-sm text-gray-600 font-poppins-medium">
              Step {currentStep} of {totalSteps}
            </Text>

            <View className="p-2 opacity-0">
              <Ionicons name="chevron-back" size={24} color="#000" />
            </View>
          </View>

          {/* Progress Bar */}
          <View className="mx-5 h-1 bg-gray-200 rounded-full overflow-hidden">
            <Animated.View
              className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full"
              style={{
                width: `${progress}%`,
              }}
              entering={SlideInRight.springify()}
            />
          </View>
        </Animated.View>
      )}
      <DebugOverlay />
    </SafeAreaView>
  );
}
