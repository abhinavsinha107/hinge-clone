import { PrivateProfile } from "@/api/my-profile/types";
import { useLookingFor } from "@/api/options";
import { RadioList } from "@/components/radio-list";
import { StackHeaderV4 } from "@/components/stack-header-v4";
import { useEdit } from "@/store/edit";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export default function Page() {
  const { edits, setEdits } = useEdit();
  const { data } = useLookingFor();
  const [selected, setSelected] = useState((edits as any)?.looking_for || null);

  const handlePress = () => {
    if (selected) {
      setEdits({
        ...(edits as any),
        looking_for: selected,
      } as PrivateProfile);
    }
    router.back();
  };

  return (
    <View className="flex-1 bg-white p-5">
      <StackHeaderV4 title="What I'm Looking For" onPressBack={handlePress} />
      <RadioList options={data} onChange={setSelected} initialSelection={selected} />
    </View>
  );
}
