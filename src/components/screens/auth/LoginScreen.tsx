import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { InputGroup } from "@/components/Input/Input";
import { syncCustomerProfile } from "@/helper/customerProfile";
import { loginCustomer } from "@/services/authService";
import { router } from "expo-router";
import {
  ArrowRight,
  ChevronLeft,
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react-native";
import { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

export default function BrasaLoginScreen() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    if (phone.replace(/\D/g, "").length !== 9 || !password) {
      setErrorMessage("Informe seu telefone completo e sua senha.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    try {
      const customer = await loginCustomer(phone, password);
      syncCustomerProfile(customer);
      Toast.show({
        type: "success",
        text1: "Login efetuado",
        text2: "Bem-vindo de volta!",
      });
      router.replace("/(tabs)");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível entrar. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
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
              <Text className="mt-6 font-righteous text-[42px] leading-[46px] text-white">
                Bom te ver{"\n"}de novo
              </Text>
              <Text className="mt-3 text-base leading-6 text-white/90">
                Entre na sua conta para continuar.
              </Text>
            </AnimatedBox>
          </View>

          <View className="flex-1 overflow-hidden rounded-t-2xl bg-white">
            <ScrollView
              showsVerticalScrollIndicator={false}
              className="flex-1"
              contentContainerStyle={{
                flexGrow: 1,
                paddingHorizontal: 24,
                paddingTop: 28,
                paddingBottom: 20,
              }}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
            >
              <AnimatedBox animation="slide-right" delay={180}>
                <InputGroup.Input
                  label="Número de telefone"
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value.replace(/\D/g, "").slice(0, 9));
                    setErrorMessage("");
                  }}
                  placeholder="923 456 789"
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  startElement={
                    <View className="flex-row items-center gap-2 border-r border-gray-300 pr-3">
                      <Text className="text-xl">🇦🇴</Text>
                      <Text className="font-inter-bold text-[#141414]">+244</Text>
                    </View>
                  }
                  className="h-14 rounded-2xl border-0 bg-gray-100 px-3"
                  inputStyle="w-[70%] px-1 py-0"
                />
              </AnimatedBox>

              {errorMessage ? (
                <Text className="mt-3 text-sm text-red-600">{errorMessage}</Text>
              ) : null}

              <AnimatedBox animation="slide-right" delay={260} className="mt-4">
                <InputGroup.Input
                  label="Senha"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Sua senha"
                  secureTextEntry={!visible}
                  autoComplete="current-password"
                  startElement={<LockKeyhole size={18} color="#817B73" />}
                  endElement={
                    <TouchableOpacity
                      onPress={() => setVisible((value) => !value)}
                      accessibilityRole="button"
                      accessibilityLabel={visible ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {visible ? (
                        <EyeOff size={18} color="#817B73" />
                      ) : (
                        <Eye size={18} color="#817B73" />
                      )}
                    </TouchableOpacity>
                  }
                  className="h-14 rounded-2xl border-0 bg-gray-100 px-3"
                  inputStyle="w-[72%] px-1 py-0"
                />
              </AnimatedBox>

              <AnimatedBox animation="fade" delay={340}>
                <TouchableOpacity
                  className="mt-4 self-end py-1"
                  onPress={() => router.push("/reset-password")}
                  accessibilityRole="button"
                >
                  <Text className="text-[13px] font-inter-bold text-primary">
                    Esqueci minha senha
                  </Text>
                </TouchableOpacity>
              </AnimatedBox>
            </ScrollView>

            <View className="items-center bg-white px-6 pb-8">
              <AnimatedBox animation="slide-up" delay={420} className="w-full">
                <Button
                  onPress={handleLogin}
                  isLoading={isLoading}
                  disabled={isLoading}
                  loadingText="Entrando..."
                  className="h-14 rounded-full bg-[#E4412A] shadow-none"
                >
                  <Text className="font-inter-bold text-white">Entrar</Text>
                  <ArrowRight size={20} color="#fff" />
                </Button>
              </AnimatedBox>
              <AnimatedBox animation="fade" delay={500}>
                <TouchableOpacity
                  onPress={() => router.replace("/signup")}
                  className="mt-2 items-center justify-center py-2"
                  accessibilityRole="button"
                >
                  <Text className="text-sm text-[#141414]">
                    Ainda não tem uma conta?{" "}
                    <Text className="font-inter-bold text-primary">
                      Criar conta
                    </Text>
                  </Text>
                </TouchableOpacity>
              </AnimatedBox>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
}
