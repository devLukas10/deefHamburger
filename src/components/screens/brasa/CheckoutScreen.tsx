import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import BackButton from "@/components/Button/BackButton";
import { CardContent } from "@/components/Cards/Card";
import { FeedbackModal } from "@/components/Modal/FeedbackModal";
import { RadioCard } from "@/components/Cards/RadioCard";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { formatCurrency } from "@/helper/currency";
import { hasDeliveryAddress } from "@/helper/deliveryAddress";
import type { SavedPaymentCard } from "@/models/customer";
import { createOrder } from "@/services/orderService";
import { startOrderSimulation } from "@/services/orderSimulationService";
import { getSavedPaymentCard } from "@/services/paymentService";
import { useBrasaStore } from "@/store/brasaStore";
import { useProfileStore } from "@/store/profileStore";
import { PRODUCT_BY_ID } from "@/stores/constants";
import { router, useFocusEffect } from "expo-router";
import {
  Banknote,
  Bike,
  ChevronRight,
  CreditCard,
  House,
  Smartphone,
  Zap,
  Wallet,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type SlideToConfirmProps = {
  onComplete: () => Promise<boolean>;
};

function SlideToConfirm({ onComplete }: SlideToConfirmProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const translateX = useState(() => new Animated.Value(0))[0];
  const maxDistance = Math.max(trackWidth - 60, 0);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          !isComplete &&
          gesture.dx > 4 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, gesture) => {
          const distance = maxDistance;
          if (distance > 0) {
            translateX.setValue(Math.min(distance, Math.max(0, gesture.dx)));
          }
        },
        onPanResponderRelease: (_, gesture) => {
          const distance = maxDistance;
          const finalPosition = Math.min(distance, Math.max(0, gesture.dx));

          if (distance > 0 && finalPosition >= distance * 0.9) {
            Animated.timing(translateX, {
              toValue: distance,
              duration: 180,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: false,
            }).start(({ finished }) => {
              if (finished) {
                void onComplete().then((success) => {
                  if (success) {
                    setIsComplete(true);
                    return;
                  }
                  Animated.spring(translateX, {
                    toValue: 0,
                    useNativeDriver: false,
                  }).start();
                });
              }
            });
            return;
          }

          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        },
      }),
    [isComplete, maxDistance, onComplete, translateX],
  );
  const fillWidth = translateX.interpolate({
    inputRange: [0, maxDistance || 1],
    outputRange: [Math.min(trackWidth, 60), trackWidth],
    extrapolate: "clamp",
  });

  return (
    <View
      className="h-[60px] justify-center overflow-hidden rounded-full bg-gray-100"
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View
        pointerEvents="none"
        className="absolute bottom-0 left-0 top-0 rounded-full bg-[#E4412A]"
        style={{ width: fillWidth }}
      />
      <View
        pointerEvents="none"
        className="absolute inset-0 items-center justify-center"
      >
        <Text
          className={`text-center text-sm font-inter-bold ${isComplete ? "text-white" : "text-black"}`}
        >
          {isComplete ? "Pedido feito" : "Deslize para confirmar o pedido"}
        </Text>
      </View>
      <Animated.View
        {...panResponder.panHandlers}
        accessible
        accessibilityRole="button"
        accessibilityLabel="Deslize para confirmar o pedido"
        accessibilityState={{ disabled: isComplete }}
        className="absolute left-1 top-1 h-[52px] w-[52px] items-center justify-center rounded-full bg-white"
        style={{ transform: [{ translateX }] }}
      >
        <ChevronRight size={26} color="#E4412A" strokeWidth={2.5} />
      </Animated.View>
    </View>
  );
}

export default function BrasaCheckoutScreen() {
  const [delivery, setDelivery] = useState<"std" | "exp">("std");
  const [payment, setPayment] = useState<
    "express" | "paypay" | "card" | "cash"
  >("express");
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [savedCard, setSavedCard] = useState<SavedPaymentCard | null>(null);
  const [isLoadingCard, setIsLoadingCard] = useState(true);
  const {
    cart,
    coupon,
    pointsDiscount,
    clearCart,
    consumePointsDiscount,
  } = useBrasaStore();
  const address = useProfileStore((state) => state.address);
  const hasAddress = hasDeliveryAddress(address);
  const subtotal = cart.reduce(
    (sum, item) => sum + PRODUCT_BY_ID[item.productId].price * item.quantity,
    0,
  );
  const fee = delivery === "exp" ? 8.99 : 4.99;
  const couponDiscount = coupon ? subtotal * 0.15 : 0;
  const pointsDiscountApplied = Math.min(
    pointsDiscount,
    Math.max(0, subtotal - couponDiscount),
  );
  const discount = couponDiscount + pointsDiscountApplied;
  const total = subtotal + fee - discount;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoadingCard(true);
      getSavedPaymentCard()
        .then((card) => {
          if (active) setSavedCard(card);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar o cartão salvo.",
            );
          }
        })
        .finally(() => {
          if (active) setIsLoadingCard(false);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const handleConfirmOrder = async () => {
    setErrorMessage("");
    if (!hasAddress) {
      setErrorMessage("Adicione um endereço antes de finalizar o pedido.");
      router.push({ pathname: "/settings", params: { editAddress: "1" } });
      return false;
    }
    if (payment === "card" && !savedCard) {
      setErrorMessage("Vincule um cartão para selecioná-lo como pagamento.");
      router.push("/link-card");
      return false;
    }
    try {
      const order = await createOrder({
        items: cart.map((item) => ({
          productId: item.productId,
          name: PRODUCT_BY_ID[item.productId].name,
          quantity: item.quantity,
          unitPrice: PRODUCT_BY_ID[item.productId].price,
        })),
        deliveryFee: fee,
        discount,
        paymentMethod:
          payment === "card" && savedCard
            ? `${savedCard.brand} •••• ${savedCard.lastFour}`
            : payment === "cash"
              ? "Dinheiro na entrega"
              : payment === "paypay"
                ? "Paypay"
                : "Express",
        deliveryMethod:
          delivery === "exp" ? "Entrega expressa" : "Entrega padrão",
      });
      startOrderSimulation(order);
      clearCart();
      consumePointsDiscount(pointsDiscountApplied);
      setFeedbackVisible(true);
      return true;
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar o pedido. Tente novamente.",
      );
      return false;
    }
  };

  return (
    <View className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 pb-3 pt-14">
        <BackButton
          isGlass={false}
          iconColor="#000000"
          className="border-0 bg-gray-100 dark:border-0 dark:bg-gray-100"
        />
        <Text className="flex-1 font-righteous text-[28px]">Checkout</Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <AnimatedBox animation="slide-up" duration={350} delay={0}>
          <View className="mx-5 mt-4 rounded-[24px] border border-[#E8E4DE] bg-white">
            <View className="flex-row items-center gap-3 p-4">
              <View className="h-11 w-11 items-center justify-center rounded-[14px] bg-[#E4412A]/10">
                <House size={20} color="#E4412A" />
              </View>
              <View className="flex-1">
                <Text className="text-[15px] font-inter-bold">
                  {hasAddress ? address.split(" · ")[0] : "Endereço necessário"}
                </Text>
                <Text className="mt-1 text-[13px] text-black/55">
                  {hasAddress
                    ? address.split(" · ").slice(1).join(" · ")
                    : "Adicione o destino da entrega nas configurações."}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/settings",
                    params: { editAddress: "1" },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={
                  hasAddress ? "Alterar endereço" : "Adicionar endereço"
                }
              >
                <Text className="text-[13px] font-inter-bold text-[#E4412A]">
                  {hasAddress ? "Alterar" : "Adicionar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </AnimatedBox>
        <Text className="mx-5 mb-3 mt-6 text-lg font-inter-bold">
          Tipo de entrega
        </Text>
        <View className="mx-5 flex-row gap-2 rounded-[20px] bg-gray-100 p-2">
          {[
            {
              id: "std",
              icon: <Bike size={16} />,
              title: "Padrão",
              subtitle: `30–40 min · ${formatCurrency(4.99)}`,
            },
            {
              id: "exp",
              icon: <Zap size={16} />,
              title: "Expressa",
              subtitle: `15–20 min · ${formatCurrency(8.99)}`,
            },
          ].map((option, index) => (
            <AnimatedBox
              key={option.id}
              animation="slide-up"
              duration={350}
              delay={100 + index * 75}
              className="flex-1"
            >
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: delivery === option.id }}
                onPress={() => setDelivery(option.id === "std" ? "std" : "exp")}
                className={`flex-1 items-start rounded-[16px] p-3 ${delivery === option.id ? "bg-white" : "bg-transparent"}`}
              >
                <View className="flex-row items-center gap-2">
                  {option.icon}
                  <Text className="text-sm font-inter-bold">
                    {option.title}
                  </Text>
                </View>
                <Text className="mt-1 text-xs text-black/55">
                  {option.subtitle}
                </Text>
              </Pressable>
            </AnimatedBox>
          ))}
        </View>
        <Text className="mx-5 mb-3 mt-6 text-lg font-inter-bold">
          Pagamento
        </Text>
        <View className="mx-5 gap-2">
          {[
            {
              id: "express" as const,
              icon: <Smartphone size={20} />,
              title: "Express",
              subtitle: "Pagamento móvel",
            },
            {
              id: "paypay" as const,
              icon: <Wallet size={20} />,
              title: "Paypay",
              subtitle: "Pagamento móvel",
            },
            {
              id: "card" as const,
              icon: <CreditCard size={20} />,
              title: "Cartão de crédito",
              subtitle: isLoadingCard
                ? "Carregando cartão salvo..."
                : savedCard
                  ? `${savedCard.brand} •••• ${savedCard.lastFour} · Validade ${savedCard.expiry}`
                  : "Toque para adicionar um cartão",
            },
            {
              id: "cash" as const,
              icon: <Banknote size={20} />,
              title: "Dinheiro na entrega",
              subtitle: "Pague ao receber o pedido",
            },
          ].map((method, index) => (
            <RadioCard
              key={method.id}
              index={index + 2}
              selected={payment === method.id}
              onPress={() => {
                if (method.id === "card" && !savedCard) {
                  router.push("/link-card");
                  return;
                }
                setErrorMessage("");
                setPayment(method.id);
              }}
              selectedColor="#E4412A"
              containerClassName="w-full"
              backgroundClassName="bg-white dark:bg-white"
              className={`rounded-[20px] border px-4 py-4 ${payment === method.id ? "border-primary" : "border-gray-300"}`}
            >
              <View className="flex-row items-center gap-3">
                <View className="h-14 w-14 items-center justify-center rounded-[14px] bg-[#F3F2F0]">
                  {method.icon}
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-[15px] font-inter-bold">
                      {method.title}
                    </Text>
                    {method.id === "express" ? (
                      <Text className="rounded-full bg-yellow-100 px-2 py-1 text-[10px] font-bold text-black">
                        Rápido
                      </Text>
                    ) : null}
                  </View>
                  {method.id === "card" && isLoadingCard ? (
                    <Skeleton className="mt-2 h-3 w-44" />
                  ) : (
                    <Text className="text-xs text-black/55">
                      {method.subtitle}
                    </Text>
                  )}
                </View>
              </View>
            </RadioCard>
          ))}
        </View>
        <AnimatedBox animation="slide-up" duration={350} delay={300}>
          <CardContent className="mx-5 mt-5 gap-3 rounded-[22px] border-0 bg-gray-100 p-[18px] dark:bg-gray-100">
            <View className="flex-row justify-between">
              <Text className="text-sm text-black/55">{cart.length} itens</Text>
              <Text className="text-sm">{formatCurrency(subtotal)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-black/55">Entrega</Text>
              <Text className="text-sm">{formatCurrency(fee)}</Text>
            </View>
            {coupon ? (
              <View className="flex-row justify-between">
                <Text className="text-sm font-inter-bold text-[#E4412A]">
                  Cupom BRASA15
                </Text>
                <Text className="text-sm font-inter-bold text-[#E4412A]">
                  − {formatCurrency(couponDiscount)}
                </Text>
              </View>
            ) : null}
            {pointsDiscountApplied > 0 ? (
              <View className="flex-row justify-between">
                <Text className="text-sm font-inter-bold text-[#E4412A]">
                  Desconto de Brasas
                </Text>
                <Text className="text-sm font-inter-bold text-[#E4412A]">
                  − {formatCurrency(pointsDiscountApplied)}
                </Text>
              </View>
            ) : null}
            <View className="flex-row justify-between border-t border-dashed border-black/15 pt-3">
              <Text className="text-lg font-inter-bold">Total</Text>
              <Text className="text-lg font-inter-bold">
                {formatCurrency(total)}
              </Text>
            </View>
          </CardContent>
        </AnimatedBox>
      </ScrollView>
      <View className="bg-white px-5 pb-8 pt-3">
        {errorMessage ? (
          <Text className="mb-3 text-center text-sm text-red-600">
            {errorMessage}
          </Text>
        ) : null}
        <SlideToConfirm onComplete={handleConfirmOrder} />
      </View>
      <FeedbackModal
        visible={feedbackVisible}
        status="success"
        title="Pedido recebido!"
        message="Seu pedido foi recebido e está aguardando confirmação do restaurante."
        actionLabel="Ver pedido"
        showCloseButton={false}
        onClose={() => setFeedbackVisible(false)}
        onPress={() => {
          setFeedbackVisible(false);
          router.push("/(tabs)/order");
        }}
      />
    </View>
  );
}
