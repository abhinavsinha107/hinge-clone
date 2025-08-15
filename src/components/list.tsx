import { PrivateProfile } from "@/api/my-profile/types";
import { cn } from "@/utils/cn";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Href, Link } from "expo-router";
import { FC } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

interface Props {
  data: {
    title: string;
    getValue: (profile: PrivateProfile) => string;
    route: string;
  }[];
  title: string;
  profile: PrivateProfile;
}

const getCategoryIcon = (title: string) => {
  switch (title) {
    case "Essentials":
      return { name: "person-circle-outline" as const, color: "#3B82F6" };
    case "Lifestyle":
      return { name: "heart-outline" as const, color: "#10B981" };
    case "Values & Future":
      return { name: "flag-outline" as const, color: "#8B5CF6" };
    default:
      return { name: "list-outline" as const, color: "#6B7280" };
  }
};

const getCategoryColor = (title: string) => {
  switch (title) {
    case "Essentials":
      return "border-blue-200 bg-blue-50";
    case "Lifestyle":
      return "border-green-200 bg-green-50";
    case "Values & Future":
      return "border-purple-200 bg-purple-50";
    default:
      return "border-gray-200 bg-gray-50";
  }
};

const getRequiredFields = (category: string): string[] => {
  switch (category) {
    case "Essentials":
      return ["Name", "Age", "Location", "Gender"];
    case "Lifestyle":
      return [];
    case "Values & Future":
      return ["What I'm Looking For", "I'm interested in"];
    default:
      return [];
  }
};

export const List: FC<Props> = ({ title, data, profile }) => {
  const categoryIcon = getCategoryIcon(title);
  const categoryStyle = getCategoryColor(title);
  const requiredFields = getRequiredFields(title);

  // Calculate completion for this category
  const filledCount = data.filter((item) => {
    const value = item.getValue(profile);
    return (
      value &&
      value !== "None" &&
      value !== "Add your story" &&
      !value.includes("Add ")
    );
  }).length;
  const completionPercentage = Math.round((filledCount / data.length) * 100);

  return (
    <View>
      <FlatList
        scrollEnabled={false}
        data={data}
        keyExtractor={(item) => item.title}
        ListHeaderComponent={() => {
          return (
            <View className="mb-3">
              <View className="flex-row items-center gap-2 mb-1">
                <Ionicons
                  name={categoryIcon.name}
                  size={24}
                  color={categoryIcon.color}
                />
                <Text className="text-lg font-poppins-semibold flex-1">
                  {title}
                </Text>
                <View className="flex-row items-center gap-1">
                  <Text className="text-xs text-gray-500">
                    {filledCount}/{data.length}
                  </Text>
                  <View className="w-12 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <View
                      className="h-full bg-gray-600 rounded-full"
                      style={{
                        width: `${completionPercentage}%`,
                        backgroundColor:
                          completionPercentage === 100
                            ? "#10B981"
                            : completionPercentage >= 50
                              ? "#F59E0B"
                              : "#EF4444",
                      }}
                    />
                  </View>
                </View>
              </View>
              <View
                className={cn(
                  "h-0.5 rounded-full",
                  categoryStyle.split(" ")[0],
                )}
              />
            </View>
          );
        }}
        renderItem={({ item }) => {
          const isRequired = requiredFields.includes(item.title);
          const isEmpty =
            item.getValue(profile) === "None" ||
            item.getValue(profile).includes("Add ");
          const needsAttention = isRequired && isEmpty;

          return (
            <Link href={item.route as Href} asChild>
              <Pressable
                className={cn(
                  "flex-row items-center justify-between pr-5 border-b border-neutral-100 py-3.5",
                  "active:bg-gray-50",
                )}
              >
                <View className="flex-1">
                  <View className="flex-row items-center gap-1">
                    <Text
                      className={cn("text-base font-poppins-regular", {
                        "text-red-600 font-poppins-medium": needsAttention,
                      })}
                    >
                      {item.title}
                    </Text>
                    {isRequired && (
                      <View
                        className={cn(
                          "px-1.5 py-0.5 rounded-full",
                          isEmpty ? "bg-red-100" : "bg-green-100",
                        )}
                      >
                        <Text
                          className={cn(
                            "text-[10px] font-poppins-medium",
                            isEmpty ? "text-red-600" : "text-green-600",
                          )}
                        >
                          {isEmpty ? "REQUIRED" : "✓"}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    className={cn("text-sm font-poppins-light mt-0.5", {
                      "text-red-600 italic": needsAttention,
                      "text-gray-600": !needsAttention && isEmpty,
                      "text-gray-800": !isEmpty,
                    })}
                    numberOfLines={1}
                  >
                    {item.getValue(profile!)}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  {isEmpty && (
                    <View
                      className={cn(
                        "w-2 h-2 rounded-full",
                        needsAttention ? "bg-red-500" : "bg-gray-300",
                      )}
                    />
                  )}
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={needsAttention ? "#DC2626" : "#9CA3AF"}
                  />
                </View>
              </Pressable>
            </Link>
          );
        }}
      />
    </View>
  );
};
