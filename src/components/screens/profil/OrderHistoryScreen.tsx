import BackButton from "@/components/Button/BackButton";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { getCustomerOrders } from "@/services/orderService";
import type { OrderRecord } from "@/models/order";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { OrderHistoryCard } from "./components/OrderHistoryCard";

export default function OrderHistoryScreen() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoading(true);
      setErrorMessage("");
      getCustomerOrders()
        .then((customerOrders) => {
          if (active) setOrders(customerOrders);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar o histórico.",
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

  return (
    <View className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 pb-3 pt-14">
        <BackButton
          isGlass={false}
          iconColor="#000000"
          className="border-0 bg-gray-100 dark:border-0 dark:bg-gray-100"
        />
        <Text className="font-righteous text-[28px]">Histórico de pedidos</Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, padding: 20 }}
      >
        {isLoading ? (
          [0, 1, 2].map((item) => (
            <View
              key={item}
              className="flex-row items-center gap-3 rounded-[20px] border border-gray-100 bg-white p-4"
            >
              <Skeleton className="h-11 w-11 rounded-[14px]" />
              <View className="flex-1 gap-2">
                <View className="flex-row justify-between gap-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-16" />
                </View>
                <Skeleton className="h-3 w-4/5" />
                <View className="flex-row justify-between">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-4 w-14" />
                </View>
              </View>
            </View>
          ))
        ) : errorMessage ? (
          <Text className="text-center text-sm text-red-600">
            {errorMessage}
          </Text>
        ) : orders.length === 0 ? (
          <Text className="py-10 text-center text-sm text-black/55">
            Seus pedidos locais aparecerão aqui após a primeira compra.
          </Text>
        ) : orders.map((order, index) => (
          <OrderHistoryCard key={order.id} order={order} index={index} />
        ))}
      </ScrollView>
    </View>
  );
}
