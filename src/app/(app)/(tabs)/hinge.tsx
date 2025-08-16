import { useMyProfile } from "@/api/my-profile";
import { Card } from "@/components/card";
import {
  calculateProfileCompletion,
  getProfileCompletionDetails,
  getProfileStrength,
} from "@/utils/profile-completion";
import { Ionicons } from "@expo/vector-icons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { Link, router, Stack } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import HingeLogo from "~/assets/images/loverspot-logo-dark.svg";
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Animated Progress Bar Component
const AnimatedProgressBar = ({ percentage }: { percentage: number }) => {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: percentage,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const widthInterpolation = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
      <Animated.View
        className="h-full rounded-full"
        style={{
          width: widthInterpolation,
          backgroundColor:
            percentage >= 80
              ? "#10B981"
              : percentage >= 50
                ? "#F59E0B"
                : "#EF4444",
        }}
      />
    </View>
  );
};

// Animated Circular Progress Component
const AnimatedCircularProgress = ({
  percentage,
  size = 128,
  strokeWidth = 8,
  children,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: percentage,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
    extrapolate: "clamp",
  });

  const strokeColor =
    percentage >= 80 ? "#10B981" : percentage >= 50 ? "#F59E0B" : "#EF4444";

  return (
    <View style={{ width: size, height: size }} className="relative">
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        {/* Background circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Animated progress circle */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      {children}
    </View>
  );
};

export default function Page() {
  const { data: profile } = useMyProfile();
  const completionPercentage = calculateProfileCompletion(profile);
  const completionDetails = getProfileCompletionDetails(profile);
  const profileStrength = getProfileStrength(profile);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />
      <View className="px-5 border-b border-neutral-300">
        <View className="flex-row items-center justify-between">
          <HingeLogo width={100} />
          <View className="flex-row items-center gap-4">
            <Link href={"/preferences"} suppressHighlighting>
              <Ionicons name="options-outline" className="text-2xl" />
            </Link>
            <Link href={"/settings"} suppressHighlighting>
              <Ionicons name="settings-outline" className="text-2xl" />
            </Link>
          </View>
        </View>

        <View className="items-center gap-2 my-8">
          <AnimatedCircularProgress percentage={completionPercentage}>
            <Pressable
              className="absolute inset-2 rounded-full overflow-hidden"
              onPress={() => router.push("/profile")}
            >
              <Image
                source={profile?.avatar_url}
                className="flex-1 rounded-full bg-neutral-400"
              />
            </Pressable>
          </AnimatedCircularProgress>
          <View className="items-center mt-2">
            <View className="flex-row items-center gap-2 mb-3">
              <Text className="text-2xl font-poppins-semibold">
                {profile?.first_name}
              </Text>
              <MaterialIcons name="verified" size={24} color="blue" />
            </View>

            {/* Profile Detail Tags */}
            <View className="flex-row flex-wrap justify-center gap-2 max-w-xs">
              {profile?.dob && (
                <View className="bg-gray-100 px-3 py-1 rounded-full">
                  <Text className="text-sm font-medium text-gray-700">
                    {new Date().getFullYear() -
                      new Date(profile.dob).getFullYear()}
                  </Text>
                </View>
              )}
              {profile?.neighborhood && (
                <View className="bg-gray-100 px-3 py-1 rounded-full">
                  <Text className="text-sm font-medium text-gray-700">
                    {profile.neighborhood}
                  </Text>
                </View>
              )}
              {profile?.job_title?.name && (
                <View className="bg-gray-100 px-3 py-1 rounded-full">
                  <Text className="text-sm font-medium text-gray-700">
                    {profile.job_title.name}
                  </Text>
                </View>
              )}
              {profile?.education_level?.name && (
                <View className="bg-gray-100 px-3 py-1 rounded-full">
                  <Text className="text-sm font-medium text-gray-700">
                    {profile.education_level.name}
                  </Text>
                </View>
              )}
              {profile?.height_cm && (
                <View className="bg-gray-100 px-3 py-1 rounded-full">
                  <Text className="text-sm font-medium text-gray-700">
                    {Math.round(profile.height_cm / 2.54)}"
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
      <View className="flex-1 p-5 gap-4">
        <Card
          key={"help"}
          icon={<Ionicons name="help" className="text-2xl" />}
          title="Help Center"
          subtitle="Safety, Security, and more"
        />
        <Card
          key={"what-works"}
          icon={<Ionicons name="bulb-outline" className="text-2xl" />}
          title="What Works"
          subtitle="Check out our expert dating tips"
        />
      </View>
    </SafeAreaView>
  );
}
