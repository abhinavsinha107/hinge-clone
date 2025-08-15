import { fonts } from "@/constants/fonts";
import { platformServices } from "@/lib/sendbird";
import { AuthProvider } from "@/store/auth";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SendbirdUIKitContainer } from "@sendbird/uikit-react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Checkbox from "expo-checkbox";
import { useFonts } from "expo-font";
import { Image } from "expo-image";
import { SplashScreen, Stack } from "expo-router";
import { VideoView } from "expo-video";
import LottieView from "lottie-react-native";
import { cssInterop } from "nativewind";
import { useEffect, useState } from "react";
import MapView from "react-native-maps";
import { initI18n } from "@/i18n/i18n";
import "@/i18n/i18n";
import "../../global.css";

cssInterop(VideoView, { className: { target: "style" } });
cssInterop(Ionicons, { className: { target: "style" } });
cssInterop(Image, { className: { target: "style" } });
cssInterop(MapView, { className: { target: "style" } });
cssInterop(Checkbox, { className: { target: "style" } });
cssInterop(LottieView, { className: { target: "style" } });

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function Layout() {
  const [loaded, error] = useFonts(fonts);
  const [i18nInitialized, setI18nInitialized] = useState(false);

  useEffect(() => {
    // Initialize i18n
    initI18n()
      .then(() => {
        setI18nInitialized(true);
      })
      .catch((err) => {
        console.error("Failed to initialize i18n:", err);
        setI18nInitialized(true); // Continue anyway with default language
      });
  }, []);

  useEffect(() => {
    if ((loaded || error) && i18nInitialized) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error, i18nInitialized]);

  if ((!loaded && !error) || !i18nInitialized) {
    return null;
  }

  return (
    <SendbirdUIKitContainer
      appId={process.env.EXPO_PUBLIC_SENDBIRD_APP_ID!}
      chatOptions={{ localCacheStorage: AsyncStorage }}
      platformServices={platformServices}
    >
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen
              name="(app)"
              options={{
                animation: "none",
              }}
            />
            <Stack.Screen
              name="(auth)"
              options={{
                animation: "none",
              }}
            />
          </Stack>
        </AuthProvider>
      </QueryClientProvider>
    </SendbirdUIKitContainer>
  );
}
