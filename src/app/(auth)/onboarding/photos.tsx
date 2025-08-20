import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Image,
  Alert,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
  runOnJS,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import DraggableGrid from "react-native-draggable-grid";
import { supabase } from "@/lib/supabase";
import { BlurView } from "expo-blur";
import { useAuth } from "@/store/auth";
import * as Crypto from "expo-crypto";
import { testSimpleUpload } from "@/utils/testSimpleUpload";

const { width: screenWidth } = Dimensions.get("window");
const PHOTO_SIZE = (screenWidth - 60) / 3; // 3 columns with padding
const MINIMUM_PHOTOS = 2;
const MAXIMUM_PHOTOS = 6;

interface PhotoItem {
  key: string;
  uri: string;
  isUploading?: boolean;
}

export default function PhotosScreen() {
  const {
    data,
    addPhoto,
    removePhoto,
    reorderPhotos,
    nextStep,
    saveErrors,
    clearSaveError,
  } = useOnboardingStore();
  const { session } = useAuth();
  const [photos, setPhotos] = useState<PhotoItem[]>(
    data.photos?.map((uri, index) => ({ key: `photo-${index}`, uri })) || [],
  );
  const [isUploading, setIsUploading] = useState(false);
  const buttonScale = useSharedValue(1);

  const isValid = photos.length >= MINIMUM_PHOTOS;

  useEffect(() => {
    // Update store when photos change
    const photoUris = photos.map((p) => p.uri);
    if (JSON.stringify(photoUris) !== JSON.stringify(data.photos)) {
      reorderPhotos(photoUris);
    }
  }, [photos]);

  const handleContinue = () => {
    if (!isValid) return;

    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    nextStep();
    router.push("/onboarding/prompts");
  };

  const pickImage = async () => {
    if (photos.length >= MAXIMUM_PHOTOS) {
      Alert.alert(
        "Maximum photos",
        `You can only add up to ${MAXIMUM_PHOTOS} photos`,
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      uploadPhoto(result.assets[0].uri);
    }
  };

  const uploadPhoto = async (uri: string) => {
    if (!session?.user?.id) {
      Alert.alert("Error", "You must be logged in to upload photos");
      return;
    }

    setIsUploading(true);
    const tempKey = `temp-${Date.now()}`;
    const tempPhoto: PhotoItem = { key: tempKey, uri, isUploading: true };

    setPhotos((prev) => [...prev, tempPhoto]);

    try {
      // Convert local file to arraybuffer
      const response = await fetch(uri);
      const arraybuffer = await response.arrayBuffer();

      const fileExt = uri.split(".").pop()?.toLowerCase() ?? "jpeg";
      const filePath = `${session.user.id}/photos/${Crypto.randomUUID()}.${fileExt}`;

      // Upload to Supabase storage using the same approach as profile
      const { error } = await supabase.storage
        .from("profiles")
        .upload(filePath, arraybuffer, {
          contentType: `image/${fileExt}`,
        });

      if (error) {
        throw error;
      }

      // Get public URL
      const { data } = supabase.storage.from("profiles").getPublicUrl(filePath);

      if (!data?.publicUrl) {
        throw new Error("Failed to get public URL");
      }

      // Update the photo with the uploaded URL
      setPhotos((prev) =>
        prev.map((p) =>
          p.key === tempKey
            ? { ...p, uri: data.publicUrl, isUploading: false }
            : p,
        ),
      );

      // Add the uploaded URL to the onboarding data
      addPhoto(data.publicUrl);
    } catch (error) {
      console.error("Failed to upload photo:", error);
      setPhotos((prev) => prev.filter((p) => p.key !== tempKey));
      Alert.alert(
        "Upload failed",
        error instanceof Error ? error.message : "Please try again",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    Alert.alert(
      "Remove photo?",
      "Are you sure you want to remove this photo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            setPhotos((prev) => prev.filter((_, i) => i !== index));
            removePhoto(index);
          },
        },
      ],
    );
  };

  const renderItem = (item: PhotoItem, index: number) => {
    return (
      <View
        className="relative"
        style={{ width: PHOTO_SIZE, height: PHOTO_SIZE }}
      >
        <Image
          source={{ uri: item.uri }}
          className="w-full h-full rounded-xl"
          style={{ backgroundColor: "#f3f4f6" }}
        />

        {item.isUploading && (
          <View className="absolute inset-0 bg-black/50 rounded-xl items-center justify-center">
            <ActivityIndicator color="white" />
          </View>
        )}

        {index === 0 && (
          <View className="absolute top-2 left-2 bg-white/90 rounded-full px-2 py-1">
            <Text className="text-xs font-poppins-semibold">Main</Text>
          </View>
        )}

        <TouchableOpacity
          onPress={() => handleRemovePhoto(index)}
          className="absolute top-2 right-2 w-6 h-6 bg-white/90 rounded-full items-center justify-center"
        >
          <Ionicons name="close" size={16} color="#374151" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderAddButton = () => {
    if (photos.length >= MAXIMUM_PHOTOS) return null;

    return (
      <TouchableOpacity
        onPress={pickImage}
        disabled={isUploading}
        className="items-center justify-center bg-gray-100 rounded-xl border-2 border-dashed border-gray-300"
        style={{ width: PHOTO_SIZE, height: PHOTO_SIZE }}
      >
        <Ionicons name="add-circle-outline" size={32} color="#6b7280" />
        <Text className="text-sm text-gray-600 font-poppins-regular mt-1">
          Add Photo
        </Text>
      </TouchableOpacity>
    );
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-5">
          {/* Header */}
          <Animated.View
            entering={FadeInDown.duration(600).delay(200)}
            className="mt-20"
          >
            <Text className="text-3xl font-playfair-bold text-gray-900">
              Add your best photos
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              Add at least {MINIMUM_PHOTOS} photos to continue
            </Text>
          </Animated.View>

          {/* Photo Grid */}
          <View className="flex-1 py-8">
            <Animated.View
              entering={FadeInUp.duration(600).delay(400)}
              className="mb-6"
            >
              <View className="flex-row flex-wrap gap-3">
                {photos.map((photo, index) => (
                  <Animated.View
                    key={photo.key}
                    entering={FadeIn.duration(300)}
                    exiting={FadeOut.duration(300)}
                  >
                    {renderItem(photo, index)}
                  </Animated.View>
                ))}
                {photos.length < MAXIMUM_PHOTOS && renderAddButton()}
              </View>
            </Animated.View>

            {/* Photo Tips */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(600)}
              className="bg-blue-50 rounded-xl p-4"
            >
              <View className="flex-row items-start mb-3">
                <Ionicons name="camera" size={20} color="#3b82f6" />
                <Text className="text-sm font-poppins-semibold text-blue-900 ml-2">
                  Photo tips for more matches
                </Text>
              </View>

              <View className="space-y-2">
                <PhotoTip text="Show your face clearly in your main photo" />
                <PhotoTip text="Include a mix of close-ups and full body shots" />
                <PhotoTip text="Smile! Happy photos get 14% more matches" />
                <PhotoTip text="Show your interests and hobbies" />
                <PhotoTip text="Recent photos only (within last year)" />
              </View>
            </Animated.View>

            {/* Upload Error Display */}
            {saveErrors.photos && (
              <Animated.View
                entering={FadeInUp.duration(300)}
                className="bg-red-50 rounded-xl p-4 mt-4"
              >
                <View className="flex-row items-start">
                  <Ionicons name="alert-circle" size={20} color="#dc2626" />
                  <View className="ml-2 flex-1">
                    <Text className="text-sm font-poppins-semibold text-red-900 mb-1">
                      Upload Error
                    </Text>
                    <Text className="text-sm text-red-800 font-poppins-regular">
                      {saveErrors.photos}
                    </Text>
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Photo Requirements */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(800)}
              className="bg-yellow-50 rounded-xl p-4 mt-4"
            >
              <View className="flex-row items-start">
                <Ionicons name="warning" size={20} color="#f59e0b" />
                <View className="ml-2 flex-1">
                  <Text className="text-sm font-poppins-semibold text-yellow-900 mb-1">
                    Photo guidelines
                  </Text>
                  <Text className="text-sm text-yellow-800 font-poppins-regular">
                    No nudity, violence, or offensive content. Photos with
                    children, weapons, or drug use will be removed.
                  </Text>
                </View>
              </View>
            </Animated.View>
          </View>

          {/* Continue Button */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(1000)}
            className="mb-8"
          >
            <Animated.View style={animatedButtonStyle}>
              <TouchableOpacity
                onPress={handleContinue}
                disabled={!isValid || isUploading}
                className="overflow-hidden rounded-full shadow-lg"
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={
                    isValid ? ["#f43f5e", "#ec4899"] : ["#e5e7eb", "#d1d5db"]
                  }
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

            <Text className="text-xs text-gray-500 text-center mt-4 font-poppins-regular">
              {photos.length} of {MINIMUM_PHOTOS} required photos added
            </Text>
          </Animated.View>

          {/* Test Upload Path - Dev Only */}
          {__DEV__ && (
            <TouchableOpacity
              onPress={async () => {
                const result = await testSimpleUpload();
                Alert.alert(
                  result.success ? "Success!" : "Failed",
                  result.success
                    ? `Working path: ${result.path}\n\nThis confirms the path pattern works!`
                    : `Error: ${result.error}`,
                );
              }}
              className="bg-green-600 rounded-lg px-4 py-2 mt-4"
            >
              <Text className="text-white text-center font-poppins-medium">
                ✅ Test Upload Path
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PhotoTip({ text }: { text: string }) {
  return (
    <View className="flex-row items-start">
      <Text className="text-blue-600 mr-2">•</Text>
      <Text className="text-sm text-blue-800 font-poppins-regular flex-1">
        {text}
      </Text>
    </View>
  );
}
