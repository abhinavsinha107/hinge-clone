import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";

const RELATIONSHIP_OPTIONS = [
  {
    id: "long-term",
    label: "Long-term relationship",
    description: "Looking for something serious and committed",
    icon: "heart" as const,
    color: "#ec4899",
  },
  {
    id: "long-term-open",
    label: "Long-term, open to short",
    description: "Want something serious but open to seeing where it goes",
    icon: "heart-half" as const,
    color: "#f97316",
  },
  {
    id: "short-term",
    label: "Short-term dating",
    description: "Looking for something casual and fun",
    icon: "wine" as const,
    color: "#8b5cf6",
  },
  {
    id: "short-term-open",
    label: "Short-term, open to long",
    description: "Casual for now but could become more",
    icon: "trending-up" as const,
    color: "#3b82f6",
  },
  {
    id: "new-friends",
    label: "New friends",
    description: "Looking to expand my social circle",
    icon: "people" as const,
    color: "#10b981",
  },
  {
    id: "figuring-out",
    label: "Still figuring it out",
    description: "Open to different possibilities",
    icon: "compass" as const,
    color: "#6366f1",
  },
];

export default function LookingForScreen() {
  const { data, setLookingFor, nextStep } = useOnboardingStore();
  const [selectedOption, setSelectedOption] = useState(data.lookingFor || "");
  const buttonScale = useSharedValue(1);

  const isValid = selectedOption !== "";

  const handleContinue = () => {
    if (!isValid) return;

    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    // Navigate to next step (data already saved on selection)
    nextStep();
    router.push("/onboarding/location");
  };

  const handleSelectOption = (optionId: string) => {
    setSelectedOption(optionId);
    // Save immediately to store
    setLookingFor(optionId);
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-5">
          {/* Header */}
          <Animated.View
            entering={FadeInDown.duration(600).delay(200)}
            className="mt-20"
          >
            <Text className="text-3xl font-playfair-bold text-gray-900">
              What are you looking for?
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              This helps us match you with people who want the same thing
            </Text>
          </Animated.View>

          {/* Relationship Options */}
          <View className="flex-1 justify-center py-8">
            {RELATIONSHIP_OPTIONS.map((option, index) => (
              <RelationshipOption
                key={option.id}
                option={option}
                isSelected={selectedOption === option.id}
                onPress={() => handleSelectOption(option.id)}
                delay={400 + index * 80}
              />
            ))}

            {/* Tip */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(900)}
              className="bg-amber-50 rounded-xl p-4 mt-6"
            >
              <View className="flex-row items-start">
                <Ionicons name="bulb" size={20} color="#f59e0b" />
                <View className="ml-2 flex-1">
                  <Text className="text-sm font-poppins-semibold text-amber-900 mb-1">
                    Be honest about what you want
                  </Text>
                  <Text className="text-sm text-amber-800 font-poppins-regular">
                    Being clear about your intentions leads to better matches
                    and more meaningful connections. You can always update this
                    later.
                  </Text>
                </View>
              </View>
            </Animated.View>
          </View>

          {/* Continue Button */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(1100)}
            className="mb-8"
          >
            <Animated.View style={animatedButtonStyle}>
              <TouchableOpacity
                onPress={handleContinue}
                disabled={!isValid}
                className="overflow-hidden rounded-full shadow-lg"
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={
                    isValid ? ["#f43f5e", "#ec4899"] : ["#e5e7eb", "#d1d5db"]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="px-8 py-4 flex-row items-center justify-center"
                >
                  <Text
                    className={`font-poppins-semibold text-lg ${
                      isValid ? "text-white" : "text-gray-400"
                    }`}
                  >
                    Continue
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={isValid ? "white" : "#9ca3af"}
                    style={{ marginLeft: 8 }}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface RelationshipOptionProps {
  option: {
    id: string;
    label: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  };
  isSelected: boolean;
  onPress: () => void;
  delay: number;
}

function RelationshipOption({
  option,
  isSelected,
  onPress,
  delay,
}: RelationshipOptionProps) {
  const scale = useSharedValue(1);
  const borderWidth = useSharedValue(isSelected ? 2 : 1);
  const iconScale = useSharedValue(isSelected ? 1 : 0.9);

  React.useEffect(() => {
    borderWidth.value = withTiming(isSelected ? 2 : 1, { duration: 200 });
    iconScale.value = withSpring(isSelected ? 1 : 0.9);
  }, [isSelected]);

  const handlePress = () => {
    scale.value = withSpring(0.95, {}, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => {
    const borderColor = interpolate(borderWidth.value, [1, 2], [0.2, 1]);

    return {
      transform: [{ scale: scale.value }],
      borderWidth: borderWidth.value,
      borderColor: `rgba(236, 72, 153, ${borderColor})`,
    };
  });

  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: iconScale.value }],
    };
  });

  return (
    <Animated.View
      entering={FadeInUp.duration(600).delay(delay)}
      className="mb-3"
    >
      <Animated.View style={animatedStyle} className="rounded-2xl">
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.8}
          className={`p-4 rounded-2xl ${
            isSelected ? "bg-pink-50" : "bg-white"
          }`}
        >
          <View className="flex-row items-center">
            <Animated.View
              style={animatedIconStyle}
              className={`w-14 h-14 rounded-full items-center justify-center mr-4 ${
                isSelected ? "opacity-100" : "opacity-80"
              }`}
              backgroundColor={isSelected ? option.color + "20" : "#f3f4f6"}
            >
              <Ionicons
                name={option.icon}
                size={28}
                color={isSelected ? option.color : "#6b7280"}
              />
            </Animated.View>

            <View className="flex-1">
              <Text
                className={`text-base font-poppins-semibold ${
                  isSelected ? "text-pink-900" : "text-gray-900"
                }`}
              >
                {option.label}
              </Text>
              <Text
                className={`text-sm font-poppins-regular mt-1 ${
                  isSelected ? "text-pink-700" : "text-gray-600"
                }`}
              >
                {option.description}
              </Text>
            </View>

            {isSelected && (
              <View className="w-6 h-6 bg-pink-500 rounded-full items-center justify-center ml-2">
                <Ionicons name="checkmark" size={16} color="white" />
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}
