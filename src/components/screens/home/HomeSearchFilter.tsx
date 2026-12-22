import { Search, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { HomeProductSearchModal } from "./HomeProductSearchModal";

const downwardShadow = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.16,
  shadowRadius: 6,
  elevation: 4,
};

type Props = {
  query: string;
  onQueryChange: (value: string) => void;
  onOpenProduct: (id: string) => void;
  onAddToCart: (id: string) => void;
  cartCount: number;
  onOpenCart: () => void;
};

export function HomeSearchFilter({
  query,
  onQueryChange,
  onOpenProduct,
  onAddToCart,
  cartCount,
  onOpenCart,
}: Props) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleOpenProduct = (id: string) => {
    setIsSearchOpen(false);
    onOpenProduct(id);
  };

  const handleOpenCart = () => {
    setIsSearchOpen(false);
    onOpenCart();
  };

  return (
    <>
      <View className="-mb-7 mt-5 w-full flex-row gap-3">
        <TouchableOpacity
          onPress={() => setIsSearchOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Buscar produtos"
          className="h-14 flex-1 flex-row items-center gap-3 rounded-full bg-white px-4"
          style={downwardShadow}
        >
          <Search size={20} color="#817B73" />
          <Text
            numberOfLines={1}
            className={query ? "flex-1 text-black" : "flex-1 text-[#817B73]"}
          >
            {query || "Buscar burgers, pizzas..."}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={downwardShadow}
          className="h-14 w-14 items-center justify-center rounded-full bg-[#E4412A]"
          accessibilityRole="button"
          accessibilityLabel="Filtros"
        >
          <SlidersHorizontal size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <HomeProductSearchModal
        isVisible={isSearchOpen}
        query={query}
        onQueryChange={onQueryChange}
        onClose={() => setIsSearchOpen(false)}
        onOpenProduct={handleOpenProduct}
        onAddToCart={onAddToCart}
        cartCount={cartCount}
        onOpenCart={handleOpenCart}
      />
    </>
  );
}
