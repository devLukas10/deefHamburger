import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Bike, Flame, User } from "lucide-react-native";
import { useState } from "react";
import {
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Carousel } from "react-native-reanimated-carousel";

const SLIDES = [
  {
    id: "burger",
    image: require("../../../../assets/img/hero-burger-transparent.png"),
  },
  /** ADD MORE SLIDES HERE */
];

export default function BrasaOnboardingScreen() {
  const { width } = useWindowDimensions();
  const [activeSlide, setActiveSlide] = useState(0);

  return (
    <View className="relative flex-1 overflow-hidden bg-primary">
      <View pointerEvents="none" className="absolute inset-0">
        <LinearGradient
          colors={["rgba(0,0,0,0.55)", "rgba(0,0,0,0)"]}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 260,
          }}
        />
        <LinearGradient
          colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.78)"]}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 360,
          }}
        />
      </View>

      <View className="flex-1 justify-between px-6 pb-6 pt-14">
        <View className="items-center">
          <AnimatedBox
            animation="slide-up"
            delay={400}
            className="flex-row items-center gap-2 rounded-full bg-[#FFC531] px-4 py-2"
          >
            <Flame size={16} color="#141414" />
            <Text className="text-[13px] font-inter-bold text-[#141414]">
              Ganhe Brasas · Cadastre-se
            </Text>
          </AnimatedBox>
          <AnimatedBox animation="fade" delay={500} className="mt-5">
            <Text className="text-center font-righteous text-[58px] leading-[56px] text-white">
              Bem-vindo{"\n"}ao Brasa
            </Text>
          </AnimatedBox>
        </View>

        <AnimatedBox className="flex-1" animation="slide-right" delay={600}>
          <View className="relative flex-1 items-center justify-center rounded-[28px]">
            <Carousel
              data={SLIDES}
              //loop
              //autoplay
              //autoplayInterval={4000}
              style={{ width: width - 28, flex: 1, maxHeight: 750 }}
              onSnapToItem={setActiveSlide}
              renderItem={({ item }) => (
                <View className="w-full  items-center justify-center">
                  <Image
                    source={item.image}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                  />
                </View>
              )}
            />
            <View className="absolute bottom-4 self-center flex-row items-center gap-2">
              {SLIDES.map((slide, index) => (
                <View
                  key={slide.id}
                  className={`h-2 rounded-full ${
                    activeSlide === index ? "w-6 bg-white" : "w-2 bg-white/45"
                  }`}
                />
              ))}
            </View>
          </View>
        </AnimatedBox>

        <AnimatedBox animation="slide-up" delay={700} className="mt-6">
          <View className="items-center">
            <Button
              onPress={() => router.push("/(auth)/signup")}
              className="my-0 mb-3 h-14 rounded-full bg-[#E4412A] shadow-none"
            >
              <View className="flex-row items-center gap-2">
                <User size={20} color="#fff" />
                <Text className="text-base font-inter-bold text-white">
                  Registrar-se
                </Text>
              </View>
            </Button>
            <Button
              onPress={() => router.replace("/(tabs)")}
              className="my-0 h-14 rounded-full border-2 border-white/70 bg-transparent shadow-none"
            >
              <View className="flex-row items-center gap-2">
                <Bike size={20} color="#fff" />
                <Text className="text-base font-inter-bold text-white">
                  Pedir sem registro
                </Text>
              </View>
            </Button>
            <TouchableOpacity
              onPress={() => router.push("/login")}
              className="mt-4"
            >
              <Text className="text-sm text-white">
                Já tem conta?{" "}
                <Text className="font-inter-bold underline">Entrar</Text>
              </Text>
            </TouchableOpacity>
            <Text className="mt-3 max-w-[300px] text-center text-xs leading-5 text-white/85">
              Ao continuar, você concorda com os Termos de Uso e a Política de
              Privacidade do Brasa.
            </Text>
          </View>
        </AnimatedBox>
      </View>
    </View>
  );
}
