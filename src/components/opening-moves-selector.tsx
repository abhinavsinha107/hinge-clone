import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";

interface OpeningMove {
  id: string;
  text: string;
  category?: string;
}

interface OpeningMovesSelectorProps {
  openingMoves: OpeningMove[];
  userName: string;
  userPhoto?: string;
  onSelectMove: (move: OpeningMove) => void;
  onSkip?: () => void;
  visible: boolean;
  onClose: () => void;
}

export const OpeningMovesSelector: React.FC<OpeningMovesSelectorProps> = ({
  openingMoves,
  userName,
  userPhoto,
  onSelectMove,
  onSkip,
  visible,
  onClose,
}) => {
  const [selectedMove, setSelectedMove] = useState<OpeningMove | null>(null);

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case "question":
        return "❓";
      case "statement":
        return "💬";
      case "humor":
        return "😄";
      case "creative":
        return "✨";
      default:
        return "💭";
    }
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case "question":
        return "bg-blue-50 border-blue-300";
      case "statement":
        return "bg-green-50 border-green-300";
      case "humor":
        return "bg-yellow-50 border-yellow-300";
      case "creative":
        return "bg-purple-50 border-purple-300";
      default:
        return "bg-gray-50 border-gray-300";
    }
  };

  const handleSelectMove = (move: OpeningMove) => {
    setSelectedMove(move);
    setTimeout(() => {
      onSelectMove(move);
      setSelectedMove(null);
    }, 300);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="bg-white rounded-t-3xl max-h-[80%]">
          {/* Header */}
          <View className="px-5 py-4 border-b border-gray-100">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center gap-3 flex-1">
                <View className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 items-center justify-center">
                  <MaterialIcons name="chat-bubble" size={20} color="white" />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-poppins-semibold text-gray-800">
                    Start a Conversation
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {userName} has {openingMoves.length} opening {openingMoves.length === 1 ? 'line' : 'lines'} for you
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close-circle" size={28} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <View className="bg-blue-50 rounded-lg p-3">
              <Text className="text-sm text-blue-700 text-center">
                💡 Choose an opening line to respond to, or write your own message
              </Text>
            </View>
          </View>

          {/* Opening Moves List */}
          <ScrollView className="flex-1 px-5 py-4" showsVerticalScrollIndicator={false}>
            <Text className="text-sm font-poppins-semibold text-gray-700 mb-3">
              Select an Opening Line to Respond To:
            </Text>

            {openingMoves.map((move, index) => (
              <TouchableOpacity
                key={move.id}
                onPress={() => handleSelectMove(move)}
                className={`mb-3 p-4 rounded-xl border-2 ${
                  selectedMove?.id === move.id
                    ? "bg-blue-50 border-blue-400"
                    : getCategoryColor(move.category)
                } active:scale-95`}
                style={{
                  transform: [{ scale: selectedMove?.id === move.id ? 0.98 : 1 }],
                }}
              >
                <View className="flex-row items-start gap-3">
                  <View className="w-8 h-8 rounded-full bg-white items-center justify-center mt-1">
                    <Text className="text-lg">{getCategoryIcon(move.category)}</Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 mb-1">
                      <Text className="text-xs font-poppins-medium text-gray-500">
                        Opening #{index + 1}
                      </Text>
                      {move.category && (
                        <View className="px-2 py-0.5 bg-white/70 rounded-full">
                          <Text className="text-[10px] text-gray-600 capitalize">
                            {move.category}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-sm text-gray-800 leading-5">
                      "{move.text}"
                    </Text>
                  </View>
                  <View className="mt-1">
                    <Ionicons
                      name={selectedMove?.id === move.id ? "checkmark-circle" : "arrow-forward-circle"}
                      size={24}
                      color={selectedMove?.id === move.id ? "#3B82F6" : "#9CA3AF"}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            {/* Skip Option */}
            {onSkip && (
              <TouchableOpacity
                onPress={onSkip}
                className="mt-2 p-4 bg-gray-100 rounded-xl border border-gray-300"
              >
                <View className="flex-row items-center justify-center gap-2">
                  <Ionicons name="pencil" size={20} color="#6B7280" />
                  <Text className="text-sm font-poppins-medium text-gray-700">
                    Write My Own Message Instead
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            {/* Tips */}
            <View className="mt-6 p-3 bg-purple-50 rounded-lg border border-purple-200">
              <View className="flex-row items-start gap-2">
                <Ionicons name="sparkles" size={16} color="#9333EA" />
                <View className="flex-1">
                  <Text className="text-xs font-poppins-medium text-purple-700 mb-1">
                    Why Opening Lines?
                  </Text>
                  <Text className="text-xs text-purple-600 leading-4">
                    Opening lines make it easier to start meaningful conversations.
                    Pick one that resonates with you and add your personal touch!
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// Mini version for inline display
export const OpeningMovesPreview: React.FC<{
  openingMoves: OpeningMove[];
  onPress: () => void;
}> = ({ openingMoves, onPress }) => {
  if (!openingMoves || openingMoves.length === 0) return null;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mx-4 mb-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200"
    >
      <View className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full bg-white items-center justify-center">
          <MaterialIcons name="auto-awesome" size={20} color="#3B82F6" />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-poppins-semibold text-gray-800">
            {openingMoves.length} Conversation Starter{openingMoves.length > 1 ? 's' : ''} Available
          </Text>
          <Text className="text-xs text-gray-600 mt-0.5">
            Tap to see opening lines from this person
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#3B82F6" />
      </View>
    </TouchableOpacity>
  );
};

// Display component for showing opening moves on profile
export const OpeningMovesDisplay: React.FC<{
  openingMoves: OpeningMove[];
  compact?: boolean;
}> = ({ openingMoves, compact = false }) => {
  if (!openingMoves || openingMoves.length === 0) return null;

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case "question":
        return "❓";
      case "statement":
        return "💬";
      case "humor":
        return "😄";
      case "creative":
        return "✨";
      default:
        return "💭";
    }
  };

  if (compact) {
    return (
      <View className="px-4 mb-4">
        <View className="flex-row items-center gap-2 mb-2">
          <MaterialIcons name="chat-bubble-outline" size={18} color="#6B7280" />
          <Text className="text-sm font-poppins-semibold text-gray-700">
            Conversation Starters
          </Text>
        </View>
        <View className="gap-2">
          {openingMoves.slice(0, 2).map((move, index) => (
            <View
              key={move.id}
              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
            >
              <Text className="text-xs text-gray-600" numberOfLines={2}>
                {getCategoryIcon(move.category)} {move.text}
              </Text>
            </View>
          ))}
          {openingMoves.length > 2 && (
            <Text className="text-xs text-gray-500 text-center">
              +{openingMoves.length - 2} more
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View className="px-4 mb-6">
      <View className="flex-row items-center gap-2 mb-3">
        <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center">
          <MaterialIcons name="chat-bubble" size={16} color="#3B82F6" />
        </View>
        <Text className="text-base font-poppins-semibold text-gray-800">
          My Conversation Starters
        </Text>
      </View>

      <View className="gap-3">
        {openingMoves.map((move, index) => (
          <View
            key={move.id}
            className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200"
          >
            <View className="flex-row items-start gap-3">
              <Text className="text-2xl">{getCategoryIcon(move.category)}</Text>
              <View className="flex-1">
                <Text className="text-xs font-poppins-medium text-gray-500 mb-1">
                  Opening Line #{index + 1}
                </Text>
                <Text className="text-sm text-gray-800 leading-5 italic">
                  "{move.text}"
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View className="mt-3 p-2 bg-gray-50 rounded-lg">
        <Text className="text-xs text-gray-600 text-center">
          💡 Pick any of these to start our conversation!
        </Text>
      </View>
    </View>
  );
};
