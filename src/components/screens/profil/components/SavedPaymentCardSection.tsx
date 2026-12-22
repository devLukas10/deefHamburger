import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import type { SavedPaymentCard } from "@/models/customer";
import { getSavedPaymentCard } from "@/services/paymentService";
import { router, useFocusEffect } from "expo-router";
import { CreditCard, Plus } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

export function SavedPaymentCardSection() {
  const [card, setCard] = useState<SavedPaymentCard | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setErrorMessage("");
      getSavedPaymentCard()
        .then((savedCard) => {
          if (active) setCard(savedCard);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar o cartão salvo.",
            );
          }
        });
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <AnimatedBox animation="slide-up" delay={260} className="mx-5 mt-5">
      <View className="rounded-[22px] border border-gray-100 bg-white p-4">
        <View className="mb-3 flex-row items-center gap-2">
          <CreditCard size={18} color="#E4412A" />
          <Text className="flex-1 text-[15px] font-inter-bold text-black">
            Forma de pagamento
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/link-card")}
            className="flex-row items-center gap-1"
            accessibilityRole="button"
            accessibilityLabel={card ? "Alterar cartão" : "Adicionar cartão"}
          >
            <Plus size={15} color="#E4412A" />
            <Text className="text-xs font-inter-bold text-[#E4412A]">
              {card ? "Alterar" : "Adicionar"}
            </Text>
          </TouchableOpacity>
        </View>
        {errorMessage ? (
          <Text className="text-sm text-red-600">{errorMessage}</Text>
        ) : card ? (
          <View className="flex-row items-center gap-3 rounded-2xl bg-gray-50 p-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-white">
              <CreditCard size={18} color="#141414" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-inter-bold text-black">
                {card.brand} ···· {card.lastFour}
              </Text>
              <Text className="mt-1 text-xs text-black/50">
                {card.cardholder} · Validade {card.expiry}
              </Text>
            </View>
          </View>
        ) : (
          <Text className="text-sm text-black/55">
            Nenhum cartão vinculado. Adicione um para usá-lo no checkout.
          </Text>
        )}
        <Text className="mt-3 text-[11px] leading-4 text-black/40">
          Use somente cartões de teste. O CVV não é armazenado.
        </Text>
      </View>
    </AnimatedBox>
  );
}
