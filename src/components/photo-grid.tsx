import { Photo, PrivateProfile } from "@/api/my-profile/types";
import { useEdit } from "@/store/edit";
import * as Crypto from "expo-crypto";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { FC, useCallback, useMemo } from "react";
import { Dimensions, FlatList, TouchableOpacity, View } from "react-native";

type Item = {
  key: string;
  photo: Photo;
  disabledDrag?: boolean;
  disabledReSorted?: boolean;
};

interface Props {
  profile: PrivateProfile;
  margin?: number;
  columns?: number;
  spacing?: number;
  slots?: number;
}

export const PhotoGrid: FC<Props> = ({
  profile,
  margin = 10,
  columns = 3,
  spacing = 10,
  slots = 6,
}) => {
  const { setEdits } = useEdit();

  // Memoize dimensions to prevent unnecessary recalculations
  const dimensions = useMemo(() => {
    const containerWidth = Dimensions.get("window").width - margin * 2;
    const itemSize = containerWidth / columns - spacing;
    return { containerWidth, itemSize };
  }, [margin, columns, spacing]);

  // Memoize data generation to prevent memory leaks
  const data = useMemo(() => {
    return Array(slots)
      .fill(null)
      .map((_, index) => {
        const photo = profile?.photos?.[index] || null;
        return {
          key: index.toString(),
          photo,
          disabledDrag: photo === null,
          disabledReSorted: photo === null,
        };
      });
  }, [profile?.photos, slots]);

  const renderItem = useCallback(({ item }: { item: Item }) => {
    return (
      <TouchableOpacity
        style={{
          height: dimensions.itemSize,
          width: dimensions.itemSize,
          marginRight: spacing,
          marginBottom: spacing,
        }}
        onPress={() => onItemPress(item)}
      >
        {item.photo?.photo_url ? (
          <View className="flex-1 rounded-md overflow-hidden">
            <Image
              source={item.photo?.photo_url}
              className="flex-1 bg-neutral-200"
            />
          </View>
        ) : (
          <View className="flex-1 border border-red-600 border-dashed rounded-md" />
        )}
      </TouchableOpacity>
    );
  }, [dimensions.itemSize, spacing]);


  const onItemPress = useCallback((item: Item) => {
    if (!item.photo) {
      pickPhoto();
    } else {
      replacePhoto(item);
    }
  }, []);

  const pickPhoto = useCallback(async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: slots - data.filter((item) => item.photo).length,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      const updatedPhotos = data
        .map((item, index) => {
          if (!item.photo && result.assets?.length) {
            const currentAsset = result.assets.shift();
            if (currentAsset) {
              return {
                id: "temp_" + Crypto.randomUUID(),
                photo_url: currentAsset.uri,
                photo_order: index,
              } as Photo;
            }
          }
          return item.photo;
        })
        .filter((photo): photo is Photo => photo !== null && photo !== undefined);

      setEdits({
        ...profile,
        photos: updatedPhotos,
      });
    }
  }, [data, profile, setEdits, slots]);

  const replacePhoto = useCallback(async (item: Item) => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length) {
      const currentAsset = result.assets[0];
      const updatedPhotos = data
        .map((i, index) => {
          if (item.key === i.key) {
            return {
              ...i.photo,
              photo_url: currentAsset.uri,
              photo_order: index,
            } as Photo;
          }
          return i.photo;
        })
        .filter((photo): photo is Photo => photo !== null && photo !== undefined);

      setEdits({
        ...profile,
        photos: updatedPhotos,
      });
    }
  }, [data, profile, setEdits]);

  return (
    <View
      style={{
        width: dimensions.containerWidth,
        alignSelf: "center",
      }}
    >
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        numColumns={columns}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={columns > 1 ? { justifyContent: 'space-between' } : undefined}
      />
    </View>
  );
};
