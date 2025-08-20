import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

export default function DateCardSkeleton() {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm">
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          {/* Title skeleton */}
          <Animated.View
            style={{ opacity }}
            className="h-6 bg-gray-200 rounded-md mb-2 w-4/5"
          />
          {/* Date type skeleton */}
          <View className="flex-row items-center mb-2">
            <Animated.View
              style={{ opacity }}
              className="w-8 h-8 bg-gray-200 rounded-full mr-2"
            />
            <Animated.View
              style={{ opacity }}
              className="h-4 bg-gray-200 rounded-md w-24"
            />
          </View>
        </View>
        {/* Status badge skeleton */}
        <Animated.View
          style={{ opacity }}
          className="w-20 h-6 bg-gray-200 rounded-full"
        />
      </View>

      {/* Time skeleton */}
      <View className="flex-row items-center mb-3">
        <Animated.View
          style={{ opacity }}
          className="w-4 h-4 bg-gray-200 rounded-full mr-2"
        />
        <Animated.View
          style={{ opacity }}
          className="h-4 bg-gray-200 rounded-md w-40"
        />
      </View>

      {/* Bottom section skeleton */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Animated.View
            style={{ opacity }}
            className="w-4 h-4 bg-gray-200 rounded-full mr-1"
          />
          <Animated.View
            style={{ opacity }}
            className="h-4 bg-gray-200 rounded-md w-20"
          />
        </View>
        <Animated.View
          style={{ opacity }}
          className="h-8 bg-gray-200 rounded-full w-24"
        />
      </View>
    </View>
  );
}
