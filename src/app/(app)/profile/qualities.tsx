import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { router } from "expo-router";
import { StackHeaderV4 } from "@/components/stack-header-v4";
import { useEdit } from "@/store/edit";
import { useQualities } from "@/api/options";

export default function Page() {
  const { edits, setEdits } = useEdit();
  const { data: allQualities } = useQualities();
  
  const [selectedQualities, setSelectedQualities] = useState(edits?.qualities || []);

  // Sync component state with edits when edits changes
  useEffect(() => {
    console.log("🔄 Syncing qualities component state with edits:", edits?.qualities);
    setSelectedQualities(edits?.qualities || []);
  }, [edits?.qualities]);
  const maxQualities = 3;

  const handleQualityToggle = (quality: any) => {
    const isSelected = selectedQualities.some(q => q.id === quality.id);
    
    if (isSelected) {
      // Remove quality
      setSelectedQualities(selectedQualities.filter(q => q.id !== quality.id));
    } else if (selectedQualities.length < maxQualities) {
      // Add quality (if under limit)
      setSelectedQualities([...selectedQualities, quality]);
    }
  };

  const handlePress = () => {
    setEdits({
      ...edits,
      qualities: selectedQualities,
    } as any);
    router.back();
  };

  return (
    <View className="flex-1 bg-white p-5">
      <StackHeaderV4 title="Qualities I Value" onPressBack={handlePress} />
      
      <ScrollView className="flex-1 mt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-lg font-poppins-semibold text-gray-900 mb-2">
          What do you value in others? 💫
        </Text>
        <Text className="text-sm text-gray-600 mb-6">
          Choose up to {maxQualities} qualities that matter most to you in a partner
        </Text>

        {selectedQualities.length > 0 && (
          <View className="mb-6">
            <Text className="text-sm font-poppins-medium text-pink-700 mb-3">
              Your Top Qualities ({selectedQualities.length}/{maxQualities})
            </Text>
            <View className="gap-3">
              {selectedQualities.map((quality) => (
                <TouchableOpacity
                  key={quality.id}
                  onPress={() => handleQualityToggle(quality)}
                  className="bg-pink-100 border-2 border-pink-300 rounded-xl p-4 flex-row items-center"
                >
                  <Text className="text-2xl mr-3">{quality.icon}</Text>
                  <View className="flex-1">
                    <Text className="text-base font-poppins-semibold text-pink-800">
                      {quality.name}
                    </Text>
                  </View>
                  <Text className="text-pink-600">✓</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <Text className="text-sm font-poppins-medium text-gray-700 mb-3">
          All Qualities
        </Text>
        <View className="gap-3">
          {allQualities?.map((quality: any) => {
            const isSelected = selectedQualities.some(q => q.id === quality.id);
            const canSelect = selectedQualities.length < maxQualities || isSelected;
            
            return (
              <TouchableOpacity
                key={quality.id}
                onPress={() => handleQualityToggle(quality)}
                disabled={!canSelect}
                className={`rounded-xl p-4 flex-row items-center border-2 ${
                  isSelected
                    ? 'bg-pink-100 border-pink-300'
                    : canSelect
                    ? 'bg-gray-50 border-gray-200'
                    : 'bg-gray-25 border-gray-100 opacity-50'
                }`}
              >
                <Text className="text-2xl mr-3">{quality.icon}</Text>
                <View className="flex-1">
                  <Text className={`text-base font-poppins-semibold ${
                    isSelected
                      ? 'text-pink-800'
                      : canSelect
                      ? 'text-gray-800'
                      : 'text-gray-400'
                  }`}>
                    {quality.name}
                  </Text>
                </View>
                {isSelected && <Text className="text-pink-600">✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedQualities.length === maxQualities && (
          <View className="mt-6 p-4 bg-orange-50 rounded-xl">
            <Text className="text-sm font-poppins-medium text-orange-800 mb-1">
              🎯 Limit reached
            </Text>
            <Text className="text-xs text-orange-700">
              You've selected the maximum of {maxQualities} qualities. Tap a selected quality to remove it.
            </Text>
          </View>
        )}

        <View className="mt-6 p-4 bg-blue-50 rounded-xl">
          <Text className="text-sm font-poppins-medium text-blue-800 mb-1">
            💡 Perfect matches
          </Text>
          <Text className="text-xs text-blue-700">
            These qualities help our algorithm find people who align with what you're looking for!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
