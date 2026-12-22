import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import type {
  BottomSheetBackdropProps,
  BottomSheetBackgroundProps,
} from "@gorhom/bottom-sheet";
import { ChevronLeft, X } from "lucide-react-native";
import { ComponentRef, ReactNode, Ref, useCallback } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { twMerge } from "tailwind-merge";
import { useColorScheme } from "nativewind";
import { GlassSurface } from "../Glass/GlassSurface";

export type ModalBottomSheetRef = ComponentRef<typeof BottomSheetModal>;

export type ModalBottomSheetProps = {
  children?: ReactNode;
  ref?: Ref<ModalBottomSheetRef>;
  className?: string;
  handleIndicatorColor?: string;
  backgroundColor?: string;
  snap?: (string | number)[];
  sideCloseBtn?: "none" | "left" | "right";
  title?: ReactNode;
  textTitle?: string;
  headerClassName?: string;
  titleClassName?: string;
  header?: boolean;
  onClose?: () => void;
  onDismiss?: () => void;
  scrollable?: boolean;
  keyboardBehavior?: "interactive" | "extend" | "fillParent";
  keyboardBlurBehavior?: "none" | "restore";
  androidKeyboardInputMode?: "adjustPan" | "adjustResize";
  enableDynamicSizing?: boolean;
  isGlass?: boolean;
};

export function ModalBottomSheet({
  ref,
  children,
  className,
  sideCloseBtn,
  handleIndicatorColor,
  backgroundColor,
  snap,
  onClose,
  title,
  textTitle,
  headerClassName,
  titleClassName,
  header,
  onDismiss,
  scrollable = false,
  keyboardBehavior,
  keyboardBlurBehavior,
  androidKeyboardInputMode,
  enableDynamicSizing,
  isGlass = false,
}: ModalBottomSheetProps) {
  const { colorScheme } = useColorScheme();
  const darkMode = colorScheme === "dark";
  const sheetBackgroundColor =
    backgroundColor ?? (darkMode ? "#000000" : "#ffffff");
  const indicatorColor =
    handleIndicatorColor ?? (darkMode ? "#6b7280" : "#9ca3af");
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    [],
  );
  const renderGlassBackground = useCallback(
    ({ pointerEvents, style }: BottomSheetBackgroundProps) => (
      <GlassSurface
        isGlass
        pointerEvents={pointerEvents}
        className="rounded-t-[24px]"
        glassEffectStyle="regular"
        tintColor={darkMode ? "#17171c" : "#f8faff"}
        style={style}
      />
    ),
    [darkMode],
  );

  const headerTitle = title ?? textTitle;
  const modalHeader = header ? (
    <GlassSurface
      isGlass={isGlass}
      glassEffectStyle="regular"
      tintColor={darkMode ? "#17171c" : "#f8faff"}
      className={twMerge(
        `w-full absolute px-2 z-10 top-0 h-12 flex-row items-center ${
          isGlass
            ? "border-b border-white/50 dark:border-white/10"
            : "bg-white/85 dark:bg-black/85"
        }`,
        headerClassName,
      )}
    >
      <View className="w-12 h-12 justify-center items-start">
        {sideCloseBtn === "left" ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            onPress={onClose}
            className="w-10 h-10 bg-white/20 rounded-full items-center justify-center dark:bg-black/20"
          >
            <ChevronLeft color={darkMode ? "#f9fafb" : "#111827"} />
          </TouchableOpacity>
        ) : (
          <View className="hidden" />
        )}
      </View>
      <View className="flex-1 min-w-0 justify-center items-center px-2">
        {typeof headerTitle === "string" ? (
          <Text
            className={twMerge(
              "text-center text-base font-inter-bold text-black dark:text-white",
              titleClassName,
            )}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {headerTitle}
          </Text>
        ) : (
          headerTitle
        )}
      </View>
      <View className="w-12 h-12 items-end justify-center">
        {sideCloseBtn === "right" ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            onPress={onClose}
            className="w-10 h-10 bg-white/20 rounded-full items-center justify-center dark:bg-black/20"
          >
            <X color={darkMode ? "#f9fafb" : "#111827"} />
          </TouchableOpacity>
        ) : (
          <View className="hidden" />
        )}
      </View>
    </GlassSurface>
  ) : null;

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snap}
      enablePanDownToClose={true}
      backgroundComponent={isGlass ? renderGlassBackground : undefined}
      backgroundStyle={{
        backgroundColor: isGlass ? "transparent" : sheetBackgroundColor,
      }}
      handleIndicatorStyle={{ backgroundColor: indicatorColor }}
      backdropComponent={renderBackdrop}
      onDismiss={onDismiss}
      keyboardBehavior={keyboardBehavior}
      keyboardBlurBehavior={keyboardBlurBehavior}
      android_keyboardInputMode={androidKeyboardInputMode}
      enableDynamicSizing={enableDynamicSizing}
    >
      {scrollable ? (
        <>
          {modalHeader}
          <BottomSheetScrollView
            className={twMerge(
              "flex-1",
              !isGlass && "bg-white dark:bg-black",
              className,
            )}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingTop: header ? 40 : 8,
              paddingBottom: 10,
            }}
          >
            {children}
          </BottomSheetScrollView>
        </>
      ) : (
        <BottomSheetView
          className={twMerge(
            !isGlass && "bg-white dark:bg-black",
            className,
          )}
        >
          {modalHeader ?? <View className="hidden" />}
          {children}
        </BottomSheetView>
      )}
    </BottomSheetModal>
  );
}
