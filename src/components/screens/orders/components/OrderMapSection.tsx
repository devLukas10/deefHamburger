import BackButton from "@/components/Button/BackButton";
import { CircleX, MapPin } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { LiveOrderMap } from "./LiveOrderMap";

type Props = {
  orderId: string;
  progress: number;
  movementDurationMs: number;
  isDelivered: boolean;
  isRejected: boolean;
  currentStatus: string;
  onOpenTracking: () => void;
};

export function OrderMapSection({
  orderId,
  progress,
  movementDurationMs,
  isDelivered,
  isRejected,
  currentStatus,
  onOpenTracking,
}: Props) {
  return (
    <View className="h-[42%] min-h-[300px] overflow-hidden bg-[#EAE8E1]">
      {isRejected ? (
        <View className="flex-1 items-center justify-center bg-[#F3F2F0]">
          <CircleX size={42} color="#B91C1C" />
          <Text className="mt-3 text-sm font-inter-bold text-black/60">
            O restaurante recusou este pedido
          </Text>
        </View>
      ) : (
        <LiveOrderMap
          progress={progress}
          movementDurationMs={movementDurationMs}
          onCourierPress={onOpenTracking}
        />
      )}
      <View className="absolute left-5 right-5 top-14 z-10 flex-row items-center justify-between">
        <BackButton isGlass={false} className="h-11 w-11 border-0 bg-white" />
        <View className="flex-row items-center gap-2 rounded-full bg-white px-4 py-3 shadow-sm">
          <View
            className={`h-2 w-2 rounded-full ${
              isDelivered ? "bg-green-500" : "bg-[#E4412A]"
            }`}
          />
          <Text className="text-[13px] font-inter-bold text-black">
            {isRejected
              ? "Pedido recusado"
              : isDelivered
                ? "Entregue"
                : `Pedido #${orderId}`}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onOpenTracking}
          className="h-11 w-11 items-center justify-center rounded-full bg-white"
          accessibilityRole="button"
          accessibilityLabel="Ver etapas do pedido"
        >
          <MapPin size={20} color="#141414" />
        </TouchableOpacity>
      </View>
      <View className="absolute bottom-5 left-5 flex-row items-center gap-2 rounded-full bg-white/90 px-3 py-2">
        <View
          className={`h-2 w-2 rounded-full ${
            isDelivered ? "bg-green-500" : "bg-[#E4412A]"
          }`}
        />
        <Text className="text-xs font-inter-bold text-black">
          {currentStatus}
        </Text>
      </View>
    </View>
  );
}
