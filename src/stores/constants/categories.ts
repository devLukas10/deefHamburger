import type { ProductCategory } from "@/models/product";

export type ProductCategoryFilter = "all" | ProductCategory;

export type ProductCategoryOption = {
  id: ProductCategory;
  label: string;
  image: number;
};

export type ProductCategoryFilterOption = {
  id: ProductCategoryFilter;
  label: string;
  image: number;
};

export const PRODUCT_CATEGORIES: readonly ProductCategoryOption[] = [
  {
    id: "burger",
    label: "Burgers",
    image: require("../../../assets/img/burger.png"),
  },
  {
    id: "pizza",
    label: "Pizzas",
    image: require("../../../assets/img/pizza.png"),
  },
  {
    id: "porcoes",
    label: "Porções",
    image: require("../../../assets/img/fries.png"),
  },
  {
    id: "bebidas",
    label: "Bebidas",
    image: require("../../../assets/img/shake.png"),
  },
  {
    id: "doces",
    label: "Doces",
    image: require("../../../assets/img/cake.png"),
  },
];

export const PRODUCT_CATEGORY_FILTERS: readonly ProductCategoryFilterOption[] =
  [
    {
      id: "all",
      label: "Todos",
      image: require("../../../assets/img/combo.png"),
    },
    ...PRODUCT_CATEGORIES,
  ];

export function getProductCategoryLabel(category: ProductCategory) {
  return PRODUCT_CATEGORIES.find((option) => option.id === category)?.label ??
    category;
}
