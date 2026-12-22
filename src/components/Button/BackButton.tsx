import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { TouchableOpacity, View } from "react-native";
import { twMerge } from "tailwind-merge";
import { GlassSurface } from "../Glass/GlassSurface";

type Props = {
  isGlass?: boolean;
  className?: string;
  iconColor?: string;
};

export default function BackButton({
  isGlass = true,
  className,
  iconColor,
}: Props) {
  const router = useRouter();
  const { colorScheme } = useColorScheme();

  const backHandler = () => router.back();

  return (
    <TouchableOpacity
      onPress={backHandler}
      accessibilityRole="button"
      accessibilityLabel="Voltar"
      className={twMerge(
        `relative h-12 w-12 items-center justify-center overflow-hidden rounded-full ${
          isGlass
            ? "shadow-md shadow-black/20"
            : "border border-gray-200 bg-white/50 dark:border-gray-800 dark:bg-black/50"
        }`,
        className,
      )}
      style={isGlass ? { elevation: 3 } : undefined}
    >
      {isGlass ? (
        <GlassSurface
          pointerEvents="none"
          glassEffectStyle="clear"
          tintColor={colorScheme === "dark" ? "#33364f" : "#e5e9ff"}
          fallbackColor={
            colorScheme === "dark"
              ? "rgba(51, 54, 79, 0.42)"
              : "rgba(229, 233, 255, 0.44)"
          }
          className="absolute inset-0 rounded-full border border-white/70 dark:border-white/15"
        >
          <View
            pointerEvents="none"
            className="absolute inset-x-3 top-0 h-px bg-white/80"
          />
          <View
            pointerEvents="none"
            className="absolute inset-x-0 top-0 h-1/2 bg-white/10"
          />
        </GlassSurface>
      ) : null}
      <ChevronLeft
        size={25}
        color={iconColor ?? (colorScheme === "dark" ? "#f9fafb" : "#111827")}
      />
    </TouchableOpacity>
  );
}
