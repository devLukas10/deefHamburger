import { MapPin } from "lucide-react-native";
import { Text, View } from "react-native";

type Props = {
  address: string;
};

export function DeliveryAddressCard({ address }: Props) {
  const [label, ...addressParts] = address.split(" · ");

  return (
    <View className="mt-3 flex-row items-center gap-3 rounded-[22px] border border-gray-100 p-4">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#F3F2F0]">
        <MapPin size={18} color="#E4412A" />
      </View>
      <View className="flex-1">
        <Text className="text-[14px] font-inter-bold text-black">
          Destino · {label || "Casa"}
        </Text>
        <Text className="mt-1 text-xs text-black/55" numberOfLines={1}>
          {addressParts.join(" · ") || address}
        </Text>
      </View>
    </View>
  );
}
