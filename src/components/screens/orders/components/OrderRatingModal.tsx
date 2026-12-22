import { Button } from "@/components/Button/Button";
import { Star, X } from "lucide-react-native";
import { useState } from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

type Props = {
  visible: boolean;
  onSubmit: (courierRating: number, appRating: number) => void;
  onClose: () => void;
};

function RatingControl({
  title,
  value,
  onChange,
}: {
  title: string;
  value: number;
  onChange: (rating: number) => void;
}) {
  return (
    <View className="mb-5 items-center">
      <Text className="mb-3 text-sm font-inter-bold text-black">{title}</Text>
      <View className="flex-row gap-3">
        {[1, 2, 3, 4, 5].map((rating) => (
          <TouchableOpacity
            key={rating}
            onPress={() => onChange(rating)}
            accessibilityRole="button"
            accessibilityLabel={`${rating} estrelas para ${title.toLowerCase()}`}
            accessibilityState={{ selected: rating === value }}
            className="p-1"
          >
            <Star
              size={30}
              color={rating <= value ? "#FFC531" : "#D5D2CC"}
              fill={rating <= value ? "#FFC531" : "transparent"}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export function OrderRatingModal({ visible, onSubmit, onClose }: Props) {
  const [courierRating, setCourierRating] = useState(0);
  const [appRating, setAppRating] = useState(0);

  const submit = () => {
    if (courierRating === 0 || appRating === 0) return;
    onSubmit(courierRating, appRating);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center bg-black/45 px-5">
        <View className="w-full rounded-[28px] bg-white p-6">
          <View className="mb-5 flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <Text className="font-righteous text-[25px] text-black">
                Pedido entregue!
              </Text>
              <Text className="mt-1 text-sm leading-5 text-black/55">
                Como foi sua experiência com o entregador e o app?
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-gray-100"
              accessibilityRole="button"
              accessibilityLabel="Avaliar depois"
            >
              <X size={18} color="#141414" />
            </TouchableOpacity>
          </View>
          <RatingControl
            title="Avalie Marcos, seu entregador"
            value={courierRating}
            onChange={setCourierRating}
          />
          <RatingControl
            title="Avalie sua experiência no app"
            value={appRating}
            onChange={setAppRating}
          />
          <Button
            onPress={submit}
            disabled={courierRating === 0 || appRating === 0}
            className={`h-14 rounded-full shadow-none ${
              courierRating === 0 || appRating === 0
                ? "bg-gray-300"
                : "bg-[#E4412A]"
            }`}
          >
            <Text className="font-inter-bold text-white">Enviar avaliação</Text>
          </Button>
          <TouchableOpacity
            onPress={onClose}
            className="mt-3 items-center py-2"
            accessibilityRole="button"
          >
            <Text className="text-sm font-inter-bold text-black/50">
              Avaliar depois
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
