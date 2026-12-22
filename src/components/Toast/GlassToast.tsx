import { TextGroup } from "@/components/Text/Text";
import { CircleCheck, CircleX, Info } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { View } from "react-native";
import type { ToastConfigParams } from "react-native-toast-message";
import { GlassSurface } from "../Glass/GlassSurface";

type Props = ToastConfigParams<Record<string, never>>;

const TONE = {
  success: {
    icon: CircleCheck,
    color: "#059669",
    background: "#D1FAE5",
    title: "Concluído",
  },
  error: {
    icon: CircleX,
    color: "#dc2626",
    background: "#FEE2E2",
    title: "Ocorreu um erro",
  },
  info: {
    icon: Info,
    color: "#2563eb",
    background: "#DBEAFE",
    title: "Informação",
  },
  "glass-success": {
    icon: CircleCheck,
    color: "#059669",
    background: "#D1FAE5",
    title: "Concluído",
  },
  "glass-error": {
    icon: CircleX,
    color: "#dc2626",
    background: "#FEE2E2",
    title: "Ocorreu um erro",
  },
  "glass-info": {
    icon: Info,
    color: "#2563eb",
    background: "#DBEAFE",
    title: "Informação",
  },
} as const;

export default function GlassToast({ type, text1, text2 }: Props) {
  const { colorScheme } = useColorScheme();
  const tone = TONE[type as keyof typeof TONE] ?? TONE["glass-info"];
  const Icon = tone.icon;

  return (
    <GlassSurface
      className="w-[94%] max-w-[520px] flex-row items-center gap-3 rounded-[22px] border border-white/70 px-4 py-4 dark:border-white/10"
      glassEffectStyle="regular"
      tintColor={colorScheme === "dark" ? "#1b1c23" : "#ffffff"}
      fallbackColor={
        colorScheme === "dark"
          ? "rgba(25, 26, 33, 0.96)"
          : "rgba(255, 255, 255, 0.96)"
      }
      style={{
        alignSelf: "center",
        minHeight: 76,
        shadowColor: "#111827",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.16,
        shadowRadius: 16,
        elevation: 10,
      }}
    >
      <View
        className="h-11 w-11 items-center justify-center rounded-2xl"
        style={{ backgroundColor: tone.background }}
      >
        <Icon size={21} color={tone.color} />
      </View>
      <View className="min-w-0 flex-1">
        <TextGroup.Span className="font-inter-bold text-[15px] text-gray-900 dark:text-white">
          {text1 || tone.title}
        </TextGroup.Span>
        {text2 ? (
          <TextGroup.Small className="mt-1 text-[13px] leading-5 text-gray-600 dark:text-gray-300">
            {text2}
          </TextGroup.Small>
        ) : null}
      </View>
    </GlassSurface>
  );
}
