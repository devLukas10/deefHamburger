import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import {
  PRODUCT_CATEGORY_FILTERS,
  type ProductCategoryFilter,
} from "@/stores/constants";

type Props = {
  selectedCategory: ProductCategoryFilter;
  onSelect: (category: ProductCategoryFilter) => void;
};

export function HomeCategoryList({ selectedCategory, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="mt-12"
      contentContainerStyle={{ gap: 14, paddingHorizontal: 20 }}
    >
      {PRODUCT_CATEGORY_FILTERS.map((category) => (
        <TouchableOpacity
          key={category.id}
          onPress={() => onSelect(category.id)}
          className="items-center gap-2"
        >
          <View
            className={`h-16 w-16 overflow-hidden rounded-[22px] border-2 ${
              selectedCategory === category.id
                ? "border-[#E4412A]"
                : "border-[#E8E4DE]"
            } bg-[#F3F2F0]`}
          >
            <CategoryImage source={category.image} />
          </View>
          <Text
            className={`text-xs font-inter-bold ${
              selectedCategory === category.id
                ? "text-[#E4412A]"
                : "text-[#141414]"
            }`}
          >
            {category.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

function CategoryImage({ source }: { source: number }) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <View className="relative h-full w-full">
      {!isLoaded ? <Skeleton className="absolute inset-0 rounded-none" /> : null}
      <Image
        source={source}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        onLoad={() => setIsLoaded(true)}
        onError={() => setIsLoaded(true)}
      />
    </View>
  );
}
