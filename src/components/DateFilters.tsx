import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useDateTypes } from "@/api/date-types";
import { useCities } from "@/api/cities";

export interface DateFilterOptions {
  dateTypeId?: number;
  cityId?: number;
  startDate?: Date;
  endDate?: Date;
  timeOfDay?: "morning" | "afternoon" | "evening" | "night";
}

interface DateFiltersProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: DateFilterOptions) => void;
  currentFilters: DateFilterOptions;
}

export default function DateFilters({
  visible,
  onClose,
  onApply,
  currentFilters,
}: DateFiltersProps) {
  const [filters, setFilters] = useState<DateFilterOptions>(currentFilters);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const { data: dateTypes } = useDateTypes();
  const { data: cities } = useCities();

  const timeOfDayOptions = [
    { value: "morning", label: "Morning", icon: "sunny", time: "6AM - 12PM" },
    { value: "afternoon", label: "Afternoon", icon: "partly-sunny", time: "12PM - 5PM" },
    { value: "evening", label: "Evening", icon: "sunset", time: "5PM - 9PM" },
    { value: "night", label: "Night", icon: "moon", time: "9PM - 2AM" },
  ];

  const handleReset = () => {
    setFilters({});
  };

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const activeFilterCount = Object.keys(filters).filter(
    (key) => filters[key as keyof DateFilterOptions] !== undefined
  ).length;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#000" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold">Filters</Text>
          <TouchableOpacity onPress={handleReset}>
            <Text className="text-purple-600 font-medium">Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1">
          {/* Date Type Filter */}
          <View className="px-6 py-4">
            <Text className="text-lg font-semibold mb-3">Date Type</Text>
            <View className="flex-row flex-wrap">
              {dateTypes?.map((type) => {
                const isSelected = filters.dateTypeId === type.id;
                return (
                  <TouchableOpacity
                    key={type.id}
                    onPress={() =>
                      setFilters({
                        ...filters,
                        dateTypeId: isSelected ? undefined : type.id,
                      })
                    }
                    className={`px-4 py-2 rounded-full mr-2 mb-2 border ${
                      isSelected
                        ? "bg-purple-600 border-purple-600"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <View className="flex-row items-center">
                      <Text className="mr-1">{type.emoji}</Text>
                      <Text
                        className={`${
                          isSelected ? "text-white" : "text-gray-700"
                        } font-medium`}
                      >
                        {type.name}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Location Filter */}
          <View className="px-6 py-4 border-t border-gray-100">
            <Text className="text-lg font-semibold mb-3">Location</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {cities?.map((city) => {
                const isSelected = filters.cityId === city.id;
                return (
                  <TouchableOpacity
                    key={city.id}
                    onPress={() =>
                      setFilters({
                        ...filters,
                        cityId: isSelected ? undefined : city.id,
                      })
                    }
                    className={`px-4 py-2 rounded-full mr-2 border ${
                      isSelected
                        ? "bg-purple-600 border-purple-600"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <Text
                      className={`${
                        isSelected ? "text-white" : "text-gray-700"
                      } font-medium`}
                    >
                      {city.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Date Range Filter */}
          <View className="px-6 py-4 border-t border-gray-100">
            <Text className="text-lg font-semibold mb-3">Date Range</Text>
            <View className="flex-row justify-between">
              <TouchableOpacity
                onPress={() => setShowStartPicker(true)}
                className="flex-1 mr-2 px-4 py-3 bg-gray-50 rounded-xl"
              >
                <Text className="text-gray-500 text-xs mb-1">From</Text>
                <Text className="text-gray-900 font-medium">
                  {filters.startDate
                    ? filters.startDate.toLocaleDateString()
                    : "Select date"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowEndPicker(true)}
                className="flex-1 ml-2 px-4 py-3 bg-gray-50 rounded-xl"
              >
                <Text className="text-gray-500 text-xs mb-1">To</Text>
                <Text className="text-gray-900 font-medium">
                  {filters.endDate
                    ? filters.endDate.toLocaleDateString()
                    : "Select date"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Time of Day Filter */}
          <View className="px-6 py-4 border-t border-gray-100">
            <Text className="text-lg font-semibold mb-3">Time of Day</Text>
            <View className="flex-row flex-wrap">
              {timeOfDayOptions.map((option) => {
                const isSelected = filters.timeOfDay === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() =>
                      setFilters({
                        ...filters,
                        timeOfDay: isSelected
                          ? undefined
                          : (option.value as any),
                      })
                    }
                    className={`w-[48%] px-4 py-3 rounded-xl mr-[2%] mb-3 border ${
                      isSelected
                        ? "bg-purple-50 border-purple-600"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <View className="flex-row items-center mb-1">
                      <Ionicons
                        name={option.icon as any}
                        size={20}
                        color={isSelected ? "#8B5CF6" : "#6B7280"}
                      />
                      <Text
                        className={`ml-2 font-semibold ${
                          isSelected ? "text-purple-700" : "text-gray-700"
                        }`}
                      >
                        {option.label}
                      </Text>
                    </View>
                    <Text
                      className={`text-xs ${
                        isSelected ? "text-purple-600" : "text-gray-500"
                      }`}
                    >
                      {option.time}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Apply Button */}
        <View className="px-6 py-4 border-t border-gray-200">
          <TouchableOpacity
            onPress={handleApply}
            className="bg-purple-600 px-6 py-4 rounded-2xl items-center"
          >
            <Text className="text-white font-semibold text-lg">
              Apply Filters
              {activeFilterCount > 0 && ` (${activeFilterCount})`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Date Pickers */}
        {showStartPicker && (
          <DateTimePicker
            value={filters.startDate || new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, date) => {
              setShowStartPicker(false);
              if (date) {
                setFilters({ ...filters, startDate: date });
              }
            }}
            minimumDate={new Date()}
          />
        )}

        {showEndPicker && (
          <DateTimePicker
            value={filters.endDate || new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, date) => {
              setShowEndPicker(false);
              if (date) {
                setFilters({ ...filters, endDate: date });
              }
            }}
            minimumDate={filters.startDate || new Date()}
          />
        )}
      </View>
    </Modal>
  );
}
