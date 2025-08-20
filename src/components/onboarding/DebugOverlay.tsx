import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
} from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export function DebugOverlay() {
  if (!__DEV__) return null;

  const [isExpanded, setIsExpanded] = useState(false);
  const {
    currentStep,
    totalSteps,
    completedSteps,
    data,
    saveErrors,
    error,
    isLoading,
  } = useOnboardingStore();

  const rotation = useSharedValue(0);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
    rotation.value = withSpring(isExpanded ? 0 : 180);
  };

  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  // Format data for display
  const formatData = (obj: any, indent = 0): string => {
    const spaces = " ".repeat(indent);
    if (obj === null) return `${spaces}null`;
    if (obj === undefined) return `${spaces}undefined`;
    if (typeof obj === "string") return `${spaces}"${obj}"`;
    if (typeof obj === "number" || typeof obj === "boolean") return `${spaces}${obj}`;
    if (obj instanceof Date) return `${spaces}${obj.toISOString()}`;
    if (Array.isArray(obj)) {
      if (obj.length === 0) return `${spaces}[]`;
      return `${spaces}[\n${obj.map(item => formatData(item, indent + 2)).join(",\n")}\n${spaces}]`;
    }
    if (typeof obj === "object") {
      const entries = Object.entries(obj);
      if (entries.length === 0) return `${spaces}{}`;
      return `${spaces}{\n${entries
        .map(([key, value]) => `${spaces}  "${key}": ${formatData(value, indent + 2).trim()}`)
        .join(",\n")}\n${spaces}}`;
    }
    return `${spaces}${String(obj)}`;
  };

  const hasErrors = error || Object.keys(saveErrors).length > 0;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Floating Debug Button */}
      <TouchableOpacity
        style={[styles.floatingButton, hasErrors && styles.floatingButtonError]}
        onPress={toggleExpanded}
        activeOpacity={0.8}
      >
        <Animated.View style={animatedIconStyle}>
          <Ionicons
            name="chevron-up"
            size={20}
            color="white"
          />
        </Animated.View>
        <Text style={styles.floatingButtonText}>Debug</Text>
        {hasErrors && (
          <View style={styles.errorBadge}>
            <Text style={styles.errorBadgeText}>!</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Expanded Debug Panel */}
      {isExpanded && (
        <Animated.View
          entering={SlideInDown.springify()}
          exiting={SlideOutDown.springify()}
          style={styles.panel}
        >
          <BlurView intensity={95} tint="dark" style={styles.blurContainer}>
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={true}
            >
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.headerText}>Onboarding Debug Info</Text>
                <TouchableOpacity onPress={toggleExpanded}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              {/* Step Info */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Step Information</Text>
                <Text style={styles.infoText}>
                  Current Step: {currentStep + 1} / {totalSteps}
                </Text>
                <Text style={styles.infoText}>
                  Loading: {isLoading ? "Yes" : "No"}
                </Text>
                <Text style={styles.infoText}>
                  Completed Steps: {completedSteps.join(", ") || "None"}
                </Text>
              </View>

              {/* Errors */}
              {hasErrors && (
                <View style={[styles.section, styles.errorSection]}>
                  <Text style={styles.sectionTitle}>⚠️ Errors</Text>
                  {error && (
                    <Text style={styles.errorText}>General: {error}</Text>
                  )}
                  {Object.entries(saveErrors).map(([field, errorMsg]) => (
                    <Text key={field} style={styles.errorText}>
                      {field}: {errorMsg}
                    </Text>
                  ))}
                </View>
              )}

              {/* Current Data */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Current Data</Text>
                <View style={styles.codeBlock}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <Text style={styles.codeText}>
                      {formatData(data)}
                    </Text>
                  </ScrollView>
                </View>
              </View>

              {/* Data Summary */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Data Summary</Text>
                <Text style={styles.infoText}>
                  First Name: {data.firstName || "Not set"}
                </Text>
                <Text style={styles.infoText}>
                  Birthday: {data.birthday ? new Date(data.birthday).toLocaleDateString() : "Not set"}
                </Text>
                <Text style={styles.infoText}>
                  Gender: {data.gender || "Not set"}
                </Text>
                <Text style={styles.infoText}>
                  Pronouns: {data.pronouns || "Not set"}
                </Text>
                <Text style={styles.infoText}>
                  Looking For: {data.lookingFor || "Not set"}
                </Text>
                <Text style={styles.infoText}>
                  Location: {data.location?.city || "Not set"}
                </Text>
                <Text style={styles.infoText}>
                  Photos: {data.photos?.length || 0} uploaded
                </Text>
                <Text style={styles.infoText}>
                  Prompts: {data.prompts?.length || 0} answered
                </Text>
                <Text style={styles.infoText}>
                  Interests: {data.interests?.length || 0} selected
                </Text>
              </View>
            </ScrollView>
          </BlurView>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
  },
  floatingButton: {
    position: "absolute",
    bottom: 100,
    right: 20,
    backgroundColor: "#6366f1",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  floatingButtonError: {
    backgroundColor: "#dc2626",
  },
  floatingButtonText: {
    color: "white",
    marginLeft: 4,
    fontSize: 14,
    fontWeight: "600",
  },
  errorBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#fbbf24",
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBadgeText: {
    color: "#000",
    fontSize: 12,
    fontWeight: "bold",
  },
  panel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: screenHeight * 0.7,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  blurContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  section: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
  },
  errorSection: {
    backgroundColor: "rgba(220, 38, 38, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(220, 38, 38, 0.3)",
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },
  infoText: {
    color: "#e5e7eb",
    fontSize: 14,
    marginBottom: 4,
    fontFamily: "monospace",
  },
  errorText: {
    color: "#fca5a5",
    fontSize: 14,
    marginBottom: 4,
    fontFamily: "monospace",
  },
  codeBlock: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    padding: 10,
    borderRadius: 8,
    maxHeight: 200,
  },
  codeText: {
    color: "#93c5fd",
    fontSize: 12,
    fontFamily: "monospace",
  },
});
