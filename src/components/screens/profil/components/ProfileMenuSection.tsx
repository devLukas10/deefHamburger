import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { Text, TouchableOpacity, View } from "react-native";

type MenuItem = {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
};

type Props = {
  title: string;
  items: MenuItem[];
};

export function ProfileMenuSection({ title, items }: Props) {
  return (
    <View className="mx-5 mt-6">
      <Text className="mb-2 text-[13px] font-inter-bold uppercase text-black/55">
        {title}
      </Text>
      <AnimatedBox
        animation="slide-up"
        duration={350}
        className="rounded-[22px] border border-gray-100"
      >
        {items.map((item) => (
          <TouchableOpacity
            key={item.title}
            onPress={item.onPress}
            className="flex-row items-center gap-3 border-t border-gray-100 px-4 py-4"
            accessibilityRole="button"
            accessibilityLabel={item.title}
          >
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#F3F2F0]">
              {item.icon}
            </View>
            <View className="flex-1">
              <Text className="text-sm font-inter-bold">{item.title}</Text>
              {item.subtitle ? (
                <Text className="mt-1 text-xs text-black/55">
                  {item.subtitle}
                </Text>
              ) : null}
            </View>
            <ChevronRight size={16} color="#817B73" />
          </TouchableOpacity>
        ))}
      </AnimatedBox>
    </View>
  );
}
