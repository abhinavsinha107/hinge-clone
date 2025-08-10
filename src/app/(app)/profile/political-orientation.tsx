import { PrivateProfile } from "@/api/my-profile/types";
import { usePoliticalOrientations } from "@/api/options";
import { RadioList } from "@/components/radio-list";
import { StackHeaderV4 } from "@/components/stack-header-v4";
import { useEdit } from "@/store/edit";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export default function Page() {
  const { edits, setEdits } = useEdit();
  const { data } = usePoliticalOrientations();
  const [selected, setSelected] = useState((edits as any)?.political_orientation || null);

  const handlePress = () => {
    if (selected) {
      setEdits({
        ...(edits as any),
        political_orientation: selected,
      } as PrivateProfile);
    }
    router.back();
  };

  return (
    <View className="flex-1 bg-white p-5">
      <StackHeaderV4 title="Political Orientation" onPressBack={handlePress} />
      <RadioList options={data} onChange={setSelected} initialSelection={selected} />
    </View>
  );
}
