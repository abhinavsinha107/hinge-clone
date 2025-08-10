import { useAuth } from "@/store/auth";
import { Redirect, Stack } from "expo-router";
import { Text, View, StyleSheet } from "react-native";

export default function Layout() {
  const { session, shouldRedirectToSignIn } = useAuth();

  // If there's an auth error, we're already on the auth screens, so just continue
  // The error handling will be done in the sign-in screen itself
  
  if (session) {
    return <Redirect href={"/(app)/(tabs)"} />;
  }

  return (
    <Stack>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="phone" />
      <Stack.Screen name="otp" />
    </Stack>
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
