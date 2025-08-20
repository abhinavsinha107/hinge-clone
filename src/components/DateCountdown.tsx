import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface DateCountdownProps {
  targetDate: string | Date;
  onExpire?: () => void;
  compact?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function DateCountdown({
  targetDate,
  onExpire,
  compact = false,
}: DateCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const difference = target - now;

      if (difference <= 0) {
        setIsExpired(true);
        if (onExpire) {
          onExpire();
        }
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
        };
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor(
        (difference % (1000 * 60 * 60)) / (1000 * 60)
      );
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      return {
        days,
        hours,
        minutes,
        seconds,
      };
    };

    // Initial calculation
    setTimeLeft(calculateTimeLeft());

    // Update every second
    const interval = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate, onExpire]);

  if (isExpired) {
    return (
      <View className="flex-row items-center bg-red-50 px-3 py-2 rounded-lg">
        <Ionicons name="time-outline" size={16} color="#EF4444" />
        <Text className="text-red-600 font-medium ml-1">Date has passed</Text>
      </View>
    );
  }

  // Compact version for date cards
  if (compact) {
    const { days, hours, minutes } = timeLeft;

    // Show most relevant time unit
    if (days > 0) {
      return (
        <View className="flex-row items-center bg-purple-50 px-3 py-1 rounded-full">
          <Ionicons name="time-outline" size={14} color="#8B5CF6" />
          <Text className="text-purple-700 font-medium text-xs ml-1">
            {days}d {hours}h
          </Text>
        </View>
      );
    } else if (hours > 0) {
      return (
        <View className="flex-row items-center bg-orange-50 px-3 py-1 rounded-full">
          <Ionicons name="time-outline" size={14} color="#F97316" />
          <Text className="text-orange-700 font-medium text-xs ml-1">
            {hours}h {minutes}m
          </Text>
        </View>
      );
    } else {
      return (
        <View className="flex-row items-center bg-red-50 px-3 py-1 rounded-full">
          <Ionicons name="time-outline" size={14} color="#EF4444" />
          <Text className="text-red-700 font-medium text-xs ml-1">
            {minutes}m {timeLeft.seconds}s
          </Text>
        </View>
      );
    }
  }

  // Full version for detail pages
  return (
    <View className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4">
      <View className="flex-row items-center justify-center mb-3">
        <Ionicons name="time" size={20} color="#8B5CF6" />
        <Text className="text-purple-700 font-semibold ml-2">
          Countdown to Date
        </Text>
      </View>

      <View className="flex-row justify-around">
        <TimeUnit value={timeLeft.days} label="Days" />
        <TimeUnit value={timeLeft.hours} label="Hours" />
        <TimeUnit value={timeLeft.minutes} label="Minutes" />
        <TimeUnit value={timeLeft.seconds} label="Seconds" />
      </View>

      {/* Urgency indicator */}
      {timeLeft.days === 0 && timeLeft.hours < 2 && (
        <View className="mt-3 bg-orange-100 rounded-lg px-3 py-2">
          <Text className="text-orange-700 text-center text-sm font-medium">
            ⏰ Date starting soon! Get ready!
          </Text>
        </View>
      )}
    </View>
  );
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <View className="items-center">
      <View className="bg-white rounded-xl px-4 py-3 min-w-[60px] items-center shadow-sm">
        <Text className="text-2xl font-bold text-gray-900">
          {value.toString().padStart(2, "0")}
        </Text>
      </View>
      <Text className="text-xs text-gray-600 mt-1 font-medium">{label}</Text>
    </View>
  );
}
