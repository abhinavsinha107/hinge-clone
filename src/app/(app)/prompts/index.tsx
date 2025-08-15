import { usePrompts } from "@/api/options";
import { Prompt } from "@/api/options/types";
import { StackHeaderV2 } from "@/components/stack-header-v2";
import { router, useLocalSearchParams } from "expo-router";
import {
  FlatList,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  TextInput,
  SectionList,
} from "react-native";
import { useState, useEffect, useMemo } from "react";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useEdit } from "@/store/edit";
import { AnswerSelectionCard } from "@/components/answer-selection-card";
import {
  promptCategories,
  getSuggestedPrompts,
  getSuggestionsForPrompt,
  getRandomSuggestions,
  AnswerSuggestion,
} from "@/utils/answer-suggestions";
import colors from "tailwindcss/colors";
import * as Crypto from "expo-crypto";
import { useI18n } from "@/hooks/useI18n";

export default function Page() {
  const { t, translatePrompts } = useI18n();
  const { data: prompts } = usePrompts();
  const { itemId } = useLocalSearchParams();
  const { edits } = useEdit();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Get already used prompt IDs
  const usedPromptIds = useMemo(() => {
    return edits?.answers?.map((a) => a.prompt_id) || [];
  }, [edits]);

  // Get recommended prompts
  const recommendedPromptIds = useMemo(() => {
    return getSuggestedPrompts(usedPromptIds);
  }, [usedPromptIds]);

  // Filter and categorize prompts
  const filteredPrompts = useMemo(() => {
    // Translate prompts first
    let filtered = translatePrompts(prompts);

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter((p) =>
        p.question.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Apply category filter
    if (selectedCategory !== "all" && selectedCategory !== "recommended") {
      const categoryKey = selectedCategory as keyof typeof promptCategories;
      if (promptCategories[categoryKey]) {
        filtered = filtered.filter((p) =>
          promptCategories[categoryKey].includes(p.id),
        );
      }
    }

    // Show only recommended for "recommended" category
    if (selectedCategory === "recommended") {
      filtered = filtered.filter((p) => recommendedPromptIds.includes(p.id));
    }

    return filtered;
  }, [prompts, searchQuery, selectedCategory, recommendedPromptIds]);

  const handlePress = (item: Prompt) => {
    router.dismissTo({
      pathname: "/write-answer",
      params: {
        promptId: item.id,
        itemId,
      },
    });
  };

  const handleCustomPrompt = () => {
    // Generate a temporary custom prompt
    const customPrompt = {
      id: -1, // Special ID for custom prompts
      question: t("prompts.writeYourOwn"),
    };
    router.dismissTo({
      pathname: "/write-answer",
      params: {
        promptId: customPrompt.id,
        itemId,
        isCustom: "true",
      },
    });
  };

  const categories = [
    { key: "all", label: t("prompts.categories.all"), icon: "apps" },
    { key: "recommended", label: t("prompts.categories.forYou"), icon: "star" },
    {
      key: "personality",
      label: t("prompts.categories.personality"),
      icon: "person",
    },
    {
      key: "relationships",
      label: t("prompts.categories.love"),
      icon: "heart",
    },
    {
      key: "lifestyle",
      label: t("prompts.categories.lifestyle"),
      icon: "home",
    },
    { key: "humor", label: t("prompts.categories.funny"), icon: "happy" },
    { key: "deep", label: t("prompts.categories.deep"), icon: "bulb" },
    {
      key: "creative",
      label: t("prompts.categories.creative"),
      icon: "color-palette",
    },
  ];

  const handleSelectAnswer = (prompt: Prompt, answerText: string) => {
    router.dismissTo({
      pathname: "/write-answer",
      params: {
        promptId: prompt.id,
        itemId,
        prefilledQuestion: prompt.question,
        prefilledAnswer: answerText,
      },
    });
  };

  const renderPromptItem = ({ item }: { item: Prompt }) => {
    const isUsed = usedPromptIds.includes(item.id);
    const isRecommended = recommendedPromptIds.includes(item.id);

    return (
      <AnswerSelectionCard
        prompt={item}
        isUsed={isUsed}
        isRecommended={isRecommended}
        itemId={itemId as string}
        onSelectAnswer={handleSelectAnswer}
      />
    );
  };

  const CustomPromptCard = () => (
    <TouchableOpacity
      className="mx-5 my-2 rounded-lg border-2 border-dashed border-purple-300 bg-purple-50"
      onPress={handleCustomPrompt}
    >
      <View className="p-4 flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full bg-purple-200 items-center justify-center">
          <MaterialIcons name="edit" size={20} color="#7C3AED" />
        </View>
        <View className="flex-1">
          <Text className="text-base font-poppins-semibold text-purple-900">
            {t("prompts.writeYourOwnPrompt")}
          </Text>
          <Text className="text-xs text-purple-700 mt-1">
            {t("prompts.createUniqueQuestion")}
          </Text>
        </View>
        <Ionicons name="arrow-forward" size={20} color="#7C3AED" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-white">
      <StackHeaderV2 title={t("prompts.choose")} />

      {/* Search Bar */}
      <View className="px-5 pb-3">
        <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
          <Ionicons name="search" size={20} color="#6B7280" />
          <TextInput
            className="flex-1 ml-2 text-sm font-poppins-regular"
            placeholder={t("prompts.searchPlaceholder")}
            value={searchQuery}
            onChangeText={setSearchQuery}
            selectionColor={colors.black}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="border-b border-gray-200"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 10 }}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.key}
            onPress={() => setSelectedCategory(category.key)}
            className={`mr-4 px-3 py-2 rounded-full flex-row items-center gap-1 ${
              selectedCategory === category.key ? "bg-black" : "bg-gray-100"
            }`}
          >
            <Ionicons
              name={category.icon as any}
              size={14}
              color={selectedCategory === category.key ? "white" : "#6B7280"}
            />
            <Text
              className={`text-xs font-poppins-medium ${
                selectedCategory === category.key
                  ? "text-white"
                  : "text-gray-700"
              }`}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Prompts List */}
      <FlatList
        data={filteredPrompts}
        renderItem={renderPromptItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingTop: 10, paddingBottom: 100 }}
        ListHeaderComponent={
          selectedCategory === "all" || selectedCategory === "recommended" ? (
            <CustomPromptCard />
          ) : null
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="search-outline" size={48} color="#9CA3AF" />
            <Text className="text-gray-500 font-poppins-medium mt-3">
              {t("prompts.noPromptsFound")}
            </Text>
            <Text className="text-gray-400 text-sm mt-1">
              {t("prompts.tryDifferentSearch")}
            </Text>
          </View>
        }
      />

      {/* Helper Text */}
      {selectedCategory === "recommended" && filteredPrompts.length > 0 && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-5 py-3">
          <Text className="text-xs text-gray-600 text-center">
            💡 {t("prompts.recommendedHelper")}
          </Text>
        </View>
      )}
    </View>
  );
}
