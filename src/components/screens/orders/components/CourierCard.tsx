import { Image } from "expo-image";
import { Star } from "lucide-react-native";
import { Text, View } from "react-native";
import type { OrderCourier } from "@/models/order";

export function CourierCard({ courier }: { courier: OrderCourier }) {
  return (
    <View className="mt-5 flex-row items-center gap-3 rounded-[22px] bg-[#141414] p-3">
      <Image
        source={require("../../../../../assets/img/courier.png")}
        style={{ width: 52, height: 52, borderRadius: 16 }}
        contentFit="cover"
        accessibilityLabel={`Foto de ${courier.name}`}
      />
      <View className="flex-1">
        <Text className="text-[15px] font-inter-bold text-white">
          {courier.name}
        </Text>
        <View className="mt-1 flex-row items-center gap-1">
          <Star size={12} fill="#FFC531" color="#FFC531" />
          <Text className="text-xs text-white/70">
            {courier.rating.toFixed(1)} · {courier.vehicle}
          </Text>
        </View>
      </View>
      <View className="rounded-full bg-white/10 px-3 py-2">
        <Text className="text-xs font-inter-bold text-white">Entregador</Text>
      </View>
    </View>
  );
}
