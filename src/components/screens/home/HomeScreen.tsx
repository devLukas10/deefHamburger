import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { PRODUCTS, type ProductCategoryFilter } from "@/stores/constants";
import { useBrasaStore } from "@/store/brasaStore";
import { HomeCategoryList } from "./HomeCategoryList";
import { HomeHeader } from "./HomeHeader";
import { HomePromoBanner } from "./HomePromoBanner";
import { HomeProductSections } from "./HomeProductSections";
import { HomeSearchFilter } from "./HomeSearchFilter";

export default function BrasaHomeScreen() {
  const [category, setCategory] = useState<ProductCategoryFilter>("all");
  const [query, setQuery] = useState("");
  const { cart, favorites, toggleFavorite, addToCart } = useBrasaStore();
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const filteredProducts = PRODUCTS.filter(
    (product) =>
      (category === "all" || product.category === category) &&
      product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const featuredProducts = filteredProducts.length ? filteredProducts : PRODUCTS;
  const openProduct = (id: string) =>
    router.push({ pathname: "/product/[id]", params: { id } });
  return (
    <View className="flex-1 bg-white">
      <ScrollView
        className="flex-1 bg-white"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        overScrollMode="never"
      >
        <View className="w-full gap-8 rounded-b-[32px] bg-[#141414] px-5 pt-14">
          <HomeHeader />
          <HomePromoBanner />
          <HomeSearchFilter
            query={query}
            onQueryChange={setQuery}
            onOpenProduct={openProduct}
            onAddToCart={addToCart}
            cartCount={cartCount}
            onOpenCart={() => router.push("/(tabs)/cart")}
          />
        </View>
        <View className="h-6" />
        <HomeCategoryList selectedCategory={category} onSelect={setCategory} />
        <View className="h-6" />
        <HomeProductSections
          featuredProducts={featuredProducts}
          recommendedProducts={filteredProducts}
          favoriteProductIds={favorites}
          onShowAll={() => router.push("/best-sellers")}
          onOpenProduct={openProduct}
          onToggleFavorite={toggleFavorite}
          onAddToCart={addToCart}
        />
      </ScrollView>
    </View>
  );
}
