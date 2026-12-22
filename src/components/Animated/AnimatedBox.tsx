import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

type AnimatedBoxProps = {
  children: React.ReactNode;
  animation?:
    | "fade"
    | "slide-left"
    | "slide-right"
    | "slide-up"
    | "slide-down"
    | "rotate"
    | "scale";
  duration?: number;
  delay?: number;
  className?: string;
};

export function AnimatedBox({
  children,
  animation = "slide-up",
  duration = 600,
  delay = 400,
  className,
}: AnimatedBoxProps) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(
    animation === "slide-left" ? -50 : animation === "slide-right" ? 50 : 0,
  );
  const translateY = useSharedValue(
    animation === "slide-up" ? 30 : animation === "slide-down" ? -30 : 0,
  );
  const rotateVal = useSharedValue(animation === "rotate" ? 180 : 0);
  const scaleVal = useSharedValue(animation === "scale" ? 0.8 : 1);

  useEffect(() => {
    const config = { duration, easing: Easing.out(Easing.quad) };

    opacity.value = withDelay(delay, withTiming(1, config));
    translateX.value = withDelay(delay, withTiming(0, config));
    translateY.value = withDelay(delay, withTiming(0, config));
    rotateVal.value = withDelay(delay, withTiming(0, config));
    scaleVal.value = withDelay(delay, withTiming(1, config));
  }, [
    animation,
    duration,
    delay,
    opacity,
    translateX,
    translateY,
    rotateVal,
    scaleVal,
  ]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotateVal.value}deg` },
        { scale: scaleVal.value },
      ],
    };
  });

  return (
    <Animated.View style={[animatedStyle]} className={className}>
      {children}
    </Animated.View>
  );
}
