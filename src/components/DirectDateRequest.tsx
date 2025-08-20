import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format, addDays, setHours, setMinutes } from "date-fns";
import { supabase } from "@/lib/supabase";
import { useDateTypes } from "@/api/date-types";
import { useVenueTypes } from "@/api/venue-types";
import { useSubscription } from "@/hooks/useSubscription";
import { useI18n } from "@/hooks/useI18n";
import { useAuth } from "@/store/auth";

interface DirectDateRequestProps {
  visible: boolean;
  onClose: () => void;
  recipientId: string;
  recipientName: string;
  recipientPhoto?: string;
  onSuccess?: () => void;
}

type TimeFlexibility =
  | "exact"
  | "morning"
  | "afternoon"
  | "evening"
  | "flexible";

export default function DirectDateRequest({
  visible,
  onClose,
  recipientId,
  recipientName,
  recipientPhoto,
  onSuccess,
}: DirectDateRequestProps) {
  const { t } = useI18n();
  const { currentTier, remainingDirectDateRequests } = useSubscription();
  const { data: dateTypes, isLoading: dateTypesLoading } = useDateTypes();
  const { data: venueTypes, isLoading: venueTypesLoading } = useVenueTypes();
  const { session } = useAuth();

  const [selectedDateType, setSelectedDateType] = useState<number | null>(null);
  const [selectedVenueType, setSelectedVenueType] = useState<number | null>(
    null,
  );
  const [proposedDate, setProposedDate] = useState<Date>(
    addDays(new Date(), 1),
  );
  const [timeFlexibility, setTimeFlexibility] =
    useState<TimeFlexibility>("flexible");
  const [message, setMessage] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [sending, setSending] = useState(false);

  // Time flexibility options
  const timeOptions: {
    value: TimeFlexibility;
    label: string;
    icon: string;
    description: string;
  }[] = [
    {
      value: "flexible",
      label: "Flexible",
      icon: "time-outline",
      description: "Any time works",
    },
    {
      value: "morning",
      label: "Morning",
      icon: "sunny-outline",
      description: "9 AM - 12 PM",
    },
    {
      value: "afternoon",
      label: "Afternoon",
      icon: "partly-sunny-outline",
      description: "12 PM - 5 PM",
    },
    {
      value: "evening",
      label: "Evening",
      icon: "moon-outline",
      description: "5 PM - 9 PM",
    },
    {
      value: "exact",
      label: "Exact Time",
      icon: "alarm-outline",
      description: "Specific time",
    },
  ];

  const handleSendRequest = async () => {
    console.log("=== DIRECT DATE REQUEST DEBUG ===");
    console.log("Recipient ID:", recipientId);
    console.log("Recipient Name:", recipientName);
    console.log("Session User:", session?.user);
    console.log("Session User ID:", session?.user?.id);
    console.log("================================");

    if (remainingDirectDateRequests === 0) {
      Alert.alert(
        "Limit Reached",
        "You've reached your daily limit for direct date requests. Upgrade your plan for more requests.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Upgrade",
            onPress: () => {
              /* Navigate to pricing */
            },
          },
        ],
      );
      return;
    }

    setSending(true);

    try {
      // Prepare the date/time based on flexibility
      let finalDateTime = proposedDate;
      if (timeFlexibility !== "exact") {
        // Set approximate time based on preference
        switch (timeFlexibility) {
          case "morning":
            finalDateTime = setHours(setMinutes(proposedDate, 0), 10);
            break;
          case "afternoon":
            finalDateTime = setHours(setMinutes(proposedDate, 0), 14);
            break;
          case "evening":
            finalDateTime = setHours(setMinutes(proposedDate, 0), 19);
            break;
        }
      }

      console.log("=== RPC CALL PARAMETERS ===");
      console.log("p_recipient_id:", recipientId);
      console.log("p_date_type_id:", selectedDateType);
      console.log("p_venue_type_id:", selectedVenueType);
      console.log("p_proposed_date:", finalDateTime.toISOString());
      console.log("p_proposed_time_flexibility:", timeFlexibility);
      console.log("p_message:", message.trim() || null);
      console.log("==========================");

      // Use the standard function that handles profile ID lookup correctly
      const { data, error } = await supabase.rpc("send_direct_date_request", {
        p_recipient_id: recipientId,
        p_date_type_id: selectedDateType,
        p_venue_type_id: selectedVenueType,
        p_proposed_date: finalDateTime.toISOString(),
        p_proposed_time_flexibility: timeFlexibility,
        p_message: message.trim() || null,
      });

      console.log("RPC Response:", { data, error });

      if (error) throw error;

      if (data?.success) {
        Alert.alert(
          "Request Sent!",
          `Your date request has been sent to ${recipientName}. They have 48 hours to respond.`,
          [
            {
              text: "OK",
              onPress: () => {
                onClose();
                onSuccess?.();
                resetForm();
              },
            },
          ],
        );
      } else {
        Alert.alert("Error", data?.error || "Failed to send date request");
      }
    } catch (error) {
      console.error("Error sending date request:", error);
      Alert.alert("Error", "Failed to send date request. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const resetForm = () => {
    setSelectedDateType(null);
    setSelectedVenueType(null);
    setProposedDate(addDays(new Date(), 1));
    setTimeFlexibility("flexible");
    setMessage("");
  };

  if (currentTier === "free") {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <View className="flex-1 bg-white">
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold">Direct Date Request</Text>
            <View style={{ width: 24 }} />
          </View>

          <View className="flex-1 justify-center items-center px-6">
            <View className="w-24 h-24 rounded-full bg-purple-100 items-center justify-center mb-4">
              <Ionicons name="lock-closed" size={48} color="#8B5CF6" />
            </View>
            <Text className="text-2xl font-bold text-center mb-2">
              Premium Feature
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              Direct date requests are available for Plus, Gold, and Premium
              members.
            </Text>
            <TouchableOpacity
              className="bg-purple-600 px-8 py-4 rounded-2xl"
              onPress={() => {
                /* Navigate to pricing */
              }}
            >
              <Text className="text-white font-semibold text-lg">
                Upgrade Now
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1 bg-white"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#000" />
          </TouchableOpacity>
          <View className="items-center">
            <Text className="text-lg font-semibold">Request a Date</Text>
            <Text className="text-xs text-gray-500 mt-1">
              {remainingDirectDateRequests} requests left today
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleSendRequest}
            disabled={sending || !selectedDateType}
          >
            <Text
              className={`font-semibold ${
                !sending && selectedDateType
                  ? "text-purple-600"
                  : "text-gray-400"
              }`}
            >
              {sending ? "Sending..." : "Send"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Recipient Info */}
          <View className="px-6 py-4 bg-purple-50">
            <Text className="text-sm text-purple-700 mb-1">
              Requesting date with
            </Text>
            <Text className="text-xl font-bold text-purple-900">
              {recipientName}
            </Text>
          </View>

          {/* Date Type Selection */}
          <View className="px-6 py-4">
            <Text className="text-lg font-semibold mb-3">
              What kind of date?
            </Text>
            {dateTypesLoading ? (
              <ActivityIndicator size="small" color="#8B5CF6" />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {dateTypes?.map((type) => (
                  <TouchableOpacity
                    key={type.id}
                    onPress={() => setSelectedDateType(type.id)}
                    className={`mr-3 px-4 py-3 rounded-xl border ${
                      selectedDateType === type.id
                        ? "bg-purple-100 border-purple-600"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <Text className="text-2xl text-center mb-1">
                      {type.emoji}
                    </Text>
                    <Text
                      className={`font-medium ${
                        selectedDateType === type.id
                          ? "text-purple-700"
                          : "text-gray-700"
                      }`}
                    >
                      {type.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Venue Type Selection */}
          <View className="px-6 py-4">
            <Text className="text-lg font-semibold mb-3">
              Where would you like to go?
            </Text>
            {venueTypesLoading ? (
              <ActivityIndicator size="small" color="#8B5CF6" />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {venueTypes?.map((type) => (
                  <TouchableOpacity
                    key={type.id}
                    onPress={() => setSelectedVenueType(type.id)}
                    className={`mr-3 px-4 py-3 rounded-xl border ${
                      selectedVenueType === type.id
                        ? "bg-purple-100 border-purple-600"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <Text className="text-2xl text-center mb-1">
                      {type.emoji}
                    </Text>
                    <Text
                      className={`font-medium ${
                        selectedVenueType === type.id
                          ? "text-purple-700"
                          : "text-gray-700"
                      }`}
                    >
                      {type.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Date Selection */}
          <View className="px-6 py-4">
            <Text className="text-lg font-semibold mb-3">When?</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              className="bg-gray-50 rounded-xl px-4 py-3 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <Ionicons name="calendar-outline" size={20} color="#6B7280" />
                <Text className="ml-3 text-gray-900 font-medium">
                  {format(proposedDate, "EEEE, MMMM d, yyyy")}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Time Flexibility */}
          <View className="px-6 py-4">
            <Text className="text-lg font-semibold mb-3">Time preference</Text>
            {timeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                onPress={() => {
                  setTimeFlexibility(option.value);
                  if (option.value === "exact") {
                    setShowTimePicker(true);
                  }
                }}
                className={`mb-3 px-4 py-3 rounded-xl border flex-row items-center ${
                  timeFlexibility === option.value
                    ? "bg-purple-100 border-purple-600"
                    : "bg-white border-gray-200"
                }`}
              >
                <Ionicons
                  name={option.icon as any}
                  size={24}
                  color={
                    timeFlexibility === option.value ? "#8B5CF6" : "#6B7280"
                  }
                />
                <View className="ml-3 flex-1">
                  <Text
                    className={`font-medium ${
                      timeFlexibility === option.value
                        ? "text-purple-700"
                        : "text-gray-700"
                    }`}
                  >
                    {option.label}
                  </Text>
                  <Text
                    className={`text-sm ${
                      timeFlexibility === option.value
                        ? "text-purple-600"
                        : "text-gray-500"
                    }`}
                  >
                    {option.value === "exact" && timeFlexibility === "exact"
                      ? format(proposedDate, "h:mm a")
                      : option.description}
                  </Text>
                </View>
                {timeFlexibility === option.value && (
                  <Ionicons name="checkmark-circle" size={24} color="#8B5CF6" />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Optional Message */}
          <View className="px-6 py-4">
            <Text className="text-lg font-semibold mb-3">
              Add a message (optional)
            </Text>
            <TextInput
              className="bg-gray-50 rounded-xl px-4 py-3 min-h-[100px] text-gray-900"
              placeholder={`Tell ${recipientName} why you'd like to go on this date...`}
              placeholderTextColor="#9CA3AF"
              multiline
              maxLength={500}
              value={message}
              onChangeText={setMessage}
              textAlignVertical="top"
            />
            <Text className="text-xs text-gray-500 mt-2 text-right">
              {message.length}/500
            </Text>
          </View>

          {/* Summary */}
          {selectedDateType && (
            <View className="mx-6 mb-6 p-4 bg-purple-50 rounded-xl">
              <Text className="text-sm text-purple-700 mb-2">Date Summary</Text>
              <Text className="text-gray-900">
                {dateTypes?.find((t) => t.id === selectedDateType)?.emoji}{" "}
                {dateTypes?.find((t) => t.id === selectedDateType)?.name} with{" "}
                {recipientName}
              </Text>
              <Text className="text-gray-700 text-sm mt-1">
                {format(proposedDate, "EEEE, MMMM d")} •{" "}
                {timeFlexibility === "flexible"
                  ? "Flexible timing"
                  : timeFlexibility === "exact"
                    ? format(proposedDate, "h:mm a")
                    : timeOptions.find((o) => o.value === timeFlexibility)
                        ?.description}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Date Picker */}
        {showDatePicker && (
          <DateTimePicker
            value={proposedDate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, date) => {
              setShowDatePicker(false);
              if (date) {
                setProposedDate(date);
              }
            }}
            minimumDate={addDays(new Date(), 1)}
            maximumDate={addDays(new Date(), 30)}
          />
        )}

        {/* Time Picker */}
        {showTimePicker && (
          <DateTimePicker
            value={proposedDate}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, date) => {
              setShowTimePicker(false);
              if (date) {
                setProposedDate(date);
              }
            }}
          />
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}
