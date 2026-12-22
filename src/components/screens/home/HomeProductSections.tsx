import { ProductCard } from "@/components/screens/ProductCard";
import { Text, TouchableOpacity, View, ScrollView } from "react-native";
import type { Product } from "@/models/product";
import { HomeRecommendationRow } from "./HomeRecommendationRow";

type Props = {
  featuredProducts: Product[];
  recommendedProducts: Product[];
  favoriteProductIds: string[];
  onShowAll: () => void;
  onOpenProduct: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (id: string) => void;
};

export function HomeProductSections({
  featuredProducts,
  recommendedProducts,
  favoriteProductIds,
  onShowAll,
  onOpenProduct,
  onToggleFavorite,
  onAddToCart,
}: Props) {
  return (
    <>
      <View className="mt-6 flex-row items-baseline justify-between px-5">
        <Text className="font-righteous text-[22px] text-[#141414]">
          Mais pedidos
        </Text>
        <TouchableOpacity onPress={onShowAll} accessibilityRole="button">
          <Text className="text-[13px] font-inter-bold text-[#E4412A]">
            Ver tudo
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-3"
        contentContainerStyle={{ gap: 14, paddingHorizontal: 20, paddingBottom: 10 }}
      >
        {featuredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            favorite={favoriteProductIds.includes(product.id)}
            onOpen={() => onOpenProduct(product.id)}
            onFavorite={() => onToggleFavorite(product.id)}
            onAdd={() => onAddToCart(product.id)}
          />
        ))}
      </ScrollView>

      <View className="mt-6 flex-row items-baseline justify-between px-5">
        <Text className="font-righteous text-[22px] text-[#141414]">
          Para você
        </Text>
        <Text className="text-[13px] text-black/55">
          {recommendedProducts.length} itens
        </Text>
      </View>

      <View className="mt-3 gap-3 px-5">
        {recommendedProducts.map((product) => (
          <HomeRecommendationRow
            key={product.id}
            product={product}
            onOpen={() => onOpenProduct(product.id)}
            onAddToCart={() => onAddToCart(product.id)}
          />
        ))}
      </View>
    </>
  );
}
