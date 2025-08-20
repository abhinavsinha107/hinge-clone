import { cn } from "@/utils/cn";
import { Ionicons } from "@expo/vector-icons";
import React, { FC } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  interpolate,
  Extrapolate,
} from "react-native-reanimated";

interface Props {
  disabled?: boolean;
  onPress?: () => void;
  loading?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  className?: string;
  iconClassName?: string;
  loaderClassName?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const Fab: FC<Props> = ({
  disabled = false,
  onPress,
  loading = false,
  iconName = "chevron-forward",
  className,
  iconClassName,
  loaderClassName,
}) => {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        {
          rotate: `${interpolate(
            rotation.value,
            [0, 1],
            [0, 360],
            Extrapolate.CLAMP,
          )}deg`,
        },
      ],
    };
  });

  const iconAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: interpolate(
            scale.value,
            [0.8, 1, 1.2],
            [1.2, 1, 0.9],
            Extrapolate.CLAMP,
          ),
        },
      ],
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.85, {
      damping: 10,
      stiffness: 100,
    });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 10,
      stiffness: 100,
    });
  };

  const handlePress = () => {
    if (disabled || loading) return;

    // Trigger a fun animation sequence
    scale.value = withSequence(
      withSpring(1.2, { damping: 5, stiffness: 200 }),
      withSpring(1, { damping: 10, stiffness: 100 }),
    );

    // Add rotation for close/cancel button
    if (iconName === "close") {
      rotation.value = withSequence(
        withTiming(0, { duration: 0 }),
        withSpring(1, { damping: 10, stiffness: 100 }),
      );
    }

    // Add bounce for calendar button
    if (iconName === "calendar") {
      scale.value = withSequence(
        withSpring(0.8, { damping: 5, stiffness: 200 }),
        withSpring(1.3, { damping: 5, stiffness: 200 }),
        withSpring(1, { damping: 10, stiffness: 100 }),
      );
    }

    onPress?.();
  };

  return (
    <AnimatedPressable
      className={cn(
        "h-16 aspect-square rounded-full justify-center items-center bg-fuchsia-900",
        {
          "bg-neutral-200": disabled && !loading,
          "opacity-50": disabled,
        },
        className,
      )}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={animatedStyle}
    >
      {loading ? (
        <ActivityIndicator className={cn(" text-white", loaderClassName)} />
      ) : (
        <Animated.View
          style={iconAnimatedStyle}
          className={cn(
            "text-white",
            { "text-neutral-400": disabled },
            iconClassName,
          )}
        >
          <Ionicons
            name={iconName}
            className={cn(
              "text-2xl text-white",
              { "text-neutral-400": disabled },
              iconClassName,
            )}
          />
        </Animated.View>
      )}
    </AnimatedPressable>
  );
};
