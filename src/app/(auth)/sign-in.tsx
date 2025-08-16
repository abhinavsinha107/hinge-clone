import { VideoBackground } from "@/components/video-background";
import { useI18n } from "@/hooks/useI18n";
import { Link, Stack } from "expo-router";
import { Pressable, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import colors from "tailwindcss/colors";
import Logo from "~/assets/images/loverspot-main-logo.svg";

export default function Page() {
  const { t } = useI18n();

  return (
    <View className="flex-1">
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />
      <StatusBar barStyle={"light-content"} />
      <VideoBackground source={require("~/assets/images/background.mp4")}>
        <SafeAreaView className="flex-1 p-10">
          <View className="flex-1 items-center pt-14">
            <Logo fill={colors.white} width={200} height={150} />
            <View className="h-4" />
          </View>
          <Link href={"/phone"} asChild>
            <Pressable className="bg-fuchsia-900 h-16 items-center justify-center rounded-full">
              <Text className="text-white text-lg font-poppins-semibold">
                {t("auth.signIn.phoneButton")}
              </Text>
            </Pressable>
          </Link>
        </SafeAreaView>
      </VideoBackground>
    </View>
  );
}
