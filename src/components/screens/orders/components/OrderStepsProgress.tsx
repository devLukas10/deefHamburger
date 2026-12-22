import {
  Bike,
  Check,
  ChefHat,
  CircleX,
  Clock3,
  PackageCheck,
} from "lucide-react-native";
import { Text, View } from "react-native";

const ORDER_STEPS = [
  { label: "Recebido", icon: Clock3 },
  { label: "Aceito", icon: Check },
  { label: "Preparando", icon: ChefHat },
  { label: "A caminho", icon: Bike },
  { label: "Entregue", icon: PackageCheck },
];

type Props = {
  summaryStep: number;
  isDelivered: boolean;
  isRejected: boolean;
};

export function OrderStepsProgress({
  summaryStep,
  isDelivered,
  isRejected,
}: Props) {
  const progressPercent = isDelivered
    ? 100
    : isRejected
      ? 0
      : (summaryStep / (ORDER_STEPS.length - 1)) * 100;

  return (
    <View
      className="relative mt-5 flex-row"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: progressPercent }}
    >
      <View className="absolute left-[10%] right-[10%] top-[18px] h-[3px] overflow-hidden rounded-full bg-gray-200">
        <View
          className="h-full rounded-full bg-[#E4412A]"
          style={{ width: `${progressPercent}%` }}
        />
      </View>
      {ORDER_STEPS.map((step, index) => {
        const isComplete = isDelivered || (!isRejected && index < summaryStep);
        const isRejectedStep = isRejected && index === 0;
        const isCurrent =
          index === summaryStep && !isDelivered && !isRejected;
        const isHighlighted = isComplete || isCurrent;
        const DisplayIcon = isRejectedStep ? CircleX : step.icon;

        return (
          <View key={step.label} className="flex-1 items-center gap-2">
            <View
              className={`h-[38px] w-[38px] items-center justify-center rounded-full ${
                isRejectedStep
                  ? "bg-red-600"
                  : isHighlighted
                    ? "bg-[#E4412A]"
                    : "bg-[#F3F2F0]"
              }`}
            >
              <DisplayIcon
                size={16}
                color={
                  isRejectedStep || isHighlighted ? "#fff" : "#817B73"
                }
              />
            </View>
            <Text
              className={`text-center text-[10px] font-inter-bold ${
                isRejectedStep
                  ? "text-red-700"
                  : isHighlighted
                    ? "text-[#141414]"
                    : "text-black/45"
              }`}
            >
              {isRejectedStep ? "Recusado" : step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
