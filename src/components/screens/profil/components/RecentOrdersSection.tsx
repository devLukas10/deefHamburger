import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { router, useFocusEffect } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { getCustomerOrders } from "@/services/orderService";
import type { OrderRecord } from "@/models/order";
import { OrderHistoryCard } from "./OrderHistoryCard";

export function RecentOrdersSection() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setErrorMessage("");
      getCustomerOrders()
        .then((customerOrders) => {
          if (active) setOrders(customerOrders.slice(0, 2));
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar seus pedidos.",
            );
          }
        });
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <AnimatedBox
      animation="slide-up"
      duration={350}
      delay={100}
      className="mx-5 mt-6"
    >
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-lg font-inter-bold">Pedidos recentes</Text>
        <TouchableOpacity
          onPress={() => router.push("/order-history")}
          className="flex-row items-center"
          accessibilityRole="button"
          accessibilityLabel="Ver todos os pedidos"
        >
          <Text className="text-xs font-inter-bold text-[#E4412A]">
            Ver todos
          </Text>
          <ChevronRight size={15} color="#E4412A" />
        </TouchableOpacity>
      </View>
      <View className="gap-3">
        {errorMessage ? (
          <Text className="text-sm text-red-600">{errorMessage}</Text>
        ) : orders.length === 0 ? (
          <Text className="text-sm text-black/55">
            Nenhum pedido feito ainda.
          </Text>
        ) : (
          orders.map((order, index) => (
            <OrderHistoryCard key={order.id} order={order} index={index} />
          ))
        )}
      </View>
    </AnimatedBox>
  );
}
