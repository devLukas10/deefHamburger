import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { ModalBottomSheet } from "@/components/Modal/ModalBottomSheet";
import type { ModalBottomSheetRef } from "@/components/Modal/ModalBottomSheet";
import { X } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Text, TouchableOpacity, View } from "react-native";

export const TRACKING_STAGES = [
  { title: "Aguardando confirmação", durationMinutes: 1 },
  { title: "Pedido confirmado", durationMinutes: 2 },
  { title: "Preparando seu pedido", durationMinutes: 1 },
  { title: "Entregador a caminho", durationMinutes: 3 },
  { title: "Em trânsito", durationMinutes: 4 },
  { title: "Processando pedido", durationMinutes: 1 },
  { title: "Pedido entregue", durationMinutes: 0 },
] as const;

type Props = {
  visible: boolean;
  activeStage: number;
  isRejected: boolean;
  courierName: string;
  onClose: () => void;
};

export function TrackingTimelineSheet({
  visible,
  activeStage,
  isRejected,
  courierName,
  onClose,
}: Props) {
  const sheetRef = useRef<ModalBottomSheetRef>(null);
  const stages = isRejected
    ? [
        TRACKING_STAGES[0],
        { title: "Pedido recusado", durationMinutes: 0 },
      ]
    : TRACKING_STAGES;

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  return (
    <ModalBottomSheet
      ref={sheetRef}
      snap={["78%"]}
      enableDynamicSizing={false}
      scrollable
      onClose={onClose}
      onDismiss={() => {
        if (visible) onClose();
      }}
    >
      <View className="px-5 pb-8">
        <View className="mb-5 flex-row items-center justify-between">
          <View>
            <Text className="font-righteous text-[24px] text-black">
              Acompanhar pedido
            </Text>
            <Text className="mt-1 text-xs text-black/50">
              {isRejected ? "Restaurante · Brasa" : `${courierName} · Entregador`}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="h-10 w-10 items-center justify-center rounded-full bg-gray-100"
            accessibilityRole="button"
            accessibilityLabel="Fechar"
          >
            <X size={19} color="#141414" />
          </TouchableOpacity>
        </View>
        {stages.map((stage, index) => {
          const isLast = index === stages.length - 1;
          const isComplete =
            index < activeStage || (isLast && activeStage === index);
          const isActive = index === activeStage && !isComplete;
          const duration = stage.durationMinutes
            ? `${stage.durationMinutes} min`
            : "Concluído";

          return (
            <AnimatedBox
              key={stage.title}
              animation="fade"
              duration={250}
              delay={index * 45}
            >
              <View className="min-h-[68px] flex-row gap-3">
                <View className="w-8 items-center">
                  <View
                    className={`z-10 h-8 w-8 items-center justify-center rounded-full ${
                      isComplete || isActive
                        ? "bg-[#E4412A]"
                        : "bg-gray-100"
                    }`}
                  >
                    {isComplete ? (
                      <Text className="text-xs font-inter-bold text-white">
                        ✓
                      </Text>
                    ) : (
                      <View
                        className={`h-2 w-2 rounded-full ${
                          isActive ? "bg-white" : "bg-gray-400"
                        }`}
                      />
                    )}
                  </View>
                  {!isLast ? (
                    <View
                      className={`absolute bottom-0 top-7 w-0.5 ${
                        isComplete ? "bg-[#E4412A]" : "bg-gray-200"
                      }`}
                    />
                  ) : null}
                </View>
                <View className="flex-1 pb-5">
                  <View className="flex-row items-start justify-between gap-3">
                    <Text
                      className={`flex-1 text-sm ${
                        isActive || isComplete
                          ? "font-inter-bold text-black"
                          : "text-black/50"
                      }`}
                    >
                      {stage.title}
                    </Text>
                    <Text
                      className={`text-xs ${
                        isActive
                          ? "font-inter-bold text-[#E4412A]"
                          : "text-black/45"
                      }`}
                    >
                      {isComplete
                        ? `Concluído · ${duration}`
                        : isActive
                          ? `Agora · ${duration}`
                          : `Previsto · ${duration}`}
                    </Text>
                  </View>
                  {isActive && index === 3 ? (
                    <Text className="mt-1 text-xs leading-5 text-black/50">
                      O entregador está seguindo pela rota e passando pelos
                      pontos de trânsito.
                    </Text>
                  ) : null}
                </View>
              </View>
            </AnimatedBox>
          );
        })}
      </View>
    </ModalBottomSheet>
  );
}
