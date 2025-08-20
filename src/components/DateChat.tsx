import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format, isToday, isYesterday } from "date-fns";
import { supabase } from "@/lib/supabase";
import { useMyProfile } from "@/api/my-profile";

interface Message {
  id: string;
  date_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  sender?: {
    id: string;
    first_name: string;
    photos?: Array<{ url: string }>;
  };
}

interface DateChatProps {
  dateId: string;
  participants: Array<{
    id: string;
    first_name: string;
    photos?: Array<{ url: string }>;
  }>;
  onClose?: () => void;
}

export default function DateChat({ dateId, participants, onClose }: DateChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: myProfile } = useMyProfile();
  const messagesPerPage = 20;

  // Load messages
  const loadMessages = useCallback(async (pageNum: number = 0) => {
    try {
      const { data, error } = await supabase
        .from("date_messages")
        .select(`
          *,
          sender:profiles!sender_id (
            id,
            first_name,
            photos
          )
        `)
        .eq("date_id", dateId)
        .order("created_at", { ascending: false })
        .range(pageNum * messagesPerPage, (pageNum + 1) * messagesPerPage - 1);

      if (error) throw error;

      if (data) {
        if (pageNum === 0) {
          setMessages(data.reverse());
        } else {
          setMessages((prev) => [...data.reverse(), ...prev]);
        }
        setHasMore(data.length === messagesPerPage);
      }
    } catch (error) {
      console.error("Error loading messages:", error);
      Alert.alert("Error", "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [dateId]);

  // Initial load
  useEffect(() => {
    loadMessages(0);
  }, [loadMessages]);

  // Subscribe to new messages
  useEffect(() => {
    const subscription = supabase
      .channel(`date-chat-${dateId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "date_messages",
          filter: `date_id=eq.${dateId}`,
        },
        async (payload) => {
          const newMsg = payload.new as Message;

          // Skip if it's our own message
          if (newMsg.sender_id === myProfile?.id) return;

          // Fetch sender info
          const { data: senderData } = await supabase
            .from("profiles")
            .select("id, first_name, photos")
            .eq("id", newMsg.sender_id)
            .single();

          if (senderData) {
            newMsg.sender = senderData;
          }

          setMessages((prev) => [...prev, newMsg]);

          // Scroll to bottom when new message arrives
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }
      )
      .on(
        "presence",
        { event: "sync" },
        () => {
          const state = subscription.presenceState();
          const typing = Object.keys(state)
            .filter((key) => state[key][0]?.typing === true)
            .map((key) => state[key][0]?.user_id)
            .filter((id) => id && id !== myProfile?.id);
          setTypingUsers(typing);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [dateId, myProfile?.id]);

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    const messageText = newMessage.trim();
    setNewMessage("");
    setSending(true);

    try {
      const { data, error } = await supabase
        .from("date_messages")
        .insert({
          date_id: dateId,
          sender_id: myProfile?.id,
          message: messageText,
        })
        .select(`
          *,
          sender:profiles!sender_id (
            id,
            first_name,
            photos
          )
        `)
        .single();

      if (error) throw error;

      if (data) {
        setMessages((prev) => [...prev, data]);
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      Alert.alert("Error", "Failed to send message");
      setNewMessage(messageText); // Restore message on error
    } finally {
      setSending(false);
    }
  };

  // Handle typing indicator
  const handleTyping = async () => {
    if (!myProfile?.id) return;

    const channel = supabase.channel(`date-chat-${dateId}`);
    await channel.track({
      user_id: myProfile.id,
      typing: true,
    });

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(async () => {
      await channel.untrack();
    }, 2000);
  };

  // Load more messages
  const loadMore = () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    loadMessages(nextPage);
  };

  // Format message time
  const formatMessageTime = (date: string) => {
    const messageDate = new Date(date);

    if (isToday(messageDate)) {
      return format(messageDate, "h:mm a");
    } else if (isYesterday(messageDate)) {
      return `Yesterday ${format(messageDate, "h:mm a")}`;
    } else {
      return format(messageDate, "MMM d, h:mm a");
    }
  };

  // Render message item
  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.sender_id === myProfile?.id;
    const sender = item.sender || participants.find((p) => p.id === item.sender_id);

    return (
      <View
        className={`flex-row mb-4 ${isMyMessage ? "justify-end" : "justify-start"}`}
      >
        {!isMyMessage && (
          <View className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden mr-2">
            {sender?.photos?.[0]?.url ? (
              <Image
                source={{ uri: sender.photos[0].url }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-full bg-purple-100 items-center justify-center">
                <Text className="text-xs text-purple-600 font-bold">
                  {sender?.first_name?.[0] || "?"}
                </Text>
              </View>
            )}
          </View>
        )}

        <View
          className={`max-w-[70%] px-4 py-2 rounded-2xl ${
            isMyMessage ? "bg-purple-600" : "bg-gray-100"
          }`}
        >
          {!isMyMessage && (
            <Text
              className={`text-xs mb-1 ${
                isMyMessage ? "text-purple-200" : "text-gray-500"
              }`}
            >
              {sender?.first_name || "Unknown"}
            </Text>
          )}
          <Text className={`${isMyMessage ? "text-white" : "text-gray-800"}`}>
            {item.message}
          </Text>
          <Text
            className={`text-xs mt-1 ${
              isMyMessage ? "text-purple-200" : "text-gray-400"
            }`}
          >
            {formatMessageTime(item.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  // Render typing indicator
  const renderTypingIndicator = () => {
    if (typingUsers.length === 0) return null;

    const typingNames = typingUsers
      .map((userId) => {
        const user = participants.find((p) => p.id === userId);
        return user?.first_name || "Someone";
      })
      .join(", ");

    return (
      <View className="flex-row items-center px-4 py-2">
        <View className="bg-gray-100 rounded-full px-3 py-2 flex-row items-center">
          <ActivityIndicator size="small" color="#6B7280" />
          <Text className="text-gray-600 text-sm ml-2">
            {typingNames} {typingUsers.length === 1 ? "is" : "are"} typing...
          </Text>
        </View>
      </View>
    );
  };

  // Render header
  const renderHeader = () => (
    <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
      <View className="flex-row items-center flex-1">
        <TouchableOpacity onPress={onClose} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-lg font-semibold">Date Chat</Text>
          <Text className="text-xs text-gray-500">
            {participants.length} participants
          </Text>
        </View>
      </View>
      <TouchableOpacity className="p-2">
        <Ionicons name="information-circle-outline" size={24} color="#6B7280" />
      </TouchableOpacity>
    </View>
  );

  if (loading && messages.length === 0) {
    return (
      <View className="flex-1 bg-white">
        {renderHeader()}
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text className="text-gray-500 mt-2">Loading messages...</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {renderHeader()}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderTypingIndicator}
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center py-20">
            <View className="w-20 h-20 rounded-full bg-purple-100 items-center justify-center mb-4">
              <Ionicons name="chatbubbles-outline" size={40} color="#8B5CF6" />
            </View>
            <Text className="text-gray-600 text-center">
              No messages yet. Start the conversation!
            </Text>
          </View>
        }
      />

      {/* Message Input */}
      <View className="px-4 py-3 bg-white border-t border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity className="p-2">
            <Ionicons name="add-circle-outline" size={24} color="#6B7280" />
          </TouchableOpacity>

          <TextInput
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 mx-2"
            placeholder="Type a message..."
            value={newMessage}
            onChangeText={(text) => {
              setNewMessage(text);
              if (text.trim()) handleTyping();
            }}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            multiline
            maxLength={500}
          />

          <TouchableOpacity
            onPress={sendMessage}
            disabled={!newMessage.trim() || sending}
            className={`p-2 ${
              newMessage.trim() && !sending ? "opacity-100" : "opacity-50"
            }`}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#8B5CF6" />
            ) : (
              <Ionicons
                name="send"
                size={24}
                color={newMessage.trim() ? "#8B5CF6" : "#9CA3AF"}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
