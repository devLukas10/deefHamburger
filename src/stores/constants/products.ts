import type { Product } from "@/models/product";

export const PRODUCTS: Product[] = [
  {
    id: "burger",
    name: "Brasa Smash Duplo",
    category: "burger",
    price: 34.9,
    oldPrice: 42.9,
    image: require("../../../assets/img/burger.png"),
    hero: require("../../../assets/img/hero-burger.png"),
    rating: 4.9,
    reviews: "2,1 mil",
    time: "20–25",
    kcal: 820,
    description:
      "Dois smash de 90g selados na chapa, cheddar inglês derretido, picles da casa, alface americana e maionese defumada no pão brioche.",
  },
  {
    id: "chicken",
    name: "Crispy Chicken",
    category: "burger",
    price: 29.9,
    image: require("../../../assets/img/chicken.png"),
    rating: 4.8,
    reviews: "1,4 mil",
    time: "20–25",
    kcal: 690,
    description:
      "Sobrecoxa empanada e crocante, coleslaw de repolho roxo, picles e molho de mel com pimenta.",
  },
  {
    id: "pizza",
    name: "Margherita DOC",
    category: "pizza",
    price: 54.9,
    image: require("../../../assets/img/pizza.png"),
    rating: 4.9,
    reviews: "980",
    time: "30–35",
    kcal: 1120,
    description:
      "Massa de fermentação natural, molho de tomate San Marzano, muçarela de búfala e manjericão fresco.",
  },
  {
    id: "pepperoni",
    name: "Pepperoni Picante",
    category: "pizza",
    price: 59.9,
    oldPrice: 69.9,
    image: require("../../../assets/img/pepperoni.png"),
    rating: 4.7,
    reviews: "1,1 mil",
    time: "30–35",
    kcal: 1290,
    description:
      "Pepperoni curado, muçarela, mel picante e orégano fresco sobre massa de longa fermentação.",
  },
  {
    id: "fries",
    name: "Batata Rústica",
    category: "porcoes",
    price: 18.9,
    image: require("../../../assets/img/fries.png"),
    rating: 4.8,
    reviews: "3,2 mil",
    time: "15–20",
    kcal: 430,
    description:
      "Batatas em gomos assadas com alecrim, páprica defumada e flor de sal.",
  },
  {
    id: "shake",
    name: "Milkshake Ovomaltine",
    category: "bebidas",
    price: 19.9,
    image: require("../../../assets/img/shake.png"),
    rating: 4.9,
    reviews: "1,7 mil",
    time: "10–15",
    kcal: 640,
    description:
      "Sorvete de baunilha batido com Ovomaltine crocante, chantilly e calda de chocolate.",
  },
  {
    id: "lemonade",
    name: "Limonada Sanguínea",
    category: "bebidas",
    price: 12.9,
    image: require("../../../assets/img/lemonade.png"),
    rating: 4.6,
    reviews: "640",
    time: "10–15",
    kcal: 150,
    description:
      "Limão-siciliano e laranja sanguínea espremidos na hora, hortelã e agave.",
  },
  {
    id: "cake",
    name: "Bolo Trufado",
    category: "doces",
    price: 16.9,
    image: require("../../../assets/img/cake.png"),
    rating: 4.9,
    reviews: "870",
    time: "10–15",
    kcal: 520,
    description:
      "Bolo de chocolate 70% em camadas com ganache trufada e cacau em pó.",
  },
];

export const PRODUCT_BY_ID = Object.fromEntries(
  PRODUCTS.map((product) => [product.id, product]),
) as Record<string, Product>;
