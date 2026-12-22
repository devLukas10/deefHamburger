import { Clock3 } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

type Props = {
  isDelivered: boolean;
  isRejected: boolean;
  currentStage: number;
  estimatedMinutes: number;
  onOpenTracking: () => void;
};

export function OrderArrivalSummary({
  isDelivered,
  isRejected,
  currentStage,
  estimatedMinutes,
  onOpenTracking,
}: Props) {
  return (
    <View className="mt-3 flex-row items-center justify-between">
      <View className="flex-1">
        <Text className="text-[13px] text-black/55">
          {isRejected
            ? "Status do pedido"
            : isDelivered
              ? "Status do pedido"
              : currentStage === 5
                ? "Etapa atual"
                : "Previsão de chegada · simulação"}
        </Text>
        <Text className="mt-1 font-righteous text-[30px] leading-9 text-[#141414]">
          {isRejected ? (
            <Text className="text-[#B91C1C]">Pedido recusado</Text>
          ) : isDelivered ? (
            <Text className="text-green-700">Pedido entregue</Text>
          ) : currentStage === 5 ? (
            <Text className="text-[#E4412A]">Processando entrega</Text>
          ) : (
            <>
              Chega em{" "}
              <Text className="text-[#E4412A]">{estimatedMinutes} min</Text>
            </>
          )}
        </Text>
      </View>
      {!isDelivered && !isRejected ? (
        <TouchableOpacity
          onPress={onOpenTracking}
          className="flex-row items-center gap-1.5 rounded-full bg-[#FFF5D6] px-3 py-2"
          accessibilityRole="button"
        >
          <Clock3 size={14} color="#8C6500" />
          <Text className="text-xs font-inter-bold text-[#8C6500]">
            No prazo
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
