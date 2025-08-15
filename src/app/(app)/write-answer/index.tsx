import { Answer } from "@/api/my-profile/types";
import { usePrompts } from "@/api/options";
import { Prompt } from "@/api/options/types";
import { StackHeaderV3 } from "@/components/stack-header-v3";
import { useEdit } from "@/store/edit";
import * as Crypto from "expo-crypto";
import { Link, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import colors from "tailwindcss/colors";
import {
  getSuggestionsForPrompt,
  AnswerSuggestion,
  AnswerTone,
} from "@/utils/answer-suggestions";
import { Ionicons } from "@expo/vector-icons";

export default function Page() {
  const { data: prompts } = usePrompts();
  const { promptId, itemId, isCustom, prefilledQuestion, prefilledAnswer } =
    useLocalSearchParams();

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [customQuestion, setCustomQuestion] = useState("");
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<AnswerSuggestion[]>([]);
  const [selectedTone, setSelectedTone] = useState<AnswerTone | "all">("all");
  const [showSuggestions, setShowSuggestions] = useState(true);

  const { edits, setEdits } = useEdit();

  useEffect(() => {
    if (isCustom === "true") {
      // For custom prompts, don't show suggestions
      setShowSuggestions(false);
      setSuggestions([]);

      // If editing an existing custom answer
      if (itemId) {
        const answer = edits?.answers?.find(
          (item: Answer) => item.id === itemId,
        );
        if (answer) {
          setCustomQuestion(answer.question || "");
          setText(answer.answer_text || "");
        }
      }
    } else {
      const prompt = prompts.find((item) => item.id.toString() === promptId);
      setPrompt(prompt || null);

      // Load suggestions for this prompt
      if (prompt) {
        const promptSuggestions = getSuggestionsForPrompt(prompt.id);
        setSuggestions(promptSuggestions);
      }

      // Handle prefilled answer from prompt selection
      if (prefilledAnswer && typeof prefilledAnswer === "string") {
        setText(prefilledAnswer);
        setShowSuggestions(false); // Hide suggestions when using prefilled answer
      } else if (itemId) {
        const answer = edits?.answers?.find(
          (item: Answer) => item.id === itemId,
        );
        setText(answer?.answer_text || "");
        // Hide suggestions if editing existing answer
        setShowSuggestions(false);
      }
    }
  }, [prompts, promptId, itemId, edits, isCustom, prefilledAnswer]);

  const handlePressCancel = () => {
    router.dismissTo("/(app)/profile/(tabs)");
  };

  const handlePressDone = () => {
    if (!edits) return;

    // For custom prompts, ensure both question and answer are provided
    if (isCustom === "true" && (!customQuestion || !text)) {
      alert(
        "Please provide both a question and an answer for your custom prompt",
      );
      return;
    }

    if (itemId) {
      if (text) {
        const updatedAnswers = edits?.answers?.map((item: Answer) => {
          if (item.id === itemId) {
            return {
              ...item,
              answer_text: text,
              prompt_id: isCustom === "true" ? -1 : prompt?.id,
              question: isCustom === "true" ? customQuestion : prompt?.question,
            } as Answer;
          }
          return item;
        });
        setEdits({
          ...edits,
          answers: updatedAnswers,
        });
      }
    } else {
      const updatedAnswers = [
        ...edits.answers,
        {
          id: "temp_" + Crypto.randomUUID(),
          answer_text: text,
          answer_order: edits.answers.length || 0,
          prompt_id: isCustom === "true" ? -1 : prompt?.id,
          question: isCustom === "true" ? customQuestion : prompt?.question,
        } as Answer,
      ].filter((item) => item.answer_text);

      setEdits({
        ...edits,
        answers: updatedAnswers,
      });
    }

    router.dismissTo("/(app)/profile/(tabs)");
  };

  const handleUseSuggestion = (suggestion: AnswerSuggestion) => {
    setText(suggestion.text);
    setShowSuggestions(false);
  };

  const getToneColor = (tone: AnswerTone) => {
    switch (tone) {
      case "funny":
        return "bg-yellow-100 border-yellow-300";
      case "serious":
        return "bg-blue-100 border-blue-300";
      case "romantic":
        return "bg-pink-100 border-pink-300";
      case "creative":
        return "bg-purple-100 border-purple-300";
      case "casual":
        return "bg-green-100 border-green-300";
      default:
        return "bg-gray-100 border-gray-300";
    }
  };

  const getToneIcon = (tone: AnswerTone) => {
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

  const filteredSuggestions =
    selectedTone === "all"
      ? suggestions
      : suggestions.filter((s) => s.tone === selectedTone);

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View className="p-5">
        <StackHeaderV3
          title="Write answer"
          onPressCancel={handlePressCancel}
          onPressDone={handlePressDone}
        />
        <View className="gap-5">
          {isCustom === "true" ? (
            // Custom prompt - allow editing the question
            <View className="gap-3">
              <Text className="text-sm font-poppins-semibold text-gray-700">
                Your Custom Question:
              </Text>
              <TextInput
                className="border border-purple-300 bg-purple-50 rounded-md px-5 py-4 text-base font-poppins-medium"
                placeholder="Write your own question..."
                value={customQuestion}
                onChangeText={setCustomQuestion}
                selectionColor={colors.purple[600]}
                maxLength={150}
              />
              <Text className="text-xs text-gray-500">
                💡 Tip: Make it unique and personal to stand out!
              </Text>
            </View>
          ) : (
            // Regular prompt - show selected question
            <Link
              href={{
                pathname: "/prompts",
                params: {
                  itemId,
                },
              }}
              asChild
              suppressHighlighting
            >
              <Pressable className="border border-neutral-200 rounded-md px-5 py-6">
                <Text className="text-base">{prompt?.question}</Text>
              </Pressable>
            </Link>
          )}

          <View className="gap-2">
            <Text className="text-sm font-poppins-semibold text-gray-700">
              Your Answer:
            </Text>
            <TextInput
              className="border border-neutral-200 rounded-md p-5 h-36"
              multiline={true}
              numberOfLines={6}
              maxLength={255}
              selectionColor={colors.black}
              value={text}
              onChangeText={(newText) => {
                setText(newText);
                if (
                  newText.length === 0 &&
                  isCustom !== "true" &&
                  !prefilledAnswer
                ) {
                  setShowSuggestions(true);
                }
              }}
              placeholder={
                isCustom === "true"
                  ? "Write your unique answer..."
                  : prefilledAnswer
                    ? "Edit your answer..."
                    : "Type your answer or choose a suggestion below..."
              }
            />
          </View>

          {/* Suggestions Section */}
          {showSuggestions && suggestions.length > 0 && (
            <View className="gap-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-poppins-semibold text-gray-700">
                  Need inspiration? Try these suggestions:
                </Text>
                <TouchableOpacity
                  onPress={() => setShowSuggestions(false)}
                  className="p-1"
                >
                  <Ionicons
                    name="close-circle-outline"
                    size={20}
                    color="gray"
                  />
                </TouchableOpacity>
              </View>

              {/* Write my own answer button */}
              <TouchableOpacity
                onPress={() => {
                  setShowSuggestions(false);
                  setText("");
                }}
                className="bg-gray-100 border border-gray-300 rounded-lg p-3 flex-row items-center justify-center gap-2"
              >
                <Ionicons name="create-outline" size={18} color="#374151" />
                <Text className="text-sm font-poppins-medium text-gray-700">
                  Write my own answer without suggestions
                </Text>
              </TouchableOpacity>

              {/* Tone Filter */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="flex-row gap-2 py-1"
              >
                <TouchableOpacity
                  onPress={() => setSelectedTone("all")}
                  className={`px-3 py-1.5 rounded-full border ${
                    selectedTone === "all"
                      ? "bg-black border-black"
                      : "bg-white border-gray-300"
                  }`}
                >
                  <Text
                    className={`text-xs font-poppins-medium ${
                      selectedTone === "all" ? "text-white" : "text-gray-700"
                    }`}
                  >
                    All
                  </Text>
                </TouchableOpacity>
                {(
                  [
                    "funny",
                    "serious",
                    "romantic",
                    "creative",
                    "casual",
                  ] as AnswerTone[]
                ).map((tone) => (
                  <TouchableOpacity
                    key={tone}
                    onPress={() => setSelectedTone(tone)}
                    className={`px-3 py-1.5 rounded-full border flex-row items-center gap-1 ${
                      selectedTone === tone
                        ? getToneColor(tone)
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <Text className="text-xs">{getToneIcon(tone)}</Text>
                    <Text
                      className={`text-xs font-poppins-medium capitalize ${
                        selectedTone === tone
                          ? "text-gray-800"
                          : "text-gray-700"
                      }`}
                    >
                      {tone}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Suggestions List */}
              <View className="gap-2">
                {filteredSuggestions.length > 0 ? (
                  filteredSuggestions.map((suggestion, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleUseSuggestion(suggestion)}
                      className={`p-4 rounded-lg border ${getToneColor(suggestion.tone)}`}
                    >
                      <View className="flex-row items-start gap-2">
                        <Text className="text-sm">
                          {getToneIcon(suggestion.tone)}
                        </Text>
                        <Text className="flex-1 text-sm font-poppins-regular text-gray-800">
                          {suggestion.text}
                        </Text>
                      </View>
                      <Text className="text-xs text-gray-500 mt-1 capitalize">
                        {suggestion.tone} tone
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text className="text-sm text-gray-500 text-center py-4">
                    No suggestions for this tone. Try selecting 'All' or another
                    tone.
                  </Text>
                )}
              </View>

              {/* Tip */}
              <View className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <Text className="text-xs text-blue-700 font-poppins-regular">
                  💡 Tip: These are just starting points! Feel free to customize
                  any suggestion to match your personality.
                </Text>
              </View>
            </View>
          )}

          {/* Option to show suggestions if hidden */}
          {!showSuggestions &&
            suggestions.length > 0 &&
            isCustom !== "true" && (
              <TouchableOpacity
                onPress={() => setShowSuggestions(true)}
                className="bg-purple-50 border border-purple-300 rounded-lg p-3 flex-row items-center justify-center gap-2"
              >
                <Ionicons name="bulb-outline" size={18} color="#7C3AED" />
                <Text className="text-sm font-poppins-medium text-purple-700">
                  Show answer suggestions
                </Text>
              </TouchableOpacity>
            )}
        </View>
      </View>
    </ScrollView>
  );
}
