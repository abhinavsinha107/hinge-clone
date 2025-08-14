import { useDateDetails, useDateRequests, useManageRequest } from "@/api/date-details";
import { Ionicons } from "@expo/vector-icons";
import { format, formatDistanceToNow } from "date-fns";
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

export default function ManageDateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: dateDetails, isLoading: isLoadingDetails, refetch: refetchDateDetails } = useDateDetails(id!);
  const { data: requests, isLoading: isLoadingRequests, refetch: refetchRequests } = useDateRequests(id!);
  const manageRequest = useManageRequest();
  const [processingRequest, setProcessingRequest] = useState<string | null>(null);

  const handleRequestAction = (requestId: string, action: 'accept' | 'reject', userName: string) => {
    // Check if accepting would exceed participant limit
    if (action === 'accept' && dateDetails?.date) {
      const currentParticipants = dateDetails.date.current_participants || 0;
      const maxParticipants = dateDetails.date.max_participants || 0;
      
      if (currentParticipants >= maxParticipants) {
        Alert.alert(
          "Participant Limit Reached",
          `This date is already at full capacity (${currentParticipants}/${maxParticipants} participants). You cannot accept more requests.`,
          [{ text: "OK" }]
        );
        return;
      }
    }

    const actionText = action === 'accept' ? 'Accept' : 'Reject';
    const actionMessage = action === 'accept' 
      ? `Accept ${userName}'s request to join this date?`
      : `Reject ${userName}'s request to join this date?`;

    Alert.alert(
      `${actionText} Request`,
      actionMessage,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: actionText,
          style: action === 'reject' ? 'destructive' : 'default',
          onPress: () => {
            setProcessingRequest(requestId);
            manageRequest.mutate(
              { requestId, action, dateId: id! },
              {
                onSuccess: () => {
                  setProcessingRequest(null);
                  
                  // Show success message and refresh UI
                  Alert.alert(
                    action === 'accept' ? "Request Accepted!" : "Request Rejected", 
                    action === 'accept' 
                      ? "The request has been accepted successfully!" 
                      : "The request has been rejected successfully.",
                    [
                      {
                        text: "OK",
                        onPress: () => {
                          // Refresh both queries to update UI
                          refetchRequests();
                          refetchDateDetails();
                        }
                      }
                    ]
                  );
                },
                onError: (error) => {
                  Alert.alert("Error", `Failed to ${action} request. Please try again.`);
                  console.error(`${actionText} request error:`, error);
                  setProcessingRequest(null);
                },
              }
            );
          },
        },
      ]
    );
  };

  const renderRequest = (request: any) => {
    const profile = request.profiles;
    const photoUrl = profile?.photos?.[0]?.url;
    const isProcessing = processingRequest === request.id;
    const timeAgo = formatDistanceToNow(new Date(request.created_at), { addSuffix: true });

    return (
      <View key={request.id} className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            {/* Profile Photo */}
            <View className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden mr-4">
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

            {/* Request Info */}
            <View className="flex-1">
              <Text className="text-black text-lg font-bold mb-1">
                {profile?.first_name || 'Anonymous'}
              </Text>
              <Text className="text-gray-600 text-sm mb-1">
                Wants to join your date
              </Text>
              <Text className="text-gray-500 text-xs">
                Requested {timeAgo}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row items-center ml-4">
            <TouchableOpacity
              onPress={() => handleRequestAction(request.id, 'reject', profile?.first_name || 'User')}
              disabled={isProcessing}
              className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                isProcessing ? 'bg-gray-200' : 'bg-red-100'
              }`}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#666" />
              ) : (
                <Ionicons name="close" size={20} color="#EF4444" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleRequestAction(request.id, 'accept', profile?.first_name || 'User')}
              disabled={isProcessing}
              className={`w-10 h-10 rounded-full items-center justify-center ${
                isProcessing ? 'bg-gray-200' : 'bg-green-100'
              }`}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#666" />
              ) : (
                <Ionicons name="checkmark" size={20} color="#22C55E" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (isLoadingDetails || isLoadingRequests) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text className="text-gray-500 mt-4">Loading requests...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!dateDetails) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-6">
          <Ionicons name="alert-circle" size={48} color="#EF4444" />
          <Text className="text-red-600 text-lg font-bold mt-4">Error Loading Date</Text>
          <Text className="text-gray-600 text-center mt-2">
            We couldn't load the date information. Please try again.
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

  const { date } = dateDetails;
  const dateObj = new Date(date.date_time);
  const pendingRequests = requests?.filter((req: any) => req.status === 'pending') || [];

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
        >
          <Ionicons name="arrow-back" size={20} color="#000" />
        </TouchableOpacity>
        <Text className="text-black text-lg font-bold">Manage Requests</Text>
        <TouchableOpacity 
          onPress={() => router.push(`/date-details?id=${id}`)}
          className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
        >
          <Ionicons name="information-circle" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1">
        {/* Date Summary */}
        <View className="bg-white mx-6 mt-6 rounded-2xl p-4 border border-gray-100 shadow-sm">
          <Text className="text-black text-xl font-bold mb-2">
            {`${date.profiles?.first_name || 'Someone'}'s Invite to ${date.venues?.name || 'Venue'}${date.venues?.cities?.name ? `, ${date.venues.cities.name}` : ''}`}
          </Text>
          <View className="flex-row items-center mb-2">
            <Text className="text-2xl mr-2">{date.date_types?.emoji || '📅'}</Text>
            <Text className="text-gray-600 font-medium">{date.date_types?.name}</Text>
          </View>
          <View className="flex-row items-center mb-2">
            <Ionicons name="time" size={16} color="#666" />
            <Text className="text-gray-600 ml-2">
              {format(dateObj, 'MMM d, yyyy • h:mm a')}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="people" size={16} color="#666" />
            <Text className="text-gray-600 ml-2">
              {date.current_participants}/{date.max_participants} people joined
            </Text>
          </View>
        </View>

        {/* Requests Section */}
        <View className="px-6 mt-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-black text-xl font-bold">
              Join Requests ({pendingRequests.length})
            </Text>
            <View className="flex-row items-center">
              {pendingRequests.length > 0 && (
                <View className="bg-purple-100 px-3 py-1 rounded-full mr-2">
                  <Text className="text-purple-700 text-sm font-medium">
                    {pendingRequests.length} pending
                  </Text>
                </View>
              )}
              {dateDetails?.date && dateDetails.date.current_participants >= dateDetails.date.max_participants && (
                <View className="bg-red-100 px-3 py-1 rounded-full">
                  <Text className="text-red-700 text-sm font-medium">
                    Limit reached
                  </Text>
                </View>
              )}
            </View>
          </View>

          {pendingRequests.length > 0 ? (
            <View>
              {pendingRequests.map(renderRequest)}
            </View>
          ) : (
            <View className="bg-white rounded-2xl p-8 items-center border border-gray-100 shadow-sm">
              <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
                <Ionicons name="people" size={32} color="#666" />
              </View>
              <Text className="text-black text-lg font-bold mb-2">No Pending Requests</Text>
              <Text className="text-gray-600 text-center">
                When people request to join your date, they'll appear here for you to approve or decline.
              </Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View className="px-6 mt-6 mb-8">
          <Text className="text-black text-lg font-bold mb-4">Quick Actions</Text>
          
          <TouchableOpacity 
            onPress={() => router.push(`/date-details?id=${id}`)}
            className="bg-white rounded-2xl p-4 mb-3 border border-gray-100 shadow-sm flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                <Ionicons name="eye" size={20} color="#3B82F6" />
              </View>
              <Text className="text-black font-medium">View Date Details</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => {
              // TODO: Navigate to edit date screen
              Alert.alert("Coming Soon", "Date editing feature will be available soon!");
            }}
            className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center mr-3">
                <Ionicons name="create" size={20} color="#8B5CF6" />
              </View>
              <Text className="text-black font-medium">Edit Date Details</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
