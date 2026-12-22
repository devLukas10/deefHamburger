import { Image, ImageSource } from "expo-image";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { AddToCartButton } from "@/components/Button/AddToCartButton";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import type { Product } from "@/models/product";
import { formatCurrency } from "@/helper/currency";

type Props = {
  product: Product;
  onOpen: () => void;
  onAddToCart: () => void;
};

export function HomeRecommendationRow({
  product,
  onOpen,
  onAddToCart,
}: Props) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <View className="flex-row items-end gap-3 rounded-[22px] border border-[#E8E4DE] bg-white p-3">
      <TouchableOpacity
        onPress={onOpen}
        className="flex-1 flex-row items-center gap-3"
        accessibilityRole="button"
      >
        <View className="relative h-[84px] w-[84px] overflow-hidden rounded-2xl">
          {!isImageLoaded ? (
            <Skeleton className="absolute inset-0 rounded-none" />
          ) : null}
          <Image
            source={product.image as ImageSource}
            style={{ width: "100%", height: "100%", borderRadius: 16 }}
            contentFit="cover"
            onLoad={() => setIsImageLoaded(true)}
            onError={() => setIsImageLoaded(true)}
          />
        </View>
        <View className="flex-1">
          <Text
            className="text-[15px] font-inter-bold"
            numberOfLines={1}
          >
            {product.name}
          </Text>
          <Text
            className="mt-1 text-xs leading-5 text-black/55"
            numberOfLines={2}
          >
            {product.description}
          </Text>
          <Text className="mt-1 text-sm font-inter-bold">
            {formatCurrency(product.price)}
          </Text>
        </View>
      </TouchableOpacity>
      <AddToCartButton
        productName={product.name}
        onAdd={onAddToCart}
        size="large"
      />
    </View>
  );
}
