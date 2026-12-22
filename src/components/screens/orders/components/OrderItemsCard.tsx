import type { OrderLineItem } from "@/models/order";
import { ChevronDown, ReceiptText } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

type Props = {
  items: OrderLineItem[];
  expanded: boolean;
  onToggle: () => void;
};

export function OrderItemsCard({ items, expanded, onToggle }: Props) {
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <View className="mt-3">
      <TouchableOpacity
        onPress={onToggle}
        className="flex-row items-center gap-3 rounded-[22px] border border-gray-100 p-4"
        accessibilityRole="button"
        accessibilityLabel={
          expanded ? "Ocultar itens do pedido" : "Ver itens do pedido"
        }
      >
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#F3F2F0]">
          <ReceiptText size={18} color="#141414" />
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-inter-bold text-black">
            Detalhes do pedido
          </Text>
          <Text className="text-xs text-black/55">{itemCount} itens</Text>
        </View>
        <ChevronDown
          size={18}
          color="#817B73"
          style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}
        />
      </TouchableOpacity>
      {expanded ? (
        <View className="mt-2 gap-3 rounded-[18px] bg-[#F3F2F0] p-4">
          {items.map((item) => (
            <View key={item.productId} className="flex-row items-start gap-3">
              <Text className="flex-1 text-sm text-black">
                {item.quantity}× {item.name}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
