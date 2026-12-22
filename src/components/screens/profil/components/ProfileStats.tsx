import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Heart, ReceiptText, TicketPercent } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

const stats = [
  {
    icon: <ReceiptText size={18} color="#E4412A" />,
    value: "14",
    label: "Pedidos",
  },
  {
    icon: <Heart size={18} color="#E4412A" />,
    value: "3",
    label: "Favoritos",
  },
  {
    icon: <TicketPercent size={18} color="#E4412A" />,
    value: "2",
    label: "Cupons",
  },
];

export function ProfileStats() {
  return (
    <View className="mx-5 mt-4 flex-row gap-2">
      {stats.map((item, index) => (
        <AnimatedBox
          key={item.label}
          animation="slide-up"
          duration={350}
          delay={index * 70}
          className="flex-1"
        >
          <TouchableOpacity className="items-center rounded-[18px] border border-gray-100 bg-white px-2 py-4">
            {item.icon}
            <Text className="mt-1 text-xl font-inter-bold">{item.value}</Text>
            <Text className="text-xs font-inter-bold">{item.label}</Text>
          </TouchableOpacity>
        </AnimatedBox>
      ))}
    </View>
  );
}
