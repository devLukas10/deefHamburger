import type { ImageSourcePropType } from "react-native";

export type ProductCategory = "burger" | "pizza" | "porcoes" | "bebidas" | "doces";

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  oldPrice?: number;
  image: ImageSourcePropType;
  hero?: ImageSourcePropType;
  rating: number;
  reviews: string;
  time: string;
  kcal: number;
  description: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
};
