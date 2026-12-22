import { useColorScheme } from "nativewind";
import { ChevronLeft, X } from "lucide-react-native";
import { ReactNode } from "react";
import { Modal, TouchableOpacity, View } from "react-native";
import { twMerge } from "tailwind-merge";
import { GlassSurface } from "../Glass/GlassSurface";
import { TextGroup } from "../Text/Text";

type ModalType = {
  children?: ReactNode;
  className?: string;
  closeButtonSide?: "none" | "left" | "right";
  onClose?: (cb: boolean) => void;
  show?: boolean;
  textTitle?: string | null;
  headerContent?: ReactNode;
  actions?: ReactNode;
  animationType?: "slide" | "fade" | "none";
  isGlass?: boolean;
};

export function AppModal({
  className,
  children,
  onClose,
  show,
  textTitle,
  headerContent,
  closeButtonSide,
  actions,
  animationType = "slide",
  isGlass = false,
}: ModalType) {
  const { colorScheme } = useColorScheme();
  const tintColor = colorScheme === "dark" ? "#17171c" : "#f8faff";

  return (
    <Modal
      animationType={animationType}
      transparent={isGlass}
      visible={show}
      onRequestClose={() => onClose?.(false)}
    >
      <View className={isGlass ? "flex-1 bg-black/30" : "flex-1"}>
        <GlassSurface
          isGlass={isGlass}
          glassEffectStyle="regular"
          tintColor={tintColor}
          className={twMerge(
            `flex-1 ${isGlass ? "" : "bg-white dark:bg-black"}`,
            className,
          )}
        >
          <GlassSurface
            isGlass={isGlass}
            glassEffectStyle="regular"
            tintColor={tintColor}
            className={`absolute top-0 z-10 w-full flex-row items-center justify-between gap-4 px-3 pb-2 pt-12 ${
              headerContent
                ? "bg-white"
                : isGlass
                  ? "border-b border-white/50 dark:border-white/10"
                  : "bg-white/70 dark:bg-black/70"
            }`}
          >
            {closeButtonSide === "left" ? (
              <View className={headerContent ? "" : "w-1/3"}>
                <TouchableOpacity
                  onPress={() => onClose?.(false)}
                  className={`h-12 w-12 items-center justify-center rounded-full ${
                    headerContent
                      ? "border border-gray-100 bg-gray-100 dark:border-gray-100 dark:bg-gray-100"
                      : "border border-white/50 bg-white/30 dark:border-white/10 dark:bg-black/30"
                  }`}
                >
                  <ChevronLeft size={25} />
                </TouchableOpacity>
              </View>
            ) : (
              <View className={headerContent ? "w-12" : "w-1/3"} />
            )}

            {headerContent ? (
              <View className="min-w-0 flex-1">{headerContent}</View>
            ) : (
              <TextGroup.P className="line-clamp-1 w-1/3 text-xl">
                {textTitle}
              </TextGroup.P>
            )}

            {closeButtonSide === "right" ? (
              <View
                className={`flex-row items-center justify-end gap-4 ${
                  headerContent ? "" : "w-1/3"
                }`}
              >
                <TouchableOpacity
                  onPress={() => onClose?.(false)}
                  className="h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-white/30 dark:border-white/10 dark:bg-black/30"
                >
                  <X size={25} />
                </TouchableOpacity>
                {actions}
              </View>
            ) : (
              <View
                className={`flex-row items-center justify-end gap-4 ${
                  headerContent ? "" : "w-1/3"
                }`}
              >
                {actions}
              </View>
            )}
          </GlassSurface>
          {children}
        </GlassSurface>
      </View>
    </Modal>
  );
}
