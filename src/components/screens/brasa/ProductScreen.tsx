import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { ConfettiBurst } from "@/components/Animated/ConfettiBurst";
import BackButton from "@/components/Button/BackButton";
import { Button } from "@/components/Button/Button";
import { InputGroup } from "@/components/Input/Input";
import { ProductCard } from "@/components/screens/ProductCard";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { formatCurrency } from "@/helper/currency";
import { useBrasaStore } from "@/store/brasaStore";
import {
  getProductCategoryLabel,
  PRODUCT_BY_ID,
  PRODUCTS,
} from "@/stores/constants";
import { Image, ImageSource } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import {
  Bike,
  Clock3,
  Heart,
  Minus,
  Plus,
  Star,
  UtensilsCrossed,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function BrasaProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = PRODUCT_BY_ID[id];
  const [loadedHeroId, setLoadedHeroId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(1);
  const [showFavoriteBurst, setShowFavoriteBurst] = useState(false);
  const [showAddBurst, setShowAddBurst] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const { favorites, toggleFavorite, addToCart } = useBrasaStore();
  const favoriteBurstTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const addBurstTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (favoriteBurstTimeout.current) {
        clearTimeout(favoriteBurstTimeout.current);
      }
      if (addBurstTimeout.current) {
        clearTimeout(addBurstTimeout.current);
      }
    },
    [],
  );

  if (!product) return null;
  const sizes =
    product.category === "pizza"
      ? ["Broto", "Média", "Grande"]
      : ["Simples", "Duplo", "Triplo"];
  const prices = [-6, 0, 8];
  const recommendations = PRODUCTS.filter((item) => item.id !== product.id)
    .sort(
      (first, second) =>
        Number(second.category === product.category) -
        Number(first.category === product.category),
    )
    .slice(0, 6);
  const handleFavorite = () => {
    if (!favorites.includes(product.id)) {
      setShowFavoriteBurst(true);
      if (favoriteBurstTimeout.current) {
        clearTimeout(favoriteBurstTimeout.current);
      }
      favoriteBurstTimeout.current = setTimeout(
        () => setShowFavoriteBurst(false),
        700,
      );
    }

    toggleFavorite(product.id);
  };
  const handleAddToCart = () => {
    if (isAdding) return;

    setIsAdding(true);
    setShowAddBurst(true);
    for (let i = 0; i < quantity; i++) addToCart(product.id);
    addBurstTimeout.current = setTimeout(() => {
      setShowAddBurst(false);
      setIsAdding(false);
    }, 700);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <AnimatedBox animation="fade" duration={450} delay={300}>
          <View className="relative h-[360px] overflow-hidden bg-[#E4412A]">
            {loadedHeroId !== product.id ? (
              <Skeleton className="absolute inset-0 rounded-none" />
            ) : null}
            <Image
              source={
                (product.hero as ImageSource) || (product.image as ImageSource)
              }
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              onLoad={() => setLoadedHeroId(product.id)}
              onError={() => setLoadedHeroId(product.id)}
            />
          </View>
        </AnimatedBox>
        <View>
          <View className="-mt-8 rounded-t-[32px] bg-white px-5 pt-6">
            <View className="flex-row items-center justify-between gap-2">
              <View className="rounded-full bg-[#F3F2F0] px-3 py-2">
                <Text className="text-xs font-inter-bold">
                  Brasa · Pinheiros
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Star size={14} fill="#FFC531" color="#FFC531" />
                <Text className="text-xs font-inter-bold">
                  {product.rating}
                </Text>
              </View>
            </View>
            <AnimatedBox animation="slide-up" delay={500} className="mt-3">
              <Text className="mt-5 font-righteous text-[38px] leading-[42px]">
                {product.name}
              </Text>
              <Text className="mt-3 text-sm leading-6 text-black/55">
                {product.description}
              </Text>
            </AnimatedBox>
            <AnimatedBox animation="slide-left" className="mt-5 flex-row gap-2">
              {[
                {
                  label: "Entrega",
                  value: `${product.time} min`,
                  icon: <Clock3 size={14} color="#E4412A" />,
                },
                {
                  label: "Categoria",
                  value: getProductCategoryLabel(product.category),
                  icon: <UtensilsCrossed size={14} color="#E4412A" />,
                },
                {
                  label: "Frete",
                  value: formatCurrency(4.99),
                  icon: <Bike size={14} color="#E4412A" />,
                },
              ].map((fact) => (
                <View
                  key={fact.label}
                  className="flex-1 rounded-2xl bg-[#F3F2F0] p-3"
                >
                  <View className="flex-row items-center gap-1">
                    {fact.icon}
                    <Text className="text-[11px] text-black/55">
                      {fact.label}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    className="mt-1 text-sm font-inter-bold"
                  >
                    {fact.value}
                  </Text>
                </View>
              ))}
            </AnimatedBox>

            <View className="mt-7 flex-row items-center justify-between">
              <Text className="text-base font-inter-bold">
                Escolha o tamanho
              </Text>
              <Text className="rounded-full bg-[#141414] px-2 py-1 text-[11px] font-inter-bold text-white">
                Obrigatório
              </Text>
            </View>
            <AnimatedBox
              animation="slide-right"
              className="mt-4 flex-row mb-6 gap-2"
            >
              {sizes.map((label, index) => (
                <Pressable
                  key={label}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: size === index }}
                  onPress={() => setSize(index)}
                  className={`min-h-0 flex-1 items-center justify-center rounded-[18px] border bg-white px-2 py-3 ${size === index ? "border-primary" : "border-gray-300"}`}
                  accessibilityLabel={`${label}, ${formatCurrency(product.price + prices[index])}`}
                >
                  <Text
                    className={`text-center text-sm font-inter-bold ${size === index ? "text-[#E4412A]" : "text-[#141414]"}`}
                  >
                    {label}
                  </Text>
                  <Text className="mt-1 text-center text-xs text-black/55">
                    {formatCurrency(product.price + prices[index])}
                  </Text>
                </Pressable>
              ))}
            </AnimatedBox>
            <InputGroup.Input
              label="Alguma observação?"
              multiline
              className="mt-4 h-[84px] items-start rounded-[18px] border-0 bg-[#F3F2F0] px-3"
              inputStyle="w-full h-full px-1 py-2"
              placeholder="Ex.: sem cebola, ponto da carne..."
            />
            <View className="mx-[-20px] mt-8">
              <Text className="mx-5 mb-4 text-lg font-inter-bold">
                Talvez goste
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
              >
                {recommendations.map((recommendedProduct) => (
                  <ProductCard
                    key={recommendedProduct.id}
                    product={recommendedProduct}
                    favorite={favorites.includes(recommendedProduct.id)}
                    onOpen={() =>
                      router.push({
                        pathname: "/product/[id]",
                        params: { id: recommendedProduct.id },
                      })
                    }
                    onFavorite={() => toggleFavorite(recommendedProduct.id)}
                    onAdd={() => addToCart(recommendedProduct.id)}
                  />
                ))}
              </ScrollView>
            </View>
            <View className="h-32" />
          </View>
        </View>
      </ScrollView>
      <View className="absolute left-5 right-5 top-14 z-10 flex-row justify-between">
        <BackButton
          isGlass={false}
          iconColor="#000000"
          className="border-0 bg-white dark:border-0 dark:bg-white"
        />
        <View className="relative h-11 w-11">
          {showFavoriteBurst ? (
            <View pointerEvents="none" className="absolute inset-0 z-10">
              <ConfettiBurst buttonSize={44} />
            </View>
          ) : null}
          <TouchableOpacity
            onPress={handleFavorite}
            className="h-11 w-11 items-center justify-center rounded-full bg-white"
            accessibilityRole="button"
          >
            <Heart
              size={20}
              fill={favorites.includes(product.id) ? "#E4412A" : "transparent"}
              color="#E4412A"
            />
          </TouchableOpacity>
        </View>
      </View>
      <AnimatedBox
        animation="slide-up"
        duration={350}
        delay={180}
        className="absolute bottom-0 left-0 right-0"
      >
        <View className="flex-row items-center gap-3 border-t border-t-gray-100 bg-white px-5 pb-8 pt-3">
          <View className="flex-row items-center rounded-full bg-[#F3F2F0] p-1">
            <TouchableOpacity
              onPress={() => setQuantity((value) => Math.max(1, value - 1))}
              className="h-9 w-9 items-center justify-center"
            >
              <Minus size={16} />
            </TouchableOpacity>
            <Text className="w-7 text-center text-sm font-inter-bold">
              {quantity}
            </Text>
            <TouchableOpacity
              onPress={() => setQuantity((value) => Math.min(20, value + 1))}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#E4412A]"
            >
              <Plus size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          <View
            className="relative min-w-0 flex-1"
            style={{
              shadowColor: "#E4412A",
              shadowOffset: { width: 0, height: 5 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Button
              onPress={handleAddToCart}
              disabled={isAdding}
              className="my-0 h-14 w-full rounded-full bg-[#E4412A] shadow-none"
            >
              <View className="flex-row items-center justify-center gap-2">
                <Text className="text-base font-inter-bold text-white">
                  Adicionar
                </Text>
                <Text className="text-base font-inter-bold text-white">
                  {formatCurrency((product.price + prices[size]) * quantity)}
                </Text>
              </View>
            </Button>
            {showAddBurst ? (
              <View
                pointerEvents="none"
                className="absolute inset-0 z-10 items-center justify-center"
              >
                <View className="h-14 w-14">
                  <ConfettiBurst buttonSize={56} />
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </AnimatedBox>
    </KeyboardAvoidingView>
  );
}
