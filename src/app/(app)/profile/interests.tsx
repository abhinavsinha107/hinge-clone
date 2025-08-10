import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { router } from "expo-router";
import { StackHeaderV4 } from "@/components/stack-header-v4";
import { useEdit } from "@/store/edit";
import { useInterests } from "@/api/options";

export default function Page() {
  const { edits, setEdits } = useEdit();
  const { data: allInterests } = useInterests();
  
  // Debug logging to see what's in edits
  console.log("🔧 Interests Component - edits object:", edits);
  console.log("🔧 Interests Component - edits.interests:", edits?.interests);
  console.log("🔧 Interests Component - edits.favorite_interest:", edits?.favorite_interest);
  
  const [selectedInterests, setSelectedInterests] = useState(edits?.interests || []);
  const [favoriteInterest, setFavoriteInterest] = useState(edits?.favorite_interest || null);

  // Sync component state with edits when edits changes (e.g., when profile data loads)
  useEffect(() => {
    console.log("🔄 Syncing interests component state with edits:", edits?.interests);
    setSelectedInterests(edits?.interests || []);
    setFavoriteInterest(edits?.favorite_interest || null);
  }, [edits?.interests, edits?.favorite_interest]);

  const handleInterestToggle = (interest: any) => {
    const isSelected = selectedInterests.some(i => i.id === interest.id);
    
    if (isSelected) {
      // Remove interest
      const newInterests = selectedInterests.filter(i => i.id !== interest.id);
      setSelectedInterests(newInterests);
      
      // If this was the favorite, clear it
      if (favoriteInterest?.id === interest.id) {
        setFavoriteInterest(null);
      }
    } else {
      // Add interest
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleFavoriteToggle = (interest: any) => {
    if (favoriteInterest?.id === interest.id) {
      setFavoriteInterest(null);
    } else {
      setFavoriteInterest(interest);
      // Ensure the favorite is also selected
      if (!selectedInterests.some(i => i.id === interest.id)) {
        setSelectedInterests([...selectedInterests, interest]);
      }
    }
  };

  const handlePress = () => {
    setEdits({
      ...edits,
      interests: selectedInterests,
      favorite_interest: favoriteInterest,
    } as any);
    router.back();
  };

  return (
    <View className="flex-1 bg-white p-5">
      <StackHeaderV4 title="Interests" onPressBack={handlePress} />
      
      <ScrollView className="flex-1 mt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-lg font-poppins-semibold text-gray-900 mb-2">
          What are you into? 🎯
        </Text>
        <Text className="text-sm text-gray-600 mb-6">
          Pick your interests and tap the ⭐ to set your favorite
        </Text>

        {selectedInterests.length > 0 && (
          <View className="mb-6">
            <Text className="text-sm font-poppins-medium text-purple-700 mb-3">
              Your Interests ({selectedInterests.length})
            </Text>
            
            {/* Show favorite interest first if it exists */}
            {favoriteInterest && (
              <View className="mb-3">
                <Text className="text-xs font-poppins-medium text-yellow-700 mb-2">
                  ⭐ Your Favorite
                </Text>
                <TouchableOpacity
                  onPress={() => handleFavoriteToggle(favoriteInterest)}
                  className="px-4 py-3 rounded-xl border-2 bg-yellow-100 border-yellow-400 flex-row items-center self-start"
                >
                  <Text className="text-base font-poppins-semibold text-yellow-800 mr-2">
                    {favoriteInterest.name}
                  </Text>
                  <Text className="text-lg">⭐</Text>
                </TouchableOpacity>
              </View>
            )}
            
            {/* Show other selected interests */}
            {selectedInterests.filter(i => i.id !== favoriteInterest?.id).length > 0 && (
              <View>
                <Text className="text-xs font-poppins-medium text-purple-700 mb-2">
                  💜 Other Interests
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {selectedInterests
                    .filter(i => i.id !== favoriteInterest?.id)
                    .map((interest) => (
                      <TouchableOpacity
                        key={interest.id}
                        onPress={() => handleFavoriteToggle(interest)}
                        className="px-4 py-2 rounded-full border-2 bg-purple-100 border-purple-300 flex-row items-center"
                      >
                        <Text className="text-sm font-poppins-medium text-purple-800 mr-1">
                          {interest.name}
                        </Text>
                        <Text className="text-sm">💜</Text>
                      </TouchableOpacity>
                    ))}
                </View>
              </View>
            )}
          </View>
        )}

        <Text className="text-sm font-poppins-medium text-gray-700 mb-3">
          All Interests
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {allInterests?.map((interest: any) => {
            const isSelected = selectedInterests.some(i => i.id === interest.id);
            const isFavorite = favoriteInterest?.id === interest.id;
            
            return (
              <TouchableOpacity
                key={interest.id}
                onPress={() => handleInterestToggle(interest)}
                className={`px-4 py-2 rounded-full border-2 ${
                  isSelected
                    ? isFavorite
                      ? 'bg-yellow-100 border-yellow-400'
                      : 'bg-purple-100 border-purple-300'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <Text className={`text-sm font-poppins-medium ${
                  isSelected
                    ? isFavorite
                      ? 'text-yellow-800'
                      : 'text-purple-800'
                    : 'text-gray-600'
                }`}>
                  {interest.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View className="mt-8 p-4 bg-blue-50 rounded-xl">
          <Text className="text-sm font-poppins-medium text-blue-800 mb-1">
            💡 Pro tip
          </Text>
          <Text className="text-xs text-blue-700">
            Your favorite interest will be highlighted on your profile to help start conversations!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
