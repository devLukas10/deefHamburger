import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { CartHeaderButton } from "@/components/Button/CartHeaderButton";
import { AppModal } from "@/components/Modal/AppModal";
import { getProductCategoryLabel, PRODUCTS } from "@/stores/constants";
import type { Product } from "@/models/product";
import { Search } from "lucide-react-native";
import { useMemo } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  View,
} from "react-native";
import { HomeRecommendationRow } from "./HomeRecommendationRow";

type Props = {
  isVisible: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onClose: () => void;
  onOpenProduct: (id: string) => void;
  onAddToCart: (id: string) => void;
  cartCount: number;
  onOpenCart: () => void;
};

export function HomeProductSearchModal({
  isVisible,
  query,
  onQueryChange,
  onClose,
  onOpenProduct,
  onAddToCart,
  cartCount,
  onOpenCart,
}: Props) {
  const matchingProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return PRODUCTS;

    return PRODUCTS.filter((product) =>
      `${product.name} ${product.description} ${getProductCategoryLabel(product.category)}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query]);

  if (!isVisible) return null;

  return (
    <AppModal
      show={isVisible}
      onClose={onClose}
      closeButtonSide="left"
      headerContent={
        <View className="h-12 min-w-0 flex-1 flex-row items-center gap-2 rounded-full bg-gray-100 px-3">
          <Search size={18} color="#817B73" />
          <TextInput
            autoFocus
            accessibilityLabel="Buscar produtos"
            placeholder="Nome ou descrição do produto"
            placeholderTextColor="#817B73"
            value={query}
            onChangeText={onQueryChange}
            className="min-w-0 flex-1 py-0 text-black"
          />
        </View>
      }
      actions={
        <CartHeaderButton cartCount={cartCount} onPress={onOpenCart} />
      }
      animationType="slide"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-white px-5 pt-24 dark:bg-white"
      >
        <FlatList<Product>
          showsVerticalScrollIndicator={false}
          className="mt-3"
          data={matchingProducts}
          keyExtractor={(product) => product.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 32 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListEmptyComponent={
            <Text className="mt-8 text-center text-sm text-black/55">
              Nenhum produto encontrado.
            </Text>
          }
          renderItem={({ item, index }) => (
            <AnimatedBox
              animation="slide-up"
              delay={Math.min(index * 45, 270)}
            >
              <HomeRecommendationRow
                product={item}
                onOpen={() => onOpenProduct(item.id)}
                onAddToCart={() => onAddToCart(item.id)}
              />
            </AnimatedBox>
          )}
        />
      </KeyboardAvoidingView>
    </AppModal>
  );
}
