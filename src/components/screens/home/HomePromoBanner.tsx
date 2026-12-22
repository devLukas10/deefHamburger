import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { Image } from "expo-image";
import { useState } from "react";
import { Text, View } from "react-native";

export function HomePromoBanner() {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <View className="mt-5">
      <AnimatedBox
        animation="slide-right"
        delay={300}
        className="h-[170px] overflow-hidden rounded-[24px] bg-[#141414]"
      >
        {!isImageLoaded ? (
          <Skeleton className="absolute right-0 top-0 h-full w-[48%] rounded-none" />
        ) : null}
        <Image
          source={require("../../../../assets/img/combo.png")}
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            height: "100%",
            width: "48%",
          }}
          contentFit="cover"
          onLoad={() => setIsImageLoaded(true)}
          onError={() => setIsImageLoaded(true)}
        />
        <View className="w-[52%] p-5 pt-7">
          <Text className="text-xs font-inter-bold uppercase text-[#FFC531]">
            Primeiro pedido
          </Text>
          <Text className="mt-2 font-righteous text-[52px] leading-[48px] text-white">
            <Text className="text-[#E4412A]">15%</Text> off
          </Text>
          <Text className="mt-2 text-[13px] text-white/80">
            Cupom BRASA15
          </Text>
        </View>
      </AnimatedBox>
    </View>
  );
}
