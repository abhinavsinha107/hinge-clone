import { useCities, useVenuesByCity } from "@/api/cities-venues";
import { useDateTypes } from "@/api/date-types";
import { useVenueTypes } from "@/api/venue-types";
import AnimatedStepper from "@/components/animated-stepper";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ReviewScreen() {
  const { 
    dateTypeId,
    venueId, 
    cityId, 
    venueTypeId, 
    selectedDate, 
    selectedTime 
  } = useLocalSearchParams<{ 
    dateTypeId: string;
    venueId: string; 
    cityId: string; 
    venueTypeId: string; 
    selectedDate: string;
    selectedTime: string;
  }>();

  const [dateTitle, setDateTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const stepLabels = ["Type", "Venue", "Place", "Time", "Review"];

  // Fetch data to display details
  const { data: dateTypes } = useDateTypes();
  const { data: venueTypes } = useVenueTypes();
  const { data: cities } = useCities();
  const { data: venues } = useVenuesByCity(
    cityId ? parseInt(cityId) : null,
    venueTypeId ? parseInt(venueTypeId) : null
  );

  // Parse dates
  const dateObj = selectedDate ? new Date(selectedDate) : null;
  const timeObj = selectedTime ? new Date(selectedTime) : null;

  // Find selected items
  const selectedVenue = venues?.find(v => v.id === parseInt(venueId || '0'));
  const selectedCity = cities?.find(c => c.id === parseInt(cityId || '0'));
  const selectedVenueType = venueTypes?.find(vt => vt.id === parseInt(venueTypeId || '0'));
  const selectedDateType = dateTypes?.find(dt => dt.id === parseInt(dateTypeId || '0'));

  const handleBack = () => {
    router.back();
  };

  const isButtonEnabled = dateTitle.trim().length >= 3 && !isCreating;

  const handleCreateDate = async () => {
    if (!dateTitle.trim() || dateTitle.trim().length < 3) {
      alert("Please add a title with at least 3 characters");
      return;
    }

    setIsCreating(true);
    try {
      // TODO: Implement actual date creation logic with Supabase
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      
      // Show success and navigate back to dates main screen
      alert("🎉 Date created successfully! Check your Dates tab to see it.");
      router.push('/dates');
    } catch (error) {
      alert("Failed to create date. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Review & Create</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Animated Stepper */}
      <AnimatedStepper 
        currentStep={5} 
        totalSteps={5} 
        stepLabels={stepLabels}
      />

      <ScrollView className="flex-1 px-6">
        {/* Title Section */}
        <View className="mb-8">
          <Text className="text-black text-2xl font-bold mb-2">
            🎯 Almost There!
          </Text>
          <Text className="text-neutral-600 text-base">
            Review your date details and add a personal message
          </Text>
        </View>

        {/* Date Summary Card */}
        <View className="mb-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-6 border-2 border-purple-200 shadow-lg">
          <View className="flex-row items-center mb-4">
            <View className="bg-purple-500 rounded-full p-3 mr-4">
              <Text className="text-white text-xl">❤️</Text>
            </View>
            <View className="flex-1">
              <Text className="text-purple-800 font-bold text-xl">Your Perfect Date</Text>
              <Text className="text-purple-600 text-sm">Ready to make it happen?</Text>
            </View>
          </View>

          {/* Date Details - Simplified */}
          <View className="bg-white rounded-2xl p-6 shadow-sm">
            {/* Date Type */}
            <View className="flex-row items-center mb-4">
              <Text className="text-2xl mr-4">👥</Text>
              <View className="flex-1">
                <Text className="text-gray-600 text-sm">Date Type</Text>
                <Text className="text-gray-900 font-semibold text-base">
                  {selectedDateType?.emoji} {selectedDateType?.name}
                </Text>
              </View>
            </View>

            {/* Venue Type */}
            <View className="flex-row items-center mb-4">
              <Text className="text-2xl mr-4">{selectedVenueType?.emoji || "🏢"}</Text>
              <View className="flex-1">
                <Text className="text-gray-600 text-sm">Activity</Text>
                <Text className="text-gray-900 font-semibold text-base">
                  {selectedVenueType?.name || "Loading..."}
                </Text>
              </View>
            </View>

            {/* Location */}
            <View className="flex-row items-center mb-4">
              <Text className="text-2xl mr-4">📍</Text>
              <View className="flex-1">
                <Text className="text-gray-600 text-sm">Location</Text>
                <Text className="text-gray-900 font-semibold text-base">
                  {selectedVenue?.name || "Loading..."}
                </Text>
                <Text className="text-gray-500 text-sm">
                  {selectedVenue?.address}, {selectedCity?.name}
                </Text>
              </View>
            </View>

            {/* Date & Time */}
            <View className="flex-row items-center">
              <Text className="text-2xl mr-4">🗓️</Text>
              <View className="flex-1">
                <Text className="text-gray-600 text-sm">When</Text>
                <Text className="text-gray-900 font-semibold text-base">
                  {dateObj && format(dateObj, 'EEEE, MMMM d, yyyy')}
                </Text>
                <Text className="text-gray-500 text-sm">
                  {timeObj && format(timeObj, 'h:mm a')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Date Title Section */}
        <View className="mb-8">
          <Text className="text-lg font-semibold mb-4 text-gray-800">
            ✨ Date Title <Text className="text-red-500">*</Text>
          </Text>
          <View className="bg-gray-50 rounded-2xl border border-gray-200 p-4">
            <TextInput
              value={dateTitle}
              onChangeText={setDateTitle}
              placeholder="Give your date a catchy title..."
              placeholderTextColor="#9CA3AF"
              className="text-gray-800"
              maxLength={50}
            />
          </View>
          <Text className="text-gray-500 text-sm mt-2">
            This will be the main title others see for your date
          </Text>
        </View>

        {/* Personal Message Section */}
        <View className="mb-8">
          <Text className="text-lg font-semibold mb-4 text-gray-800">
            💬 Add a Personal Message
          </Text>
          <View className="bg-gray-50 rounded-2xl border border-gray-200 p-4">
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Tell them why this date will be amazing... (optional)"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              className="text-gray-800"
              style={{ textAlignVertical: 'top' }}
            />
          </View>
          <Text className="text-gray-500 text-sm mt-2">
            This message will be sent with your date invitation
          </Text>
        </View>

        {/* Fun Stats */}
        <View className="mb-8 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
          <Text className="text-emerald-800 font-bold text-lg mb-3">
            ✨ Date Highlights
          </Text>
          <View className="space-y-2">
            <View className="flex-row items-center">
              <Text className="text-emerald-600 mr-2">🎯</Text>
              <Text className="text-emerald-700 text-sm">
                Perfect match for {selectedVenueType?.name?.toLowerCase()} lovers
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-emerald-600 mr-2">⭐</Text>
              <Text className="text-emerald-700 text-sm">
                Great location in {selectedCity?.name}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-emerald-600 mr-2">💫</Text>
              <Text className="text-emerald-700 text-sm">
                {dateObj && format(dateObj, 'EEEE')} vibes are always the best!
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View className="px-6 pb-6 pt-4 bg-white border-t border-neutral-100">
        <TouchableOpacity
          onPress={handleCreateDate}
          disabled={!isButtonEnabled}
          className={`w-full py-4 rounded-2xl items-center ${
            !isButtonEnabled
              ? "bg-gray-400"
              : "bg-purple-600"
          }`}
        >
          <Text className="font-bold text-lg text-white">
            {isCreating ? "Creating Your Date... 🎉" : "Create Date ❤️"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
