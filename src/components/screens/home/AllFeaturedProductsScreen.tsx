import { router } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import BackButton from "@/components/Button/BackButton";
import { CartHeaderButton } from "@/components/Button/CartHeaderButton";
import { ProductCard } from "@/components/screens/ProductCard";
import {
  PRODUCT_CATEGORY_FILTERS,
  PRODUCTS,
  type ProductCategoryFilter,
} from "@/stores/constants";
import { useBrasaStore } from "@/store/brasaStore";

const GRID_GAP = 14;
const GRID_HORIZONTAL_PADDING = 16;
const MIN_CARD_WIDTH = 156;

export default function AllFeaturedProductsScreen() {
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategoryFilter>("all");
  const { cart, favorites, toggleFavorite, addToCart } = useBrasaStore();
  const { width: screenWidth } = useWindowDimensions();
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const products =
    selectedCategory === "all"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === selectedCategory);
  const availableWidth = screenWidth - GRID_HORIZONTAL_PADDING * 2;
  const columns = Math.max(
    1,
    Math.floor((availableWidth + GRID_GAP) / (MIN_CARD_WIDTH + GRID_GAP)),
  );
  const cardWidth =
    (availableWidth - GRID_GAP * (columns - 1)) / columns;

  return (
    <View className="flex-1 bg-white">
      <View className="px-5 pb-2 pt-14">
        <View className="flex-row items-center gap-3">
          <BackButton
            isGlass={false}
            className="border-0 bg-gray-100 dark:bg-gray-100"
            iconColor="#000000"
          />
          <View className="flex-1">
            <Text className="font-righteous text-[28px] text-[#141414]">
              Mais pedidos
            </Text>
            <Text className="mt-1 text-xs text-black/55">
              {products.length} {products.length === 1 ? "item" : "itens"}
            </Text>
          </View>
          <CartHeaderButton
            cartCount={cartCount}
            onPress={() => router.push("/(tabs)/cart")}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-4 flex-grow-0"
        contentContainerStyle={{
          gap: 8,
          paddingHorizontal: 20,
          paddingBottom: 8,
        }}
      >
        {PRODUCT_CATEGORY_FILTERS.map((category) => {
          const isSelected = selectedCategory === category.id;

          return (
            <TouchableOpacity
              key={category.id}
              onPress={() => setSelectedCategory(category.id)}
              className={`h-11 items-center justify-center rounded-full border px-4 ${
                isSelected
                  ? "border-[#E4412A] bg-[#E4412A]"
                  : "border-[#E8E4DE] bg-white"
              }`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                className={`text-xs font-inter-bold ${
                  isSelected ? "text-white" : "text-[#141414]"
                }`}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        className="mt-5 flex-1"
        contentContainerStyle={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: GRID_GAP,
          paddingHorizontal: GRID_HORIZONTAL_PADDING,
          paddingBottom: 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        {products.length ? (
          products.map((product) => (
            <View key={product.id} style={{ width: cardWidth }}>
              <ProductCard
                compact
                product={product}
                imageHeight={Math.min(
                  160,
                  Math.max(110, Math.round(cardWidth * 0.7)),
                )}
                favorite={favorites.includes(product.id)}
                onOpen={() =>
                  router.push({
                    pathname: "/product/[id]",
                    params: { id: product.id },
                  })
                }
                onFavorite={() => toggleFavorite(product.id)}
                onAdd={() => addToCart(product.id)}
              />
            </View>
          ))
        ) : (
          <Text className="mt-8 w-full text-center text-sm text-black/55">
            Não há produtos nesta categoria.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}
