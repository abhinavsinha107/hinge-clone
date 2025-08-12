import AnimatedStepper from "@/components/animated-stepper";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { addDays, format, isAfter, isToday } from "date-fns";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChooseTimeScreen() {
  const { dateTypeId, venueId, cityId, venueTypeId } = useLocalSearchParams<{ 
    dateTypeId: string;
    venueId: string; 
    cityId: string; 
    venueTypeId: string; 
  }>();

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const stepLabels = ["Type", "Venue", "Place", "Time", "Review"];

  // Generate next 30 days (excluding past dates)
  const availableDates = Array.from({ length: 30 }, (_, i) => addDays(new Date(), i + 1));

  // Generate time slots (9 AM to 10 PM, every hour)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 22; hour++) {
      const time = new Date();
      time.setHours(hour, 0, 0, 0);
      slots.push(time);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedDate(date);
      setSelectedTime(null); // Reset time when date changes
    }
  };

  const handleTimeChange = (event: DateTimePickerEvent, time?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (time && selectedDate) {
      // If selected date is today, check if time is in the future
      if (isToday(selectedDate)) {
        const now = new Date();
        const selectedDateTime = new Date(selectedDate);
        selectedDateTime.setHours(time.getHours(), time.getMinutes(), 0, 0);
        
        if (isAfter(selectedDateTime, now)) {
          setSelectedTime(time);
        } else {
          // Don't set past time, show alert
          alert("Please select a time in the future");
        }
      } else {
        // For future dates, any time is valid
        setSelectedTime(time);
      }
    }
  };

  const handleNext = () => {
    if (selectedDate && selectedTime) {
      router.push({
        pathname: '/dates/review',
        params: { 
          dateTypeId: dateTypeId || '',
          venueId: venueId || '',
          cityId: cityId || '',
          venueTypeId: venueTypeId || '',
          selectedDate: selectedDate.toISOString(),
          selectedTime: selectedTime.toISOString()
        }
      });
    }
  };

  const handleBack = () => {
    router.back();
  };

  const isDateTimeSelected = selectedDate && selectedTime;

  return (
    <SafeAreaView className="flex-1 bg-white mb-3" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <TouchableOpacity onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Choose Time</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Animated Stepper */}
      <AnimatedStepper 
        currentStep={4} 
        totalSteps={5} 
        stepLabels={stepLabels}
      />

      <View className="flex-1 px-6">
        {/* Title Section */}
        <View className="mb-8">
          <Text className="text-black text-2xl font-bold mb-2">
            Choose Date & Time
          </Text>
          <Text className="text-neutral-600 text-base">
            Select when you'd like to meet
          </Text>
        </View>

        {/* Date Selection */}
        <View className="mb-8">
          <Text className="text-lg font-semibold mb-4">Select Date</Text>
          
          {Platform.OS === 'ios' ? (
            // iOS: Show picker directly
            <View className="bg-neutral-50 rounded-2xl p-4">
              <DateTimePicker
                value={selectedDate || new Date()}
                mode="date"
                display="compact"
                onChange={handleDateChange}
                minimumDate={new Date()}
                maximumDate={addDays(new Date(), 30)}
                themeVariant="light"
              />
            </View>
          ) : (
            // Android: Show button to open picker
            <View>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                className={`border rounded-2xl p-4 items-center ${
                  selectedDate
                    ? "border-purple-500 bg-purple-50"
                    : "border-neutral-200 bg-white"
                }`}
              >
                <Text
                  className={`font-semibold text-lg ${
                    selectedDate ? "text-purple-700" : "text-neutral-600"
                  }`}
                >
                  {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : 'Select Date'}
                </Text>
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={selectedDate || new Date()}
                  mode="date"
                  display="default"
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                  maximumDate={addDays(new Date(), 30)}
                />
              )}
            </View>
          )}
        </View>

        {/* Time Selection */}
        {selectedDate && (
          <View className="mb-8">
            <Text className="text-lg font-semibold mb-4">Select Time</Text>
            
            {Platform.OS === 'ios' ? (
              // iOS: Show picker directly
              <View className="bg-neutral-50 rounded-2xl p-4">
                <DateTimePicker
                  value={selectedTime || new Date()}
                  mode="time"
                  display="compact"
                  onChange={handleTimeChange}
                  minuteInterval={30}
                  minimumDate={isToday(selectedDate) ? new Date() : undefined}
                  themeVariant="light"
                />
              </View>
            ) : (
              // Android: Show button to open picker
              <View>
                <TouchableOpacity
                  onPress={() => setShowTimePicker(true)}
                  className={`border rounded-2xl p-4 items-center ${
                    selectedTime
                      ? "border-purple-500 bg-purple-50"
                      : "border-neutral-200 bg-white"
                  }`}
                >
                  <Text
                    className={`font-semibold text-lg ${
                      selectedTime ? "text-purple-700" : "text-neutral-600"
                    }`}
                  >
                    {selectedTime ? format(selectedTime, 'h:mm a') : 'Select Time'}
                  </Text>
                </TouchableOpacity>

                {showTimePicker && (
                  <DateTimePicker
                    value={selectedTime || new Date()}
                    mode="time"
                    display="default"
                    onChange={handleTimeChange}
                    minuteInterval={30}
                    minimumDate={isToday(selectedDate) ? new Date() : undefined}
                  />
                )}
              </View>
            )}
          </View>
        )}

        {/* Selected Date & Time Summary */}
        {isDateTimeSelected && (
          <View className="mb-8 p-4 bg-purple-50 rounded-2xl border border-purple-200">
            <Text className="text-purple-800 font-semibold text-lg mb-2">
              📅 Your Date & Time
            </Text>
            <Text className="text-purple-700 text-base">
              {format(selectedDate!, 'EEEE, MMMM d, yyyy')} at {format(selectedTime!, 'h:mm a')}
            </Text>
          </View>
        )}
      </View>

      {/* Bottom Button */}
      <View className="px-6 pb-2 pt-4 bg-white border-t border-neutral-100">
        <TouchableOpacity
          onPress={handleNext}
          disabled={!isDateTimeSelected}
          className={`w-full py-4 rounded-2xl items-center ${
            isDateTimeSelected
              ? "bg-purple-600"
              : "bg-neutral-200"
          }`}
        >
          <Text
            className={`font-semibold text-lg ${
              isDateTimeSelected ? "text-white" : "text-neutral-500"
            }`}
          >
            Next
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
