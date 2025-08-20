import { useAuth } from "@/store/auth";
import { EditProvider } from "@/store/edit";
import { Redirect, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useEffect } from "react";
import { notificationService } from "@/services/notifications";

export default function Layout() {
  const { session, isLoading, shouldRedirectToSignIn } = useAuth();

  useEffect(() => {
    if (!session) return;

    // Initialize notification service when user is authenticated
    notificationService.initialize().catch((error) => {
      console.error("Failed to initialize notifications:", error);
    });

    // Cleanup on unmount
    return () => {
      notificationService.cleanup();
    };
  }, [session]);

  if (shouldRedirectToSignIn || !session) {
    return <Redirect href={"/sign-in"} />;
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <EditProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
        <Stack.Screen
          name="settings"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="profile"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="write-answer"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="prompts"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="preferences"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="date-details"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="manage-date"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="pricing"
          options={{ animation: "slide_from_bottom" }}
        />
      </Stack>
    </EditProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  errorText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#e74c3c",
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
});
