import { PrivateProfile } from "@/api/my-profile/types";
import { cn } from "@/utils/cn";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Href, Link } from "expo-router";
import { FC } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

interface PreferenceItem {
  title: string;
  getValue: (profile: PrivateProfile) => string;
  route: string;
  description?: string;
  required?: boolean;
}

interface Props {
  data: PreferenceItem[];
  title: string;
  profile: PrivateProfile;
}

const getPreferenceIcon = (title: string) => {
  switch (title) {
    case "I'm interested in":
      return { name: "people-outline" as const, color: "#EC4899" };
    case "Age Range":
      return { name: "calendar-outline" as const, color: "#3B82F6" };
    case "Maximum Distance":
      return { name: "location-outline" as const, color: "#10B981" };
    case "My Neighborhood":
      return { name: "map-outline" as const, color: "#F59E0B" };
    case "Ethnicity Preferences":
      return { name: "globe-outline" as const, color: "#8B5CF6" };
    default:
      return { name: "options-outline" as const, color: "#6B7280" };
  }
};

export const PreferencesList: FC<Props> = ({ title, data, profile }) => {
  // Calculate completion for preferences
  const filledCount = data.filter((item) => {
    const value = item.getValue(profile);
    return (
      value &&
      value !== "Set age range" &&
      value !== "Set distance" &&
      value !== "Set location" &&
      value !== "Everyone" &&
      value !== "Open to all"
    );
  }).length;

  const requiredCount = data.filter((item) => item.required).length;
  const requiredFilled = data.filter((item) => {
    if (!item.required) return false;
    const value = item.getValue(profile);
    return (
      value &&
      value !== "Set age range" &&
      value !== "Set distance" &&
      value !== "Set location"
    );
  }).length;

  const completionPercentage = Math.round((filledCount / data.length) * 100);
  const isComplete = requiredFilled === requiredCount;

  return (
    <View>
      <FlatList
        scrollEnabled={false}
        data={data}
        keyExtractor={(item) => item.title}
        ListHeaderComponent={() => {
          return (
            <View className="mb-4">
              {/* Header with icon and progress */}
              <View className="flex-row items-center gap-2 mb-2">
                <View className="w-10 h-10 rounded-full bg-pink-100 items-center justify-center">
                  <Ionicons name="heart-outline" size={20} color="#EC4899" />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-poppins-semibold">{title}</Text>
                  <Text className="text-xs text-gray-500">
                    Customize who you see and match with
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs font-poppins-medium text-gray-600">
                    {filledCount}/{data.length}
                  </Text>
                  <View className="flex-row items-center gap-1 mt-1">
                    {isComplete ? (
                      <MaterialIcons name="check-circle" size={16} color="#10B981" />
                    ) : (
                      <MaterialIcons name="info" size={16} color="#F59E0B" />
                    )}
                    <Text
                      className={cn(
                        "text-[10px] font-poppins-medium",
                        isComplete ? "text-green-600" : "text-yellow-600"
                      )}
                    >
                      {isComplete ? "COMPLETE" : `${requiredFilled}/${requiredCount} REQUIRED`}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Progress bar */}
              <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <View
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${completionPercentage}%`,
                    backgroundColor:
                      completionPercentage === 100
                        ? "#10B981"
                        : completionPercentage >= 60
                        ? "#F59E0B"
                        : "#EF4444",
                  }}
                />
              </View>

              {/* Helper text */}
              {!isComplete && (
                <View className="mt-2 px-3 py-2 bg-yellow-50 rounded-lg border border-yellow-200">
                  <Text className="text-xs text-yellow-700">
                    💡 Complete your preferences to see better matches
                  </Text>
                </View>
              )}
            </View>
          );
        }}
        renderItem={({ item }) => {
          const icon = getPreferenceIcon(item.title);
          const value = item.getValue(profile);
          const isEmpty =
            value === "Set age range" ||
            value === "Set distance" ||
            value === "Set location" ||
            value === "Everyone" ||
            value === "Open to all";
          const needsAttention = item.required && isEmpty;

          return (
            <Link href={item.route as Href} asChild>
              <Pressable
                className={cn(
                  "flex-row items-start p-4 mb-2 rounded-xl border",
                  needsAttention
                    ? "bg-red-50 border-red-200"
                    : isEmpty
                    ? "bg-gray-50 border-gray-200"
                    : "bg-white border-gray-200",
                  "active:opacity-80"
                )}
              >
                {/* Icon */}
                <View
                  className={cn(
                    "w-10 h-10 rounded-full items-center justify-center mr-3",
                    needsAttention ? "bg-red-100" : "bg-gray-100"
                  )}
                >
                  <Ionicons
                    name={icon.name}
                    size={20}
                    color={needsAttention ? "#DC2626" : icon.color}
                  />
                </View>

                {/* Content */}
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text
                      className={cn(
                        "text-base font-poppins-medium",
                        needsAttention && "text-red-700"
                      )}
                    >
                      {item.title}
                    </Text>
                    {item.required && (
                      <View
                        className={cn(
                          "px-2 py-0.5 rounded-full",
                          isEmpty ? "bg-red-100" : "bg-green-100"
                        )}
                      >
                        <Text
                          className={cn(
                            "text-[10px] font-poppins-medium",
                            isEmpty ? "text-red-600" : "text-green-600"
                          )}
                        >
                          {isEmpty ? "REQUIRED" : "SET"}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Current value */}
                  <Text
                    className={cn(
                      "text-sm mt-1",
                      isEmpty
                        ? "text-gray-400 italic font-poppins-light"
                        : "text-gray-700 font-poppins-regular"
                    )}
                  >
                    {value}
                  </Text>

                  {/* Description */}
                  {item.description && (
                    <Text className="text-xs text-gray-500 mt-1">
                      {item.description}
                    </Text>
                  )}
                </View>

                {/* Chevron */}
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={needsAttention ? "#DC2626" : "#9CA3AF"}
                />
              </Pressable>
            </Link>
          );
        }}
        ListFooterComponent={() => {
          return (
            <View className="mt-4 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-purple-200">
              <View className="flex-row items-start gap-3">
                <View className="w-8 h-8 rounded-full bg-purple-200 items-center justify-center">
                  <Ionicons name="sparkles" size={16} color="#7C3AED" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-poppins-semibold text-purple-900 mb-1">
                    Pro Tip
                  </Text>
                  <Text className="text-xs text-purple-700 leading-4">
                    Being specific about your preferences helps us find better matches.
                    Remember, you can always adjust these settings later!
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};
