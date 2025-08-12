import { useVenueTypes } from "@/api/venue-types";
import AnimatedStepper from "@/components/animated-stepper";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChooseVenueScreen() {
  const { dateTypeId } = useLocalSearchParams<{ dateTypeId: string }>();
  const [selectedVenue, setSelectedVenue] = useState<number | null>(null);
  const { data: venueTypes, isLoading, error } = useVenueTypes();

  const stepLabels = ["Type", "Venue", "Place", "Time", "Review"];

  const handleNext = () => {
    if (selectedVenue) {
      router.push({
        pathname: '/dates/choose-place',
        params: { 
          dateTypeId: dateTypeId || '',
          venueTypeId: selectedVenue.toString() 
        }
      });
    }
  };

  const handleBack = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text className="text-neutral-600 mt-4">Loading venue types...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-6">
          <Ionicons name="alert-circle" size={48} color="#EF4444" />
          <Text className="text-red-600 text-lg font-semibold mt-4 mb-2">
            Error Loading Venues
          </Text>
          <Text className="text-neutral-600 text-center">
            Unable to load venue types. Please try again.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white mb-3" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Choose Venue</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Animated Stepper */}
      <AnimatedStepper 
        currentStep={2} 
        totalSteps={5} 
        stepLabels={stepLabels}
      />

      <ScrollView className="flex-1 px-6">
        {/* Title Section */}
        <View className="mb-8">
          <Text className="text-black text-2xl font-bold mb-2">
            Choose Date Venue
          </Text>
          <Text className="text-neutral-600 text-base">
            What kind of place would you like to meet?
          </Text>
        </View>

        {/* Venue Type Options - 2x2 Grid */}
        <View className="flex-row flex-wrap justify-between mb-8">
          {venueTypes?.map((venueType) => {
            const isSelected = selectedVenue === venueType.id;
            return (
              <TouchableOpacity
                key={venueType.id}
                onPress={() => setSelectedVenue(venueType.id)}
                className={`w-[48%] border rounded-2xl p-6 mb-4 items-center ${
                  isSelected
                    ? "border-purple-500 bg-purple-50"
                    : "border-neutral-200 bg-white"
                }`}
                style={{ aspectRatio: 1 }}
              >
                <View className="flex-1 justify-center items-center">
                  <Text className="text-4xl mb-3">{venueType.emoji}</Text>
                  <Text
                    className={`font-semibold text-lg text-center ${
                      isSelected ? "text-purple-700" : "text-black"
                    }`}
                  >
                    {venueType.name}
                  </Text>
                </View>
                {isSelected && (
                  <View className="absolute top-3 right-3 w-6 h-6 rounded-full bg-purple-500 items-center justify-center">
                    <Ionicons name="checkmark" size={16} color="white" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View className="px-6 pb-2 pt-4 bg-white border-t border-neutral-100">
        <TouchableOpacity
          onPress={handleNext}
          disabled={!selectedVenue}
          className={`w-full py-4 rounded-2xl items-center ${
            selectedVenue
              ? "bg-purple-600"
              : "bg-neutral-200"
          }`}
        >
          <Text
            className={`font-semibold text-lg ${
              selectedVenue ? "text-white" : "text-neutral-500"
            }`}
          >
            Next
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
