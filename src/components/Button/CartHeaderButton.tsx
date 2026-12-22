import { ShoppingBag } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Text, TouchableOpacity } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";

type Props = {
  cartCount: number;
  onPress: () => void;
};

export function CartHeaderButton({ cartCount, onPress }: Props) {
  const badgeScale = useSharedValue(1);
  const previousCartCount = useRef(cartCount);

  useEffect(() => {
    if (cartCount > previousCartCount.current) {
      badgeScale.value = withSequence(
        withSpring(1.35),
        withSpring(1),
      );
    }
    previousCartCount.current = cartCount;
  }, [badgeScale, cartCount]);

  const badgeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  return (
    <TouchableOpacity
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full bg-gray-100"
      accessibilityRole="button"
      accessibilityLabel={`Abrir carrinho, ${cartCount} itens`}
    >
      <ShoppingBag size={20} color="#141414" />
      {cartCount > 0 ? (
        <Animated.View
          style={badgeAnimatedStyle}
          className="absolute -right-1 -top-1 h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-white bg-[#E4412A] px-1"
        >
          <Text className="text-[10px] font-inter-bold text-white">
            {cartCount > 99 ? "99+" : cartCount}
          </Text>
        </Animated.View>
      ) : null}
    </TouchableOpacity>
  );
}
