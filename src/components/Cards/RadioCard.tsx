import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { twMerge } from "tailwind-merge";

type RadioCardProps = {
  children?: ReactNode;
  selected: boolean;
  onPress: () => void;
  className?: string;
  containerClassName?: string;
  accessibilityLabel?: string;
  index?: number;
  disabled?: boolean;
  selectedColor?: string;
  backgroundClassName?: string;
};

export function RadioCard({
  children,
  selected,
  onPress,
  className,
  containerClassName,
  accessibilityLabel,
  index = 0,
  disabled = false,
  selectedColor = "#0a15ad",
  backgroundClassName,
}: RadioCardProps) {
  const classes = className?.split(/\s+/) ?? [];
  const usesPrimaryCheckedBackground = classes.includes("checked-bg-primary");
  const cardClassName = classes
    .filter((className) => className !== "checked-bg-primary")
    .join(" ");
  const stateBackgroundClassName =
    backgroundClassName ??
    (selected
      ? usesPrimaryCheckedBackground
        ? "bg-primary"
        : "bg-primary/10 dark:bg-primary-950"
      : "bg-white dark:bg-neutral-900");
  const radioColor = usesPrimaryCheckedBackground ? "#ffffff" : selectedColor;

  return (
    <AnimatedBox
      animation="slide-up"
      duration={300}
      delay={Math.min(index * 25, 200)}
      className={twMerge("min-w-[30%] flex-1", containerClassName)}
    >
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected, disabled }}
        disabled={disabled}
        onPress={onPress}
        className={twMerge(
          "min-h-14 flex-row items-center justify-between gap-3 rounded-xl border px-4 py-3 active:opacity-80",
          selected
            ? usesPrimaryCheckedBackground
              ? "border-primary"
              : "border-primary dark:border-primary-300"
            : "border-gray-200 dark:border-gray-200",
          stateBackgroundClassName,
          disabled && "opacity-50",
          cardClassName,
        )}
      >
        <View className="min-w-0 flex-1">{children}</View>
        <View
          className="h-6 w-6 items-center justify-center rounded-full border-2"
          style={{ borderColor: selected ? radioColor : "#9ca3af" }}
        >
          {selected ? (
            <View
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: radioColor }}
            />
          ) : null}
        </View>
      </Pressable>
    </AnimatedBox>
  );
}
