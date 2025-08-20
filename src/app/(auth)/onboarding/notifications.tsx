import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Alert,
  Platform,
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
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Notifications from "expo-notifications";

export default function NotificationsScreen() {
  const { setNotifications, nextStep } = useOnboardingStore();
  const [permissionStatus, setPermissionStatus] = useState<"pending" | "granted" | "denied">("pending");
  const buttonScale = useSharedValue(1);
  const bellScale = useSharedValue(1);
  const bellRotation = useSharedValue(0);

  useEffect(() => {
    // Check current permission status
    checkNotificationPermission();

    // Animate bell
    bellScale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      true
    );

    bellRotation.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 200 }),
        withTiming(10, { duration: 200 }),
        withTiming(-10, { duration: 200 }),
        withTiming(10, { duration: 200 }),
        withTiming(0, { duration: 200 })
      ),
      -1,
      false
    );
  }, []);

  const checkNotificationPermission = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    if (status === "granted") {
      setPermissionStatus("granted");
    }
  };

  const requestNotificationPermission = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus === "granted") {
      setPermissionStatus("granted");
      setNotifications(true);

      // Auto-continue after granting permission
      setTimeout(() => {
        handleContinue();
      }, 500);
    } else {
      setPermissionStatus("denied");
      Alert.alert(
        "Notifications Disabled",
        "You can enable notifications anytime in your device settings.",
        [{ text: "OK" }]
      );
    }
  };

  const handleContinue = () => {
    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    nextStep();
    router.push("/onboarding/completion");
  };

  const handleSkip = () => {
    setNotifications(false);
    nextStep();
    router.push("/onboarding/completion");
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const animatedBellStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: bellScale.value },
        { rotate: `${bellRotation.value}deg` },
      ],
    };
  });

  const notificationBenefits = [
    {
      icon: "heart" as const,
      title: "New matches",
      description: "Know instantly when someone likes you back",
      color: "#ec4899",
    },
    {
      icon: "chatbubbles" as const,
      title: "Messages",
      description: "Never miss a message from your matches",
      color: "#3b82f6",
    },
    {
      icon: "calendar" as const,
      title: "Date reminders",
      description: "Get reminded about upcoming dates",
      color: "#10b981",
    },
    {
      icon: "sparkles" as const,
      title: "Special offers",
      description: "Exclusive deals and premium features",
      color: "#f59e0b",
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      <View className="flex-1 px-5">
        {/* Header */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(200)}
          className="mt-20"
        >
          <Text className="text-3xl font-playfair-bold text-gray-900">
            Don't miss out on matches
          </Text>
          <Text className="text-base text-gray-600 font-poppins-regular mt-2">
            Enable notifications to stay connected
          </Text>
        </Animated.View>

        {/* Bell Illustration */}
        <View className="flex-1 justify-center">
          <Animated.View
            entering={FadeInUp.duration(600).delay(400)}
            className="items-center mb-8"
          >
            <View className="w-32 h-32 bg-gradient-to-br from-pink-50 to-rose-50 rounded-full items-center justify-center">
              <Animated.View style={animatedBellStyle}>
                <Ionicons name="notifications" size={56} color="#ec4899" />
              </Animated.View>
            </View>

            {/* Notification dots */}
            <View className="absolute top-0 right-8">
              <View className="w-4 h-4 bg-red-500 rounded-full" />
            </View>
          </Animated.View>

          {/* Benefits List */}
          <View className="space-y-4">
            {notificationBenefits.map((benefit, index) => (
              <NotificationBenefit
                key={benefit.title}
                benefit={benefit}
                delay={600 + index * 100}
              />
            ))}
          </View>

          {/* Privacy Note */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(1000)}
            className="bg-blue-50 rounded-xl p-4 mt-6"
          >
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#3b82f6" />
              <View className="ml-2 flex-1">
                <Text className="text-sm font-poppins-semibold text-blue-900 mb-1">
                  Control your notifications
                </Text>
                <Text className="text-sm text-blue-800 font-poppins-regular">
                  You can customize which notifications you receive in settings.
                  We'll never spam you.
                </Text>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Action Buttons */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(1200)}
          className="mb-8"
        >
          {permissionStatus !== "granted" ? (
            <>
              <Animated.View style={animatedButtonStyle}>
                <TouchableOpacity
                  onPress={requestNotificationPermission}
                  className="overflow-hidden rounded-full shadow-lg mb-3"
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={["#f43f5e", "#ec4899"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    className="px-8 py-4 flex-row items-center justify-center"
                  >
                    <Ionicons name="notifications" size={20} color="white" />
                    <Text className="text-white font-poppins-semibold text-lg ml-2">
                      Enable Notifications
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <TouchableOpacity
                onPress={handleSkip}
                className="py-3"
              >
                <Text className="text-gray-600 font-poppins-medium text-center">
                  Not now
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Animated.View style={animatedButtonStyle}>
              <TouchableOpacity
                onPress={handleContinue}
                className="overflow-hidden rounded-full shadow-lg"
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={["#f43f5e", "#ec4899"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="px-8 py-4 flex-row items-center justify-center"
                >
                  <Text className="text-white font-poppins-semibold text-lg">
                    Continue
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color="white"
                    style={{ marginLeft: 8 }}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          )}

          <Text className="text-xs text-gray-500 text-center mt-4 font-poppins-regular px-8">
            You can change notification settings anytime
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

interface NotificationBenefitProps {
  benefit: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    color: string;
  };
  delay: number;
}

function NotificationBenefit({ benefit, delay }: NotificationBenefitProps) {
  return (
    <Animated.View
      entering={FadeInUp.duration(600).delay(delay)}
      className="flex-row items-center"
    >
      <View
        className="w-12 h-12 rounded-full items-center justify-center mr-4"
        style={{ backgroundColor: benefit.color + "20" }}
      >
        <Ionicons name={benefit.icon} size={24} color={benefit.color} />
      </View>
      <View className="flex-1">
        <Text className="text-base font-poppins-semibold text-gray-900">
          {benefit.title}
        </Text>
        <Text className="text-sm text-gray-600 font-poppins-regular">
          {benefit.description}
        </Text>
      </View>
    </Animated.View>
  );
}
