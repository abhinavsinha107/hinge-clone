import { useDateDetails, useSendJoinRequest, useUserRequestStatus } from "@/api/date-details";
import { useMyProfile } from "@/api/my-profile";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DateDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, error } = useDateDetails(id!);
  const { data: myProfile } = useMyProfile();
  const { data: userRequestStatus } = useUserRequestStatus(id!);
  const sendJoinRequest = useSendJoinRequest();
  const [isRequestSent, setIsRequestSent] = useState(false);

  const handleSendRequest = () => {
    Alert.alert(
      "Send Join Request",
      "Are you sure you want to send a request to join this date?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send Request",
          onPress: () => {
            sendJoinRequest.mutate(id!, {
              onSuccess: () => {
                setIsRequestSent(true);
                Alert.alert("Success", "Your join request has been sent!");
              },
              onError: (error) => {
                Alert.alert("Error", "Failed to send join request. Please try again.");
                console.error("Join request error:", error);
              },
            });
          },
        },
      ]
    );
  };

  const renderParticipant = (participant: any, index: number) => {
    const profile = participant.profiles;
    const photoUrl = profile?.photos?.[0]?.url;

    return (
      <View key={index} className="items-center mr-4">
        <View className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden mb-2">
          {photoUrl ? (
            <Image 
              source={{ uri: photoUrl }} 
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full bg-purple-100 items-center justify-center">
              <Ionicons name="person" size={24} color="#8B5CF6" />
            </View>
          )}
        </View>
        <Text className="text-gray-700 text-sm font-medium text-center">
          {profile?.first_name || 'Anonymous'}
        </Text>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text className="text-gray-500 mt-4">Loading date details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-6">
          <Ionicons name="alert-circle" size={48} color="#EF4444" />
          <Text className="text-red-600 text-lg font-bold mt-4">Error Loading Date</Text>
          <Text className="text-gray-600 text-center mt-2">
            We couldn't load the date details. Please try again.
          </Text>
          <TouchableOpacity 
            onPress={() => router.back()}
            className="bg-purple-600 px-6 py-3 rounded-full mt-6"
          >
            <Text className="text-white font-medium">Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const { date, participants } = data;
  const dateObj = new Date(date.date_time);
  const isUpcoming = dateObj > new Date();
  const spotsLeft = date.max_participants - date.current_participants;
  const isFull = spotsLeft <= 0;
  const creator = date.profiles;
  
  // Check if current user is the creator of this date
  const isCreator = myProfile?.id === creator?.id;
  
  // Check user's request status for this date
  const hasExistingRequest = userRequestStatus?.has_request || false;
  const requestStatus = userRequestStatus?.status;
  const isRequestPending = requestStatus === 'pending';
  const isRequestAccepted = requestStatus === 'accepted';
  const isRequestRejected = requestStatus === 'rejected';

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
        >
          <Ionicons name="arrow-back" size={20} color="#000" />
        </TouchableOpacity>
        <Text className="text-black text-lg font-bold">Date Details</Text>
        <View className="w-10" />
      </View>

      <ScrollView className="flex-1">
        {/* Date Header */}
        <View className="px-6 py-6">
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-1">
              <Text className="text-black text-2xl font-bold mb-2">
                {`${creator?.first_name || 'Someone'}'s Invite to ${date.venues?.name || 'Venue'}${date.venues?.cities?.name ? `, ${date.venues.cities.name}` : ''}`}
              </Text>
              <View className="flex-row items-center mb-3">
                <Text className="text-3xl mr-3">{date.date_types?.emoji || '📅'}</Text>
                <Text className="text-gray-600 text-lg font-medium">{date.date_types?.name}</Text>
              </View>
            </View>
            <View className={`px-4 py-2 rounded-full ${
              isFull ? 'bg-red-100' : spotsLeft <= 2 ? 'bg-orange-100' : 'bg-green-100'
            }`}>
              <Text className={`text-sm font-medium ${
                isFull ? 'text-red-700' : spotsLeft <= 2 ? 'text-orange-700' : 'text-green-700'
              }`}>
                {isFull ? 'Full' : `${spotsLeft} spot${spotsLeft !== 1 ? 's' : ''} left`}
              </Text>
            </View>
          </View>

          {/* Date Info */}
          <View className="bg-gray-50 rounded-2xl p-4 mb-6">
            <View className="flex-row items-center mb-3">
              <Ionicons name="location" size={20} color="#666" />
              <Text className="text-gray-700 text-base ml-3 flex-1">
                {date.venues?.name} • {date.venues?.cities?.name}
              </Text>
            </View>

            <View className="flex-row items-center mb-3">
              <Ionicons name="time" size={20} color="#666" />
              <Text className="text-gray-700 text-base ml-3">
                {format(dateObj, 'EEEE, MMM d, yyyy • h:mm a')}
              </Text>
            </View>

            <View className="flex-row items-center">
              <Ionicons name="people" size={20} color="#666" />
              <Text className="text-gray-700 text-base ml-3">
                {date.current_participants}/{date.max_participants} people joined
              </Text>
            </View>
          </View>

          {/* Description */}
          {date.description && (
            <View className="mb-6">
              <Text className="text-black text-lg font-bold mb-3">About This Date</Text>
              <Text className="text-gray-700 text-base leading-6">{date.description}</Text>
            </View>
          )}

          {/* Creator */}
          {creator && (
            <View className="mb-6">
              <Text className="text-black text-lg font-bold mb-3">Organized by</Text>
              <View className="flex-row items-center">
                <View className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden mr-3">
                  {creator.photos?.[0]?.url ? (
                    <Image 
                      source={{ uri: creator.photos[0].url }} 
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  ) : (
                    <View className="w-full h-full bg-purple-100 items-center justify-center">
                      <Ionicons name="person" size={20} color="#8B5CF6" />
                    </View>
                  )}
                </View>
                <Text className="text-gray-700 text-base font-medium">
                  {creator.first_name}
                </Text>
              </View>
            </View>
          )}

          {/* Participants */}
          {participants.length > 0 && (
            <View className="mb-6">
              <Text className="text-black text-lg font-bold mb-3">
                Who's Going ({participants.length})
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row">
                  {participants.map(renderParticipant)}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Status Messages */}
          {!isUpcoming && (
            <View className="bg-gray-100 rounded-2xl p-4 mb-6">
              <View className="flex-row items-center">
                <Ionicons name="time" size={20} color="#666" />
                <Text className="text-gray-600 text-base ml-3 font-medium">
                  This date has already passed
                </Text>
              </View>
            </View>
          )}

          {isFull && isUpcoming && !hasExistingRequest && (
            <View className="bg-red-50 rounded-2xl p-4 mb-6">
              <View className="flex-row items-center">
                <Ionicons name="people" size={20} color="#EF4444" />
                <Text className="text-red-600 text-base ml-3 font-medium">
                  This date is at full capacity ({date.current_participants}/{date.max_participants} participants)
                </Text>
              </View>
            </View>
          )}

          {isRequestPending && (
            <View className="bg-blue-50 rounded-2xl p-4 mb-6">
              <View className="flex-row items-start">
                <Ionicons name="time" size={20} color="#3B82F6" className="mt-0.5" />
                <View className="flex-1 ml-3">
                  <View className="flex-row items-start justify-between mb-1">
                    <Text className="text-blue-600 text-base font-medium flex-1 mr-2">
                      Request sent! Waiting for approval.
                    </Text>
                    <View className="bg-blue-100 px-2 py-1 rounded-full">
                      <Text className="text-blue-700 text-xs font-medium">PENDING</Text>
                    </View>
                  </View>
                  {isFull && (
                    <View className="mt-3 pt-3 border-t border-blue-200">
                      <Text className="text-blue-600 text-sm">
                        Note: This date is currently full, but your request is still being considered.
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          )}

          {isRequestAccepted && (
            <View className="bg-green-50 rounded-2xl p-4 mb-6">
              <View className="flex-row items-start">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" className="mt-0.5" />
                <View className="flex-1 ml-3">
                  <View className="flex-row items-start justify-between mb-1">
                    <Text className="text-green-600 text-base font-medium flex-1 mr-2">
                      Your request has been accepted! You're going to this date.
                    </Text>
                    <View className="bg-green-100 px-2 py-1 rounded-full">
                      <Text className="text-green-700 text-xs font-medium">ACCEPTED</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}

          {isRequestRejected && (
            <View className="bg-red-50 rounded-2xl p-4 mb-6">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Ionicons name="close-circle" size={20} color="#EF4444" />
                  <Text className="text-red-600 text-base ml-3 font-medium">
                    Your request was not accepted for this date.
                  </Text>
                </View>
                <View className="bg-red-100 px-3 py-1 rounded-full">
                  <Text className="text-red-700 text-xs font-medium">REJECTED</Text>
                </View>
              </View>
            </View>
          )}

          {isCreator && (
            <View className="bg-purple-50 rounded-2xl p-4 mb-6">
              <View className="flex-row items-center">
                <Ionicons name="star" size={20} color="#8B5CF6" />
                <Text className="text-purple-600 text-base ml-3 font-medium">
                  You are the organizer of this date
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Button */}
      {isUpcoming && !isFull && !hasExistingRequest && !isCreator && (
        <View className="px-6 py-4 border-t border-gray-100">
          <TouchableOpacity
            onPress={handleSendRequest}
            disabled={sendJoinRequest.isPending}
            className={`rounded-2xl py-4 items-center ${
              sendJoinRequest.isPending ? 'bg-gray-400' : 'bg-purple-600'
            }`}
          >
            {sendJoinRequest.isPending ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="white" />
                <Text className="text-white font-bold text-lg ml-2">Sending...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold text-lg">Send Request to Join</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Disabled state for full dates */}
      {isUpcoming && isFull && (
        <View className="px-6 py-4 border-t border-gray-100">
          <View className="bg-gray-200 rounded-2xl py-4 items-center">
            <Text className="text-gray-500 font-bold text-lg">Date is Full</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
