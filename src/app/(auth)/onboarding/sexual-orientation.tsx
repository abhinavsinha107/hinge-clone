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

const ORIENTATION_OPTIONS = [
  {
    id: "straight",
    label: "Straight",
    description: "Attracted to opposite gender",
  },
  {
    id: "gay",
    label: "Gay",
    description: "Men attracted to men",
  },
  {
    id: "lesbian",
    label: "Lesbian",
    description: "Women attracted to women",
  },
  {
    id: "bisexual",
    label: "Bisexual",
    description: "Attracted to multiple genders",
  },
  {
    id: "pansexual",
    label: "Pansexual",
    description: "Attracted regardless of gender",
  },
  {
    id: "asexual",
    label: "Asexual",
    description: "Little to no sexual attraction",
  },
  {
    id: "demisexual",
    label: "Demisexual",
    description: "Attraction after emotional bond",
  },
  {
    id: "queer",
    label: "Queer",
    description: "Not exclusively heterosexual",
  },
  {
    id: "questioning",
    label: "Questioning",
    description: "Exploring my sexuality",
  },
];

export default function SexualOrientationScreen() {
  const { data, setSexualOrientation, nextStep, skipStep } = useOnboardingStore();
  const [selectedOrientations, setSelectedOrientations] = useState<string[]>(
    data.sexualOrientation || []
  );
  const buttonScale = useSharedValue(1);

  const isValid = selectedOrientations.length > 0;

  const handleContinue = () => {
    if (!isValid) return;

    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    setSexualOrientation(selectedOrientations);
    nextStep();
    router.push("/onboarding/looking-for");
  };

  const handleSkip = () => {
    skipStep();
    router.push("/onboarding/looking-for");
  };

  const toggleOrientation = (orientationId: string) => {
    setSelectedOrientations(prev => {
      if (prev.includes(orientationId)) {
        return prev.filter(id => id !== orientationId);
      } else {
        return [...prev, orientationId];
      }
    });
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
              What's your sexual orientation?
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              Select all that apply. You can update this anytime.
            </Text>
          </Animated.View>

          {/* Orientation Options */}
          <View className="flex-1 py-8">
            <Animated.View
              entering={FadeInUp.duration(600).delay(400)}
              className="mb-4"
            >
              <Text className="text-sm text-gray-500 font-poppins-regular mb-4">
                {selectedOrientations.length > 0
                  ? `${selectedOrientations.length} selected`
                  : "Select at least one"}
              </Text>
            </Animated.View>

            {ORIENTATION_OPTIONS.map((option, index) => (
              <OrientationOption
                key={option.id}
                option={option}
                isSelected={selectedOrientations.includes(option.id)}
                onPress={() => toggleOrientation(option.id)}
                delay={400 + index * 50}
              />
            ))}

            {/* Privacy Note */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(900)}
              className="bg-blue-50 rounded-xl p-4 mt-6"
            >
              <View className="flex-row items-start">
                <Ionicons name="shield-checkmark" size={20} color="#3b82f6" />
                <View className="ml-2 flex-1">
                  <Text className="text-sm font-poppins-semibold text-blue-900 mb-1">
                    Your privacy matters
                  </Text>
                  <Text className="text-sm text-blue-800 font-poppins-regular">
                    Your sexual orientation helps us find compatible matches.
                    You control who sees this information in your privacy settings.
                  </Text>
                </View>
              </View>
            </Animated.View>
          </View>

          {/* Action Buttons */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(1000)}
            className="mb-8"
          >
            <Animated.View style={animatedButtonStyle}>
              <TouchableOpacity
                onPress={handleContinue}
                disabled={!isValid}
                className="overflow-hidden rounded-full shadow-lg mb-3"
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={isValid ? ["#f43f5e", "#ec4899"] : ["#e5e7eb", "#d1d5db"]}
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

            <TouchableOpacity
              onPress={handleSkip}
              className="py-3"
            >
              <Text className="text-gray-600 font-poppins-medium text-center">
                Skip for now
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface OrientationOptionProps {
  option: {
    id: string;
    label: string;
    description: string;
  };
  isSelected: boolean;
  onPress: () => void;
  delay: number;
}

function OrientationOption({ option, isSelected, onPress, delay }: OrientationOptionProps) {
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
    const borderColor = interpolate(
      borderWidth.value,
      [1, 2],
      [0.2, 1]
    );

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
      <Animated.View style={animatedStyle} className="rounded-xl">
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.8}
          className={`p-4 rounded-xl ${
            isSelected ? "bg-pink-50" : "bg-white"
          }`}
        >
          <View className="flex-row items-center justify-between">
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

            <View
              className={`w-6 h-6 rounded-full items-center justify-center ml-3 ${
                isSelected ? "bg-pink-500" : "bg-gray-200"
              }`}
            >
              {isSelected && (
                <Ionicons name="checkmark" size={16} color="white" />
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}
