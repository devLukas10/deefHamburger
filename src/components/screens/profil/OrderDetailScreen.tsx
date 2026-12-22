import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import BackButton from "@/components/Button/BackButton";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { formatCurrency } from "@/helper/currency";
import { getOrderStatusLabel } from "@/helper/orderStatus";
import { getCustomerOrder, getOrderSubtotal } from "@/services/orderService";
import type { OrderRecord } from "@/models/order";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  Bike,
  Check,
  CreditCard,
  MapPin,
  ReceiptText,
  Star,
  Store,
  UtensilsCrossed,
} from "lucide-react-native";
import { Image } from "expo-image";
import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";

function InvoiceRow({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between gap-4 py-1.5">
      <Text
        className={`text-sm ${emphasized ? "font-inter-bold text-black" : "text-black/55"}`}
      >
        {label}
      </Text>
      <Text
        className={`text-sm ${emphasized ? "font-inter-bold text-black" : "text-black/70"}`}
      >
        {value}
      </Text>
    </View>
  );
}

export default function OrderDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoading(true);
      setErrorMessage("");
      if (!id) {
        setOrder(null);
        setIsLoading(false);
        return () => {
          active = false;
        };
      }
      getCustomerOrder(id)
        .then((customerOrder) => {
          if (active) setOrder(customerOrder);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar o pedido.",
            );
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
      return () => {
        active = false;
      };
    }, [id]),
  );

  return (
    <View className="flex-1 bg-[#F5F4F1]">
      <View className="flex-row items-center gap-3 bg-white px-5 pb-3 pt-14">
        <BackButton
          isGlass={false}
          iconColor="#000000"
          className="border-0 bg-gray-100 dark:border-0 dark:bg-gray-100"
        />
        <Text className="font-righteous text-[28px]">Comprovante do pedido</Text>
      </View>

      {order ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: 14, padding: 20, paddingBottom: 36 }}
        >
          <AnimatedBox animation="slide-up" duration={350} delay={0}>
            <View className="rounded-[24px] bg-white p-5">
              <View className="mb-5 flex-row items-center gap-3">
                <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#E4412A]/10">
                  <Store size={23} color="#E4412A" />
                </View>
                <View className="flex-1">
                  <Text className="font-inter-bold text-base text-black">
                    Brasa · Pinheiros
                  </Text>
                  <Text className="mt-1 text-xs uppercase tracking-[1.5px] text-black/45">
                    Comprovante digital
                  </Text>
                </View>
                <View
                  className={`h-9 w-9 items-center justify-center rounded-full ${
                    order.status === "delivered" ? "bg-green-50" : "bg-orange-50"
                  }`}
                >
                    <Check
                      size={18}
                      color={order.status === "delivered" ? "#15803D" : "#E4412A"}
                      strokeWidth={3}
                    />
                </View>
              </View>

              <View className="mb-4 border-t border-dashed border-gray-200" />
              <View className="mb-4 flex-row items-start justify-between gap-4">
                <View>
                  <Text className="text-xs text-black/45">Pedido</Text>
                  <Text className="mt-1 font-inter-bold text-black">
                    #{order.id}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs text-black/45">Realizado em</Text>
                  <Text className="mt-1 text-right text-sm font-inter-bold text-black">
                    {order.date} · {order.time}
                  </Text>
                </View>
              </View>
              <View
                className={`self-start flex-row items-center gap-1.5 rounded-full px-3 py-1.5 ${
                  order.status === "delivered"
                    ? "bg-green-50"
                    : order.status === "rejected"
                      ? "bg-red-50"
                      : "bg-orange-50"
                }`}
              >
                <Check size={13} color="#15803D" strokeWidth={3} />
                <Text
                  className={`text-xs font-inter-bold ${
                    order.status === "delivered"
                      ? "text-green-700"
                      : order.status === "rejected"
                        ? "text-red-700"
                        : "text-orange-700"
                  }`}
                >
                  {getOrderStatusLabel(order.status)}
                </Text>
              </View>

              <View className="my-5 border-t border-dashed border-gray-200" />
              <View className="mb-2 flex-row items-center gap-2">
                <UtensilsCrossed size={16} color="#E4412A" />
                <Text className="text-sm font-inter-bold text-black">
                  Itens do pedido
                </Text>
              </View>
              {order.items.map((item, index) => (
                <View
                  key={item.productId}
                  className="flex-row items-start justify-between gap-4 py-2"
                >
                  <View className="flex-1 flex-row gap-2">
                    <Text className="w-7 text-sm font-inter-bold text-[#E4412A]">
                      {item.quantity}×
                    </Text>
                    <Text className="flex-1 text-sm leading-5 text-black">
                      {item.name}
                    </Text>
                  </View>
                  <Text className="text-sm text-black">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </Text>
                </View>
              ))}

              <View className="my-3 border-t border-gray-100" />
              <InvoiceRow
                label="Subtotal dos itens"
                value={formatCurrency(getOrderSubtotal(order))}
              />
              <InvoiceRow
                label={`Frete · ${order.deliveryMethod.toLowerCase()}`}
                value={formatCurrency(order.deliveryFee)}
              />
              <InvoiceRow
                label="Desconto"
                value={`− ${formatCurrency(order.discount)}`}
              />
              <View className="my-3 border-t border-gray-100" />
              <InvoiceRow
                label="Total pago"
                value={formatCurrency(order.total)}
                emphasized
              />
            </View>
          </AnimatedBox>

          <AnimatedBox animation="slide-up" duration={350} delay={80}>
            <View className="rounded-[24px] bg-white p-5">
              <View className="mb-4 flex-row items-center gap-2">
                <MapPin size={18} color="#E4412A" />
                <Text className="text-base font-inter-bold text-black">
                  Destino da entrega
                </Text>
              </View>
              <Text className="text-sm font-inter-bold text-black">
                {order.destination.label} · {order.destination.recipient}
              </Text>
              <Text className="mt-1 text-sm leading-5 text-black/60">
                {order.destination.address}
                {order.destination.complement
                  ? ` · ${order.destination.complement}`
                  : ""}
              </Text>
              <View className="mt-4 flex-row items-center gap-2 border-t border-gray-100 pt-4">
                <Bike size={17} color="#817B73" />
                <Text className="text-sm text-black/60">
                  {order.deliveryMethod}
                </Text>
              </View>
            </View>
          </AnimatedBox>

          <AnimatedBox animation="slide-up" duration={350} delay={150}>
            <View className="rounded-[24px] bg-[#17191F] p-4">
              <View className="mb-3 flex-row items-center gap-2">
                <Bike size={17} color="#FFC531" />
                <Text className="text-sm font-inter-bold text-white">
                  Entregador
                </Text>
              </View>
              <View className="flex-row items-center gap-3">
                <Image
                  source={require("../../../../assets/img/courier.png")}
                  style={{ width: 52, height: 52, borderRadius: 16 }}
                  contentFit="cover"
                  accessibilityLabel={`Foto de ${order.courier.name}`}
                />
                <View className="flex-1">
                  <Text className="text-[15px] font-inter-bold text-white">
                    {order.courier.name}
                  </Text>
                  <View className="mt-1 flex-row items-center gap-1">
                    <Star size={12} fill="#FFC531" color="#FFC531" />
                    <Text className="text-xs text-white/70">
                      {order.courier.rating.toFixed(1)} · {order.courier.vehicle}
                    </Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className="text-[10px] uppercase text-white/50">
                    {order.courier.deliveredAt ? "Entregue às" : "Status"}
                  </Text>
                  <Text className="mt-1 text-sm font-inter-bold text-white">
                    {order.courier.deliveredAt || getOrderStatusLabel(order.status)}
                  </Text>
                </View>
              </View>
            </View>
          </AnimatedBox>

          <AnimatedBox animation="slide-up" duration={350} delay={220}>
            <View className="rounded-[24px] bg-white p-5">
              <View className="flex-row items-center gap-2">
                <CreditCard size={18} color="#E4412A" />
                <Text className="text-base font-inter-bold text-black">
                  Forma de pagamento
                </Text>
              </View>
              <Text className="mt-3 text-sm text-black/65">
                {order.paymentMethod}
              </Text>
            </View>
          </AnimatedBox>

          <View className="items-center py-2">
            <ReceiptText size={16} color="#817B73" />
            <Text className="mt-2 text-center text-xs text-black/45">
              Comprovante do pedido #{order.id} · Brasa
            </Text>
          </View>
        </ScrollView>
      ) : (
        <View className="flex-1 items-center justify-center px-8">
          {isLoading ? (
            <View className="w-full gap-4">
              <Skeleton className="h-48 w-full rounded-[24px]" />
              <Skeleton className="h-28 w-full rounded-[24px]" />
              <Skeleton className="h-24 w-full rounded-[24px]" />
            </View>
          ) : (
            <Text className="text-center text-base text-black/55">
              {errorMessage || "Não encontramos os detalhes deste pedido."}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
