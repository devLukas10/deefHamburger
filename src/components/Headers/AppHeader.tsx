import { useColorScheme } from "nativewind";
import React from "react";
import { View } from "react-native";
import BackButton from "../Button/BackButton";

export type appHeaderType = {
  className?: string;
  title?: React.ReactNode;
  actions?: React.ReactNode;
  showBackButton?: boolean;
  centerTitle?: boolean;
  leftElement?: React.ReactElement;
  isGlass?: boolean;
};

export default function AppHeader({
  className,
  showBackButton = true,
  actions,
  title,
  leftElement,
  centerTitle,
  isGlass = false,
}: appHeaderType) {
  const { colorScheme } = useColorScheme();
  return (
    <View className="flex-row items-center justify-between gap-4">
      {centerTitle ? (
        <View className="flex-row w-[] items-center gap-3">
          {showBackButton ? (
            <BackButton isGlass={isGlass} />
          ) : (
            <View className="hidden" />
          )}
          {leftElement}
        </View>
      ) : (
        <View className="hidden" />
      )}

      <View className="flex-row w-[] items-center gap-3">
        {centerTitle ? (
          title
        ) : (
          <View className="flex-row w-[] items-center gap-3">
            {showBackButton ? (
              <BackButton isGlass={isGlass} />
            ) : (
              <View className="hidden" />
            )}
            {leftElement}
            {title}
          </View>
        )}
      </View>
      {actions ? (
        <View className="flex-row w-[] items-center gap-3">{actions}</View>
      ) : (
        <View className="flex-row w-[] items-center gap-3 min-w-[50px]" />
      )}
    </View>
  );
}
