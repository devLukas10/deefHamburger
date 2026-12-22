import { Animated, Pressable, View } from "react-native";
import { useEffect, useMemo, useState } from "react";
import Svg, { Path } from "react-native-svg";
import { Bike, MapPin, Store } from "lucide-react-native";

const ROUTE_POINTS = [
  { x: 70, y: 280 },
  { x: 112, y: 250 },
  { x: 128, y: 205 },
  { x: 175, y: 190 },
  { x: 224, y: 175 },
  { x: 255, y: 130 },
  { x: 320, y: 82 },
];

type Props = {
  progress: number;
  onCourierPress: () => void;
};

function getCurrentPoint(progress: number) {
  const scaledProgress =
    Math.min(1, Math.max(0, progress)) * (ROUTE_POINTS.length - 1);
  const segmentIndex = Math.min(
    Math.floor(scaledProgress),
    ROUTE_POINTS.length - 2,
  );
  const segmentProgress =
    progress >= 1 ? 1 : scaledProgress - segmentIndex;
  const start = ROUTE_POINTS[segmentIndex];
  const end = ROUTE_POINTS[segmentIndex + 1];

  return {
    x: start.x + (end.x - start.x) * segmentProgress,
    y: start.y + (end.y - start.y) * segmentProgress,
  };
}

function createPath(points: { x: number; y: number }[]) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

function getRouteParts(progress: number) {
  const scaledProgress =
    Math.min(1, Math.max(0, progress)) * (ROUTE_POINTS.length - 1);
  const segmentIndex = Math.min(
    Math.floor(scaledProgress),
    ROUTE_POINTS.length - 2,
  );
  const passed = ROUTE_POINTS.slice(0, segmentIndex + 1);
  const remaining = ROUTE_POINTS.slice(segmentIndex + 1);
  const current = getCurrentPoint(progress);

  if (progress > 0) passed.push(current);
  if (progress < 1) remaining.unshift(current);

  return { passed, remaining, current };
}

function markerPosition(point: { x: number; y: number }) {
  return {
    left: `${(point.x / 400) * 100}%` as const,
    top: `${(point.y / 360) * 100}%` as const,
    marginLeft: -22,
    marginTop: -22,
  };
}

export function LiveOrderMap({ progress, onCourierPress }: Props) {
  const [animatedProgress] = useState(() => new Animated.Value(progress));
  const routeParts = useMemo(() => getRouteParts(progress), [progress]);
  const markerX = animatedProgress.interpolate({
    inputRange: ROUTE_POINTS.map((_, index) =>
      index / (ROUTE_POINTS.length - 1),
    ),
    outputRange: ROUTE_POINTS.map((point) => point.x),
  });
  const markerY = animatedProgress.interpolate({
    inputRange: ROUTE_POINTS.map((_, index) =>
      index / (ROUTE_POINTS.length - 1),
    ),
    outputRange: ROUTE_POINTS.map((point) => point.y),
  });

  useEffect(() => {
    const animation = Animated.timing(animatedProgress, {
      toValue: progress,
      duration: 250,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [animatedProgress, progress]);

  return (
    <View className="flex-1 overflow-hidden bg-[#EAE8E1]">
      <View className="absolute inset-0">
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 400 360"
          preserveAspectRatio="none"
        >
          <Path
            d="M-25 76 C60 50 88 122 165 110 S285 38 430 84 M-20 286 C55 250 116 304 195 278 S322 222 430 270 M74 -15 C92 61 53 123 90 196 S131 285 112 380 M301 -20 C275 46 319 109 286 174 S268 287 318 380"
            fill="none"
            stroke="#D8D5CC"
            strokeWidth="26"
          />
          <Path
            d="M-25 76 C60 50 88 122 165 110 S285 38 430 84 M-20 286 C55 250 116 304 195 278 S322 222 430 270 M74 -15 C92 61 53 123 90 196 S131 285 112 380 M301 -20 C275 46 319 109 286 174 S268 287 318 380"
            fill="none"
            stroke="#F8F7F2"
            strokeWidth="17"
          />
          {routeParts.remaining.length > 1 ? (
            <Path
              d={createPath(routeParts.remaining)}
              fill="none"
              stroke="#59616B"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
          {routeParts.passed.length > 1 ? (
            <Path
              d={createPath(routeParts.passed)}
              fill="none"
              stroke="#E4412A"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
        </Svg>
      </View>

      <View
        className="absolute h-11 w-11 items-center justify-center rounded-2xl border-2 border-white bg-[#17191F] shadow-md"
        style={markerPosition(ROUTE_POINTS[0])}
        accessibilityLabel="Ponto de partida: restaurante"
      >
        <Store size={21} color="#fff" />
      </View>

      {ROUTE_POINTS.slice(2, 5).map((point, index) => (
        <View
          key={`stop-${index}`}
          className={`absolute h-3 w-3 rounded-full border-2 border-white ${
            progress >= (index + 2) / (ROUTE_POINTS.length - 1)
              ? "bg-[#E4412A]"
              : "bg-[#59616B]"
          }`}
          style={{
            left: `${(point.x / 400) * 100}%`,
            top: `${(point.y / 360) * 100}%`,
            marginLeft: -6,
            marginTop: -6,
          }}
          accessibilityLabel={
            index === 1 ? "Ponto de trânsito" : "Ponto da rota"
          }
        />
      ))}

      <View
        className="absolute h-11 w-11 items-center justify-center rounded-2xl border-2 border-white bg-[#E4412A] shadow-md"
        style={markerPosition(ROUTE_POINTS[ROUTE_POINTS.length - 1])}
        accessibilityLabel="Destino da entrega"
      >
        <MapPin size={22} color="#fff" fill="#E4412A" />
      </View>

      <Animated.View
        className="absolute h-12 w-12 items-center justify-center"
        style={{
          left: markerX,
          top: markerY,
          marginLeft: -24,
          marginTop: -24,
        }}
      >
        <Pressable
          onPress={onCourierPress}
          accessibilityRole="button"
          accessibilityLabel="Entregador Marcos Ribeiro. Toque para abrir o acompanhamento."
          className="h-12 w-12 items-center justify-center rounded-full border-[3px] border-white bg-[#E4412A] shadow-lg"
        >
          <Bike size={23} color="#fff" />
        </Pressable>
      </Animated.View>
    </View>
  );
}
