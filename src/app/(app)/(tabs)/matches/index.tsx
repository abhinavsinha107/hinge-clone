import { createGroupChannelListFragment } from "@sendbird/uikit-react-native";
import { router, Stack } from "expo-router";
import { Text, View } from "react-native";
import { useI18n } from "@/hooks/useI18n";

const CustomHeader = () => {
  return (
    <Stack.Screen
      options={{
        headerTitle: "",
        headerShadowVisible: false,
      }}
    />
  );
};

const GroupChannelListFragment = createGroupChannelListFragment({
  Header: CustomHeader,
});

export default function Page() {
  const { t } = useI18n();

  return (
    <View className="flex-1 bg-white">
      <View className="px-5 pb-5">
        <Text className="text-3xl font-poppins-semibold">
          {t("matches.title")}
        </Text>
      </View>
      <GroupChannelListFragment
        channelListQueryParams={{
          includeEmpty: true,
        }}
        onPressCreateChannel={() => {}}
        onPressChannel={(channel) => {
          router.navigate(`/matches/${channel.url}`);
        }}
      />
    </View>
  );
}
