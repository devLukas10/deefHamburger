import { ChevronRight, ShoppingBag } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter, useSegments } from "expo-router";
import { formatCurrency } from "@/helper/currency";
import { PRODUCT_BY_ID } from "@/stores/constants";
import { useBrasaStore } from "@/store/brasaStore";

const AUTO_HIDE_DELAY = 10000;
const TAB_BAR_OFFSET = 96;
const PRODUCT_ACTION_OFFSET = 124;

export function MiniCartBar() {
  const router = useRouter();
  const segments = useSegments();
  const cart = useBrasaStore((state) => state.cart);
  const cartAddVersion = useBrasaStore((state) => state.cartAddVersion);
  const [isVisible, setIsVisible] = useState(false);
  const wasVisible = useRef(isVisible);
  const lastSeenAddVersion = useRef(cartAddVersion);
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [translateY] = useState(() => new Animated.Value(88));
  const [opacity] = useState(() => new Animated.Value(0));

  const isInTabs = segments[0] === "(tabs)";
  const isProductScreen = segments[0] === "product";
  const isCartScreen = segments.some(
    (segment) => segment === "cart" || segment === "checkout",
  );
  const shouldShow = isVisible && !isCartScreen && cart.length > 0;
  const bottomOffset = isInTabs
    ? TAB_BAR_OFFSET
    : isProductScreen
      ? PRODUCT_ACTION_OFFSET
      : 16;
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce(
    (total, item) =>
      total + PRODUCT_BY_ID[item.productId].price * item.quantity,
    0,
  );

  useEffect(() => {
    if (cartAddVersion > lastSeenAddVersion.current) {
      lastSeenAddVersion.current = cartAddVersion;

      if (!isCartScreen) {
        const showTimeout = setTimeout(() => setIsVisible(true), 0);
        if (hideTimeout.current) clearTimeout(hideTimeout.current);
        hideTimeout.current = setTimeout(
          () => setIsVisible(false),
          AUTO_HIDE_DELAY,
        );
        return () => clearTimeout(showTimeout);
      }
    }
  }, [cartAddVersion, isCartScreen]);

  useEffect(() => {
    if (isCartScreen) {
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
      const dismissTimeout = setTimeout(() => setIsVisible(false), 0);
      return () => clearTimeout(dismissTimeout);
    }
  }, [isCartScreen]);

  useEffect(() => {
    if (wasVisible.current && !isVisible && hideTimeout.current) {
      clearTimeout(hideTimeout.current);
      hideTimeout.current = null;
    }
    wasVisible.current = isVisible;
  }, [isVisible]);

  useEffect(() => {
    if (shouldShow) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 18,
          stiffness: 160,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 88,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 140,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [opacity, shouldShow, translateY]);

  useEffect(
    () => () => {
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
    },
    [],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          gesture.dy > 5 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, gesture) => {
          const dragDistance = Math.min(88, Math.max(0, gesture.dy));
          translateY.setValue(dragDistance);
          opacity.setValue(Math.max(0.35, 1 - dragDistance / 120));
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy >= 48) {
            setIsVisible(false);
            return;
          }

          Animated.parallel([
            Animated.spring(translateY, {
              toValue: 0,
              damping: 18,
              stiffness: 160,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 1,
              duration: 180,
              useNativeDriver: true,
            }),
          ]).start();
        },
      }),
    [opacity, translateY],
  );

  const openCart = () => {
    setIsVisible(false);
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
    router.push("/(tabs)/cart");
  };

  return (
    <Animated.View
      pointerEvents={shouldShow ? "box-none" : "none"}
      style={[
        { bottom: bottomOffset, opacity, transform: [{ translateY }] },
      ]}
      className="absolute left-4 right-4 z-50"
    >
      <View
        {...panResponder.panHandlers}
        className="flex-row items-center gap-3 rounded-[22px] border border-white/10 bg-[#141414] px-4 py-3 shadow-lg shadow-black/20"
      >
          <View className="h-11 w-11 items-center justify-center rounded-full bg-white/10">
            <ShoppingBag size={20} color="#fff" />
          </View>
          <View className="flex-1">
            <Text className="text-xs text-white/65">
              {itemCount} {itemCount === 1 ? "item" : "itens"} no carrinho
            </Text>
            <Text className="mt-1 text-sm font-inter-bold text-white">
              {formatCurrency(subtotal)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={openCart}
            className="flex-row items-center gap-1 rounded-full bg-[#E4412A] px-3 py-3"
            accessibilityRole="button"
            accessibilityLabel="Ver carrinho e finalizar pedido"
          >
            <Text className="text-xs font-inter-bold text-white">
              Ver carrinho
            </Text>
            <ChevronRight size={16} color="#fff" />
          </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
