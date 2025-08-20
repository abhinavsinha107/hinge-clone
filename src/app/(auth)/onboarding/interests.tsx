import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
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

const { width: screenWidth } = Dimensions.get("window");

const INTEREST_CATEGORIES = [
  {
    id: "hobbies",
    name: "Hobbies & Activities",
    icon: "brush" as const,
    interests: [
      "Photography", "Painting", "Drawing", "Writing", "Reading",
      "Gaming", "Board Games", "Puzzles", "Collecting", "DIY Projects",
      "Gardening", "Cooking", "Baking", "Wine Tasting", "Coffee"
    ],
  },
  {
    id: "sports",
    name: "Sports & Fitness",
    icon: "fitness" as const,
    interests: [
      "Yoga", "Running", "Gym", "CrossFit", "Swimming",
      "Cycling", "Hiking", "Rock Climbing", "Tennis", "Basketball",
      "Soccer", "Volleyball", "Martial Arts", "Dancing", "Pilates"
    ],
  },
  {
    id: "entertainment",
    name: "Entertainment",
    icon: "film" as const,
    interests: [
      "Movies", "TV Shows", "Anime", "Documentaries", "Stand-up Comedy",
      "Theater", "Concerts", "Music Festivals", "Museums", "Art Galleries",
      "Live Music", "Podcasts", "Audiobooks", "YouTube", "TikTok"
    ],
  },
  {
    id: "music",
    name: "Music",
    icon: "musical-notes" as const,
    interests: [
      "Pop", "Rock", "Hip Hop", "R&B", "Jazz",
      "Classical", "Electronic", "Country", "Indie", "K-Pop",
      "Latin", "Reggae", "Metal", "Folk", "Blues"
    ],
  },
  {
    id: "travel",
    name: "Travel & Adventure",
    icon: "airplane" as const,
    interests: [
      "Beach Vacations", "City Breaks", "Road Trips", "Backpacking", "Camping",
      "Solo Travel", "Luxury Travel", "Food Tourism", "Adventure Sports", "Cruises",
      "Cultural Tourism", "Eco-Tourism", "Staycations", "Van Life", "Digital Nomad"
    ],
  },
  {
    id: "lifestyle",
    name: "Lifestyle",
    icon: "heart" as const,
    interests: [
      "Fashion", "Beauty", "Wellness", "Meditation", "Mindfulness",
      "Self-care", "Sustainability", "Minimalism", "Volunteering", "Charity",
      "Personal Growth", "Spirituality", "Astrology", "Night Life", "Brunch"
    ],
  },
];

const MINIMUM_INTERESTS = 3;
const MAXIMUM_INTERESTS = 10;

export default function InterestsScreen() {
  const { data, setInterests, nextStep } = useOnboardingStore();
  const [selectedInterests, setSelectedInterests] = useState<string[]>(data.interests || []);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(["hobbies"]);
  const buttonScale = useSharedValue(1);

  const isValid = selectedInterests.length >= MINIMUM_INTERESTS;

  const handleContinue = () => {
    if (!isValid) return;

    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    setInterests(selectedInterests);
    nextStep();
    router.push("/onboarding/lifestyle");
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => {
      if (prev.includes(interest)) {
        return prev.filter(i => i !== interest);
      } else if (prev.length < MAXIMUM_INTERESTS) {
        return [...prev, interest];
      }
      return prev;
    });
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      }
      return [...prev, categoryId];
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
              What are you interested in?
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              Select at least {MINIMUM_INTERESTS} interests (max {MAXIMUM_INTERESTS})
            </Text>
          </Animated.View>

          {/* Selection Counter */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(400)}
            className="mt-6 mb-4"
          >
            <View className="bg-pink-50 rounded-full px-4 py-2 self-start">
              <Text className="text-sm font-poppins-semibold text-pink-600">
                {selectedInterests.length} selected
              </Text>
            </View>
          </Animated.View>

          {/* Interest Categories */}
          <View className="flex-1 pb-8">
            {INTEREST_CATEGORIES.map((category, categoryIndex) => (
              <InterestCategory
                key={category.id}
                category={category}
                selectedInterests={selectedInterests}
                isExpanded={expandedCategories.includes(category.id)}
                onToggleCategory={() => toggleCategory(category.id)}
                onToggleInterest={toggleInterest}
                delay={500 + categoryIndex * 100}
              />
            ))}

            {/* Tips */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(800)}
              className="bg-purple-50 rounded-xl p-4 mt-6"
            >
              <View className="flex-row items-start">
                <Ionicons name="bulb" size={20} color="#7c3aed" />
                <View className="ml-2 flex-1">
                  <Text className="text-sm font-poppins-semibold text-purple-900 mb-1">
                    Choose wisely
                  </Text>
                  <Text className="text-sm text-purple-800 font-poppins-regular">
                    Your interests help us match you with like-minded people and
                    suggest conversation starters. Be genuine!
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

            <Text className="text-xs text-gray-500 text-center mt-4 font-poppins-regular">
              {selectedInterests.length < MINIMUM_INTERESTS
                ? `Select ${MINIMUM_INTERESTS - selectedInterests.length} more interest${
                    MINIMUM_INTERESTS - selectedInterests.length > 1 ? "s" : ""
                  }`
                : selectedInterests.length === MAXIMUM_INTERESTS
                ? "Maximum interests selected"
                : `You can select ${MAXIMUM_INTERESTS - selectedInterests.length} more`}
            </Text>
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface InterestCategoryProps {
  category: {
    id: string;
    name: string;
    icon: keyof typeof Ionicons.glyphMap;
    interests: string[];
  };
  selectedInterests: string[];
  isExpanded: boolean;
  onToggleCategory: () => void;
  onToggleInterest: (interest: string) => void;
  delay: number;
}

function InterestCategory({
  category,
  selectedInterests,
  isExpanded,
  onToggleCategory,
  onToggleInterest,
  delay,
}: InterestCategoryProps) {
  const rotation = useSharedValue(isExpanded ? 180 : 0);

  React.useEffect(() => {
    rotation.value = withTiming(isExpanded ? 180 : 0, { duration: 200 });
  }, [isExpanded]);

  const animatedChevronStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  const selectedCount = category.interests.filter(i => selectedInterests.includes(i)).length;

  return (
    <Animated.View
      entering={FadeInUp.duration(600).delay(delay)}
      className="mb-4"
    >
      <TouchableOpacity
        onPress={onToggleCategory}
        className="flex-row items-center justify-between bg-gray-50 rounded-xl p-4"
        activeOpacity={0.7}
      >
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 bg-white rounded-full items-center justify-center mr-3">
            <Ionicons name={category.icon} size={20} color="#6b7280" />
          </View>
          <View className="flex-1">
            <Text className="text-base font-poppins-semibold text-gray-900">
              {category.name}
            </Text>
            {selectedCount > 0 && (
              <Text className="text-sm text-gray-600 font-poppins-regular">
                {selectedCount} selected
              </Text>
            )}
          </View>
        </View>
        <Animated.View style={animatedChevronStyle}>
          <Ionicons name="chevron-down" size={20} color="#6b7280" />
        </Animated.View>
      </TouchableOpacity>

      {isExpanded && (
        <View className="flex-row flex-wrap gap-2 mt-3 px-2">
          {category.interests.map((interest) => (
            <InterestTag
              key={interest}
              interest={interest}
              isSelected={selectedInterests.includes(interest)}
              onPress={() => onToggleInterest(interest)}
            />
          ))}
        </View>
      )}
    </Animated.View>
  );
}

interface InterestTagProps {
  interest: string;
  isSelected: boolean;
  onPress: () => void;
}

function InterestTag({ interest, isSelected, onPress }: InterestTagProps) {
  const scale = useSharedValue(1);

  const handlePress = () => {
    scale.value = withSpring(0.9, {}, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPress={handlePress}
        className={`px-4 py-2 rounded-full ${
          isSelected ? "bg-pink-500" : "bg-white border border-gray-300"
        }`}
        activeOpacity={0.7}
      >
        <Text
          className={`text-sm font-poppins-medium ${
            isSelected ? "text-white" : "text-gray-700"
          }`}
        >
          {interest}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
