import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StatusBar,
  Pressable,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format } from "date-fns";

export default function BirthdayScreen() {
  const { data, setBirthday, nextStep, getStepErrors } = useOnboardingStore();
  const [date, setDate] = useState<Date>(
    data.birthday || new Date(new Date().getFullYear() - 25, 0, 1)
  );
  const [showPicker, setShowPicker] = useState(false);
  const [touched, setTouched] = useState(false);
  const buttonScale = useSharedValue(1);
  const dateScale = useSharedValue(1);

  // Calculate age
  const calculateAge = (birthday: Date) => {
    const today = new Date();
    const birthDate = new Date(birthday);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  };

  const age = calculateAge(date);
  const isValid = age >= 18 && age < 100;
  const errors = touched ? getStepErrors("birthday") : [];

  const handleContinue = () => {
    if (!isValid) {
      setTouched(true);
      return;
    }

    // Animate button press
    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    // Save data and navigate
    setBirthday(date);
    nextStep();
    router.push("/onboarding/gender");
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }

    if (selectedDate) {
      setDate(selectedDate);
      setTouched(true);

      // Animate date selection
      dateScale.value = withSpring(1.05, {}, () => {
        dateScale.value = withSpring(1);
      });
    }
  };

  const openDatePicker = () => {
    setShowPicker(true);
    dateScale.value = withSpring(0.95);
  };

  const closeDatePicker = () => {
    setShowPicker(false);
    dateScale.value = withSpring(1);
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const animatedDateStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: dateScale.value }],
    };
  });

  // Zodiac sign calculation
  const getZodiacSign = (date: Date) => {
    const month = date.getMonth() + 1;
    const day = date.getDate();

    const signs = [
      { name: "Capricorn", emoji: "♑", start: [12, 22], end: [1, 19] },
      { name: "Aquarius", emoji: "♒", start: [1, 20], end: [2, 18] },
      { name: "Pisces", emoji: "♓", start: [2, 19], end: [3, 20] },
      { name: "Aries", emoji: "♈", start: [3, 21], end: [4, 19] },
      { name: "Taurus", emoji: "♉", start: [4, 20], end: [5, 20] },
      { name: "Gemini", emoji: "♊", start: [5, 21], end: [6, 20] },
      { name: "Cancer", emoji: "♋", start: [6, 21], end: [7, 22] },
      { name: "Leo", emoji: "♌", start: [7, 23], end: [8, 22] },
      { name: "Virgo", emoji: "♍", start: [8, 23], end: [9, 22] },
      { name: "Libra", emoji: "♎", start: [9, 23], end: [10, 22] },
      { name: "Scorpio", emoji: "♏", start: [10, 23], end: [11, 21] },
      { name: "Sagittarius", emoji: "♐", start: [11, 22], end: [12, 21] },
    ];

    for (const sign of signs) {
      if (
        (month === sign.start[0] && day >= sign.start[1]) ||
        (month === sign.end[0] && day <= sign.end[1])
      ) {
        return sign;
      }
    }

    return signs[0]; // Default to Capricorn
  };

  const zodiac = getZodiacSign(date);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      <View className="flex-1 px-5">
        {/* Header */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(200)}
          className="mt-20"
        >
          <Text className="text-3xl font-playfair-bold text-gray-900">
            When's your birthday?
          </Text>
          <Text className="text-base text-gray-600 font-poppins-regular mt-2">
            We'll only show your age, not your birthday
          </Text>
        </Animated.View>

        {/* Date Display */}
        <View className="flex-1 justify-center">
          <Animated.View
            entering={FadeInUp.duration(600).delay(400)}
          >
            {/* Birthday Card */}
            <Animated.View style={animatedDateStyle}>
              <TouchableOpacity
                onPress={openDatePicker}
                activeOpacity={0.9}
                className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 shadow-sm border border-pink-100"
              >
                <View className="items-center">
                  <View className="w-16 h-16 bg-white rounded-full items-center justify-center mb-4 shadow-sm">
                    <Text className="text-3xl">{zodiac.emoji}</Text>
                  </View>

                  <Text className="text-2xl font-poppins-semibold text-gray-900 mb-1">
                    {format(date, "MMMM d, yyyy")}
                  </Text>

                  <Text className="text-lg text-gray-600 font-poppins-regular">
                    {age} years old • {zodiac.name}
                  </Text>

                  <View className="flex-row items-center mt-4">
                    <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                    <Text className="text-sm text-gray-500 font-poppins-regular ml-1">
                      Tap to change
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>

            {/* Error Messages */}
            {errors.length > 0 && touched && (
              <Animated.View
                entering={FadeInUp.duration(300)}
                className="mt-4"
              >
                {errors.map((error, index) => (
                  <View key={index} className="flex-row items-center mb-1">
                    <Ionicons name="alert-circle" size={16} color="#ef4444" />
                    <Text className="text-sm text-red-500 font-poppins-regular ml-1">
                      {error}
                    </Text>
                  </View>
                ))}
              </Animated.View>
            )}

            {/* Age Display Info */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(600)}
              className="bg-blue-50 rounded-xl p-4 mt-6"
            >
              <View className="flex-row items-start">
                <Ionicons name="shield-checkmark" size={20} color="#3b82f6" />
                <View className="ml-2 flex-1">
                  <Text className="text-sm font-poppins-semibold text-blue-900 mb-1">
                    Your privacy matters
                  </Text>
                  <Text className="text-sm text-blue-800 font-poppins-regular">
                    We only display your age on your profile, never your exact birthday.
                    You must be 18+ to use LoverSpot.
                  </Text>
                </View>
              </View>
            </Animated.View>
          </Animated.View>
        </View>

        {/* Continue Button */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(800)}
          className="mb-8"
        >
          <Animated.View style={animatedButtonStyle}>
            <TouchableOpacity
              onPress={handleContinue}
              disabled={!isValid}
              className="overflow-hidden rounded-full shadow-lg"
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={isValid ? ["#f43f5e", "#ec4899"] : ["#e5e7eb", "#d1d5db"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="px-8 py-4 flex-row items-center justify-center"
              >
                <Text
                  className={`font-poppins-semibold text-lg ${
                    isValid ? "text-white" : "text-gray-400"
                  }`}
                >
                  Continue
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={isValid ? "white" : "#9ca3af"}
                  style={{ marginLeft: 8 }}
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </View>

      {/* Date Picker Modal */}
      {showPicker && (
        <View className="absolute inset-0 bg-black/30">
          <Pressable
            className="flex-1"
            onPress={closeDatePicker}
          />
          <View className="bg-white rounded-t-3xl">
            <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
              <TouchableOpacity onPress={closeDatePicker}>
                <Text className="text-base font-poppins-medium text-gray-600">
                  Cancel
                </Text>
              </TouchableOpacity>
              <Text className="text-lg font-poppins-semibold text-gray-900">
                Select Birthday
              </Text>
              <TouchableOpacity onPress={closeDatePicker}>
                <Text className="text-base font-poppins-semibold text-pink-500">
                  Done
                </Text>
              </TouchableOpacity>
            </View>

            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={handleDateChange}
              maximumDate={new Date()}
              minimumDate={new Date(1924, 0, 1)}
              style={{ height: 216 }}
            />

            <View className="h-8" />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
