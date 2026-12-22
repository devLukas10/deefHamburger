import { View } from "react-native";
import { twMerge } from "tailwind-merge";

type SkeletonProps = {
  className?: string;
};

export function Skeleton({ className }: SkeletonProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={twMerge("animate-pulse rounded-md bg-gray-200", className)}
    />
  );
}
