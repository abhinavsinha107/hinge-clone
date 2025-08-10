import { useState } from "react";
import { View, Text, TextInput } from "react-native";
import { router } from "expo-router";
import { StackHeaderV4 } from "@/components/stack-header-v4";
import { useEdit } from "@/store/edit";

export default function Page() {
  const { edits, setEdits } = useEdit();
  const [bio, setBio] = useState(edits?.bio || "");
  const maxLength = 500;

  const handlePress = () => {
    setEdits({
      ...edits,
      bio: bio.trim(),
    } as any);
    router.back();
  };

  const remainingChars = maxLength - bio.length;
  const isOverLimit = remainingChars < 0;

  return (
    <View className="flex-1 bg-white p-5">
      <StackHeaderV4 title="Bio" onPressBack={handlePress} />
      
      <View className="mt-6">
        <Text className="text-lg font-poppins-semibold text-gray-900 mb-2">
          Tell your story
        </Text>
        <Text className="text-sm text-gray-600 mb-4">
          Share what makes you unique. What are you passionate about? What's your vibe?
        </Text>
        
        <View className="relative">
          <TextInput
            className={`border-2 rounded-xl p-4 text-base font-poppins min-h-[120px] ${
              isOverLimit ? 'border-red-400' : 'border-gray-200 focus:border-purple-400'
            }`}
            placeholder="I'm passionate about..."
            placeholderTextColor="#9CA3AF"
            value={bio}
            onChangeText={setBio}
            multiline
            textAlignVertical="top"
            maxLength={maxLength + 50} // Allow slight overflow for UX
          />
          
          <View className="flex-row justify-between items-center mt-2">
            <Text className="text-xs text-gray-500">
              Be authentic and let your personality shine ✨
            </Text>
            <Text className={`text-xs font-poppins-medium ${
              isOverLimit ? 'text-red-500' : remainingChars < 50 ? 'text-orange-500' : 'text-gray-500'
            }`}>
              {remainingChars} characters left
            </Text>
          </View>
        </View>
        
        {bio.length > 0 && (
          <View className="mt-4 p-3 bg-purple-50 rounded-lg">
            <Text className="text-xs text-purple-700 font-poppins-medium mb-1">
              Preview:
            </Text>
            <Text className="text-sm text-gray-800 font-poppins">
              {bio.slice(0, 100)}{bio.length > 100 ? "..." : ""}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
