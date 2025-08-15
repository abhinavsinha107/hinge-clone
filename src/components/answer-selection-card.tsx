import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  AnswerSuggestion,
  getSuggestionsForPrompt,
  AnswerTone,
} from "@/utils/answer-suggestions";
import { Prompt } from "@/api/options/types";

interface AnswerSelectionCardProps {
  prompt: Prompt;
  isUsed?: boolean;
  isRecommended?: boolean;
  itemId?: string;
  onSelectAnswer?: (prompt: Prompt, answer: string) => void;
}

export const AnswerSelectionCard: React.FC<AnswerSelectionCardProps> = ({
  prompt,
  isUsed = false,
  isRecommended = false,
  itemId,
  onSelectAnswer,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [selectedTone, setSelectedTone] = useState<AnswerTone | "all">("all");

  // Get all suggestions for this prompt
  const allSuggestions = getSuggestionsForPrompt(prompt.id, prompt.question);

  // Filter suggestions by tone
  const filteredSuggestions =
    selectedTone === "all"
      ? allSuggestions
      : allSuggestions.filter((s) => s.tone === selectedTone);

  const handleSelectAnswer = (answerText: string) => {
    if (onSelectAnswer) {
      onSelectAnswer(prompt, answerText);
    } else {
      router.dismissTo({
        pathname: "/write-answer",
        params: {
          promptId: prompt.id,
          itemId,
          prefilledQuestion: prompt.question,
          prefilledAnswer: answerText,
        },
      });
    }
  };

  const handleWriteOwn = () => {
    router.dismissTo({
      pathname: "/write-answer",
      params: {
        promptId: prompt.id,
        itemId,
      },
    });
  };

  const getToneIcon = (tone: AnswerTone | "all") => {
    switch (tone) {
      case "funny":
        return "😄";
      case "serious":
        return "🧐";
      case "romantic":
        return "💕";
      case "creative":
        return "✨";
      case "casual":
        return "😎";
      default:
        return "💭";
    }
  };

  const getToneColor = (tone: AnswerTone) => {
    switch (tone) {
      case "funny":
        return { bg: "bg-yellow-50", border: "border-yellow-300", text: "text-yellow-700" };
      case "serious":
        return { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-700" };
      case "romantic":
        return { bg: "bg-pink-50", border: "border-pink-300", text: "text-pink-700" };
      case "creative":
        return { bg: "bg-purple-50", border: "border-purple-300", text: "text-purple-700" };
      case "casual":
        return { bg: "bg-green-50", border: "border-green-300", text: "text-green-700" };
      default:
        return { bg: "bg-gray-50", border: "border-gray-300", text: "text-gray-700" };
    }
  };

  return (
    <View
      className={`mx-5 my-2 rounded-xl overflow-hidden ${
        isUsed
          ? "bg-gray-50 border border-gray-200 opacity-75"
          : isRecommended
            ? "bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200"
            : "bg-white border border-neutral-200"
      }`}
    >
      {/* Header - Question */}
      <TouchableOpacity
        onPress={() => !isUsed && setExpanded(!expanded)}
        disabled={isUsed && !itemId}
        className="p-4"
      >
        <View className="flex-row items-start gap-3">
          <View className="flex-1">
            <Text
              className={`text-base font-poppins-semibold ${
                isUsed ? "text-gray-500" : "text-black"
              }`}
            >
              {prompt.question}
            </Text>

            {/* Status Indicators */}
            <View className="flex-row gap-2 mt-2">
              {isRecommended && !isUsed && (
                <View className="flex-row items-center gap-1 px-2 py-1 bg-blue-100 rounded-full">
                  <Ionicons name="star" size={12} color="#3B82F6" />
                  <Text className="text-xs text-blue-600 font-poppins-medium">
                    Recommended
                  </Text>
                </View>
              )}
              {isUsed && (
                <View className="flex-row items-center gap-1 px-2 py-1 bg-gray-100 rounded-full">
                  <Ionicons name="checkmark-circle" size={12} color="#6B7280" />
                  <Text className="text-xs text-gray-600 font-poppins-medium">
                    Answered
                  </Text>
                </View>
              )}
              {!isUsed && !expanded && (
                <View className="flex-row items-center gap-1 px-2 py-1 bg-purple-100 rounded-full">
                  <Text className="text-xs text-purple-600 font-poppins-medium">
                    {allSuggestions.length} suggestions available
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View className="mt-1">
            <Ionicons
              name={expanded ? "chevron-up" : "chevron-down"}
              size={24}
              color={isUsed ? "#9CA3AF" : "#6B7280"}
            />
          </View>
        </View>
      </TouchableOpacity>

      {/* Expanded Content - Answer Options */}
      {expanded && !isUsed && (
        <View className="border-t border-gray-100">
          {/* Tone Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="px-4 py-3 border-b border-gray-100"
          >
            <TouchableOpacity
              onPress={() => setSelectedTone("all")}
              className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center gap-1 ${
                selectedTone === "all"
                  ? "bg-black"
                  : "bg-gray-100"
              }`}
            >
              <Text className="text-xs">{getToneIcon("all")}</Text>
              <Text
                className={`text-xs font-poppins-medium ${
                  selectedTone === "all" ? "text-white" : "text-gray-700"
                }`}
              >
                All ({allSuggestions.length})
              </Text>
            </TouchableOpacity>

            {(["funny", "serious", "romantic", "creative", "casual"] as AnswerTone[]).map(
              (tone) => {
                const count = allSuggestions.filter((s) => s.tone === tone).length;
                if (count === 0) return null;

                return (
                  <TouchableOpacity
                    key={tone}
                    onPress={() => setSelectedTone(tone)}
                    className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center gap-1 ${
                      selectedTone === tone
                        ? `${getToneColor(tone).bg} ${getToneColor(tone).border} border`
                        : "bg-gray-100"
                    }`}
                  >
                    <Text className="text-xs">{getToneIcon(tone)}</Text>
                    <Text
                      className={`text-xs font-poppins-medium capitalize ${
                        selectedTone === tone
                          ? getToneColor(tone).text
                          : "text-gray-700"
                      }`}
                    >
                      {tone} ({count})
                    </Text>
                  </TouchableOpacity>
                );
              }
            )}
          </ScrollView>

          {/* Answer Suggestions */}
          <ScrollView
            className="max-h-80"
            showsVerticalScrollIndicator={false}
          >
            <View className="p-4 gap-2">
              {filteredSuggestions.map((suggestion, index) => {
                const colors = getToneColor(suggestion.tone);
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleSelectAnswer(suggestion.text)}
                    className={`p-3 rounded-lg border ${colors.bg} ${colors.border} active:opacity-80`}
                  >
                    <View className="flex-row items-start gap-2">
                      <Text className="text-sm mt-0.5">
                        {getToneIcon(suggestion.tone)}
                      </Text>
                      <View className="flex-1">
                        <Text className="text-sm font-poppins-regular text-gray-800">
                          {suggestion.text}
                        </Text>
                        <Text className={`text-xs mt-1 capitalize ${colors.text}`}>
                          {suggestion.tone} tone
                        </Text>
                      </View>
                      <Ionicons
                        name="arrow-forward-circle"
                        size={20}
                        color="#6B7280"
                      />
                    </View>
                  </TouchableOpacity>
                );
              })}

              {/* Write Own Answer Option */}
              <TouchableOpacity
                onPress={handleWriteOwn}
                className="mt-2 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-300 flex-row items-center justify-center gap-2"
              >
                <MaterialIcons name="edit" size={18} color="#7C3AED" />
                <Text className="text-sm font-poppins-semibold text-purple-700">
                  Write My Own Unique Answer
                </Text>
              </TouchableOpacity>

              {/* Quick Tips */}
              <View className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <View className="flex-row items-start gap-2">
                  <Ionicons name="bulb" size={16} color="#3B82F6" />
                  <View className="flex-1">
                    <Text className="text-xs font-poppins-medium text-blue-700 mb-1">
                      Quick Tips:
                    </Text>
                    <Text className="text-xs text-blue-600">
                      • Tap any suggestion to use it instantly{"\n"}
                      • You can always edit after selecting{"\n"}
                      • Mix tones to show different sides of you
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      )}

      {/* Used State - Edit Option */}
      {isUsed && itemId && (
        <TouchableOpacity
          onPress={handleWriteOwn}
          className="px-4 pb-4 -mt-2"
        >
          <View className="flex-row items-center gap-2">
            <Ionicons name="pencil" size={14} color="#6B7280" />
            <Text className="text-xs text-gray-500 font-poppins-medium">
              Tap to edit your answer
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};
