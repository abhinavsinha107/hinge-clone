import { useOnboardingStore } from "@/store/onboarding";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FirstNameScreen() {
  const { data, setFirstName, nextStep, isStepValid, getStepErrors } =
    useOnboardingStore();
  const [name, setName] = useState(data.firstName || "");
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const buttonScale = useSharedValue(1);

  const isValid = name.length >= 2;
  const errors = touched ? getStepErrors("first-name") : [];

  useEffect(() => {
    // Auto-focus input on mount
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 300);

    return () => clearTimeout(timer);
  }, []);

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
    setFirstName(name);
    nextStep();
    router.push("/onboarding/birthday");
  };

  const handleNameChange = (text: string) => {
    // Allow only letters, spaces, hyphens, and apostrophes
    const cleaned = text.replace(/[^a-zA-Z\s\-']/g, "");
    setName(cleaned);
    if (touched && cleaned.length >= 2) {
      setTouched(false);
    }
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const inputBorderColor = touched && !isValid ? "#ef4444" : "#e5e7eb";

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <Pressable className="flex-1 px-5" onPress={Keyboard.dismiss}>
          {/* Header */}
          <Animated.View
            entering={FadeInDown.duration(600).delay(200)}
            className="mt-20"
          >
            <Text className="text-3xl font-playfair-bold text-gray-900">
              What's your first name?
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              This is how you'll appear on LoverSpot
            </Text>
          </Animated.View>

          {/* Input Section */}
          <View className="flex-1 justify-start mt-8">
            <Animated.View entering={FadeInUp.duration(600).delay(400)}>
              {/* Input Field */}
              <View className="mb-6">
                <TextInput
                  ref={inputRef}
                  value={name}
                  onChangeText={handleNameChange}
                  onBlur={() => setTouched(true)}
                  placeholder="Enter your first name"
                  placeholderTextColor="#9ca3af"
                  className="text-2xl font-medium py-4 border-b-2"
                  style={{
                    borderBottomColor: inputBorderColor,
                  }}
                  autoCapitalize="words"
                  autoCorrect={false}
                  maxLength={30}
                  returnKeyType="done"
                  onSubmitEditing={handleContinue}
                />

                {/* Character Count */}
                <Text className="text-sm text-gray-400 font-normal mt-3 text-right">
                  {name.length}/30
                </Text>
              </View>

              {/* Error Messages */}
              {errors.length > 0 && (
                <Animated.View
                  entering={FadeInUp.duration(300)}
                  className="mb-4"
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

              {/* Tips */}
              <Animated.View
                entering={FadeInUp.duration(600).delay(600)}
                className="bg-purple-50 rounded-xl p-3 mt-6 flex-row items-start"
              >
                <View className="bg-purple-100 rounded-full p-1.5 mr-2">
                  <Ionicons
                    name="information-circle"
                    size={18}
                    color="#7c3aed"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-gray-900">
                    Pro tip
                  </Text>
                  <Text className="text-xs text-gray-700 font-normal leading-4 mt-0.5">
                    Use your real first name. Authenticity helps build trust and
                    meaningful connections.
                  </Text>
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
                  colors={
                    isValid ? ["#ec4899", "#f43f5e"] : ["#e5e7eb", "#d1d5db"]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="px-8 py-3.5 flex-1 items-center justify-center"
                >
                  <View className="flex-row justify-center items-center py-3">
                    <Text
                      className={`font-semibold text-base ${
                        isValid ? "text-white" : "text-gray-400"
                      }`}
                      numberOfLines={1}
                    >
                      Continue
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={18}
                      color={isValid ? "white" : "#9ca3af"}
                      style={{ marginLeft: 6 }}
                    />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Privacy Note */}
            <Text className="text-sm text-gray-500 text-center mt-5 font-normal">
              Your name will be visible to other users. You can't change this
              later.
            </Text>
          </Animated.View>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
