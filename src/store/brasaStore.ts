import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem } from "@/models/product";

type BrasaState = {
  cart: CartItem[];
  cartAddVersion: number;
  favorites: string[];
  coupon: boolean;
  loyaltyPoints: number;
  pointsDiscount: number;
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  removeItemFromCart: (productId: string) => void;
  clearCart: () => void;
  consumePointsDiscount: (discount: number) => void;
  redeemPoints: (points: number, discount: number) => void;
  toggleFavorite: (productId: string) => void;
  toggleCoupon: () => void;
};

type PersistedBrasaState = Pick<BrasaState, "cart" | "favorites" | "coupon">;

export const useBrasaStore = create<BrasaState>()(
  persist(
    (set) => ({
      cart: [],
      cartAddVersion: 0,
      favorites: [],
      coupon: false,
      loyaltyPoints: 1240,
      pointsDiscount: 0,
      addToCart: (productId) =>
        set((state) => {
          const item = state.cart.find((entry) => entry.productId === productId);
          return {
            cart: item
              ? state.cart.map((entry) =>
                  entry.productId === productId
                    ? { ...entry, quantity: entry.quantity + 1 }
                    : entry,
                )
              : [...state.cart, { productId, quantity: 1 }],
            cartAddVersion: state.cartAddVersion + 1,
          };
        }),
      removeFromCart: (productId) =>
        set((state) => {
          const item = state.cart.find((entry) => entry.productId === productId);
          if (!item) return state;
          return {
            cart:
              item.quantity > 1
                ? state.cart.map((entry) =>
                    entry.productId === productId
                      ? { ...entry, quantity: entry.quantity - 1 }
                      : entry,
                  )
                : state.cart.filter((entry) => entry.productId !== productId),
          };
        }),
      removeItemFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.productId !== productId),
        })),
      clearCart: () => set({ cart: [], coupon: false }),
      consumePointsDiscount: (discount) =>
        set((state) => ({
          pointsDiscount: Math.max(0, state.pointsDiscount - discount),
        })),
      redeemPoints: (points, discount) =>
        set((state) => {
          if (points <= 0 || points > state.loyaltyPoints || discount <= 0) {
            return state;
          }
          return {
            loyaltyPoints: state.loyaltyPoints - points,
            pointsDiscount: state.pointsDiscount + discount,
          };
        }),
      toggleFavorite: (productId) =>
        set((state) => ({
          favorites: state.favorites.includes(productId)
            ? state.favorites.filter((id) => id !== productId)
            : [...state.favorites, productId],
        })),
      toggleCoupon: () => set((state) => ({ coupon: !state.coupon })),
    }),
    {
      name: "deef-brasa-state",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state): PersistedBrasaState => ({
        cart: state.cart,
        favorites: state.favorites,
        coupon: state.coupon,
      }),
    },
  ),
);
