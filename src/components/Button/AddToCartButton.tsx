import { Check, Plus } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  TouchableOpacity,
  View,
} from "react-native";
import { ConfettiBurst } from "@/components/Animated/ConfettiBurst";

type Props = {
  productName: string;
  onAdd: () => void;
  size?: "small" | "large";
  className?: string;
};

export function AddToCartButton({
  productName,
  onAdd,
  size = "large",
  className = "",
}: Props) {
  const [feedback, setFeedback] = useState<"idle" | "loading" | "added">(
    "idle",
  );
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttonSize = size === "small" ? "h-9 w-9" : "h-11 w-11";
  const particleButtonSize = size === "small" ? 36 : 44;
  const iconSize = size === "small" ? 18 : 20;

  useEffect(
    () => () => {
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    },
    [],
  );

  const handleAdd = () => {
    if (feedback !== "idle") return;

    setFeedback("loading");
    try {
      onAdd();
    } catch (error) {
      setFeedback("idle");
      throw error;
    }

    feedbackTimeout.current = setTimeout(() => {
      setFeedback("added");
      feedbackTimeout.current = setTimeout(() => {
        setFeedback("idle");
      }, 900);
    }, 500);
  };

  return (
    <View className={`relative ${buttonSize} ${className}`}>
      {feedback === "added" ? (
        <View pointerEvents="none" className="absolute inset-0">
          <ConfettiBurst buttonSize={particleButtonSize} />
        </View>
      ) : null}
      <TouchableOpacity
        onPress={handleAdd}
        disabled={feedback !== "idle"}
        className={`${buttonSize} items-center justify-center rounded-full ${
          feedback === "added" ? "bg-green-600" : "bg-[#E4412A]"
        }`}
        accessibilityRole="button"
        accessibilityLabel={
          feedback === "added"
            ? `${productName} adicionado ao carrinho`
            : feedback === "loading"
              ? `Adicionando ${productName} ao carrinho`
              : `Adicionar ${productName} ao carrinho`
        }
        accessibilityState={{ disabled: feedback !== "idle" }}
      >
        {feedback === "loading" ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : feedback === "added" ? (
          <Check size={iconSize} color="#fff" strokeWidth={3} />
        ) : (
          <Plus size={iconSize} color="#fff" strokeWidth={2.5} />
        )}
      </TouchableOpacity>
    </View>
  );
}
