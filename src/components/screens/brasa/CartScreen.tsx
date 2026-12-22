import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { CardContent } from "@/components/Cards/Card";
import { formatCurrency } from "@/helper/currency";
import { useBrasaStore } from "@/store/brasaStore";
import { PRODUCT_BY_ID } from "@/stores/constants";
import { Image, ImageSource } from "expo-image";
import { router } from "expo-router";
import {
  Heart,
  Minus,
  Plus,
  TicketPercent,
  Trash2,
} from "lucide-react-native";
import { SwipeActionCard } from "@/components/Cards/SwipeActionCard";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function BrasaCartScreen() {
  const {
    cart,
    addToCart,
    removeFromCart,
    removeItemFromCart,
    clearCart,
    coupon,
    toggleCoupon,
    favorites,
    toggleFavorite,
  } = useBrasaStore();
  const [couponCode, setCouponCode] = useState(coupon ? "BRASA15" : "");
  const [couponError, setCouponError] = useState("");
  const subtotal = cart.reduce(
    (sum, item) => sum + PRODUCT_BY_ID[item.productId].price * item.quantity,
    0,
  );
  const fee = cart.length ? 4.99 : 0;
  const discount = coupon ? subtotal * 0.15 : 0;
  const total = subtotal + fee - discount;
  const handleCouponChange = (value: string) => {
    setCouponCode(value);
    setCouponError("");
    if (coupon) toggleCoupon();
  };
  const handleCouponAction = () => {
    if (coupon) {
      toggleCoupon();
      setCouponCode("");
      setCouponError("");
      return;
    }

    if (couponCode.trim().toUpperCase() !== "BRASA15") {
      setCouponError(
        couponCode.trim() ? "Código de cupom inválido." : "Digite um código.",
      );
      return;
    }

    setCouponCode("BRASA15");
    setCouponError("");
    toggleCoupon();
  };

  return (
    <View className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View className="flex-row items-center justify-between px-5 pb-3 pt-14">
          <Text className="flex-1 font-righteous text-[28px]">Meu carrinho</Text>
          {cart.length ? (
            <TouchableOpacity onPress={clearCart}>
              <Text className="text-[13px] font-inter-bold text-[#E4412A]">
                Limpar
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
        {cart.length ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-4 px-5">
              {cart.map((item, index) => {
                const product = PRODUCT_BY_ID[item.productId];
                return (
                  <AnimatedBox
                    key={item.productId}
                    animation="slide-up"
                    duration={350}
                    delay={Math.min(index * 70, 280)}
                  >
                    <SwipeActionCard
                      mode="reveal"
                      actionWidth={104}
                      onComplete={() => removeItemFromCart(item.productId)}
                      className="rounded-[22px]"
                      rightActions={
                        <View className="flex-row items-center gap-2 pr-2">
                          <TouchableOpacity
                            onPress={() => toggleFavorite(product.id)}
                            className="h-10 w-10 items-center justify-center rounded-full bg-[#F3F2F0]"
                            accessibilityRole="button"
                            accessibilityLabel={
                              favorites.includes(product.id)
                                ? `Remover ${product.name} dos favoritos`
                                : `Adicionar ${product.name} aos favoritos`
                            }
                          >
                            <Heart
                              size={18}
                              color="#E4412A"
                              fill={
                                favorites.includes(product.id)
                                  ? "#E4412A"
                                  : "transparent"
                              }
                            />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => removeItemFromCart(item.productId)}
                            className="h-10 w-10 items-center justify-center rounded-full bg-[#E4412A]"
                            accessibilityRole="button"
                            accessibilityLabel={`Remover ${product.name} do carrinho`}
                          >
                            <Trash2 size={18} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      }
                    >
                      <View className="flex-row gap-3 rounded-[22px] border border-[#E8E4DE] bg-white p-2">
                        <Image
                          source={product.image as ImageSource}
                          style={{ width: 88, height: 88, borderRadius: 16 }}
                          contentFit="cover"
                        />
                        <View className="flex-1 py-1">
                          <View className="flex-row">
                            <Text
                              numberOfLines={1}
                              className="flex-1 text-[15px] font-inter-bold"
                            >
                              {product.name}
                            </Text>
                          </View>
                          <Text className="mt-1 text-xs text-black/55">
                            Tamanho padrão
                          </Text>
                          <View className="mt-auto flex-row items-center justify-between">
                            <Text className="text-sm font-inter-bold">
                              {formatCurrency(product.price * item.quantity)}
                            </Text>
                            <View className="flex-row items-center rounded-full bg-[#F3F2F0] p-1">
                              <TouchableOpacity
                                onPress={() => removeFromCart(item.productId)}
                                className="h-8 w-8 items-center justify-center"
                                accessibilityRole="button"
                                accessibilityLabel={`Diminuir quantidade de ${product.name}`}
                              >
                                <Minus size={14} />
                              </TouchableOpacity>
                              <Text className="w-6 text-center text-sm font-inter-bold">
                                {item.quantity}
                              </Text>
                              <TouchableOpacity
                                onPress={() => addToCart(item.productId)}
                                className="h-8 w-8 items-center justify-center rounded-full bg-[#E4412A]"
                                accessibilityRole="button"
                                accessibilityLabel={`Aumentar quantidade de ${product.name}`}
                              >
                                <Plus size={14} color="#fff" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        </View>
                      </View>
                    </SwipeActionCard>
                  </AnimatedBox>
                );
              })}
            </View>
            {coupon ? (
              <TouchableOpacity
                onPress={handleCouponAction}
                className="mx-5 mt-4 flex-row items-center gap-3 rounded-[18px] border-2 border-dashed border-[#E4412A] bg-[#E4412A]/5 p-4"
                accessibilityRole="button"
                accessibilityLabel="Remover cupom BRASA15"
              >
                <TicketPercent size={20} color="#E4412A" />
                <Text className="flex-1 text-sm font-inter-bold">
                  BRASA15 aplicado
                </Text>
                <Text className="text-[13px] text-[#E4412A]">Remover</Text>
              </TouchableOpacity>
            ) : (
              <>
                <View className="mx-5 mt-4 flex-row items-center gap-3 rounded-[18px] border border-[#E8E4DE] bg-white p-3">
                  <TicketPercent size={20} color="#E4412A" />
                  <TextInput
                    value={couponCode}
                    onChangeText={handleCouponChange}
                    placeholder="Código do cupom"
                    placeholderTextColor="#817B73"
                    autoCapitalize="characters"
                    autoCorrect={false}
                    accessibilityLabel="Código do cupom"
                    className="min-w-0 flex-1 py-2 text-sm text-black"
                  />
                  <TouchableOpacity
                    onPress={handleCouponAction}
                    className="rounded-full bg-[#E4412A] px-4 py-3"
                    accessibilityRole="button"
                    accessibilityLabel="Aplicar cupom"
                  >
                    <Text className="text-xs font-inter-bold text-white">
                      Aplicar
                    </Text>
                  </TouchableOpacity>
                </View>
                {couponError ? (
                  <Text className="mx-5 mt-2 text-xs text-[#E4412A]">
                    {couponError}
                  </Text>
                ) : null}
              </>
            )}
            <CardContent className="mx-5 mt-4 gap-3 rounded-[22px] border-0 bg-gray-50 p-[18px] dark:bg-gray-50">
              <View className="flex-row justify-between">
                <Text className="text-sm text-black/55">Subtotal</Text>
                <Text className="text-sm">{formatCurrency(subtotal)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-black/55">Taxa de entrega</Text>
                <Text className="text-sm">{formatCurrency(fee)}</Text>
              </View>
              {coupon ? (
                <View className="flex-row justify-between">
                  <Text className="text-sm font-inter-bold text-[#E4412A]">
                    Desconto (15%)
                  </Text>
                  <Text className="text-sm font-inter-bold text-[#E4412A]">
                    − {formatCurrency(discount)}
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
            <Button
              onPress={() => router.push("/checkout")}
              className="mx-5 mt-5 h-14 w-auto rounded-full bg-[#E4412A] shadow-none"
            >
              <Text className="text-base font-inter-bold text-white">
                Ir para pagamento
              </Text>
            </Button>
          </ScrollView>
        ) : (
          <View className="flex-1 items-center justify-center px-10">
            <AnimatedBox
              animation="slide-up"
              duration={400}
              delay={0}
              className="items-center"
            >
              <Text className="font-righteous text-[26px]">Carrinho vazio</Text>
              <Text className="mt-2 text-center text-sm text-black/55">
                Que tal um smash burger saindo da chapa agora?
              </Text>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)")}
                className="mt-6 h-14 justify-center rounded-full bg-[#E4412A] px-7"
              >
                <Text className="font-inter-bold text-white">Ver cardápio</Text>
              </TouchableOpacity>
            </AnimatedBox>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}
