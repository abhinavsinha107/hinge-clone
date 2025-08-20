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

const LIFESTYLE_OPTIONS = {
  drinking: {
    label: "Drinking",
    icon: "wine" as const,
    options: [
      { id: "never", label: "Never", description: "I don't drink" },
      { id: "rarely", label: "Rarely", description: "Special occasions only" },
      { id: "socially", label: "Socially", description: "When I'm out with friends" },
      { id: "regularly", label: "Regularly", description: "Most weekends" },
      { id: "prefer-not-to-say", label: "Prefer not to say", description: "" },
    ],
  },
  smoking: {
    label: "Smoking",
    icon: "ban" as const,
    options: [
      { id: "never", label: "Never", description: "I don't smoke" },
      { id: "occasionally", label: "Occasionally", description: "Sometimes socially" },
      { id: "regularly", label: "Regularly", description: "Yes, I smoke" },
      { id: "trying-to-quit", label: "Trying to quit", description: "Working on it" },
      { id: "prefer-not-to-say", label: "Prefer not to say", description: "" },
    ],
  },
  exercising: {
    label: "Exercise",
    icon: "fitness" as const,
    options: [
      { id: "never", label: "Never", description: "Not my thing" },
      { id: "rarely", label: "Rarely", description: "Once in a while" },
      { id: "sometimes", label: "Sometimes", description: "When I can" },
      { id: "regularly", label: "Regularly", description: "3-4 times a week" },
      { id: "daily", label: "Daily", description: "Every day" },
    ],
  },
  pets: {
    label: "Pets",
    icon: "paw" as const,
    options: [
      { id: "have-dogs", label: "Dog owner", description: "I have dog(s)" },
      { id: "have-cats", label: "Cat owner", description: "I have cat(s)" },
      { id: "have-other", label: "Other pets", description: "Birds, fish, etc." },
      { id: "no-pets", label: "No pets", description: "Don't have any" },
      { id: "allergic", label: "Allergic", description: "Can't be around pets" },
    ],
  },
  kids: {
    label: "Children",
    icon: "people" as const,
    options: [
      { id: "have-kids", label: "Have kids", description: "And they're my world" },
      { id: "want-kids", label: "Want kids", description: "Someday" },
      { id: "dont-want-kids", label: "Don't want kids", description: "Not for me" },
      { id: "not-sure", label: "Not sure yet", description: "Haven't decided" },
      { id: "prefer-not-to-say", label: "Prefer not to say", description: "" },
    ],
  },
  religion: {
    label: "Religion",
    icon: "globe" as const,
    options: [
      { id: "agnostic", label: "Agnostic", description: "" },
      { id: "atheist", label: "Atheist", description: "" },
      { id: "buddhist", label: "Buddhist", description: "" },
      { id: "christian", label: "Christian", description: "" },
      { id: "hindu", label: "Hindu", description: "" },
      { id: "jewish", label: "Jewish", description: "" },
      { id: "muslim", label: "Muslim", description: "" },
      { id: "spiritual", label: "Spiritual", description: "Not religious" },
      { id: "other", label: "Other", description: "" },
      { id: "prefer-not-to-say", label: "Prefer not to say", description: "" },
    ],
  },
  politicalViews: {
    label: "Political Views",
    icon: "flag" as const,
    options: [
      { id: "liberal", label: "Liberal", description: "" },
      { id: "moderate", label: "Moderate", description: "" },
      { id: "conservative", label: "Conservative", description: "" },
      { id: "apolitical", label: "Not political", description: "" },
      { id: "prefer-not-to-say", label: "Prefer not to say", description: "" },
    ],
  },
};

export default function LifestyleScreen() {
  const { data, updateLifestyle, nextStep } = useOnboardingStore();
  const [lifestyle, setLifestyle] = useState(data.lifestyle || {});
  const [expandedSections, setExpandedSections] = useState<string[]>(["drinking"]);
  const buttonScale = useSharedValue(1);

  const handleContinue = () => {
    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    updateLifestyle(lifestyle);
    nextStep();
    router.push("/onboarding/notifications");
  };

  const handleSkip = () => {
    nextStep();
    router.push("/onboarding/notifications");
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      if (prev.includes(section)) {
        return prev.filter(s => s !== section);
      }
      return [...prev, section];
    });
  };

  const updateLifestyleOption = (category: string, value: string) => {
    setLifestyle(prev => ({ ...prev, [category]: value }));
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const filledSections = Object.keys(lifestyle).length;
  const totalSections = Object.keys(LIFESTYLE_OPTIONS).length;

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
              Tell us about your lifestyle
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              This helps us find compatible matches (all optional)
            </Text>
          </Animated.View>

          {/* Progress Indicator */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(400)}
            className="mt-6 mb-4"
          >
            <View className="bg-green-50 rounded-full px-4 py-2 self-start">
              <Text className="text-sm font-poppins-semibold text-green-600">
                {filledSections} of {totalSections} filled
              </Text>
            </View>
          </Animated.View>

          {/* Lifestyle Sections */}
          <View className="flex-1 pb-8">
            {Object.entries(LIFESTYLE_OPTIONS).map(([key, section], index) => (
              <LifestyleSection
                key={key}
                sectionKey={key}
                section={section}
                selectedValue={lifestyle[key as keyof typeof lifestyle]}
                isExpanded={expandedSections.includes(key)}
                onToggleSection={() => toggleSection(key)}
                onSelectOption={(value) => updateLifestyleOption(key, value)}
                delay={500 + index * 100}
              />
            ))}

            {/* Privacy Note */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(1200)}
              className="bg-gray-50 rounded-xl p-4 mt-6"
            >
              <View className="flex-row items-start">
                <Ionicons name="shield-checkmark" size={20} color="#6b7280" />
                <View className="ml-2 flex-1">
                  <Text className="text-sm font-poppins-semibold text-gray-700 mb-1">
                    Your preferences are private
                  </Text>
                  <Text className="text-sm text-gray-600 font-poppins-regular">
                    These details help us find better matches. You choose what to share
                    on your profile and can update these anytime.
                  </Text>
                </View>
              </View>
            </Animated.View>
          </View>

          {/* Action Buttons */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(1400)}
            className="mb-8"
          >
            <Animated.View style={animatedButtonStyle}>
              <TouchableOpacity
                onPress={handleContinue}
                className="overflow-hidden rounded-full shadow-lg mb-3"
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

            <TouchableOpacity
              onPress={handleSkip}
              className="py-3"
            >
              <Text className="text-gray-600 font-poppins-medium text-center">
                Skip all
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface LifestyleSectionProps {
  sectionKey: string;
  section: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    options: Array<{
      id: string;
      label: string;
      description: string;
    }>;
  };
  selectedValue?: string;
  isExpanded: boolean;
  onToggleSection: () => void;
  onSelectOption: (value: string) => void;
  delay: number;
}

function LifestyleSection({
  sectionKey,
  section,
  selectedValue,
  isExpanded,
  onToggleSection,
  onSelectOption,
  delay,
}: LifestyleSectionProps) {
  const rotation = useSharedValue(isExpanded ? 180 : 0);

  React.useEffect(() => {
    rotation.value = withTiming(isExpanded ? 180 : 0, { duration: 200 });
  }, [isExpanded]);

  const animatedChevronStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  const selectedOption = section.options.find(opt => opt.id === selectedValue);

  return (
    <Animated.View
      entering={FadeInUp.duration(600).delay(delay)}
      className="mb-4"
    >
      <TouchableOpacity
        onPress={onToggleSection}
        className={`flex-row items-center justify-between rounded-xl p-4 ${
          selectedValue ? "bg-pink-50" : "bg-gray-50"
        }`}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center flex-1">
          <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
            selectedValue ? "bg-pink-100" : "bg-white"
          }`}>
            <Ionicons
              name={section.icon}
              size={20}
              color={selectedValue ? "#ec4899" : "#6b7280"}
            />
          </View>
          <View className="flex-1">
            <Text className={`text-base font-poppins-semibold ${
              selectedValue ? "text-pink-900" : "text-gray-900"
            }`}>
              {section.label}
            </Text>
            {selectedOption && !isExpanded && (
              <Text className="text-sm text-pink-700 font-poppins-regular">
                {selectedOption.label}
              </Text>
            )}
          </View>
        </View>
        <Animated.View style={animatedChevronStyle}>
          <Ionicons
            name="chevron-down"
            size={20}
            color={selectedValue ? "#ec4899" : "#6b7280"}
          />
        </Animated.View>
      </TouchableOpacity>

      {isExpanded && (
        <View className="mt-2 px-2">
          {section.options.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => onSelectOption(option.id)}
              className={`flex-row items-center p-3 rounded-lg mb-2 ${
                selectedValue === option.id ? "bg-pink-100" : "bg-white"
              }`}
              activeOpacity={0.7}
            >
              <View className="flex-1">
                <Text className={`text-base font-poppins-medium ${
                  selectedValue === option.id ? "text-pink-900" : "text-gray-900"
                }`}>
                  {option.label}
                </Text>
                {option.description && (
                  <Text className={`text-sm font-poppins-regular ${
                    selectedValue === option.id ? "text-pink-700" : "text-gray-600"
                  }`}>
                    {option.description}
                  </Text>
                )}
              </View>
              <View className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                selectedValue === option.id
                  ? "bg-pink-500 border-pink-500"
                  : "border-gray-300"
              }`}>
                {selectedValue === option.id && (
                  <View className="w-2 h-2 bg-white rounded-full" />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </Animated.View>
  );
}
