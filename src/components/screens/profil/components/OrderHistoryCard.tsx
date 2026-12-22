import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { router } from "expo-router";
import { ReceiptText } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { formatCurrency } from "@/helper/currency";
import { getOrderStatusLabel } from "@/helper/orderStatus";
import type { OrderRecord } from "@/models/order";

type Props = {
  order: OrderRecord;
  index?: number;
};

export function OrderHistoryCard({ order, index = 0 }: Props) {
  const statusClass =
    order.status === "delivered"
      ? "bg-green-50 text-green-700"
      : order.status === "rejected"
        ? "bg-red-50 text-red-700"
        : "bg-orange-50 text-orange-700";

  return (
    <AnimatedBox
      animation="slide-up"
      duration={350}
      delay={index * 70}
      className="w-full"
    >
      <TouchableOpacity
        onPress={() =>
          router.push({
            pathname: "/order/[id]",
            params: { id: order.id },
          })
        }
        className="flex-row items-center gap-3 rounded-[20px] border border-gray-100 bg-white p-4"
        accessibilityRole="button"
        accessibilityLabel={`Ver detalhes do pedido ${order.id}`}
        activeOpacity={0.75}
      >
        <View className="h-11 w-11 items-center justify-center rounded-[14px] bg-[#F3F2F0]">
          <ReceiptText size={19} color="#E4412A" />
        </View>
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-sm font-inter-bold">Pedido #{order.id}</Text>
            <Text className="text-xs text-black/50">{order.date}</Text>
          </View>
          <Text
            numberOfLines={1}
            className="mt-1 text-xs text-black/55"
          >
            {order.items.map((item) => item.name).join(", ")}
          </Text>
          <View className="mt-2 flex-row items-center justify-between">
            <Text
              className={`rounded-full px-2 py-1 text-[10px] font-inter-bold ${statusClass}`}
            >
              {getOrderStatusLabel(order.status)}
            </Text>
            <Text className="text-sm font-inter-bold">
              {formatCurrency(order.total)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </AnimatedBox>
  );
}
