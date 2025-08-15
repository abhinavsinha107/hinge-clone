import { useMyProfile, useUpdateProfile } from "@/api/my-profile";
import { PrivateProfile } from "@/api/my-profile/types";
import { StackHeaderV2 } from "@/components/stack-header-v2";
import { useEdit } from "@/store/edit";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface OpeningMove {
  id: string;
  text: string;
  category?: "question" | "statement" | "humor" | "creative";
}

// Suggested opening lines for inspiration
const SUGGESTED_OPENERS = [
  { text: "What's the most spontaneous thing you've done recently?", category: "question" },
  { text: "Your profile made me smile! What's your secret superpower?", category: "question" },
  { text: "If you could have dinner with anyone, who would it be and why?", category: "question" },
  { text: "I'm convinced we'd get along if you appreciate good coffee and bad jokes", category: "statement" },
  { text: "Your taste in music is impeccable! What's your current obsession?", category: "question" },
  { text: "Two truths and a lie: I can cook, I've traveled to 10 countries, I hate chocolate", category: "humor" },
  { text: "Your energy seems contagious! What gets you excited about life?", category: "question" },
  { text: "Plot twist: We already know each other from that parallel universe", category: "humor" },
  { text: "I bet you can't guess what caught my attention on your profile", category: "creative" },
  { text: "Quick question: Are you more sunrise or sunset?", category: "question" },
];

export default function OpeningMovesPage() {
  const { data: profile } = useMyProfile();
  const { edits, setEdits } = useEdit();
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const [openingMoves, setOpeningMoves] = useState<OpeningMove[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    // Load existing opening moves from profile
    if (edits?.opening_moves) {
      const moves = (edits.opening_moves as any[]).map((move, index) => ({
        id: move.id || `move-${index}`,
        text: move.text || move,
        category: move.category,
      }));
      setOpeningMoves(moves);
    }
  }, [edits]);

  const addOpeningMove = () => {
    if (openingMoves.length >= 3) {
      Alert.alert(
        "Maximum Reached",
        "You can have up to 3 opening moves. Delete one to add another.",
        [{ text: "OK" }]
      );
      return;
    }
    setEditingIndex(openingMoves.length);
    setEditText("");
  };

  const saveOpeningMove = () => {
    if (!editText.trim()) {
      Alert.alert("Empty Line", "Please write an opening line.", [{ text: "OK" }]);
      return;
    }

    if (editText.length < 10) {
      Alert.alert("Too Short", "Opening lines should be at least 10 characters.", [{ text: "OK" }]);
      return;
    }

    const newMove: OpeningMove = {
      id: `move-${Date.now()}`,
      text: editText.trim(),
      category: detectCategory(editText),
    };

    if (editingIndex !== null) {
      const updatedMoves = [...openingMoves];
      if (editingIndex < openingMoves.length) {
        // Editing existing
        updatedMoves[editingIndex] = { ...updatedMoves[editingIndex], text: editText.trim() };
      } else {
        // Adding new
        updatedMoves.push(newMove);
      }
      setOpeningMoves(updatedMoves);
    }

    setEditingIndex(null);
    setEditText("");
  };

  const deleteOpeningMove = (index: number) => {
    Alert.alert(
      "Delete Opening Line",
      "Are you sure you want to delete this opening line?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setOpeningMoves(prev => prev.filter((_, i) => i !== index));
          },
        },
      ]
    );
  };

  const useSuggestion = (suggestion: typeof SUGGESTED_OPENERS[0]) => {
    if (openingMoves.length >= 3) {
      Alert.alert(
        "Maximum Reached",
        "You can have up to 3 opening moves. Delete one to add another.",
        [{ text: "OK" }]
      );
      return;
    }

    const newMove: OpeningMove = {
      id: `move-${Date.now()}`,
      text: suggestion.text,
      category: suggestion.category as any,
    };

    setOpeningMoves(prev => [...prev, newMove]);
    setShowSuggestions(false);
  };

  const detectCategory = (text: string): OpeningMove["category"] => {
    if (text.includes("?")) return "question";
    if (text.toLowerCase().includes("joke") || text.includes("😂") || text.includes("😄")) return "humor";
    if (text.length > 50 && !text.includes("?")) return "creative";
    return "statement";
  };

  const getCategoryIcon = (category?: OpeningMove["category"]) => {
    switch (category) {
      case "question": return "❓";
      case "statement": return "💬";
      case "humor": return "😄";
      case "creative": return "✨";
      default: return "💭";
    }
  };

  const handleSave = async () => {
    if (openingMoves.length === 0) {
      Alert.alert(
        "Add Opening Lines",
        "Add at least one opening line to help start conversations.",
        [{ text: "OK" }]
      );
      return;
    }

    // Update local state
    const updatedProfile = {
      ...edits,
      opening_moves: openingMoves as any,
    } as PrivateProfile;

    setEdits(updatedProfile);

    // Update in database
    updateProfile(updatedProfile, {
      onSuccess: () => {
        router.back();
      },
      onError: (error) => {
        Alert.alert("Error", "Failed to update opening moves. Please try again.");
        console.error("Error updating opening moves:", error);
      },
    });
  };

  const refreshSuggestions = () => {
    // In a real app, this could fetch new suggestions from an API
    setShowSuggestions(!showSuggestions);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StackHeaderV2
        title="Opening Moves"
        rightButton={{
          label: isPending ? "Saving..." : "Save",
          onPress: handleSave,
          disabled: isPending || openingMoves.length === 0,
        }}
      />

      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
        {/* Header Section */}
        <View className="px-5 py-4 border-b border-gray-100">
          <View className="flex-row items-center gap-2 mb-2">
            <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center">
              <MaterialIcons name="chat-bubble" size={20} color="#3B82F6" />
            </View>
            <Text className="text-lg font-poppins-semibold flex-1">
              Conversation Starters
            </Text>
            <View className="px-3 py-1 bg-blue-100 rounded-full">
              <Text className="text-blue-700 text-sm font-poppins-medium">
                {openingMoves.length}/3
              </Text>
            </View>
          </View>

          <Text className="text-sm text-gray-600 mb-3">
            Add up to 3 opening lines that matches can choose from to start a conversation with you.
          </Text>

          {/* Action Buttons */}
          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={addOpeningMove}
              disabled={openingMoves.length >= 3 || editingIndex !== null}
              className={`flex-1 flex-row items-center justify-center gap-2 py-2 px-4 rounded-lg ${
                openingMoves.length >= 3 || editingIndex !== null
                  ? "bg-gray-100"
                  : "bg-blue-500"
              }`}
            >
              <Ionicons
                name="add-circle"
                size={20}
                color={openingMoves.length >= 3 || editingIndex !== null ? "#9CA3AF" : "white"}
              />
              <Text
                className={`text-sm font-poppins-medium ${
                  openingMoves.length >= 3 || editingIndex !== null
                    ? "text-gray-400"
                    : "text-white"
                }`}
              >
                Add New
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={refreshSuggestions}
              className="flex-row items-center justify-center gap-2 py-2 px-4 rounded-lg bg-purple-100"
            >
              <Ionicons name="sparkles" size={20} color="#9333EA" />
              <Text className="text-sm font-poppins-medium text-purple-700">
                {showSuggestions ? "Hide" : "Get"} Ideas
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Opening Moves List */}
        <View className="px-5 py-4">
          {openingMoves.map((move, index) => (
            <View
              key={move.id}
              className="mb-3 p-4 bg-gray-50 rounded-xl border border-gray-200"
            >
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-row items-center gap-2 flex-1">
                  <Text className="text-lg">{getCategoryIcon(move.category)}</Text>
                  <Text className="text-xs font-poppins-medium text-gray-500">
                    Opening #{index + 1}
                  </Text>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => {
                      setEditingIndex(index);
                      setEditText(move.text);
                    }}
                  >
                    <Ionicons name="pencil" size={20} color="#3B82F6" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteOpeningMove(index)}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text className="text-sm text-gray-700 leading-5">{move.text}</Text>
              <Text className="text-xs text-gray-400 mt-2">
                {move.text.length} characters
              </Text>
            </View>
          ))}

          {/* Edit/Add Form */}
          {editingIndex !== null && (
            <View className="mb-4 p-4 bg-blue-50 rounded-xl border-2 border-blue-300">
              <Text className="text-sm font-poppins-semibold text-blue-700 mb-2">
                {editingIndex < openingMoves.length ? "Edit" : "Write"} Opening Line
              </Text>
              <TextInput
                className="bg-white rounded-lg p-3 min-h-[80px] text-sm text-gray-700 border border-blue-200"
                placeholder="Write something engaging and authentic..."
                value={editText}
                onChangeText={setEditText}
                multiline
                maxLength={150}
                autoFocus
              />
              <View className="flex-row justify-between items-center mt-2">
                <Text className="text-xs text-gray-500">
                  {editText.length}/150 characters
                </Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => {
                      setEditingIndex(null);
                      setEditText("");
                    }}
                    className="px-3 py-1.5 rounded-lg bg-gray-200"
                  >
                    <Text className="text-sm font-poppins-medium text-gray-700">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={saveOpeningMove}
                    className="px-3 py-1.5 rounded-lg bg-blue-500"
                  >
                    <Text className="text-sm font-poppins-medium text-white">
                      Save
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* Suggestions */}
          {showSuggestions && (
            <View className="mt-4">
              <Text className="text-sm font-poppins-semibold text-gray-700 mb-3">
                💡 Suggested Opening Lines
              </Text>
              {SUGGESTED_OPENERS.map((suggestion, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => useSuggestion(suggestion)}
                  className="mb-2 p-3 bg-purple-50 rounded-lg border border-purple-200"
                  disabled={openingMoves.length >= 3}
                >
                  <Text className="text-sm text-gray-700 mb-1">{suggestion.text}</Text>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-purple-600 capitalize">
                      {getCategoryIcon(suggestion.category as any)} {suggestion.category}
                    </Text>
                    <Text className="text-xs text-purple-600 font-poppins-medium">
                      Tap to use
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Tips Section */}
        <View className="mx-5 mb-5 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <View className="flex-row items-start gap-2">
            <Ionicons name="bulb-outline" size={20} color="#6B7280" />
            <View className="flex-1">
              <Text className="text-sm font-poppins-semibold text-gray-700 mb-1">
                Tips for Great Opening Lines
              </Text>
              <Text className="text-xs text-gray-600 leading-5">
                • Be authentic and true to your personality{"\n"}
                • Ask open-ended questions to encourage responses{"\n"}
                • Reference something from their profile{"\n"}
                • Keep it light and engaging{"\n"}
                • Update regularly to keep things fresh
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Loading Overlay */}
      {isPending && (
        <View className="absolute inset-0 bg-black/20 items-center justify-center">
          <View className="bg-white rounded-xl p-5 shadow-lg">
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text className="mt-3 text-sm font-poppins-medium text-gray-700">
              Saving your opening moves...
            </Text>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
