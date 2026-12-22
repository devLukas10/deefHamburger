import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Bell, Megaphone } from "lucide-react-native";
import type { ReactNode } from "react";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

type PreferenceToggleProps = {
  enabled: boolean;
  icon: ReactNode;
  label: string;
  subtitle: string;
  onPress: () => void;
};

function PreferenceToggle({
  enabled,
  icon,
  label,
  subtitle,
  onPress,
}: PreferenceToggleProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center gap-3 px-4 py-4"
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: enabled }}
    >
      {icon}
      <View className="flex-1">
        <Text className="text-sm font-inter-bold">{label}</Text>
        <Text className="text-xs text-black/55">{subtitle}</Text>
      </View>
      <View
        className={`h-[26px] w-[44px] rounded-full p-[3px] ${enabled ? "bg-[#E4412A]" : "bg-black/15"}`}
      >
        <View
          className={`h-5 w-5 rounded-full bg-white ${enabled ? "ml-[18px]" : ""}`}
        />
      </View>
    </TouchableOpacity>
  );
}

export function ProfilePreferences() {
  const [push, setPush] = useState(true);
  const [promo, setPromo] = useState(false);

  return (
    <View className="mx-5 mt-6">
      <Text className="mb-2 text-[13px] font-inter-bold uppercase text-black/55">
        Preferências
      </Text>
      <AnimatedBox
        animation="slide-up"
        duration={350}
        delay={80}
        className="rounded-[22px] border border-gray-100"
      >
        <PreferenceToggle
          enabled={push}
          icon={<Bell size={17} />}
          label="Status do pedido"
          subtitle="Avisos de preparo e entrega"
          onPress={() => setPush((value) => !value)}
        />
        <View className="border-t border-gray-100">
          <PreferenceToggle
            enabled={promo}
            icon={<Megaphone size={17} />}
            label="Ofertas e cupons"
            subtitle="Promoções da semana"
            onPress={() => setPromo((value) => !value)}
          />
        </View>
      </AnimatedBox>
    </View>
  );
}
