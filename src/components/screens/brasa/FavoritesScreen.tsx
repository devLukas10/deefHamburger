import { ProductCard } from "@/components/screens/ProductCard";
import { useBrasaStore } from "@/store/brasaStore";
import { PRODUCTS } from "@/stores/constants";
import { router } from "expo-router";
import { Heart } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";

export default function BrasaFavoritesScreen() {
  const { favorites, toggleFavorite, addToCart } = useBrasaStore();
  const items = PRODUCTS.filter((product) => favorites.includes(product.id));
  return (
    <View className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 pb-3 pt-14">
        <Text className="flex-1 font-righteous text-[28px]">Favoritos</Text>
        <Text className="text-xs font-inter-bold text-black/55">
          {items.length} itens
        </Text>
      </View>
      {items.length ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 14,
            padding: 20,
            paddingBottom: 110,
          }}
        >
          {items.map((product) => (
            <View key={product.id} style={{ width: "47%" }}>
              <ProductCard
                compact
                product={product}
                favorite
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
          ))}
        </ScrollView>
      ) : (
        <View className="flex-1 items-center px-10 pt-20">
          <View className="h-20 w-20 items-center justify-center rounded-[28px] bg-[#E4412A]/10">
            <Heart size={36} color="#E4412A" />
          </View>
          <Text className="mt-4 font-righteous text-[26px]">Nada por aqui</Text>
          <Text className="mt-2 text-center text-sm leading-6 text-black/55">
            Toque no coração dos pratos que você ama para encontrá-los depois.
          </Text>
        </View>
      )}
    </View>
  );
}
