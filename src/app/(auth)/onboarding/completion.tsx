import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withDelay,
  withTiming,
  interpolate,
  Easing,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";
import LottieView from "lottie-react-native";
import { useAuth } from "@/store/auth";

const { width: screenWidth } = Dimensions.get("window");

// Confetti particle component
function ConfettiParticle({ delay, color }: { delay: number; color: string }) {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(
    Math.random() * screenWidth - screenWidth / 2,
  );
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withTiming(screenWidth * 1.5, {
        duration: 3000 + Math.random() * 2000,
        easing: Easing.linear,
      }),
    );

    translateX.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(translateX.value + 30, { duration: 1000 }),
          withTiming(translateX.value - 30, { duration: 1000 }),
        ),
        -1,
        true,
      ),
    );

    rotate.value = withDelay(
      delay,
      withRepeat(
        withTiming(360, {
          duration: 2000 + Math.random() * 1000,
          easing: Easing.linear,
        }),
        -1,
      ),
    );

    opacity.value = withDelay(
      delay,
      withTiming(0, {
        duration: 3000,
        easing: Easing.out(Easing.exp),
      }),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { rotate: `${rotate.value}deg` },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: 0,
          left: screenWidth / 2,
          width: 10,
          height: 10,
          backgroundColor: color,
          borderRadius: 2,
        },
        animatedStyle,
      ]}
    />
  );
}

export default function CompletionScreen() {
  const { data, completeOnboarding, saveErrors, error } = useOnboardingStore();
  const { session } = useAuth();
  const scale = useSharedValue(0);
  const checkScale = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);

  useEffect(() => {
    // Animate success circle
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 100,
    });

    // Animate checkmark
    checkScale.value = withDelay(
      300,
      withSpring(1, {
        damping: 10,
        stiffness: 150,
      }),
    );
  }, []);

  const handleComplete = async () => {
    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    try {
      await completeOnboarding();
      // Navigate to main app
      router.replace("/(app)/(tabs)");
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
      // Still navigate even if there's an error saving
      router.replace("/(app)/(tabs)");
    }
  };

  const animatedCircleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const animatedCheckStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: checkScale.value }],
      opacity: checkScale.value,
    };
  });

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  // Create confetti particles
  const confettiColors = [
    "#f43f5e",
    "#ec4899",
    "#a855f7",
    "#3b82f6",
    "#10b981",
    "#f59e0b",
  ];
  const confettiParticles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    delay: Math.random() * 1000,
    color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
  }));

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      {/* Confetti */}
      <View className="absolute inset-0" pointerEvents="none">
        {confettiParticles.map((particle) => (
          <ConfettiParticle
            key={particle.id}
            delay={particle.delay}
            color={particle.color}
          />
        ))}
      </View>

      <View className="flex-1 px-5">
        {/* Success Animation */}
        <View className="flex-1 justify-center items-center">
          <Animated.View
            entering={FadeInDown.duration(600).delay(200)}
            className="items-center"
          >
            {/* Success Circle */}
            <Animated.View style={animatedCircleStyle}>
              <LinearGradient
                colors={["#f43f5e", "#ec4899"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="w-32 h-32 rounded-full items-center justify-center shadow-xl"
              >
                <Animated.View style={animatedCheckStyle}>
                  <Ionicons name="checkmark" size={64} color="white" />
                </Animated.View>
              </LinearGradient>
            </Animated.View>

            {/* Success Message */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(600)}
              className="items-center mt-8"
            >
              <Text className="text-4xl font-playfair-bold text-gray-900 mb-4">
                You're all set!
              </Text>
              <Text className="text-lg text-gray-600 font-poppins-regular text-center px-8">
                Welcome to LoverSpot, {data.firstName}! Your profile looks
                amazing.
              </Text>
            </Animated.View>
          </Animated.View>

          {/* What's Next */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(800)}
            className="mb-8"
          >
            <Text className="text-sm font-poppins-semibold text-gray-900 mb-4 text-center">
              What's next?
            </Text>

            <View className="space-y-3">
              <NextStep
                icon="heart"
                text="Start discovering amazing people near you"
                delay={900}
              />
              <NextStep
                icon="chatbubbles"
                text="Send likes and start conversations"
                delay={1000}
              />
              <NextStep
                icon="calendar"
                text="Plan real dates at local venues"
                delay={1100}
              />
            </View>
          </Animated.View>
        </View>

        {/* Start Exploring Button */}
        {/* Error Display */}
        {(completionError || error || Object.keys(saveErrors).length > 0) && (
          <Animated.View
            entering={FadeInUp.duration(400)}
            className="bg-red-50 rounded-xl p-4 mt-8"
          >
            <View className="flex-row items-start">
              <Ionicons name="alert-circle" size={20} color="#dc2626" />
              <View className="ml-2 flex-1">
                <Text className="text-sm font-poppins-semibold text-red-900 mb-1">
                  Setup Issues
                </Text>
                {completionError && (
                  <Text className="text-sm text-red-800 font-poppins-regular mb-1">
                    {completionError}
                  </Text>
                )}
                {error && (
                  <Text className="text-sm text-red-800 font-poppins-regular mb-1">
                    {error}
                  </Text>
                )}
                {Object.entries(saveErrors).map(([field, errorMsg]) => (
                  <Text
                    key={field}
                    className="text-sm text-red-800 font-poppins-regular mb-1"
                  >
                    {field}: {errorMsg}
                  </Text>
                ))}
                <Text className="text-sm text-red-700 font-poppins-regular mt-2">
                  Don't worry! Your progress has been saved. You can try again
                  or contact support if the issue persists.
                </Text>
              </View>
            </View>
          </Animated.View>
        )}

        {/* Action Button */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(1200)}
          style={animatedButtonStyle}
          className="mt-12"
        >
          <TouchableOpacity
            onPress={handleComplete}
            disabled={isCompleting}
            className="overflow-hidden rounded-full shadow-lg"
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={["#f43f5e", "#ec4899"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="px-8 py-4 flex-row items-center justify-center"
            >
              {isCompleting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <>
                  <Text className="font-poppins-semibold text-lg text-white">
                    Start Finding Matches
                  </Text>
                  <Ionicons
                    name="heart"
                    size={20}
                    color="white"
                    style={{ marginLeft: 8 }}
                  />
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Premium Teaser */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(1400)}
          className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-4 mt-4"
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-amber-100 rounded-full items-center justify-center mr-3">
              <Ionicons name="star" size={20} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-poppins-semibold text-amber-900">
                Get LoverSpot Premium
              </Text>
              <Text className="text-xs text-amber-700 font-poppins-regular">
                Unlimited likes, see who likes you, and more!
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

interface NextStepProps {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
  delay: number;
}

function NextStep({ icon, text, delay }: NextStepProps) {
  return (
    <Animated.View
      entering={FadeInUp.duration(600).delay(delay)}
      className="flex-row items-center"
    >
      <View className="w-8 h-8 bg-pink-50 rounded-full items-center justify-center mr-3">
        <Ionicons name={icon} size={16} color="#ec4899" />
      </View>
      <Text className="text-sm text-gray-700 font-poppins-regular flex-1">
        {text}
      </Text>
    </Animated.View>
  );
}
