import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { ModalBottomSheet } from "@/components/Modal/ModalBottomSheet";
import type { ModalBottomSheetRef } from "@/components/Modal/ModalBottomSheet";
import { formatCurrency } from "@/helper/currency";
import { useBrasaStore } from "@/store/brasaStore";
import { useEffect, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

const REWARDS = [
  { points: 500, discount: 5 },
  { points: 1000, discount: 10 },
] as const;

export function LoyaltyCard() {
  const [rewardsVisible, setRewardsVisible] = useState(false);
  const rewardsSheetRef = useRef<ModalBottomSheetRef>(null);
  const loyaltyPoints = useBrasaStore((state) => state.loyaltyPoints);
  const redeemPoints = useBrasaStore((state) => state.redeemPoints);

  useEffect(() => {
    if (rewardsVisible) {
      rewardsSheetRef.current?.present();
    } else {
      rewardsSheetRef.current?.dismiss();
    }
  }, [rewardsVisible]);

  const redeem = (points: number, discount: number) => {
    redeemPoints(points, discount);
    setRewardsVisible(false);
    Toast.show({
      type: "success",
      text1: "Desconto resgatado",
      text2: `${formatCurrency(discount)} disponível no próximo pedido.`,
    });
  };

  return (
    <>
      <AnimatedBox animation="slide-right" delay={200}>
        <View
          className="-mt-[70px] mx-5 gap-4 rounded-[24px] bg-[#FFC531] p-[18px]"
          style={{
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.18,
            shadowRadius: 10,
            elevation: 8,
          }}
        >
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-xs font-inter-bold text-black/70">
                Seu saldo de Brasas
              </Text>
              <Text className="mt-1 font-righteous text-[40px]">
                {loyaltyPoints.toLocaleString("pt-BR")}{" "}
                <Text className="text-[13px]">pontos</Text>
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setRewardsVisible(true)}
              className="rounded-full bg-[#141414] px-3 py-2"
              accessibilityRole="button"
              accessibilityLabel="Trocar pontos por descontos"
            >
              <Text className="text-xs font-inter-bold text-white">Trocar</Text>
            </TouchableOpacity>
          </View>
          <View className="mt-3 h-2 overflow-hidden rounded-full bg-black/15">
            <View
              className="h-full rounded-full bg-[#141414]"
              style={{ width: `${Math.min(100, (loyaltyPoints / 2000) * 100)}%` }}
            />
          </View>
          <Text className="mt-3 text-xs font-inter-bold">
            {loyaltyPoints >= 2000
              ? "Você alcançou o nível Fogaréu!"
              : `Faltam ${2000 - loyaltyPoints} pontos para o nível Fogaréu.`}
          </Text>
        </View>
      </AnimatedBox>

      <ModalBottomSheet
        ref={rewardsSheetRef}
        snap={["75%"]}
        enableDynamicSizing={false}
        scrollable
        onDismiss={() => {
          if (rewardsVisible) setRewardsVisible(false);
        }}
      >
        <View className="px-5 pb-9">
          <View className="mb-5">
            <Text className="font-righteous text-[24px] text-black">
              Troque seus pontos
            </Text>
            <Text className="mt-1 text-sm text-black/55">
              Saldo: {loyaltyPoints.toLocaleString("pt-BR")} pontos
            </Text>
          </View>
          <View className="gap-3">
            {REWARDS.map((reward) => {
              const canRedeem = loyaltyPoints >= reward.points;
              return (
                <View
                  key={reward.points}
                  className="flex-row items-center gap-3 rounded-2xl border border-gray-100 p-4"
                >
                  <View className="flex-1">
                    <Text className="font-inter-bold text-black">
                      {formatCurrency(reward.discount)} de desconto
                    </Text>
                    <Text className="mt-1 text-xs text-black/55">
                      {reward.points.toLocaleString("pt-BR")} pontos
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => redeem(reward.points, reward.discount)}
                    disabled={!canRedeem}
                    className={`rounded-full px-4 py-2 ${
                      canRedeem ? "bg-[#E4412A]" : "bg-gray-200"
                    }`}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !canRedeem }}
                  >
                    <Text
                      className={`text-xs font-inter-bold ${
                        canRedeem ? "text-white" : "text-black/40"
                      }`}
                    >
                      Resgatar
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
          <Text className="mt-4 text-center text-xs text-black/45">
            Recompensas demonstrativas; o desconto será aplicado no próximo pedido.
          </Text>
        </View>
      </ModalBottomSheet>
    </>
  );
}
