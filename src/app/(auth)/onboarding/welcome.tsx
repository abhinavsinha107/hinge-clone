import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  logStepStarted,
  logFormSubmit,
  logNavigation,
} from "@/utils/onboardingLogger";

const { width } = Dimensions.get("window");

export default function WelcomeScreen() {
  const {
    nextStep,
    resetOnboarding,
    navigateToNextIncompleteStep,
    completedSteps,
    currentStep,
  } = useOnboardingStore();
  const scale = useSharedValue(1);
  useEffect(() => {
    // Log that welcome screen has started
    logStepStarted("welcome");

    // Heartbeat animation
    scale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 800 }),
        withTiming(1, { duration: 800 }),
      ),
      -1,
      true,
    );
  }, []);

  const animatedHeartStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleGetStarted = () => {
    logFormSubmit("welcome", { action: "get-started" });

    // Check if user has already completed onboarding
    const requiredSteps = [
      "first-name",
      "birthday",
      "gender",
      "looking-for",
      "location",
      "photos",
    ];
    const allRequiredCompleted = requiredSteps.every((step) =>
      completedSteps.includes(step),
    );

    if (allRequiredCompleted && currentStep >= 12) {
      // User has completed all required steps, go to completion
      logNavigation("welcome", "completion", "push");
      router.push("/onboarding/completion");
      return;
    }

    // Navigate to the next incomplete step instead of always going to first-name
    const navigated = navigateToNextIncompleteStep();
    if (!navigated) {
      // Fallback to first-name if navigation failed
      logNavigation("welcome", "first-name", "push");
      nextStep();
      router.push("/onboarding/first-name");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      <View className="flex-1 px-5">
        {/* Logo and App Name */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(200)}
          className="items-center mt-16"
        >
          <Animated.View style={animatedHeartStyle}>
            <View className="w-20 h-20 bg-gradient-to-br from-rose-500 to-pink-500 rounded-full items-center justify-center shadow-lg">
              <Ionicons name="heart" size={40} color="white" />
            </View>
          </Animated.View>

          <Text className="text-3xl font-playfair-bold mt-4 text-gray-900">
            LoverSpot
          </Text>
          <Text className="text-base text-gray-600 font-poppins-regular mt-1">
            Find your perfect match
          </Text>
        </Animated.View>

        {/* Welcome Messages */}
        <View className="flex-1 justify-center">
          <Animated.View
            entering={FadeInUp.duration(600).delay(400)}
            className="items-center"
          >
            <Text className="text-4xl font-playfair-bold text-center text-gray-900 mb-4">
              Welcome to a new{"\n"}way of dating
            </Text>

            <Text className="text-base text-gray-600 text-center font-poppins-regular px-8 mb-8">
              Authentic connections start here. Let's create your profile and
              find someone special.
            </Text>
          </Animated.View>

          {/* Features */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(600)}
            className="mt-8"
          >
            <FeatureItem
              icon="shield-checkmark"
              title="Safe & Verified"
              description="Photo verification and profile authenticity"
              delay={700}
            />
            <FeatureItem
              icon="chatbubbles"
              title="Meaningful Conversations"
              description="Connect with people who share your interests"
              delay={800}
            />
            <FeatureItem
              icon="location"
              title="Local Matches"
              description="Find amazing people in your area"
              delay={900}
            />
          </Animated.View>
        </View>

        {/* CTA Button */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(1000)}
          className="mb-8"
        >
          <TouchableOpacity
            onPress={handleGetStarted}
            className="overflow-hidden rounded-full shadow-lg"
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={["#f43f5e", "#ec4899"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="px-8 py-4"
            >
              <Text className="text-white text-center font-poppins-semibold text-lg">
                Get Started
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text className="text-xs text-gray-500 text-center mt-4 font-poppins-regular">
            By continuing, you agree to our Terms of Service{"\n"}and Privacy
            Policy
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

interface FeatureItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  delay: number;
}

function FeatureItem({ icon, title, description, delay }: FeatureItemProps) {
  return (
    <Animated.View
      entering={FadeInUp.duration(600).delay(delay)}
      className="flex-row items-center mb-6 px-4"
    >
      <View className="w-12 h-12 bg-pink-50 rounded-full items-center justify-center mr-4">
        <Ionicons name={icon} size={24} color="#ec4899" />
      </View>
      <View className="flex-1">
        <Text className="text-base font-poppins-semibold text-gray-900">
          {title}
        </Text>
        <Text className="text-sm text-gray-600 font-poppins-regular">
          {description}
        </Text>
      </View>
    </Animated.View>
  );
}
