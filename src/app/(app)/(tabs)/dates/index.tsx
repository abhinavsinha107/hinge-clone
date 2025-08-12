import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type TabType = "available" | "matches" | "mydates";

export default function DatesScreen() {
  const [activeTab, setActiveTab] = useState<TabType>("mydates");

  const renderTabButton = (
    tab: TabType,
    icon: keyof typeof Ionicons.glyphMap,
    label: string
  ) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity
        onPress={() => setActiveTab(tab)}
        className={`flex-row items-center px-4 py-2 rounded-full ${
          isActive ? "bg-white" : "bg-transparent"
        }`}
      >
        <Ionicons
          name={icon}
          size={20}
          color={isActive ? "#000" : "#666"}
          className="mr-2"
        />
        <Text
          className={`font-medium ${
            isActive ? "text-black" : "text-neutral-500"
          }`}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case "available":
        return (
          <View className="flex-1 justify-center items-center px-6">
            <Ionicons name="search" size={48} color="#666" />
            <Text className="text-white text-xl font-semibold mt-4 mb-2">
              Available
            </Text>
            <Text className="text-neutral-400 text-center">
              Browse available dates in your area
            </Text>
          </View>
        );
      case "matches":
        return (
          <View className="flex-1 justify-center items-center px-6">
            <Ionicons name="heart" size={48} color="#666" />
            <Text className="text-white text-xl font-semibold mt-4 mb-2">
              Matches
            </Text>
            <Text className="text-neutral-400 text-center">
              Your accepted date requests will appear here
            </Text>
          </View>
        );
      case "mydates":
        return (
          <View className="flex-1 px-6">
            <View className="flex-1 justify-center items-center">
              {/* Colorful gradient background circle */}
              <View className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 items-center justify-center mb-6 shadow-lg">
                <View className="w-28 h-28 rounded-full bg-white items-center justify-center">
                  <Ionicons name="calendar" size={48} color="#8B5CF6" />
                </View>
              </View>
              
              <Text className="text-black text-2xl font-bold mb-3">
                My Dates
              </Text>
              <Text className="text-neutral-600 text-center mb-8 text-base leading-6">
                Create amazing experiences and connect with people who share your interests
              </Text>
              
              {/* Enhanced Create Button */}
              <TouchableOpacity 
                onPress={() => router.push('/dates/choose-type')}
                className="px-10 py-4 rounded-2xl flex-row items-center shadow-lg mb-6"
                style={{
                  backgroundColor: '#8B5CF6',
                  shadowColor: '#8B5CF6',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8,
                }}
              >
                <View className="w-6 h-6 rounded-full bg-white/20 items-center justify-center mr-3">
                  <Ionicons name="add" size={16} color="white" />
                </View>
                <Text className="text-white font-bold text-lg">Create New Date</Text>
              </TouchableOpacity>
              
              {/* Feature cards */}
              <View className="flex-row justify-between w-full mb-8">
                <View className="flex-1 bg-blue-50 rounded-xl p-4 mr-2 items-center">
                  <View className="w-12 h-12 rounded-full bg-blue-100 items-center justify-center mb-2">
                    <Ionicons name="people" size={24} color="#3B82F6" />
                  </View>
                  <Text className="text-blue-700 font-semibold text-sm">Group Dates</Text>
                  <Text className="text-blue-600 text-xs text-center mt-1">4-6 people</Text>
                </View>
                
                <View className="flex-1 bg-rose-50 rounded-xl p-4 ml-2 items-center">
                  <View className="w-12 h-12 rounded-full bg-rose-100 items-center justify-center mb-2">
                    <Ionicons name="heart" size={24} color="#F43F5E" />
                  </View>
                  <Text className="text-rose-700 font-semibold text-sm">1-on-1 Dates</Text>
                  <Text className="text-rose-600 text-xs text-center mt-1">Just you two</Text>
                </View>
              </View>
              
              <Text className="text-neutral-500 text-sm text-center leading-5">
                Your created dates and incoming requests will appear here
              </Text>
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-4 pb-6">
        <Text className="text-black text-2xl font-bold mb-2">Dates</Text>
        <Text className="text-neutral-600">Connect through shared experiences</Text>
      </View>

      {/* Tab Navigation */}
      <View className="flex-row justify-center px-6 mb-6">
        <View className="flex-row bg-neutral-100 rounded-full p-1">
          {renderTabButton("available", "search", "Available")}
          {renderTabButton("matches", "heart", "Matches")}
          {renderTabButton("mydates", "calendar", "My Dates")}
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1">
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}
