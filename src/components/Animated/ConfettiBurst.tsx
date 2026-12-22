import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const particles = [
  { x: -24, y: -25, color: "#F4B942" },
  { x: 0, y: -32, color: "#E4412A" },
  { x: 24, y: -24, color: "#4D9B6A" },
  { x: 32, y: 0, color: "#F4B942" },
  { x: 24, y: 24, color: "#E4412A" },
  { x: 0, y: 32, color: "#4D9B6A" },
  { x: -24, y: 24, color: "#F4B942" },
  { x: -32, y: 0, color: "#E4412A" },
];

type Props = {
  buttonSize: number;
};

type ParticleProps = {
  x: number;
  y: number;
  color: string;
  origin: number;
};

function ConfettiParticle({ x, y, color, origin }: ParticleProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: 650,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: x * progress.value },
      { translateY: y * progress.value },
      { rotate: `${progress.value * 180}deg` },
      { scale: 1 - progress.value * 0.35 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: origin,
          top: origin,
          width: 6,
          height: 9,
          borderRadius: 2,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

export function ConfettiBurst({ buttonSize }: Props) {
  const origin = (buttonSize - 6) / 2;

  return (
    <>
      {particles.map((particle) => (
        <ConfettiParticle
          key={`${particle.x}-${particle.y}`}
          {...particle}
          origin={origin}
        />
      ))}
    </>
  );
}
