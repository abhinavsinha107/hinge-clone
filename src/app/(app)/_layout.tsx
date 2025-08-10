import { useAuth } from "@/store/auth";
import { EditProvider } from "@/store/edit";
import { Redirect, Stack } from "expo-router";
import { Text, View, StyleSheet } from "react-native";

export default function Layout() {
  const { session, isLoading, shouldRedirectToSignIn } = useAuth();

  if (shouldRedirectToSignIn || !session) {
    return <Redirect href={"/sign-in"} />;
  }

  if (isLoading) {
    return <Text>Loading...</Text>;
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
      </Stack>
    </EditProvider>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
