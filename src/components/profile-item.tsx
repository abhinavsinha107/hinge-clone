import { Answer, Photo } from "@/types/profile";
import React, { FC, ReactNode, useState } from "react";
import { View, Dimensions } from "react-native";
import { Fab } from "./fab";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  children: ReactNode;
  item: Photo | Answer;
  type: "photo" | "answer";
  onLike?: (id: string, type: "photo" | "answer") => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

const { width: screenWidth } = Dimensions.get("window");

const AnimatedHeart: FC<{ heart: FloatingHeart; onComplete: () => void }> = ({
  heart,
  onComplete,
}) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withSequence(
      withTiming(0.5, { duration: 100 }),
      withTiming(1.2, { duration: 200 }),
      withTiming(1, { duration: 100 }),
    );

    translateY.value = withTiming(-150, { duration: 1500 });
    translateX.value = withSequence(
      withTiming(-10, { duration: 750 }),
      withTiming(10, { duration: 750 }),
    );

    opacity.value = withDelay(
      800,
      withTiming(0, { duration: 700 }, () => {
        runOnJS(onComplete)();
      }),
    );
  }, [scale, translateY, translateX, opacity, onComplete]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { scale: scale.value },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          bottom: heart.y,
          right: heart.x,
        },
        animatedStyle,
      ]}
    >
      <Ionicons name="heart" size={40} color="#ec4899" />
    </Animated.View>
  );
};

export const ProfileItem: FC<Props> = ({ children, item, type, onLike }) => {
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const nextHeartId = React.useRef(0);

  const handleLike = () => {
    if (onLike) {
      // Create floating heart
      const newHeart: FloatingHeart = {
        id: nextHeartId.current++,
        x: 30,
        y: 30,
      };
      setFloatingHearts((prev) => [...prev, newHeart]);

      // Call the original onLike function
      onLike(item.id, type);
    }
  };

  const removeHeart = (id: number) => {
    setFloatingHearts((prev) => prev.filter((heart) => heart.id !== id));
  };

  return (
    <View>
      {children}
      {onLike && (
        <Fab
          className="absolute bottom-5 right-5 bg-white shadow-sm"
          iconName="heart-outline"
          iconClassName="text-fuchsia-900 text-4xl"
          onPress={handleLike}
        />
      )}
      {floatingHearts.map((heart) => (
        <AnimatedHeart
          key={heart.id}
          heart={heart}
          onComplete={() => removeHeart(heart.id)}
        />
      ))}
    </View>
  );
};
