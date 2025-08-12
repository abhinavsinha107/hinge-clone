import { useCities, useVenuesByCity } from "@/api/cities-venues";
import AnimatedStepper from "@/components/animated-stepper";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChoosePlaceScreen() {
  const { dateTypeId, venueTypeId } = useLocalSearchParams<{ 
    dateTypeId: string; 
    venueTypeId: string; 
  }>();
  const [selectedCity, setSelectedCity] = useState<number | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<number | null>(null);
  
  const { data: cities, isLoading: citiesLoading, error: citiesError } = useCities();
  const { data: venues, isLoading: venuesLoading, error: venuesError } = useVenuesByCity(
    selectedCity, 
    venueTypeId ? parseInt(venueTypeId) : null
  );

  const stepLabels = ["Type", "Venue", "Place", "Time", "Review"];

  const handleNext = () => {
    if (selectedVenue) {
      router.push({
        pathname: '/dates/choose-time',
        params: { 
          dateTypeId: dateTypeId || '',
          venueId: selectedVenue.toString(),
          cityId: selectedCity?.toString() || '',
          venueTypeId: venueTypeId || ''
        }
      });
    }
  };

  const handleBack = () => {
    router.back();
  };

  if (citiesError) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center">
            Error loading cities: {citiesError.message}
          </Text>
          <TouchableOpacity 
            onPress={handleBack}
            className="mt-4 px-6 py-3 bg-purple-600 rounded-xl"
          >
            <Text className="text-white font-semibold">Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white mb-3" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Choose Place</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Animated Stepper */}
      <AnimatedStepper 
        currentStep={3} 
        totalSteps={5} 
        stepLabels={stepLabels}
      />

      {/* Fixed Header Content */}
      <View className="px-6">
        {/* Title Section */}
        <View className="mb-8">
          <Text className="text-black text-2xl font-bold mb-2">
            Choose Your City & Venue
          </Text>
          <Text className="text-neutral-600 text-base">
            First select your city, then pick the perfect venue
          </Text>
        </View>

        {/* Cities Section - Fixed */}
        <View className="mb-6">
          <Text className="text-lg font-semibold mb-4">Select City</Text>
          
          {citiesLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color="#9333ea" />
              <Text className="text-neutral-500 mt-2">Loading cities...</Text>
            </View>
          ) : (
            <View className="flex-row justify-between">
              {cities?.map((city) => {
                const isSelected = selectedCity === city.id;
                return (
                  <TouchableOpacity
                    key={city.id}
                    onPress={() => {
                      setSelectedCity(city.id);
                      setSelectedVenue(null); // Reset venue selection when city changes
                    }}
                    className={`flex-1 mx-1 border rounded-xl py-3 px-2 items-center ${
                      isSelected
                        ? "border-purple-500 bg-purple-50"
                        : "border-neutral-200 bg-white"
                    }`}
                  >
                    <Text
                      className={`font-semibold text-sm text-center ${
                        isSelected ? "text-purple-700" : "text-neutral-800"
                      }`}
                    >
                      {city.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Venues Section Header */}
        {selectedCity && (
          <Text className="text-lg font-semibold mb-4">Select Venue</Text>
        )}
      </View>

      {/* Scrollable Venues List or Empty Space */}
      {selectedCity ? (
        <ScrollView className="flex-1 px-6">
          {venuesLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color="#9333ea" />
              <Text className="text-neutral-500 mt-2">Loading venues...</Text>
            </View>
          ) : venuesError ? (
            <View className="py-8 items-center">
              <Text className="text-red-500 text-center">
                Error loading venues: {venuesError.message}
              </Text>
            </View>
          ) : venues && venues.length > 0 ? (
            <View className="space-y-3 pb-4">
              {venues.map((venue) => {
                const isSelected = selectedVenue === venue.id;
                return (
                  <TouchableOpacity
                    key={venue.id}
                    onPress={() => setSelectedVenue(venue.id)}
                    className={`border rounded-2xl p-4 mb-3 ${
                      isSelected
                        ? "border-purple-500 bg-purple-50"
                        : "border-neutral-200 bg-white"
                    }`}
                  >
                    <View className="flex-row items-start">
                      <Text className="text-2xl mr-3">{venue.venue_type?.emoji || "📍"}</Text>
                      <View className="flex-1">
                        <Text
                          className={`font-semibold text-lg mb-1 ${
                            isSelected ? "text-purple-700" : "text-neutral-800"
                          }`}
                        >
                          {venue.name}
                        </Text>
                        {venue.address && (
                          <Text className="text-neutral-600 text-sm mb-1">
                            📍 {venue.address}
                          </Text>
                        )}
                        {venue.description && (
                          <Text className="text-neutral-500 text-sm">
                            {venue.description}
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View className="py-8 items-center">
              <Text className="text-neutral-500 text-center">
                No venues found for this city and venue type
              </Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <View className="flex-1" />
      )}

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
