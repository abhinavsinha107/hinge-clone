import { Answer, PrivateProfile } from "@/api/my-profile/types";
import { useEdit } from "@/store/edit";
import { router } from "expo-router";
import { FC, useCallback, useMemo } from "react";
import { Dimensions, FlatList, Text, TouchableOpacity, View } from "react-native";

type Item = {
  key: string;
  answer: Answer;
  disabledDrag?: boolean;
  disabledReSorted?: boolean;
};

interface Props {
  profile: PrivateProfile;
  columns?: number;
  spacing?: number;
  margin?: number;
  height?: number;
  slots?: number;
}

export const AnswerList: FC<Props> = ({
  profile,
  columns = 1,
  spacing = 10,
  margin = 10,
  height = 120,
  slots = 3,
}) => {
  const { setEdits: setMyProfileChanges, setGridActive } = useEdit();

  // Memoize dimensions to prevent unnecessary recalculations
  const dimensions = useMemo(() => {
    const width = Dimensions.get("window").width - margin * 2;
    const size = width / columns - spacing;
    return { width, size };
  }, [margin, columns, spacing]);

  // Memoize data generation to prevent memory leaks
  const data = useMemo(() => {
    return Array(slots)
      .fill(null)
      .map((_, index) => {
        const answer = profile?.answers?.[index] || null;
        return {
          key: index.toString(),
          answer: answer,
          disabledDrag: answer === null,
          disabledReSorted: answer === null,
        };
      });
  }, [profile?.answers, slots]);

  const renderItem = useCallback(({ item }: { item: Item }) => {
    return (
      <TouchableOpacity
        style={{
          width: dimensions.width,
          height: height,
          paddingVertical: spacing / 2,
        }}
        onPress={() => onItemPress(item)}
      >
        {item.answer ? (
          <View className="flex-1 rounded-md overflow-hidden border border-neutral-200 p-5">
            <Text className="text-base font-poppins-regular">
              {item.answer.question}
            </Text>
            <Text
              className="text-base font-poppins-regular text-neutral-400"
              numberOfLines={3}
            >
              {item.answer.answer_text}
            </Text>
          </View>
        ) : (
          <View className="flex-1 rounded-md border border-red-600 border-dashed" />
        )}
      </TouchableOpacity>
    );
  }, [dimensions.width, height, spacing]);


  const onItemPress = useCallback((item: Item) => {
    if (item.answer) {
      router.push({
        pathname: "/(app)/write-answer",
        params: {
          itemId: item.answer.id,
          promptId: item.answer.prompt_id,
        },
      });
    } else {
      router.push("/(app)/prompts");
    }
  }, []);

  return (
    <View>
      <View
        style={{
          width: dimensions.width,
          alignSelf: "center",
        }}
      >
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.key}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};
