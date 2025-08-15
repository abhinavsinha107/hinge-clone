import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { PrivateProfile } from "@/api/my-profile/types";
import { essentials } from "@/utils/profile-essentials";
import { lifestyle } from "@/utils/profile-lifestyle";
import { valuesFuture } from "@/utils/profile-values-future";
import { calculateProfileCompletion } from "@/utils/profile-completion";
import { datingPreferences } from "@/utils/profile-dating-preferences";
import { cn } from "@/utils/cn";

interface CategoryData {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bgColor: string;
  borderColor: string;
  fields: any[];
  description: string;
}

interface ProfileCategorySummaryProps {
  profile: PrivateProfile | null;
  onCategoryPress?: (category: string) => void;
}

export const ProfileCategorySummary: React.FC<ProfileCategorySummaryProps> = ({
  profile,
  onCategoryPress,
}) => {
  const categories: CategoryData[] = [
    {
      title: "Essentials",
      icon: "person-circle-outline",
      color: "#3B82F6",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      fields: essentials,
      description: "Core details about who you are",
    },
    {
      title: "Lifestyle",
      icon: "heart-outline",
      color: "#10B981",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      fields: lifestyle,
      description: "Your lifestyle and communication style",
    },
    {
      title: "Values & Future",
      icon: "flag-outline",
      color: "#8B5CF6",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      fields: valuesFuture,
      description: "Your beliefs and goals",
    },
    {
      title: "Dating Preferences",
      icon: "options-outline",
      color: "#EC4899",
      bgColor: "bg-pink-50",
      borderColor: "border-pink-200",
      fields: datingPreferences,
      description: "Your match preferences and desired qualities",
    },
  ];

  const calculateCategoryCompletion = (fields: any[]) => {
    if (!profile) return 0;
    const filledCount = fields.filter((field) => {
      const value = field.getValue(profile);
      return (
        value &&
        value !== "None" &&
        value !== "Add your story" &&
        !value.includes("Add ")
      );
    }).length;
    return Math.round((filledCount / fields.length) * 100);
  };

  const calculateCategoryDetails = (fields: any[]) => {
    if (!profile) return { filled: 0, total: fields.length, missing: [] };

    const missing: string[] = [];
    let filled = 0;

    fields.forEach((field) => {
      const value = field.getValue(profile);
      if (
        value &&
        value !== "None" &&
        value !== "Add your story" &&
        !value.includes("Add ")
      ) {
        filled++;
      } else {
        missing.push(field.title);
      }
    });

    return { filled, total: fields.length, missing };
  };

  const overallCompletion = calculateProfileCompletion(profile);

  return (
    <View className="p-5">
      {/* Overall Progress Header */}
      <View className="mb-6">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-xl font-poppins-semibold">
            Profile Strength
          </Text>
          <View className="flex-row items-center gap-2">
            <Text
              className="text-2xl font-poppins-bold"
              style={{
                color:
                  overallCompletion >= 80
                    ? "#10B981"
                    : overallCompletion >= 50
                      ? "#F59E0B"
                      : "#EF4444",
              }}
            >
              {overallCompletion}%
            </Text>
            {overallCompletion === 100 && (
              <MaterialIcons name="verified" size={24} color="#10B981" />
            )}
          </View>
        </View>

        {/* Overall Progress Bar */}
        <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <View
            className="h-full rounded-full transition-all"
            style={{
              width: `${overallCompletion}%`,
              backgroundColor:
                overallCompletion >= 80
                  ? "#10B981"
                  : overallCompletion >= 50
                    ? "#F59E0B"
                    : "#EF4444",
            }}
          />
        </View>

        {/* Progress Message */}
        <Text className="text-xs text-gray-500 mt-2">
          {overallCompletion < 50
            ? "Add more details to improve your matches"
            : overallCompletion < 80
              ? "Your profile is looking good, keep going!"
              : overallCompletion < 100
                ? "Almost there! Just a few more details"
                : "Your profile is complete! 🎉"}
        </Text>
      </View>

      {/* Category Cards */}
      <View className="gap-3">
        {categories.map((category) => {
          const completion = calculateCategoryCompletion(category.fields);
          const details = calculateCategoryDetails(category.fields);
          const isComplete = completion === 100;

          return (
            <TouchableOpacity
              key={category.title}
              onPress={() => onCategoryPress?.(category.title)}
              className={cn(
                "p-4 rounded-xl border",
                category.bgColor,
                category.borderColor,
                "active:opacity-80",
              )}
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  {/* Category Header */}
                  <View className="flex-row items-center gap-2 mb-1">
                    <Ionicons
                      name={category.icon}
                      size={20}
                      color={category.color}
                    />
                    <Text className="text-base font-poppins-semibold">
                      {category.title}
                    </Text>
                    {isComplete && (
                      <View className="bg-green-100 px-2 py-0.5 rounded-full">
                        <Text className="text-[10px] text-green-600 font-poppins-medium">
                          COMPLETE
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Description */}
                  <Text className="text-xs text-gray-600 mb-2">
                    {category.description}
                  </Text>

                  {/* Progress Info */}
                  <View className="flex-row items-center gap-2">
                    <Text
                      className="text-sm font-poppins-medium"
                      style={{ color: category.color }}
                    >
                      {details.filled}/{details.total} completed
                    </Text>
                    {!isComplete && details.missing.length > 0 && (
                      <Text className="text-xs text-gray-500" numberOfLines={1}>
                        • Missing: {details.missing.slice(0, 2).join(", ")}
                        {details.missing.length > 2 &&
                          ` +${details.missing.length - 2}`}
                      </Text>
                    )}
                  </View>

                  {/* Progress Bar */}
                  <View className="mt-2 h-1.5 bg-white/50 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: `${completion}%`,
                        backgroundColor: category.color,
                      }}
                    />
                  </View>
                </View>

                {/* Percentage Badge */}
                <View className="ml-3">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center"
                    style={{ backgroundColor: category.color + "20" }}
                  >
                    <Text
                      className="text-sm font-poppins-bold"
                      style={{ color: category.color }}
                    >
                      {completion}%
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Quick Actions */}
      {overallCompletion < 100 && (
        <View className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <View className="flex-row items-center gap-2">
            <Ionicons name="bulb-outline" size={16} color="#6B7280" />
            <Text className="text-xs font-poppins-medium text-gray-700">
              Quick Tip
            </Text>
          </View>
          <Text className="text-xs text-gray-600 mt-1">
            {overallCompletion < 30
              ? "Start with Essentials - add your basic information first"
              : overallCompletion < 60
                ? "Add photos and answers to make your profile stand out"
                : overallCompletion < 80
                  ? "Complete your Lifestyle and Values sections to find better matches"
                  : "Fine-tune your Dating Preferences for perfect matches"}
          </Text>
        </View>
      )}
    </View>
  );
};
