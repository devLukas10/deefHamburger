import { Bike, MapPin, Store } from "lucide-react-native";
import { useEffect, useMemo, useRef } from "react";
import { View } from "react-native";
import MapView, {
  Marker,
  Polyline,
  type MapMarker,
  type LatLng,
} from "react-native-maps";

const ROUTE: LatLng[] = [
  { latitude: -23.5657, longitude: -46.7016 },
  { latitude: -23.5663, longitude: -46.6915 },
  { latitude: -23.562, longitude: -46.686 },
  { latitude: -23.565, longitude: -46.677 },
  { latitude: -23.5601, longitude: -46.6693 },
  { latitude: -23.558, longitude: -46.6635 },
  { latitude: -23.5559, longitude: -46.6605 },
];

type Props = {
  progress: number;
  movementDurationMs: number;
  onCourierPress: () => void;
};

function interpolateCoordinate(progress: number): LatLng {
  const scaledProgress = Math.min(1, Math.max(0, progress)) * (ROUTE.length - 1);
  const segmentIndex = Math.min(
    Math.floor(scaledProgress),
    ROUTE.length - 2,
  );
  const segmentProgress =
    progress >= 1 ? 1 : scaledProgress - segmentIndex;
  const start = ROUTE[segmentIndex];
  const end = ROUTE[segmentIndex + 1];

  return {
    latitude:
      start.latitude + (end.latitude - start.latitude) * segmentProgress,
    longitude:
      start.longitude + (end.longitude - start.longitude) * segmentProgress,
  };
}

function splitRoute(progress: number, current: LatLng) {
  const scaledProgress = Math.min(1, Math.max(0, progress)) * (ROUTE.length - 1);
  const segmentIndex = Math.min(
    Math.floor(scaledProgress),
    ROUTE.length - 2,
  );
  const passed = ROUTE.slice(0, segmentIndex + 1);
  const remaining = ROUTE.slice(segmentIndex + 1);

  if (progress > 0) passed.push(current);
  if (progress < 1) remaining.unshift(current);

  return { passed, remaining };
}

export function LiveOrderMap({
  progress,
  movementDurationMs,
  onCourierPress,
}: Props) {
  const initialCoordinate = ROUTE[0];
  const courierMarker = useRef<MapMarker>(null);
  const currentCoordinate = useMemo(
    () => interpolateCoordinate(progress),
    [progress],
  );
  const routeSections = useMemo(
    () => splitRoute(progress, currentCoordinate),
    [currentCoordinate, progress],
  );
  const segmentIndex = Math.min(
    Math.floor(progress * (ROUTE.length - 1)),
    ROUTE.length - 2,
  );
  const isMoving = progress > 0 && progress < 1;
  const segmentDurationMs = movementDurationMs / (ROUTE.length - 1);

  useEffect(() => {
    if (!isMoving) return;

    const target = ROUTE[segmentIndex + 1];
    courierMarker.current?.animateMarkerToCoordinate(
      target,
      segmentDurationMs,
    );
  }, [isMoving, segmentDurationMs, segmentIndex]);

  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: -23.5615,
        longitude: -46.681,
        latitudeDelta: 0.045,
        longitudeDelta: 0.055,
      }}
      mapType="standard"
      showsCompass={false}
      showsIndoors={false}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      loadingEnabled
      accessibilityLabel="Mapa de acompanhamento do pedido"
    >
      {routeSections.remaining.length > 1 ? (
        <Polyline
          coordinates={routeSections.remaining}
          strokeColor="#59616B"
          strokeWidth={5}
          lineCap="round"
          lineJoin="round"
        />
      ) : null}
      {routeSections.passed.length > 1 ? (
        <Polyline
          coordinates={routeSections.passed}
          strokeColor="#E4412A"
          strokeWidth={6}
          lineCap="round"
          lineJoin="round"
        />
      ) : null}

      <Marker coordinate={ROUTE[0]} title="Brasa · Pinheiros">
        <View className="h-11 w-11 items-center justify-center rounded-2xl border-2 border-white bg-[#17191F] shadow-md">
          <Store size={21} color="#fff" />
        </View>
      </Marker>

      {ROUTE.slice(2, 5).map((coordinate, index) => (
        <Marker
          key={`stop-${index}`}
          coordinate={coordinate}
          title={index === 1 ? "Trecho com trânsito" : "Ponto da rota"}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View
            className={`h-3 w-3 rounded-full border-2 border-white ${
              progress >= (index + 2) / (ROUTE.length - 1)
                ? "bg-[#E4412A]"
                : "bg-[#59616B]"
            }`}
          />
        </Marker>
      ))}

      <Marker coordinate={ROUTE[ROUTE.length - 1]} title="Destino da entrega">
        <View className="h-11 w-11 items-center justify-center rounded-2xl border-2 border-white bg-[#E4412A] shadow-md">
          <MapPin size={22} color="#fff" fill="#E4412A" />
        </View>
      </Marker>

      <Marker
        ref={courierMarker}
        coordinate={initialCoordinate}
        title="Entregador Marcos Ribeiro"
        description="Toque para ver o acompanhamento"
        anchor={{ x: 0.5, y: 0.5 }}
        onPress={onCourierPress}
        tracksViewChanges={false}
        zIndex={10}
      >
        <View className="h-12 w-12 items-center justify-center rounded-full border-[3px] border-white bg-[#E4412A] shadow-lg">
          <Bike size={23} color="#fff" />
        </View>
      </Marker>
    </MapView>
  );
}
