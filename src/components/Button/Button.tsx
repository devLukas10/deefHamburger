import { ReactNode } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import { twMerge } from "tailwind-merge";
import { GlassSurface } from "../Glass/GlassSurface";
import { TextGroup } from "../Text/Text";

type buttonType = {
  children?: ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  loadingText?: null | string;
  className?: null | string;
  isGlass?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
};
export const Button = ({
  loadingText,
  isLoading,
  disabled,
  onLongPress,
  onPress,
  children,
  className,
  isGlass = false,
}: buttonType) => {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      style={isGlass ? { backgroundColor: "transparent" } : undefined}
      className={twMerge(
        `relative w-full h-[55px] flex-row items-center justify-center rounded-full my-2 shadow-slate-200 shadow-md active:opacity-80
        ${isGlass ? "bg-transparent" : disabled ? "bg-primary/50 dark:bg-primary-800" : "bg-primary dark:bg-primary-500"}`,
        className,
      )}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      {isGlass ? (
        <GlassSurface
          pointerEvents="none"
          className="absolute inset-0 rounded-full border border-white/25"
          glassEffectStyle="regular"
          tintColor={disabled ? "#596079" : "#1825b8"}
          fallbackColor={
            disabled ? "rgba(67, 76, 125, 0.72)" : "rgba(10, 21, 173, 0.88)"
          }
        />
      ) : null}
      <View className="z-10 flex-row items-center justify-center">
        {isLoading ? (
          <>
            <ActivityIndicator size="small" color="#fff" />
            {loadingText ? (
              <TextGroup.Small className="ml-2 text-white">
                {loadingText}
              </TextGroup.Small>
            ) : null}
          </>
        ) : (
          children
        )}
      </View>
    </TouchableOpacity>
  );
};
