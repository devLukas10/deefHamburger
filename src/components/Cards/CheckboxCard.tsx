import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Check } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { twMerge } from "tailwind-merge";

type CheckboxCardProps = {
  children?: ReactNode;
  checked: boolean;
  onPress: () => void;
  className?: string;
  containerClassName?: string;
  accessibilityLabel?: string;
  index?: number;
  disabled?: boolean;
};

export function CheckboxCard({
  children,
  checked,
  onPress,
  className,
  containerClassName,
  accessibilityLabel,
  index = 0,
  disabled = false,
}: CheckboxCardProps) {
  const classes = className?.split(/\s+/) ?? [];
  const usesPrimaryCheckedBackground = classes.includes("checked-bg-primary");
  const cardClassName = classes
    .filter((className) => className !== "checked-bg-primary")
    .join(" ");

  return (
    <AnimatedBox
      animation="slide-up"
      duration={300}
      delay={Math.min(index * 25, 200)}
      className={twMerge("min-w-[30%] flex-1", containerClassName)}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPress={onPress}
        className={twMerge(
          "min-h-14 flex-row items-center justify-between gap-3 rounded-xl border px-4 py-3 active:opacity-80",
          checked
            ? usesPrimaryCheckedBackground
              ? "border-primary bg-primary"
              : "border-primary bg-primary/10 dark:border-primary-300 dark:bg-primary-950"
            : "border-gray-200 bg-white dark:border-gray-800 dark:bg-neutral-900",
          disabled && "opacity-50",
          cardClassName,
        )}
      >
        <View className="min-w-0 flex-1">{children}</View>
        <View
          className={`h-5 w-5 items-center justify-center rounded-md border ${
            checked
              ? usesPrimaryCheckedBackground
                ? "border-white bg-transparent"
                : "border-primary bg-primary dark:border-primary-300 dark:bg-primary-300"
                : "border-gray-300 bg-gray-100 dark:border-gray-300 dark:bg-gray-100"
          }`}
        >
          {checked ? (
            <Check size={13} strokeWidth={3} color="#ffffff" />
          ) : null}
        </View>
      </Pressable>
    </AnimatedBox>
  );
}
