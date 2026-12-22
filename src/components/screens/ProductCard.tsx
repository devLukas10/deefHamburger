import { Heart, Star } from "lucide-react-native";
import { Image, ImageSource } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { ConfettiBurst } from "@/components/Animated/ConfettiBurst";
import { AddToCartButton } from "@/components/Button/AddToCartButton";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import type { Product } from "@/models/product";
import { formatCurrency } from "@/helper/currency";

type Props = {
  product: Product;
  favorite: boolean;
  onOpen: () => void;
  onFavorite: () => void;
  onAdd: () => void;
  compact?: boolean;
  imageHeight?: number;
};

export function ProductCard({
  product,
  favorite,
  onOpen,
  onFavorite,
  onAdd,
  compact,
  imageHeight,
}: Props) {
  const [showFavoriteBurst, setShowFavoriteBurst] = useState(false);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const favoriteBurstTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(
    () => () => {
      if (favoriteBurstTimeout.current) {
        clearTimeout(favoriteBurstTimeout.current);
      }
    },
    [],
  );

  const handleFavorite = () => {
    if (!favorite) {
      setShowFavoriteBurst(true);
      if (favoriteBurstTimeout.current) {
        clearTimeout(favoriteBurstTimeout.current);
      }
      favoriteBurstTimeout.current = setTimeout(
        () => setShowFavoriteBurst(false),
        700,
      );
    }

    onFavorite();
  };

  return (
    <AnimatedBox
      animation="slide-up"
      duration={350}
      delay={80}
      className={`relative rounded-[24px] border border-[#E8E4DE] bg-white ${
        compact ? "w-full" : "w-[200px]"
      }`}
    >
      {product.oldPrice ? (
        <View className="absolute left-2 top-2 z-10 rounded-full bg-[#E4412A] px-2 py-1">
          <Text className="text-[11px] font-inter-bold text-white">
            -{Math.round((1 - product.price / product.oldPrice) * 100)}%
          </Text>
        </View>
      ) : null}
      <TouchableOpacity onPress={onOpen} accessibilityRole="button">
        <View
          className="relative w-full overflow-hidden"
          style={{ height: imageHeight ?? (compact ? 110 : 136) }}
        >
          {!isImageLoaded ? (
            <Skeleton className="absolute inset-0 rounded-none" />
          ) : null}
          <Image
            source={product.image as ImageSource}
            style={{
              width: "100%",
              height: "100%",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
            }}
            contentFit="cover"
            onLoad={() => setIsImageLoaded(true)}
            onError={() => setIsImageLoaded(true)}
          />
        </View>
        <View className="px-[14px] pt-3">
          <Text
            numberOfLines={1}
            className="text-[15px] font-inter-bold text-[#141414]"
          >
            {product.name}
          </Text>
          <View className="mt-1 flex-row items-center gap-2">
            <View className="flex-row items-center gap-1">
              <Star size={13} fill="#FFC531" color="#FFC531" />
              <Text className="text-xs font-inter-bold text-[#141414]">
                {product.rating}
              </Text>
            </View>
            <Text className="text-xs text-black/55">{product.time} min</Text>
          </View>
        </View>
      </TouchableOpacity>
      <View className="flex-row items-center gap-2 px-[14px] pb-3 pt-2">
        <View className="flex-1 flex-row flex-wrap items-baseline gap-x-2">
          <Text className="text-base font-inter-bold text-[#141414]">
            {formatCurrency(product.price)}
          </Text>
          {product.oldPrice ? (
            <Text
              className="text-xs text-black/45"
              style={{ textDecorationLine: "line-through" }}
            >
              {formatCurrency(product.oldPrice)}
            </Text>
          ) : null}
        </View>
        <AddToCartButton
          productName={product.name}
          onAdd={onAdd}
          size="small"
        />
      </View>
      <View className="absolute right-2 top-2 h-8 w-8">
        {showFavoriteBurst ? (
          <View pointerEvents="none" className="absolute inset-0">
            <ConfettiBurst buttonSize={32} />
          </View>
        ) : null}
        <TouchableOpacity
          onPress={handleFavorite}
          className="h-8 w-8 items-center justify-center rounded-full bg-white"
          accessibilityRole="button"
        >
          <Heart
            size={16}
            fill={favorite ? "#E4412A" : "transparent"}
            color={favorite ? "#E4412A" : "#141414"}
          />
        </TouchableOpacity>
      </View>
    </AnimatedBox>
  );
}
