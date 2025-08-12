import AnimatedStepper from "@/components/animated-stepper";
import { useDateTypes } from "@/api/date-types";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";



export default function ChooseDateTypeScreen() {
  const [selectedType, setSelectedType] = useState<number | null>(null);
  const { data: dateTypes, isLoading, error } = useDateTypes();

  const stepLabels = ["Type", "Venue", "Place", "Time", "Review"];

  const handleNext = () => {
    if (selectedType) {
      router.push({
        pathname: '/dates/choose-venue',
        params: { dateTypeId: selectedType.toString() }
      });
    }
  };

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-white mb-3" edges={['top', 'left', 'right']}>
        <View className="flex-1 justify-center items-center px-6">
          <Ionicons name="alert-circle" size={48} color="#EF4444" />
          <Text className="text-red-600 text-lg font-semibold mt-4 mb-2">
            Error Loading Date Types
          </Text>
          <Text className="text-neutral-600 text-center">
            Unable to load date types. Please try again.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white mb-3" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Choose Type</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Animated Stepper */}
      <AnimatedStepper 
        currentStep={1} 
        totalSteps={5} 
        stepLabels={stepLabels}
      />

      <ScrollView className="flex-1 px-6">
        {/* Title Section */}
        <View className="mb-8">
          <Text className="text-black text-2xl font-bold mb-2">
            Choose Date Type
          </Text>
          <Text className="text-neutral-600 text-base">
            Select the type of date you'd like to create
          </Text>
        </View>

        {/* Date Type Options */}
        <View className="space-y-6 mb-8">
          {isLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color="#9333ea" />
              <Text className="text-neutral-500 mt-2">Loading date types...</Text>
            </View>
          ) : (
            dateTypes?.map((dateType) => {
              const isSelected = selectedType === dateType.id;
              return (
                <TouchableOpacity
                  key={dateType.id}
                  onPress={() => setSelectedType(dateType.id)}
                  className={`border rounded-2xl p-5 mb-3 ${
                    isSelected
                      ? "border-purple-500 bg-purple-50"
                      : "border-neutral-200 bg-white"
                  }`}
                >
                  <View className="flex-row items-center">
                    <View
                      className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
                        isSelected ? "bg-purple-100" : "bg-neutral-100"
                      }`}
                    >
                      <Text className="text-2xl">
                        {dateType.emoji || "👥"}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text
                        className={`font-semibold text-lg ${
                          isSelected ? "text-purple-700" : "text-black"
                        }`}
                      >
                        {dateType.name}
                      </Text>
                      <Text
                        className={`text-sm ${
                          isSelected ? "text-purple-600" : "text-neutral-600"
                        }`}
                      >
                        {dateType.description}
                      </Text>
                      <Text
                        className={`text-xs mt-1 ${
                          isSelected ? "text-purple-500" : "text-neutral-500"
                        }`}
                      >
                        Up to {dateType.max_participants} people
                      </Text>
                    </View>
                    {isSelected && (
                      <View className="w-6 h-6 rounded-full bg-purple-500 items-center justify-center">
                        <Ionicons name="checkmark" size={16} color="white" />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Bottom Button - Fixed at bottom */}
      <View className="px-6 pb-2 pt-4 bg-white border-t border-neutral-100">
        <TouchableOpacity
          onPress={handleNext}
          disabled={!selectedType}
          className={`w-full py-4 rounded-2xl items-center ${
            selectedType
              ? "bg-purple-600"
              : "bg-neutral-200"
          }`}
        >
          <Text
            className={`font-semibold text-lg ${
              selectedType ? "text-white" : "text-neutral-500"
            }`}
          >
            Next
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
