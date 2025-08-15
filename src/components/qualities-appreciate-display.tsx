import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

interface Quality {
  id: number;
  name: string;
  icon: string;
  description?: string;
}

interface QualitiesAppreciateDisplayProps {
  qualities: Quality[];
  compact?: boolean;
  onQualityPress?: (quality: Quality) => void;
  showTitle?: boolean;
}

export const QualitiesAppreciateDisplay: React.FC<QualitiesAppreciateDisplayProps> = ({
  qualities,
  compact = false,
  onQualityPress,
  showTitle = true,
}) => {
  if (!qualities || qualities.length === 0) return null;

  if (compact) {
    // Compact view for profile cards or lists
    return (
      <View className="flex-row flex-wrap gap-1.5 mt-2">
        {qualities.slice(0, 3).map((quality) => (
          <TouchableOpacity
            key={quality.id}
            onPress={() => onQualityPress?.(quality)}
            disabled={!onQualityPress}
            className="flex-row items-center bg-purple-50 px-2 py-1 rounded-full border border-purple-200"
          >
            <Text className="text-sm mr-1">{quality.icon}</Text>
            <Text className="text-xs font-poppins-medium text-purple-700">
              {quality.name}
            </Text>
          </TouchableOpacity>
        ))}
        {qualities.length > 3 && (
          <View className="bg-gray-100 px-2 py-1 rounded-full">
            <Text className="text-xs text-gray-600">+{qualities.length - 3}</Text>
          </View>
        )}
      </View>
    );
  }

  // Full view for profile detail pages
  return (
    <View className="px-4 mb-6">
      {showTitle && (
        <View className="flex-row items-center gap-2 mb-3">
          <View className="w-8 h-8 rounded-full bg-purple-100 items-center justify-center">
            <MaterialIcons name="favorite" size={16} color="#9333EA" />
          </View>
          <Text className="text-base font-poppins-semibold text-gray-800">
            Qualities I Appreciate
          </Text>
        </View>
      )}

      <View className="flex-row flex-wrap gap-2">
        {qualities.map((quality) => (
          <TouchableOpacity
            key={quality.id}
            onPress={() => onQualityPress?.(quality)}
            disabled={!onQualityPress}
            className="bg-gradient-to-r from-purple-50 to-pink-50 px-4 py-3 rounded-xl border border-purple-200"
          >
            <View className="flex-row items-center gap-2">
              <Text className="text-xl">{quality.icon}</Text>
              <View>
                <Text className="text-sm font-poppins-semibold text-purple-700">
                  {quality.name}
                </Text>
                {quality.description && (
                  <Text className="text-xs text-purple-600 mt-0.5">
                    {quality.description}
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View className="mt-3 p-2 bg-purple-50 rounded-lg">
        <Text className="text-xs text-purple-600 text-center">
          💜 Looking for these qualities in a match
        </Text>
      </View>
    </View>
  );
};

// Compatibility indicator component
export const QualityMatchIndicator: React.FC<{
  userQualities: Quality[];
  matchQualities: Quality[];
  compact?: boolean;
}> = ({ userQualities, matchQualities, compact = false }) => {
  // Find matching qualities
  const matchingQualities = userQualities.filter((uq) =>
    matchQualities.some((mq) => mq.id === uq.id || mq.name === uq.name)
  );

  const matchPercentage = Math.round(
    (matchingQualities.length / Math.max(userQualities.length, 1)) * 100
  );

  if (compact) {
    if (matchingQualities.length === 0) return null;

    return (
      <View className="flex-row items-center bg-green-50 px-2 py-1 rounded-full border border-green-300">
        <Ionicons name="checkmark-circle" size={14} color="#10B981" />
        <Text className="text-xs font-poppins-medium text-green-700 ml-1">
          {matchingQualities.length} Matching {matchingQualities.length === 1 ? 'Quality' : 'Qualities'}
        </Text>
      </View>
    );
  }

  return (
    <View className="mx-4 mb-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2">
          <View className="w-8 h-8 rounded-full bg-green-100 items-center justify-center">
            <MaterialIcons name="psychology" size={16} color="#10B981" />
          </View>
          <Text className="text-sm font-poppins-semibold text-gray-800">
            Quality Match
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Text className="text-lg font-poppins-bold text-green-600">
            {matchPercentage}%
          </Text>
          <Text className="text-xs text-gray-500">compatible</Text>
        </View>
      </View>

      {matchingQualities.length > 0 ? (
        <>
          <Text className="text-xs text-gray-600 mb-2">
            You both value these qualities:
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {matchingQualities.map((quality) => (
              <View
                key={quality.id}
                className="flex-row items-center bg-white px-3 py-1.5 rounded-full border border-green-300"
              >
                <Text className="text-sm mr-1">{quality.icon}</Text>
                <Text className="text-xs font-poppins-medium text-green-700">
                  {quality.name}
                </Text>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color="#10B981"
                  style={{ marginLeft: 4 }}
                />
              </View>
            ))}
          </View>
        </>
      ) : (
        <Text className="text-xs text-gray-600">
          Discover shared qualities as you get to know each other!
        </Text>
      )}
    </View>
  );
};

// Badge component for profile headers
export const QualitiesBadge: React.FC<{
  count: number;
  onPress?: () => void;
}> = ({ count, onPress }) => {
  if (count === 0) return null;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center bg-purple-100 px-3 py-1.5 rounded-full"
    >
      <MaterialIcons name="favorite" size={14} color="#9333EA" />
      <Text className="text-xs font-poppins-medium text-purple-700 ml-1">
        {count} {count === 1 ? 'Quality' : 'Qualities'}
      </Text>
    </TouchableOpacity>
  );
};

// Filter chip for browsing profiles
export const QualityFilterChip: React.FC<{
  quality: Quality;
  selected: boolean;
  onPress: () => void;
}> = ({ quality, selected, onPress }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex-row items-center px-3 py-2 rounded-full border ${
        selected
          ? "bg-purple-100 border-purple-400"
          : "bg-white border-gray-300"
      }`}
    >
      <Text className="text-base mr-1">{quality.icon}</Text>
      <Text
        className={`text-sm font-poppins-medium ${
          selected ? "text-purple-700" : "text-gray-700"
        }`}
      >
        {quality.name}
      </Text>
      {selected && (
        <Ionicons
          name="checkmark-circle"
          size={16}
          color="#9333EA"
          style={{ marginLeft: 4 }}
        />
      )}
    </TouchableOpacity>
  );
};
