import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface AnimatedStepperProps {
  currentStep: number;
  totalSteps: number;
  stepLabels?: string[];
}

export default function AnimatedStepper({
  currentStep,
  totalSteps,
  stepLabels = [],
}: AnimatedStepperProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(currentStep / totalSteps, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
  }, [currentStep, totalSteps]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${progress.value * 100}%`,
    };
  });

  const renderSteps = () => {
    const steps = [];
    for (let i = 1; i <= totalSteps; i++) {
      const isCompleted = i < currentStep;
      const isCurrent = i === currentStep;
      const isUpcoming = i > currentStep;

      steps.push(
        <View key={i} className="items-center" style={{ minWidth: 60 }}>
          <View
            className={`w-8 h-8 rounded-full items-center justify-center border-2 ${
              isCompleted
                ? "bg-purple-600 border-purple-600"
                : isCurrent
                ? "bg-white border-purple-600"
                : "bg-white border-neutral-300"
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                isCompleted
                  ? "text-white"
                  : isCurrent
                  ? "text-purple-600"
                  : "text-neutral-400"
              }`}
            >
              {i}
            </Text>
          </View>
          {stepLabels[i - 1] && (
            <Text
              className={`text-xs mt-1 text-center ${
                isCurrent ? "text-purple-600" : "text-neutral-500"
              }`}
            >
              {stepLabels[i - 1]}
            </Text>
          )}
        </View>
      );

      // Add connecting line (except after last step)
      if (i < totalSteps) {
        steps.push(
          <View 
            key={`line-${i}`} 
            className="flex-1 items-center justify-center mb-4"
            style={{ height: 32, marginTop: 0 }}
          >
            <View className="w-full h-0.5 bg-neutral-200 relative">
              <Animated.View
                className="absolute left-0 top-0 h-full bg-purple-600"
                style={{
                  width: i < currentStep ? '100%' : '0%',
                  opacity: i < currentStep ? 1 : 0,
                }}
              />
            </View>
          </View>
        );
      }
    }
    return steps;
  };

  return (
    <View className="px-6 py-4">
      <View className="flex-row items-center">{renderSteps()}</View>
      <View className="mt-3">
        <Text className="text-center text-sm text-neutral-600">
          Step {currentStep} of {totalSteps}
        </Text>
      </View>
    </View>
  );
}
