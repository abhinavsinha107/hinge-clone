import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { router } from "expo-router";
import { StackHeaderV4 } from "@/components/stack-header-v4";
import { useEdit } from "@/store/edit";
import { useCauses } from "@/api/options";

export default function Page() {
  const { edits, setEdits } = useEdit();
  const { data: allCauses } = useCauses();
  
  const [selectedCauses, setSelectedCauses] = useState(edits?.causes || []);

  // Sync component state with edits when edits changes
  useEffect(() => {
    console.log("🔄 Syncing causes component state with edits:", edits?.causes);
    setSelectedCauses(edits?.causes || []);
  }, [edits?.causes]);
  const maxCauses = 3;

  const handleCauseToggle = (cause: any) => {
    const isSelected = selectedCauses.some(c => c.id === cause.id);
    
    if (isSelected) {
      // Remove cause
      setSelectedCauses(selectedCauses.filter(c => c.id !== cause.id));
    } else if (selectedCauses.length < maxCauses) {
      // Add cause (if under limit)
      setSelectedCauses([...selectedCauses, cause]);
    }
  };

  const handlePress = () => {
    setEdits({
      ...edits,
      causes: selectedCauses,
    } as any);
    router.back();
  };

  return (
    <View className="flex-1 bg-white p-5">
      <StackHeaderV4 title="Causes I Care About" onPressBack={handlePress} />
      
      <ScrollView className="flex-1 mt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-lg font-poppins-semibold text-gray-900 mb-2">
          What causes matter to you? 🌟
        </Text>
        <Text className="text-sm text-gray-600 mb-6">
          Choose up to {maxCauses} causes that are close to your heart
        </Text>

        {selectedCauses.length > 0 && (
          <View className="mb-6">
            <Text className="text-sm font-poppins-medium text-green-700 mb-3">
              Your Causes ({selectedCauses.length}/{maxCauses})
            </Text>
            <View className="gap-3">
              {selectedCauses.map((cause) => (
                <TouchableOpacity
                  key={cause.id}
                  onPress={() => handleCauseToggle(cause)}
                  className="bg-green-100 border-2 border-green-300 rounded-xl p-4 flex-row items-center"
                >
                  <Text className="text-2xl mr-3">{cause.icon}</Text>
                  <View className="flex-1">
                    <Text className="text-base font-poppins-semibold text-green-800">
                      {cause.name}
                    </Text>
                  </View>
                  <Text className="text-green-600">✓</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <Text className="text-sm font-poppins-medium text-gray-700 mb-3">
          All Causes
        </Text>
        <View className="gap-3">
          {allCauses?.map((cause: any) => {
            const isSelected = selectedCauses.some(c => c.id === cause.id);
            const canSelect = selectedCauses.length < maxCauses || isSelected;
            
            return (
              <TouchableOpacity
                key={cause.id}
                onPress={() => handleCauseToggle(cause)}
                disabled={!canSelect}
                className={`rounded-xl p-4 flex-row items-center border-2 ${
                  isSelected
                    ? 'bg-green-100 border-green-300'
                    : canSelect
                    ? 'bg-gray-50 border-gray-200'
                    : 'bg-gray-25 border-gray-100 opacity-50'
                }`}
              >
                <Text className="text-2xl mr-3">{cause.icon}</Text>
                <View className="flex-1">
                  <Text className={`text-base font-poppins-semibold ${
                    isSelected
                      ? 'text-green-800'
                      : canSelect
                      ? 'text-gray-800'
                      : 'text-gray-400'
                  }`}>
                    {cause.name}
                  </Text>
                </View>
                {isSelected && <Text className="text-green-600">✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedCauses.length === maxCauses && (
          <View className="mt-6 p-4 bg-orange-50 rounded-xl">
            <Text className="text-sm font-poppins-medium text-orange-800 mb-1">
              🎯 Limit reached
            </Text>
            <Text className="text-xs text-orange-700">
              You've selected the maximum of {maxCauses} causes. Tap a selected cause to remove it.
            </Text>
          </View>
        )}

        <View className="mt-6 p-4 bg-blue-50 rounded-xl">
          <Text className="text-sm font-poppins-medium text-blue-800 mb-1">
            💡 Why this matters
          </Text>
          <Text className="text-xs text-blue-700">
            Sharing your values helps you connect with like-minded people who care about the same things!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
