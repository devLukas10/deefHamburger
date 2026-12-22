import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { getActiveCustomerOrder, updateOrderStatus } from "@/services/orderService";
import { recordOrderStatusNotification } from "@/services/orderSimulationService";
import { SIMULATED_MINUTE_MS } from "@/constants/orderSimulation";
import type { OrderRecord, OrderStatus } from "@/models/order";
import { useFocusEffect, router } from "expo-router";
import { ReceiptText, Star } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CourierCard } from "./components/CourierCard";
import { DeliveryAddressCard } from "./components/DeliveryAddressCard";
import { OrderArrivalSummary } from "./components/OrderArrivalSummary";
import { OrderItemsCard } from "./components/OrderItemsCard";
import { OrderMapSection } from "./components/OrderMapSection";
import { OrderRatingModal } from "./components/OrderRatingModal";
import { OrderStepsProgress } from "./components/OrderStepsProgress";
import {
  TRACKING_STAGES,
  TrackingTimelineSheet,
} from "./components/TrackingTimelineSheet";

const TOTAL_SIMULATION_MS =
  TRACKING_STAGES.reduce((total, stage) => total + stage.durationMinutes, 0) *
  SIMULATED_MINUTE_MS;

function getStatusForStage(stage: number): OrderStatus {
  if (stage === 0) return "pending";
  if (stage === 1) return "confirmed";
  if (stage === 2) return "preparing";
  if (stage <= 4) return "on_the_way";
  if (stage === 5) return "processing";
  return "delivered";
}

export default function OrdersScreen() {
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [trackingSheetVisible, setTrackingSheetVisible] = useState(false);
  const [ratingDismissed, setRatingDismissed] = useState(false);
  const [ratings, setRatings] = useState<{
    courier: number;
    app: number;
  } | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const previousOrderId = useRef<string | null>(null);
  const orderCreatedAt = order?.createdAt;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoading(true);
      setErrorMessage("");
      getActiveCustomerOrder()
        .then((activeOrder) => {
          if (!active) return;
          if (previousOrderId.current !== activeOrder?.id) {
            setRatings(null);
            setRatingDismissed(false);
            setDetailsVisible(false);
            previousOrderId.current = activeOrder?.id ?? null;
          }
          setOrder(activeOrder);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar o pedido ativo.",
            );
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  useEffect(() => {
    if (!orderCreatedAt) return;
    const startedAt = new Date(orderCreatedAt).getTime();
    const updateElapsed = () =>
      setElapsedMs(
        Math.min(TOTAL_SIMULATION_MS, Math.max(0, Date.now() - startedAt)),
      );
    updateElapsed();
    const timer = setInterval(updateElapsed, 250);
    return () => clearInterval(timer);
  }, [orderCreatedAt]);

  const activeStage = TRACKING_STAGES.findIndex((stage, index) => {
    const stageStart =
      TRACKING_STAGES.slice(0, index).reduce(
        (total, previousStage) => total + previousStage.durationMinutes,
        0,
      ) * SIMULATED_MINUTE_MS;
    const stageEnd = stageStart + stage.durationMinutes * SIMULATED_MINUTE_MS;
    return elapsedMs >= stageStart && elapsedMs < stageEnd;
  });
  const isRejected =
    order?.simulationOutcome === "rejected" &&
    elapsedMs >= SIMULATED_MINUTE_MS;
  const currentStage = isRejected
    ? 1
    : elapsedMs >= TOTAL_SIMULATION_MS
      ? TRACKING_STAGES.length - 1
      : Math.max(0, activeStage);
  const routeStartMs =
    (TRACKING_STAGES[0].durationMinutes +
      TRACKING_STAGES[1].durationMinutes +
      TRACKING_STAGES[2].durationMinutes) *
    SIMULATED_MINUTE_MS;
  const routeEndMs =
    (TRACKING_STAGES[0].durationMinutes +
      TRACKING_STAGES[1].durationMinutes +
      TRACKING_STAGES[2].durationMinutes +
      TRACKING_STAGES[3].durationMinutes +
      TRACKING_STAGES[4].durationMinutes) *
    SIMULATED_MINUTE_MS;
  const routeProgress = Math.min(
    1,
    isRejected
      ? 0
      : Math.max(0, (elapsedMs - routeStartMs) / (routeEndMs - routeStartMs)),
  );
  const isDelivered = !isRejected && currentStage === TRACKING_STAGES.length - 1;
  const currentStatus = isRejected
    ? "Pedido recusado"
    : TRACKING_STAGES[currentStage].title;
  const estimatedMinutes = isRejected
    ? 0
    : Math.max(
        0,
        Math.ceil((TOTAL_SIMULATION_MS - elapsedMs) / SIMULATED_MINUTE_MS),
      );
  const summaryStep =
    currentStage === 0
      ? 0
      : currentStage === 1
        ? 1
        : currentStage === 2
          ? 2
          : currentStage < 6
            ? 3
            : 4;

  useEffect(() => {
    if (!order) return;
    const nextStatus = isRejected
      ? "rejected"
      : getStatusForStage(currentStage);
    if (order.status === nextStatus) return;

    let active = true;
    updateOrderStatus(order.id, nextStatus)
      .then(() => {
        if (active) {
          recordOrderStatusNotification(order, nextStatus);
          setOrder((current) =>
            current?.id === order.id
              ? { ...current, status: nextStatus, updatedAt: new Date().toISOString() }
              : current,
          );
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Não foi possível atualizar o status do pedido.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [currentStage, isRejected, order]);


  if (!order) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-8">
        <AnimatedBox
          animation="slide-up"
          duration={400}
          delay={0}
          className="items-center"
        >
          <View className="h-20 w-20 items-center justify-center rounded-[28px] bg-[#E4412A]/10">
            <ReceiptText size={34} color="#E4412A" />
          </View>
          <Text className="mt-5 font-righteous text-[26px] text-black">
            Acompanhe seus pedidos
          </Text>
          <Text className="mt-2 text-center text-sm leading-5 text-black/55">
            {errorMessage ||
              "Quando fizer um pedido, o status e o acompanhamento da entrega aparecerão aqui."}
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)")}
            className="mt-6 rounded-full bg-[#E4412A] px-6 py-3"
            accessibilityRole="button"
          >
            <Text className="font-inter-bold text-white">Explorar cardápio</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push("/order-history")}
            className="mt-3 py-2"
            accessibilityRole="button"
          >
            <Text className="text-sm font-inter-bold text-[#E4412A]">
              Ver histórico de pedidos
            </Text>
          </TouchableOpacity>
        </AnimatedBox>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <OrderMapSection
        orderId={order.id}
        progress={routeProgress}
        movementDurationMs={routeEndMs - routeStartMs}
        isDelivered={isDelivered}
        isRejected={isRejected}
        currentStatus={currentStatus}
        onOpenTracking={() => setTrackingSheetVisible(true)}
      />

      <View className="-mt-6 flex-1 overflow-hidden rounded-t-[30px] bg-white">
        <View className="items-center pb-1 pt-3">
          <View className="h-1 w-10 rounded-full bg-black/10" />
        </View>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28 }}
          showsVerticalScrollIndicator={false}
        >
          {errorMessage ? (
            <Text className="mt-2 text-sm text-red-600">{errorMessage}</Text>
          ) : null}
          <AnimatedBox animation="slide-up" duration={350} delay={0}>
            <OrderArrivalSummary
              isDelivered={isDelivered}
              isRejected={isRejected}
              currentStage={currentStage}
              estimatedMinutes={estimatedMinutes}
              onOpenTracking={() => setTrackingSheetVisible(true)}
            />
          </AnimatedBox>

          <AnimatedBox animation="slide-up" duration={350} delay={70}>
            <OrderStepsProgress
              summaryStep={summaryStep}
              isDelivered={isDelivered}
              isRejected={isRejected}
            />
          </AnimatedBox>

          <AnimatedBox animation="slide-up" duration={350} delay={140}>
            {!isRejected ? <CourierCard courier={order.courier} /> : null}
          </AnimatedBox>

          <AnimatedBox animation="slide-up" duration={350} delay={210}>
            <DeliveryAddressCard
              address={[
                order.destination.label,
                order.destination.address,
                order.destination.complement,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          </AnimatedBox>

          <AnimatedBox animation="slide-up" duration={350} delay={280}>
            <OrderItemsCard
              items={order.items}
              expanded={detailsVisible}
              onToggle={() => setDetailsVisible((visible) => !visible)}
            />
          </AnimatedBox>

          <TouchableOpacity
            onPress={() => router.push("/order-history")}
            className="mt-4 items-center py-2"
            accessibilityRole="button"
          >
            <Text className="text-xs font-inter-bold text-[#E4412A]">
              Ver histórico de pedidos
            </Text>
          </TouchableOpacity>
          {isDelivered && !ratings ? (
            <TouchableOpacity
              onPress={() => setRatingDismissed(false)}
              className="mt-3 flex-row items-center justify-center gap-2 rounded-full bg-[#FFF5D6] py-3"
              accessibilityRole="button"
            >
              <Star size={16} color="#8C6500" />
              <Text className="text-sm font-inter-bold text-[#8C6500]">
                Avaliar entregador e app
              </Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </View>

      <TrackingTimelineSheet
        visible={trackingSheetVisible}
        activeStage={currentStage}
        isRejected={isRejected}
        courierName={order.courier.name}
        onClose={() => setTrackingSheetVisible(false)}
      />
      <OrderRatingModal
        visible={isDelivered && !ratingDismissed && !ratings}
        onSubmit={(courierRating, appRating) => {
          setRatings({ courier: courierRating, app: appRating });
          setRatingDismissed(true);
        }}
        onClose={() => setRatingDismissed(true)}
      />
    </View>
  );
}
