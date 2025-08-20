import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Alert,
  Platform,
  Linking,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";

export default function LocationScreen() {
  const { data, setLocation, nextStep, skipStep } = useOnboardingStore();
  const [locationStatus, setLocationStatus] = useState<"pending" | "granted" | "denied" | "skipped">("pending");
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(data.location || {});
  const buttonScale = useSharedValue(1);
  const mapScale = useSharedValue(0.8);

  useEffect(() => {
    // Animate map on mount
    mapScale.value = withSpring(1, {
      damping: 15,
      stiffness: 100,
    });

    // Check current permission status
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status === "granted") {
      setLocationStatus("granted");
      getCurrentLocation();
    }
  };

  const requestLocationPermission = async () => {
    setIsLoading(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === "granted") {
        setLocationStatus("granted");
        await getCurrentLocation();
      } else {
        setLocationStatus("denied");
        Alert.alert(
          "Location Permission",
          "We need location access to show you matches nearby. You can enable it in Settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
      Alert.alert("Error", "Failed to request location permission");
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    setIsLoading(true);

    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const [address] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      const locationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        city: address?.city || address?.subregion || "Unknown",
        country: address?.country || "Unknown",
      };

      setUserLocation(locationData);
      setLocation(locationData);

      // Auto-continue after getting location
      setTimeout(() => {
        handleContinue();
      }, 1000);
    } catch (error) {
      console.error("Error getting location:", error);
      Alert.alert("Error", "Failed to get your location. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = () => {
    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    nextStep();
    router.push("/onboarding/photos");
  };

  const handleSkip = () => {
    setLocationStatus("skipped");
    skipStep();
    router.push("/onboarding/photos");
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const animatedMapStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: mapScale.value }],
      opacity: interpolate(mapScale.value, [0.8, 1], [0, 1]),
    };
  });

  const hasLocation = userLocation.city && userLocation.latitude;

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
            Where are you located?
          </Text>
          <Text className="text-base text-gray-600 font-poppins-regular mt-2">
            Find amazing people near you
          </Text>
        </Animated.View>

        {/* Map Illustration */}
        <View className="flex-1 justify-center">
          <Animated.View
            entering={FadeInUp.duration(600).delay(400)}
            style={animatedMapStyle}
            className="items-center"
          >
            <View className="w-64 h-64 bg-gradient-to-br from-pink-50 to-rose-50 rounded-full items-center justify-center mb-8">
              <View className="w-48 h-48 bg-white rounded-full items-center justify-center shadow-sm">
                {hasLocation ? (
                  <View className="items-center">
                    <Ionicons name="location" size={48} color="#ec4899" />
                    <Text className="text-lg font-poppins-semibold text-gray-900 mt-2">
                      {userLocation.city}
                    </Text>
                    <Text className="text-sm text-gray-600 font-poppins-regular">
                      {userLocation.country}
                    </Text>
                  </View>
                ) : (
                  <Ionicons name="location-outline" size={64} color="#ec4899" />
                )}
              </View>

              {/* Animated circles */}
              <Animated.View
                className="absolute w-32 h-32 border-2 border-pink-200 rounded-full"
                style={{
                  opacity: 0.5,
                }}
              />
              <Animated.View
                className="absolute w-40 h-40 border-2 border-pink-100 rounded-full"
                style={{
                  opacity: 0.3,
                }}
              />
            </View>

            {/* Location Benefits */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(600)}
              className="w-full"
            >
              <LocationBenefit
                icon="people"
                title="Local matches"
                description="Connect with singles in your area"
                delay={700}
              />
              <LocationBenefit
                icon="calendar"
                title="Real dates"
                description="Meet up at local venues and events"
                delay={800}
              />
              <LocationBenefit
                icon="shield-checkmark"
                title="Your privacy"
                description="We never share your exact location"
                delay={900}
              />
            </Animated.View>
          </Animated.View>
        </View>

        {/* Action Buttons */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(1000)}
          className="mb-8"
        >
          {!hasLocation ? (
            <>
              <Animated.View style={animatedButtonStyle}>
                <TouchableOpacity
                  onPress={requestLocationPermission}
                  disabled={isLoading}
                  className="overflow-hidden rounded-full shadow-lg mb-3"
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={["#f43f5e", "#ec4899"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    className="px-8 py-4 flex-row items-center justify-center"
                  >
                    {isLoading ? (
                      <Text className="text-white font-poppins-semibold text-lg">
                        Getting location...
                      </Text>
                    ) : (
                      <>
                        <Ionicons name="location" size={20} color="white" />
                        <Text className="text-white font-poppins-semibold text-lg ml-2">
                          Enable Location
                        </Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <TouchableOpacity
                onPress={handleSkip}
                disabled={isLoading}
                className="py-3"
              >
                <Text className="text-gray-600 font-poppins-medium text-center">
                  Skip for now
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Animated.View style={animatedButtonStyle}>
              <TouchableOpacity
                onPress={handleContinue}
                className="overflow-hidden rounded-full shadow-lg"
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={["#f43f5e", "#ec4899"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="px-8 py-4 flex-row items-center justify-center"
                >
                  <Text className="text-white font-poppins-semibold text-lg">
                    Continue
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color="white"
                    style={{ marginLeft: 8 }}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          )}

          <Text className="text-xs text-gray-500 text-center mt-4 font-poppins-regular px-8">
            You can update your location anytime in settings
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

interface LocationBenefitProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  delay: number;
}

function LocationBenefit({ icon, title, description, delay }: LocationBenefitProps) {
  return (
    <Animated.View
      entering={FadeInUp.duration(600).delay(delay)}
      className="flex-row items-center mb-4"
    >
      <View className="w-12 h-12 bg-pink-50 rounded-full items-center justify-center mr-4">
        <Ionicons name={icon} size={24} color="#ec4899" />
      </View>
      <View className="flex-1">
        <Text className="text-base font-poppins-semibold text-gray-900">
          {title}
        </Text>
        <Text className="text-sm text-gray-600 font-poppins-regular">
          {description}
        </Text>
      </View>
    </Animated.View>
  );
}
