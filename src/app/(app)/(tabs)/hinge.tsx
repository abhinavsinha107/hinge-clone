import { useMyProfile } from "@/api/my-profile";
import { Card } from "@/components/card";
import { calculateProfileCompletion } from "@/utils/profile-completion";
import { Ionicons } from "@expo/vector-icons";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from "expo-image";
import { Link, router, Stack } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
import HingeLogo from "~/assets/images/hinge-logo.svg";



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
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
      <Animated.View
        className="h-full rounded-full"
        style={{
          width: widthInterpolation,
          backgroundColor: percentage >= 80 ? '#10B981' : percentage >= 50 ? '#F59E0B' : '#EF4444',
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
  children 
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
    extrapolate: 'clamp',
  });

  const strokeColor = percentage >= 80 ? '#10B981' : percentage >= 50 ? '#F59E0B' : '#EF4444';

  return (
    <View style={{ width: size, height: size }} className="relative">
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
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
  
  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />
      <View className="px-5 border-b border-neutral-300">
        <View className="flex-row items-center justify-between">
          <HingeLogo width={64} />
          <View className="flex-row items-center gap-4">
            <Link href={"/preferences"} suppressHighlighting>
              <Ionicons name="options-outline" className="text-2xl" />
            </Link>
            <Link href={"/settings"} suppressHighlighting>
              <Ionicons name="settings-outline" className="text-2xl" />
            </Link>
          </View>
        </View>

        {/* Profile Completion Section */}
        <View className="mt-4 mb-6">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-lg font-poppins-semibold text-gray-800">
              Profile Completion
            </Text>
            <Text className="text-lg font-poppins-bold text-gray-900">
              {completionPercentage}%
            </Text>
          </View>
          
          <AnimatedProgressBar percentage={completionPercentage} />
          
          <View className="flex-row items-center mt-2">
            <Ionicons 
              name={completionPercentage >= 80 ? "checkmark-circle" : "information-circle"} 
              className={`text-sm mr-1 ${
                completionPercentage >= 80 ? 'text-green-500' : 'text-orange-500'
              }`}
            />
            <Text className="text-sm text-gray-600">
              {completionPercentage >= 80 
                ? "Great! Your profile looks complete" 
                : completionPercentage >= 50
                ? "Almost there! Add more details to stand out"
                : "Complete your profile to get more matches"
              }
            </Text>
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
          <View className="flex-row items-center gap-2 mt-2">
            <Text className="text-2xl font-poppins-semibold">
              {profile?.first_name}
            </Text>
            <MaterialIcons name="verified" size={24} color="blue" />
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
