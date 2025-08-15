import { AnswerList } from "@/components/answer-list";
import { List } from "@/components/list";
import { PhotoGrid } from "@/components/photo-grid";
import { ProfileCategorySummary } from "@/components/profile-category-summary";
import { PreferencesList } from "@/components/preferences-list";
import { useEdit } from "@/store/edit";
import { essentials } from "@/utils/profile-essentials";
import { lifestyle } from "@/utils/profile-lifestyle";
import { valuesFuture } from "@/utils/profile-values-future";
import { datingPreferences } from "@/utils/profile-dating-preferences";
import { ScrollView, Text, View } from "react-native";

export default function Page() {
  const { edits, gridActive } = useEdit();

  if (!edits) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <Text>Something went wrong.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-white pt-10"
      contentContainerClassName="pb-20 gap-5"
      showsVerticalScrollIndicator={false}
      scrollEnabled={!gridActive}
    >
      {/* Profile Completion Summary */}
      <ProfileCategorySummary profile={edits} />

      <View className="px-5">
        <Text className="text-base font-poppins-semibold mb-2">My Photos</Text>
        <PhotoGrid profile={edits} />
        <View className="h-10" />
        <Text className="text-base font-poppins-semibold mb-2">My Answers</Text>
        <AnswerList profile={edits} />
      </View>
      <View className="pl-5 gap-10">
        <List title="Essentials" data={essentials} profile={edits} />
        <List title="Lifestyle" data={lifestyle} profile={edits} />
        <List title="Values & Future" data={valuesFuture} profile={edits} />
        <PreferencesList
          title="Dating Preferences"
          data={datingPreferences}
          profile={edits}
        />
      </View>
    </ScrollView>
  );
}
