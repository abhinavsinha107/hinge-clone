import { useMyProfile } from "@/api/my-profile";
import { cn } from "@/utils/cn";
import { Ionicons } from "@expo/vector-icons";
import { useConnection } from "@sendbird/uikit-react-native";
import { Image } from "expo-image";
import { Tabs } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import colors from "tailwindcss/colors";
import { useI18n } from "@/hooks/useI18n";

export default function Layout() {
  const { data: profile } = useMyProfile();
  const { connect } = useConnection();
  const { t } = useI18n();

  useEffect(() => {
    if (profile) {
      connect(profile.id, { nickname: profile.first_name || undefined });
    }
  }, [profile, connect]);

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: colors.neutral[950],
        },
        tabBarActiveTintColor: colors.white,
        tabBarInactiveTintColor: colors.neutral[500],
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
          tabBarLabel: t("tabs.home"),
          headerTitle: "",
          headerShadowVisible: false,
        }}
      />
      <Tabs.Screen
        name="likes"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="heart-outline" color={color} size={size} />
          ),
          tabBarLabel: t("tabs.likes"),
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="dates"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" color={color} size={size} />
          ),
          tabBarLabel: t("tabs.dates"),
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbox-outline" color={color} size={size} />
          ),
          tabBarLabel: t("tabs.matches"),
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="hinge"
        options={{
          tabBarIcon: ({ color, size, focused }) =>
            profile && profile.avatar_url ? (
              <View
                style={{
                  width: size,
                  height: size,
                }}
                className={cn(
                  focused && "border border-white rounded-full p-0.5",
                )}
              >
                <Image
                  source={profile.avatar_url}
                  className="flex-1 aspect-square rounded-full bg-neutral-200"
                />
              </View>
            ) : (
              <Ionicons name="person-circle" color={color} size={size} />
            ),
          tabBarLabel: t("tabs.profile"),
        }}
      />
    </Tabs>
  );
}
