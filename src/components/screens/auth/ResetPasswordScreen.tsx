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

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { beginOtpFlow } = useOtpFlow();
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
      destinePath: "/(auth)/reset-password/new-password",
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
      <View className="flex-1 bg-primary">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <View className="min-h-[235px] px-5 pb-10 pt-14">
            <TouchableOpacity
              onPress={() => router.back()}
              className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <ChevronLeft size={22} color="#fff" />
            </TouchableOpacity>
            <AnimatedBox animation="slide-up" delay={100}>
              <Text className="mt-6 font-righteous text-[38px] leading-[42px] text-white">
                Recuperar senha
              </Text>
              <Text className="mt-3 text-base leading-6 text-white/90">
                Informe seu número e enviaremos um código para confirmar sua identidade.
              </Text>
            </AnimatedBox>
          </View>

          <View className="flex-1 overflow-hidden rounded-t-2xl bg-white">
            <View className="flex-1 px-6 pt-8">
              <AnimatedBox animation="slide-right" delay={180}>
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
                  className="h-16 rounded-2xl border-0 bg-gray-100 px-3"
                  inputStyle="w-[70%] px-1 py-4 text-black"
                  startElement={
                    <View className="flex-row items-center gap-2 border-r border-gray-300 pr-3">
                      <Text className="text-xl">🇦🇴</Text>
                      <Text className="font-inter-bold text-[#141414]">+244</Text>
                    </View>
                  }
                />
              </AnimatedBox>
            </View>

            <View className="items-center px-6 pb-8">
              <AnimatedBox animation="slide-up" delay={340} className="w-full">
                <Button
                  onPress={handleContinue}
                  isLoading={isLoading}
                  disabled={isLoading}
                  loadingText="Enviando código..."
                  className="h-14 rounded-full bg-[#E4412A] shadow-none"
                >
                  <Text className="font-inter-bold text-white">Continuar</Text>
                </Button>
              </AnimatedBox>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
}
