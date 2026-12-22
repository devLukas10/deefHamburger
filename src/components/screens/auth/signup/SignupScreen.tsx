import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { InputGroup } from "@/components/Input/Input";
import { useOtpFlow } from "@/context/OtpFlowContext";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function SignupScreen() {
  const router = useRouter();
  const { beginOtpFlow } = useOtpFlow();
  const [hasScrolled, setHasScrolled] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (phone.length !== 9) {
      setPhoneError("Informe um número de celular válido com 9 dígitos.");
      return;
    }

    setPhoneError("");
    setIsLoading(true);
    await new Promise<void>((resolve) => setTimeout(resolve, 2000));
    beginOtpFlow({
      data: { phone: `+244${phone}` },
      destinePath: "/(auth)/signup/basic-info",
      routeReplace: true,
      destinationLabel: `+244 ${phone}`,
      demoCode: "123456",
      expiresInSeconds: 60,
      confirmCode: async (code) => {
        await new Promise<void>((resolve) => setTimeout(resolve, 2000));
        return code === "123456";
      },
      resendCode: async () => {
        await new Promise<void>((resolve) => setTimeout(resolve, 2000));
      },
    });
    setIsLoading(false);
    router.push("/otp");
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View className="flex-1 bg-whte">
        <View
          className={`absolute top-0 z-10 w-screen px-4 pb-4 pt-12 ${
            hasScrolled ? "bg-white/10" : "bg-transparent"
          }`}
        >
          <TouchableOpacity
            className="w-10 h-10 bg-white/20 rounded-full items-center justify-center"
            onPress={() => router.back()}
          >
            <ChevronLeft color="white" />
          </TouchableOpacity>
        </View>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <View className="h-24 bg-primary flex-1">
            <View className="items-center px-6">
              <View className="h-24" />
              <AnimatedBox>
                <View className="w-full">
                  <Text className="mt-5 font-righteous text-[42px] leading-[46px] text-white">
                    Informe seu número de celular
                  </Text>
                  <Text className="mb-8 mt-3 text-base leading-6 text-white/90">
                    Enviaremos um código por SMS para confirmar seu número.
                  </Text>
                </View>
              </AnimatedBox>
            </View>

            <View className="w-full flex-1 rounded-t-2xl bg-white px-6 pt-8">
              <AnimatedBox
                delay={300}
                animation="slide-right"
                className="w-full"
              >
                <InputGroup.Input
                  label="Número de telefone"
                  placeholder="923 456 789"
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value.replace(/\D/g, "").slice(0, 9));
                    setPhoneError("");
                  }}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  errorText={phoneError}
                  isError={Boolean(phoneError)}
                  className="mt-2 h-16 rounded-2xl border-0 bg-gray-100 px-3"
                  inputStyle="w-[70%] px-1 py-4 text-black outline-none"
                  startElement={
                    <View className="flex-row items-center gap-2 border-r border-gray-300 pr-3">
                      <Text className="text-xl">🇦🇴</Text>
                      <Text className="font-inter-bold text-[#141414]">
                        +244
                      </Text>
                    </View>
                  }
                />
              </AnimatedBox>
            </View>
          </View>

          <View className="w-full items-center bg-white px-6 pb-8">
            <AnimatedBox delay={500} animation="slide-left" className="w-full mb-2">
              <Button
                onPress={handleContinue}
                isLoading={isLoading}
                disabled={isLoading}
                loadingText="Verificando..."
                className="h-14 rounded-full bg-[#E4412A] shadow-none"
              >
                <Text className="font-inter-bold text-white">Continuar</Text>
              </Button>
            </AnimatedBox>
            <AnimatedBox delay={500} animation="fade">
              <TouchableOpacity
                onPress={() => router.push("/login")}
                className="mt-2 items-center justify-center py-2"
                accessibilityRole="button"
              >
                <Text className="text-sm text-[#141414]">
                  Já tem uma conta?{" "}
                  <Text className="font-inter-bold text-[#E4412A]">Entrar</Text>
                </Text>
              </TouchableOpacity>
            </AnimatedBox>
          </View>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
}
