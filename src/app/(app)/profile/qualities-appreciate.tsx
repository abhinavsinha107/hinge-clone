import { useMyProfile, useUpdateProfile } from "@/api/my-profile";
import { Option, PrivateProfile } from "@/api/my-profile/types";
import { StackHeaderV2 } from "@/components/stack-header-v2";
import { useEdit } from "@/store/edit";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Define qualities with icons and descriptions
const QUALITIES_DATA = [
  { id: 1, name: "Funny", icon: "😄", description: "Makes me laugh daily" },
  { id: 2, name: "Ambitious", icon: "🚀", description: "Goals-oriented" },
  { id: 3, name: "Caring", icon: "💗", description: "Empathetic and kind" },
  { id: 4, name: "Adventurous", icon: "🌍", description: "Loves exploring" },
  { id: 5, name: "Intelligent", icon: "🧠", description: "Intellectually curious" },
  { id: 6, name: "Creative", icon: "🎨", description: "Artistic and imaginative" },
  { id: 7, name: "Loyal", icon: "🤝", description: "Trustworthy and devoted" },
  { id: 8, name: "Spontaneous", icon: "✨", description: "Embraces the unexpected" },
  { id: 9, name: "Confident", icon: "💪", description: "Self-assured" },
  { id: 10, name: "Romantic", icon: "🌹", description: "Values romance" },
  { id: 11, name: "Independent", icon: "🦅", description: "Self-reliant" },
  { id: 12, name: "Passionate", icon: "🔥", description: "Intense and dedicated" },
  { id: 13, name: "Honest", icon: "💎", description: "Values truth" },
  { id: 14, name: "Patient", icon: "🕊️", description: "Calm and understanding" },
  { id: 15, name: "Supportive", icon: "🤗", description: "Always there for you" },
  { id: 16, name: "Playful", icon: "🎮", description: "Fun-loving" },
  { id: 17, name: "Mature", icon: "🌳", description: "Emotionally stable" },
  { id: 18, name: "Spiritual", icon: "🙏", description: "Values inner growth" },
  { id: 19, name: "Athletic", icon: "💪", description: "Active lifestyle" },
  { id: 20, name: "Cultured", icon: "🎭", description: "Appreciates arts" },
  { id: 21, name: "Family-oriented", icon: "👨‍👩‍👧‍👦", description: "Values family" },
  { id: 22, name: "Generous", icon: "💝", description: "Giving nature" },
  { id: 23, name: "Optimistic", icon: "☀️", description: "Positive outlook" },
  { id: 24, name: "Authentic", icon: "💯", description: "True to themselves" },
];

export default function QualitiesAppreciatePage() {
  const { data: profile } = useMyProfile();
  const { edits, setEdits } = useEdit();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const [selectedQualities, setSelectedQualities] = useState<typeof QUALITIES_DATA[0][]>([]);

  useEffect(() => {
    // Load existing qualities from profile
    if (edits?.qualities_appreciate) {
      const existing = (edits.qualities_appreciate as any[])
        .map((q: any) => {
          // Map the stored qualities to our data structure
          return QUALITIES_DATA.find(qual =>
            qual.id === q.id || qual.name.toLowerCase() === q.name?.toLowerCase()
          );
        })
        .filter(Boolean);
      setSelectedQualities(existing);
    }
  }, [edits]);

  const toggleQuality = (quality: typeof QUALITIES_DATA[0]) => {
    if (selectedQualities.find(q => q.id === quality.id)) {
      // Remove if already selected
      setSelectedQualities(prev => prev.filter(q => q.id !== quality.id));
    } else {
      // Add if not selected (max 3)
      if (selectedQualities.length >= 3) {
        Alert.alert(
          "Maximum Reached",
          "You can select up to 3 qualities. Remove one to add another.",
          [{ text: "OK" }]
        );
        return;
      }
      setSelectedQualities(prev => [...prev, quality]);
    }
  };

  const handleSave = async () => {
    if (selectedQualities.length === 0) {
      Alert.alert(
        "Select Qualities",
        "Please select at least one quality you appreciate.",
        [{ text: "OK" }]
      );
      return;
    }

    // Convert to the format expected by the database
    const qualitiesForDb = selectedQualities.map(q => ({
      id: q.id,
      name: q.name,
      icon: q.icon,
    }));

    // Update local state
    const updatedProfile = {
      ...edits,
      qualities_appreciate: qualitiesForDb as any,
    } as PrivateProfile;

    setEdits(updatedProfile);

    // Update in database
    updateProfile(updatedProfile, {
      onSuccess: () => {
        router.back();
      },
      onError: (error) => {
        Alert.alert("Error", "Failed to update qualities. Please try again.");
        console.error("Error updating qualities:", error);
      },
    });
  };

  const renderQuality = ({ item }: { item: typeof QUALITIES_DATA[0] }) => {
    const isSelected = selectedQualities.find(q => q.id === item.id);
    const selectionOrder = selectedQualities.findIndex(q => q.id === item.id) + 1;

    return (
      <TouchableOpacity
        onPress={() => toggleQuality(item)}
        className={`flex-1 m-2 p-4 rounded-2xl border-2 ${
          isSelected
            ? "bg-purple-50 border-purple-500"
            : "bg-white border-gray-200"
        }`}
        style={{ minHeight: 120 }}
      >
        {isSelected && (
          <View className="absolute top-2 right-2 w-6 h-6 rounded-full bg-purple-500 items-center justify-center">
            <Text className="text-white text-xs font-bold">{selectionOrder}</Text>
          </View>
        )}

        <View className="items-center">
          <Text className="text-3xl mb-2">{item.icon}</Text>
          <Text
            className={`text-base font-poppins-semibold ${
              isSelected ? "text-purple-700" : "text-gray-800"
            }`}
          >
            {item.name}
          </Text>
          <Text
            className={`text-xs text-center mt-1 ${
              isSelected ? "text-purple-600" : "text-gray-500"
            }`}
          >
            {item.description}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <StackHeaderV2
        title="Qualities I Appreciate"
        rightButton={{
          label: isPending ? "Saving..." : "Save",
          onPress: handleSave,
          disabled: isPending || selectedQualities.length === 0,
        }}
      />

      <ScrollView className="flex-1">
        {/* Header Section */}
        <View className="px-5 py-4 border-b border-gray-100">
          <View className="flex-row items-center gap-2 mb-2">
            <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center">
              <MaterialIcons name="favorite" size={20} color="#9333EA" />
            </View>
            <Text className="text-lg font-poppins-semibold flex-1">
              What You Value Most
            </Text>
            <View className="px-3 py-1 bg-purple-100 rounded-full">
              <Text className="text-purple-700 text-sm font-poppins-medium">
                {selectedQualities.length}/3
              </Text>
            </View>
          </View>

          <Text className="text-sm text-gray-600 mb-3">
            Select up to 3 key qualities you're looking for in a match. These will be displayed on your profile.
          </Text>

          {/* Selected Qualities Preview */}
          {selectedQualities.length > 0 && (
            <View className="bg-purple-50 rounded-lg p-3">
              <Text className="text-xs text-purple-700 font-poppins-medium mb-2">
                Your Selection:
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {selectedQualities.map((quality, index) => (
                  <View
                    key={quality.id}
                    className="flex-row items-center bg-white px-3 py-1.5 rounded-full border border-purple-300"
                  >
                    <Text className="text-sm mr-1">{quality.icon}</Text>
                    <Text className="text-sm font-poppins-medium text-purple-700">
                      {quality.name}
                    </Text>
                    <TouchableOpacity
                      onPress={() => toggleQuality(quality)}
                      className="ml-2"
                    >
                      <Ionicons name="close-circle" size={16} color="#9333EA" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Qualities Grid */}
        <View className="p-3">
          <FlatList
            data={QUALITIES_DATA}
            renderItem={renderQuality}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        </View>

        {/* Tips Section */}
        <View className="mx-5 mb-5 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <View className="flex-row items-start gap-2">
            <Ionicons name="bulb-outline" size={20} color="#6B7280" />
            <View className="flex-1">
              <Text className="text-sm font-poppins-semibold text-gray-700 mb-1">
                Pro Tips
              </Text>
              <Text className="text-xs text-gray-600 leading-5">
                • Choose qualities that truly matter to you{"\n"}
                • These help us find more compatible matches{"\n"}
                • Matches with similar values will be prioritized{"\n"}
                • You can update these anytime
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Save Button (Floating) */}
      {isPending && (
        <View className="absolute inset-0 bg-black/20 items-center justify-center">
          <View className="bg-white rounded-xl p-5 shadow-lg">
            <ActivityIndicator size="large" color="#9333EA" />
            <Text className="mt-3 text-sm font-poppins-medium text-gray-700">
              Updating your preferences...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
