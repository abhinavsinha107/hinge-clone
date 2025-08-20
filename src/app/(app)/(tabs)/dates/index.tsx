import { useAvailableDates, useMyDates } from "@/api/dates";
import { useMatchedDates } from "@/api/matched-dates";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { router } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useI18n } from "@/hooks/useI18n";
import { useSubscription } from "@/hooks/useSubscription";
import TopBar from "@/components/TopBar";
import DateCardSkeleton from "@/components/skeletons/DateCardSkeleton";
import DateCountdown from "@/components/DateCountdown";
import DateFilters, { DateFilterOptions } from "@/components/DateFilters";
import ErrorBoundary from "@/components/ErrorBoundary";

type TabType = "available" | "matches" | "mydates";

function DatesScreenContent() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>("mydates");
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<DateFilterOptions>({});

  // Use subscription hook for date event limits
  const { publishDate } = useSubscription();
  const {
    data: myDates,
    isLoading: myLoading,
    refetch: refetchMyDates,
  } = useMyDates();
  const {
    data: availableDates,
    isLoading: availableLoading,
    refetch: refetchAvailable,
  } = useAvailableDates();
  const {
    data: matchedDates,
    isLoading: matchedLoading,
    refetch: refetchMatched,
  } = useMatchedDates();

  // Refetch data when switching to "mydates" tab
  useEffect(() => {
    if (activeTab === "mydates") {
      refetchMyDates();
    }
  }, [activeTab, refetchMyDates]);

  // Apply filters to available dates
  const filteredAvailableDates = React.useMemo(() => {
    if (!availableDates) return [];

    return availableDates.filter((date) => {
      // Filter by date type
      if (filters.dateTypeId && date.date_type_id !== filters.dateTypeId) {
        return false;
      }

      // Filter by city
      if (filters.cityId) {
        // Skip filtering by city if venue data is incomplete
        return true;
      }

      // Filter by date range
      const dateTime = new Date(date.date_time);
      if (filters.startDate && dateTime < filters.startDate) {
        return false;
      }
      if (filters.endDate && dateTime > filters.endDate) {
        return false;
      }

      // Filter by time of day
      if (filters.timeOfDay) {
        const hours = dateTime.getHours();
        switch (filters.timeOfDay) {
          case "morning":
            if (hours < 6 || hours >= 12) return false;
            break;
          case "afternoon":
            if (hours < 12 || hours >= 17) return false;
            break;
          case "evening":
            if (hours < 17 || hours >= 21) return false;
            break;
          case "night":
            if (hours < 21 && hours >= 2) return false;
            break;
        }
      }

      return true;
    });
  }, [availableDates, filters]);

  // Handle pull to refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      switch (activeTab) {
        case "mydates":
          await refetchMyDates();
          break;
        case "available":
          await refetchAvailable();
          break;
        case "matches":
          await refetchMatched();
          break;
      }
    } finally {
      setRefreshing(false);
    }
  };

  const renderTabButton = (
    tab: TabType,
    icon: keyof typeof Ionicons.glyphMap,
    label: string,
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

  const renderMyDateCard = (date: any) => {
    const dateObj = new Date(date.date_time);
    const isUpcoming = dateObj > new Date();

    return (
      <TouchableOpacity
        key={date.id}
        className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm"
        onPress={() => {
          router.push(`/date-details?id=${date.id}`);
        }}
      >
        <View className="flex-row items-start justify-between mb-1">
          <View className="flex-1">
            <Text className="text-black font-bold text-lg mb-1">
              {t("dates.yourDateAt", {
                venue: `${date.venues?.name || "Venue"}${date.venues?.cities?.name ? `, ${date.venues.cities.name}` : ""}`,
              })}
            </Text>
            <View className="flex-row items-center mb-2">
              <Text className="text-2xl mr-2">
                {date.date_types?.emoji || "📅"}
              </Text>
              <Text className="text-gray-600 font-medium">
                {date.date_types?.name}
              </Text>
            </View>
          </View>
          <View
            className={`px-3 py-1 rounded-full ${isUpcoming ? "bg-green-100" : "bg-gray-100"}`}
          >
            <Text
              className={`text-xs font-medium ${isUpcoming ? "text-green-700" : "text-gray-600"}`}
            >
              {isUpcoming ? t("common.upcoming") : t("common.past")}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center mb-3">
          <Ionicons name="time" size={16} color="#666" className="mr-2" />
          <Text className="text-gray-600">
            {format(dateObj, "MMM d, yyyy • h:mm a")}
          </Text>
          {isUpcoming && (
            <View className="ml-auto">
              <DateCountdown targetDate={date.date_time} compact />
            </View>
          )}
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="people" size={16} color="#666" className="mr-1" />
            <Text className="text-gray-600 text-sm">
              {t("dates.participants", {
                current: date.current_participants,
                max: date.max_participants,
              })}
            </Text>
            {/* Show participant avatars if available */}
            {date.participants && date.participants.length > 0 && (
              <View className="flex-row ml-2">
                {date.participants
                  .slice(0, 3)
                  .map((participant: any, index: number) => (
                    <View
                      key={participant.id}
                      className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white overflow-hidden"
                      style={{ marginLeft: index > 0 ? -8 : 0 }}
                    >
                      {participant.photos?.[0]?.url ? (
                        <Image
                          source={{ uri: participant.photos[0].url }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="w-full h-full bg-purple-100 items-center justify-center">
                          <Text className="text-xs text-purple-600 font-bold">
                            {participant.first_name?.[0] || "?"}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))}
                {date.participants.length > 3 && (
                  <View
                    className="w-6 h-6 rounded-full bg-purple-600 border-2 border-white items-center justify-center"
                    style={{ marginLeft: -8 }}
                  >
                    <Text className="text-white text-xs font-bold">
                      +{date.participants.length - 3}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
          <View className="flex-row items-center">
            {isUpcoming && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  router.push(`/manage-date?id=${date.id}`);
                }}
                className="bg-purple-100 px-3 py-1 rounded-full mr-3"
              >
                <Text className="text-purple-700 font-medium text-xs">
                  {t("common.manage")}
                </Text>
              </TouchableOpacity>
            )}
            <View className="flex-row items-center">
              <Text className="text-purple-600 font-medium text-sm mr-1">
                {t("common.viewDetails")}
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#8B5CF6" />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderMatchedDateCard = (date: any) => {
    const dateObj = new Date(date.date_time);
    const isUpcoming = dateObj > new Date();

    return (
      <TouchableOpacity
        key={date.id}
        className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm"
        onPress={() => {
          router.push(`/date-details?id=${date.id}`);
        }}
      >
        <View className="flex-row items-start justify-between mb-1">
          <View className="flex-1">
            <Text className="text-black font-bold text-lg mb-1">
              {t("dates.inviteFrom", {
                name: date.profiles?.first_name || "Someone",
                venue: `${date.venues?.name || "Venue"}${date.venues?.cities?.name ? `, ${date.venues.cities.name}` : ""}`,
              })}
            </Text>
            <View className="flex-row items-center mb-2">
              <Text className="text-2xl mr-2">
                {date.date_types?.emoji || "📅"}
              </Text>
              <Text className="text-gray-600 font-medium">
                {date.date_types?.name}
              </Text>
              {/* Accepted Status Badge */}
              <View className="ml-2 px-2 py-1 rounded-full bg-green-100">
                <Text className="text-xs font-medium text-green-700">
                  {t("common.accepted")}
                </Text>
              </View>
            </View>
          </View>
          <View
            className={`px-3 py-1 rounded-full ${isUpcoming ? "bg-green-100" : "bg-gray-100"}`}
          >
            <Text
              className={`text-xs font-medium ${isUpcoming ? "text-green-700" : "text-gray-600"}`}
            >
              {isUpcoming ? "Upcoming" : "Past"}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center mb-3">
          <Ionicons name="time" size={16} color="#666" className="mr-2" />
          <Text className="text-gray-600">
            {format(dateObj, "MMM d, yyyy • h:mm a")}
          </Text>
          {isUpcoming && (
            <View className="ml-auto">
              <DateCountdown targetDate={date.date_time} compact />
            </View>
          )}
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="people" size={16} color="#666" className="mr-1" />
            <Text className="text-gray-600 text-sm">
              {date.current_participants}/{date.max_participants} joined
            </Text>
          </View>
          <TouchableOpacity
            className="bg-green-600 px-4 py-2 rounded-full"
            onPress={() => router.push(`/date-details?id=${date.id}`)}
          >
            <Text className="text-white font-medium text-sm">View Details</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderAvailableDateCard = (date: any) => {
    const dateObj = new Date(date.date_time);
    const isUpcoming = dateObj > new Date();

    return (
      <TouchableOpacity
        key={date.id}
        className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm"
        onPress={() => {
          router.push(`/date-details?id=${date.id}`);
        }}
      >
        <View className="flex-row items-start justify-between mb-1">
          <View className="flex-1">
            <Text className="text-black font-bold text-lg mb-1">
              {`${date.profiles?.first_name || "Someone"}'s Invite to ${date.venues?.name || "Venue"}${date.venues?.cities?.name ? `, ${date.venues.cities.name}` : ""}`}
            </Text>
            <View className="flex-row items-center mb-2">
              <Text className="text-2xl mr-2">
                {date.date_types?.emoji || "📅"}
              </Text>
              <Text className="text-gray-600 font-medium">
                {date.date_types?.name}
              </Text>
            </View>
          </View>
          <View
            className={`px-3 py-1 rounded-full ${isUpcoming ? "bg-green-100" : "bg-gray-100"}`}
          >
            <Text
              className={`text-xs font-medium ${isUpcoming ? "text-green-700" : "text-gray-600"}`}
            >
              {isUpcoming ? "Upcoming" : "Past"}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center mb-3">
          <Ionicons name="time" size={16} color="#666" className="mr-2" />
          <Text className="text-gray-600">
            {format(dateObj, "MMM d, yyyy • h:mm a")}
          </Text>
          {isUpcoming && (
            <View className="ml-auto">
              <DateCountdown targetDate={date.date_time} compact />
            </View>
          )}
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="people" size={16} color="#666" className="mr-1" />
            <Text className="text-gray-600 text-sm">
              {date.current_participants}/{date.max_participants} joined
            </Text>
          </View>
          <TouchableOpacity
            className="bg-purple-600 px-4 py-2 rounded-full"
            onPress={() => router.push(`/date-details?id=${date.id}`)}
          >
            <Text className="text-white font-medium text-sm">View Details</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case "available":
        if (availableLoading && !refreshing) {
          return (
            <ScrollView className="flex-1 px-6 pt-6">
              <Text className="text-black text-xl font-bold mb-4">
                Available Dates
              </Text>
              <DateCardSkeleton />
              <DateCardSkeleton />
              <DateCardSkeleton />
            </ScrollView>
          );
        }

        if (availableDates && availableDates.length > 0) {
          return (
            <ScrollView
              className="flex-1 px-6"
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  tintColor="#8B5CF6"
                />
              }
            >
              <View className="flex-row items-center justify-between mt-6 mb-4">
                <View>
                  <Text className="text-black text-xl font-bold">
                    Available Dates ({filteredAvailableDates.length})
                  </Text>
                  <Text className="text-gray-600 mt-1">
                    Join dates created by other users in your area
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowFilters(true)}
                  className="bg-purple-100 px-3 py-2 rounded-full flex-row items-center"
                >
                  <Ionicons name="filter" size={16} color="#8B5CF6" />
                  {Object.keys(filters).length > 0 && (
                    <View className="ml-1 bg-purple-600 w-5 h-5 rounded-full items-center justify-center">
                      <Text className="text-white text-xs font-bold">
                        {Object.keys(filters).length}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
              {filteredAvailableDates.map(renderAvailableDateCard)}
            </ScrollView>
          );
        }

        return (
          <View className="flex-1 justify-center items-center px-6">
            {/* Colorful gradient background circle */}
            <View className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 items-center justify-center mb-6 shadow-lg">
              <View className="w-28 h-28 rounded-full bg-white items-center justify-center">
                <Ionicons name="search" size={48} color="#8B5CF6" />
              </View>
            </View>

            <Text className="text-black text-2xl font-bold mb-3">
              No Available Dates
            </Text>
            <Text className="text-neutral-600 text-center mb-8 text-base leading-6">
              There are no available dates in your area right now. Check back
              later or create your own date!
            </Text>

            {/* Feature info cards */}
            <View className="flex-row justify-between w-full mb-8">
              <View className="flex-1 bg-blue-50 rounded-xl p-4 mr-2 items-center">
                <View className="w-12 h-12 rounded-full bg-blue-100 items-center justify-center mb-2">
                  <Ionicons name="eye" size={24} color="#3B82F6" />
                </View>
                <Text className="text-blue-700 font-semibold text-sm">
                  Smart Visibility
                </Text>
                <Text className="text-blue-600 text-xs text-center mt-1">
                  Based on preferences
                </Text>
              </View>

              <View className="flex-1 bg-green-50 rounded-xl p-4 ml-2 items-center">
                <View className="w-12 h-12 rounded-full bg-green-100 items-center justify-center mb-2">
                  <Ionicons name="time" size={24} color="#10B981" />
                </View>
                <Text className="text-green-700 font-semibold text-sm">
                  Future Dates
                </Text>
                <Text className="text-green-600 text-xs text-center mt-1">
                  Only upcoming
                </Text>
              </View>
            </View>
          </View>
        );
      case "matches":
        if (matchedLoading && !refreshing) {
          return (
            <ScrollView className="flex-1 px-6 pt-6">
              <Text className="text-black text-xl font-bold mb-4">Matches</Text>
              <DateCardSkeleton />
              <DateCardSkeleton />
              <DateCardSkeleton />
            </ScrollView>
          );
        }

        if (matchedDates && matchedDates.length > 0) {
          return (
            <ScrollView
              className="flex-1 px-6"
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  tintColor="#8B5CF6"
                />
              }
            >
              <Text className="text-black text-xl font-bold mb-4 mt-6">
                Matches ({matchedDates.length})
              </Text>
              <Text className="text-gray-600 mb-4">
                Dates where your requests were accepted
              </Text>
              {matchedDates.map(renderMatchedDateCard)}
            </ScrollView>
          );
        }

        return (
          <View className="flex-1 justify-center items-center px-6">
            <View className="w-32 h-32 rounded-full bg-gradient-to-br from-green-400 via-blue-400 to-purple-400 items-center justify-center mb-6 shadow-lg">
              <View className="w-28 h-28 rounded-full bg-white items-center justify-center">
                <Ionicons name="heart" size={48} color="#10B981" />
              </View>
            </View>

            <Text className="text-black text-2xl font-bold mb-3">
              No Matches Yet
            </Text>
            <Text className="text-neutral-600 text-center mb-8 text-base leading-6">
              Once someone accepts your date requests, they'll appear here. Keep
              exploring available dates!
            </Text>
          </View>
        );
      case "mydates":
        if (myLoading && !refreshing) {
          return (
            <View className="flex-1 px-6">
              <TouchableOpacity
                onPress={async () => {
                  const canProceed = await publishDate();
                  if (canProceed) {
                    router.push("/dates/choose-type");
                  }
                }}
                className="px-6 py-4 rounded-2xl flex-row items-center justify-center shadow-lg mb-6"
                style={{
                  backgroundColor: "#8B5CF6",
                  shadowColor: "#8B5CF6",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8,
                }}
              >
                <View className="w-6 h-6 rounded-full bg-white/20 items-center justify-center mr-3">
                  <Ionicons name="add" size={16} color="white" />
                </View>
                <Text className="text-white font-bold text-lg">
                  Create New Date
                </Text>
              </TouchableOpacity>
              <Text className="text-black text-xl font-bold mb-4">
                Your Dates
              </Text>
              <DateCardSkeleton />
              <DateCardSkeleton />
              <DateCardSkeleton />
            </View>
          );
        }

        return (
          <ScrollView
            className="flex-1 px-6"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor="#8B5CF6"
              />
            }
          >
            <TouchableOpacity
              onPress={async () => {
                const canProceed = await publishDate();
                if (canProceed) {
                  router.push("/dates/choose-type");
                }
              }}
              className="px-6 py-4 rounded-2xl flex-row items-center justify-center shadow-lg mb-6 mt-6"
              style={{
                backgroundColor: "#8B5CF6",
                shadowColor: "#8B5CF6",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}
            >
              <View className="w-6 h-6 rounded-full bg-white/20 items-center justify-center mr-3">
                <Ionicons name="add" size={16} color="white" />
              </View>
              <Text className="text-white font-bold text-lg">
                Create New Date
              </Text>
            </TouchableOpacity>

            {myDates && myDates.length > 0 ? (
              <>
                <Text className="text-black text-xl font-bold mb-4">
                  Your Dates ({myDates.length})
                </Text>
                {myDates.map(renderMyDateCard)}
              </>
            ) : (
              <View className="flex-1 justify-center items-center mt-8">
                {/* Colorful gradient background circle */}
                <View className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 items-center justify-center mb-6 shadow-lg">
                  <View className="w-28 h-28 rounded-full bg-white items-center justify-center">
                    <Ionicons name="calendar" size={48} color="#8B5CF6" />
                  </View>
                </View>

                <Text className="text-black text-2xl font-bold mb-3">
                  No Dates Yet
                </Text>
                <Text className="text-neutral-600 text-center mb-8 text-base leading-6">
                  Create your first date to start connecting with people who
                  share your interests
                </Text>

                {/* Feature cards */}
                <View className="flex-row justify-between w-full mb-8">
                  <View className="flex-1 bg-blue-50 rounded-xl p-4 mr-2 items-center">
                    <View className="w-12 h-12 rounded-full bg-blue-100 items-center justify-center mb-2">
                      <Ionicons name="people" size={24} color="#3B82F6" />
                    </View>
                    <Text className="text-blue-700 font-semibold text-sm">
                      Group Dates
                    </Text>
                    <Text className="text-blue-600 text-xs text-center mt-1">
                      4-6 people
                    </Text>
                  </View>

                  <View className="flex-1 bg-rose-50 rounded-xl p-4 ml-2 items-center">
                    <View className="w-12 h-12 rounded-full bg-rose-100 items-center justify-center mb-2">
                      <Ionicons name="heart" size={24} color="#F43F5E" />
                    </View>
                    <Text className="text-rose-700 font-semibold text-sm">
                      1-on-1 Dates
                    </Text>
                    <Text className="text-rose-600 text-xs text-center mt-1">
                      Just you two
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <TopBar
        title="Dates"
        subtitle="Connect through shared experiences"
        showUpgrade={true}
      />

      {/* Tab Navigation */}
      <View className="flex-row justify-center px-6 mb-6">
        <View className="flex-row bg-neutral-100 rounded-full p-1">
          {renderTabButton("available", "search", "Available")}
          {renderTabButton("mydates", "calendar", "My Dates")}
          {renderTabButton("matches", "heart", "Matches")}
        </View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={myLoading || availableLoading}
            onRefresh={() => {
              refetchMyDates();
              refetchAvailable();
            }}
            tintColor="#8B5CF6"
          />
        }
      >
        {renderContent()}
      </ScrollView>

      {/* Date Filters Modal */}
      <DateFilters
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(newFilters) => {
          setFilters(newFilters);
          setShowFilters(false);
        }}
        currentFilters={filters}
      />
    </SafeAreaView>
  );
}

// Export with Error Boundary
export default function DatesScreen() {
  return (
    <ErrorBoundary>
      <DatesScreenContent />
    </ErrorBoundary>
  );
}
