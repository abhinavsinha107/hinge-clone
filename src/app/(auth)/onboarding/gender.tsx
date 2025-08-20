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
  interpolate,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";

const GENDER_OPTIONS = [
  {
    id: "man",
    label: "Man",
    icon: "male" as const,
    description: "I identify as a man",
  },
  {
    id: "woman",
    label: "Woman",
    icon: "female" as const,
    description: "I identify as a woman",
  },
  {
    id: "non-binary",
    label: "Non-binary",
    icon: "transgender" as const,
    description: "I don't identify as only man or woman",
  },
  {
    id: "other",
    label: "Prefer to self-describe",
    icon: "person" as const,
    description: "I'll describe my gender identity",
  },
  {
    id: "prefer-not-to-say",
    label: "Prefer not to say",
    icon: "remove" as const,
    description: "I'd rather not specify",
  },
];

export default function GenderScreen() {
  const { data, setGender, nextStep } = useOnboardingStore();
  const [selectedGender, setSelectedGender] = useState(data.gender || "");
  const buttonScale = useSharedValue(1);

  const isValid = selectedGender !== "";

  const handleContinue = () => {
    if (!isValid) return;

    // Animate button press
    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    // Navigate to next step (data already saved on selection)
    nextStep();
    router.push("/onboarding/pronouns");
  };

  const handleSelectGender = (genderId: string) => {
    setSelectedGender(genderId);
    // Save immediately to store
    setGender(genderId);

    // Haptic feedback would go here
    // HapticFeedback.selection();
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
              How do you identify?
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              This helps us find the right matches for you
            </Text>
          </Animated.View>

          {/* Gender Options */}
          <View className="flex-1 justify-center py-8">
            {GENDER_OPTIONS.map((option, index) => (
              <GenderOption
                key={option.id}
                option={option}
                isSelected={selectedGender === option.id}
                onPress={() => handleSelectGender(option.id)}
                delay={400 + index * 100}
              />
            ))}

            {/* Privacy Note */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(900)}
              className="bg-gray-50 rounded-xl p-4 mt-6"
            >
              <View className="flex-row items-start">
                <Ionicons name="lock-closed" size={16} color="#6b7280" />
                <View className="ml-2 flex-1">
                  <Text className="text-xs text-gray-600 font-poppins-regular">
                    Your gender identity is an important part of who you are.
                    You can update this in your profile settings anytime.
                  </Text>
                </View>
              </View>
            </Animated.View>
          </View>

          {/* Continue Button */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(1000)}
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

interface GenderOptionProps {
  option: {
    id: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    description: string;
  };
  isSelected: boolean;
  onPress: () => void;
  delay: number;
}

function GenderOption({
  option,
  isSelected,
  onPress,
  delay,
}: GenderOptionProps) {
  const scale = useSharedValue(1);
  const borderWidth = useSharedValue(isSelected ? 2 : 1);

  React.useEffect(() => {
    borderWidth.value = withTiming(isSelected ? 2 : 1, { duration: 200 });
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
            <View
              className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
                isSelected ? "bg-pink-100" : "bg-gray-100"
              }`}
            >
              <Ionicons
                name={option.icon}
                size={24}
                color={isSelected ? "#ec4899" : "#6b7280"}
              />
            </View>

            <View className="flex-1">
              <Text
                className={`text-base font-poppins-semibold ${
                  isSelected ? "text-pink-900" : "text-gray-900"
                }`}
              >
                {option.label}
              </Text>
              <Text
                className={`text-sm font-poppins-regular ${
                  isSelected ? "text-pink-700" : "text-gray-600"
                }`}
              >
                {option.description}
              </Text>
            </View>

            {isSelected && (
              <View className="w-6 h-6 bg-pink-500 rounded-full items-center justify-center">
                <Ionicons name="checkmark" size={16} color="white" />
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}
