import { Stack } from "expo-router";

export default function DatesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="choose-type" options={{ headerShown: false }} />
      <Stack.Screen name="choose-venue" options={{ headerShown: false }} />
      <Stack.Screen name="choose-place" options={{ headerShown: false }} />
      <Stack.Screen name="choose-time" options={{ headerShown: false }} />
      <Stack.Screen name="review" options={{ headerShown: false }} />
    </Stack>
  );
}
