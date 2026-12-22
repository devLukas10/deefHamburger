import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { InputGroup } from "@/components/Input/Input";
import { resetCustomerPassword } from "@/services/authService";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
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

export default function ResetPasswordFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string }>();
  const phone = Array.isArray(params.phone) ? params.phone[0] : params.phone;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const handleResetPassword = async () => {
    setFormError("");
    if (password.length < 8) {
      setFormError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setFormError("As senhas não coincidem.");
      return;
    }
    if (!phone) {
      setFormError("Não foi possível confirmar o telefone. Solicite um novo código.");
      return;
    }

    setIsLoading(true);
    try {
      await resetCustomerPassword(phone, password);
      Toast.show({
        type: "success",
        text1: "Senha redefinida",
        text2: "Entre com sua nova senha.",
      });
      router.replace("/login");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível redefinir a senha. Tente novamente.",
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
              <Text className="mt-6 font-righteous text-[38px] leading-[42px] text-white">
                Crie uma nova senha
              </Text>
              <Text className="mt-3 text-base leading-6 text-white/90">
                Escolha uma senha segura para proteger sua conta.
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
                  label="Nova senha"
                  placeholder="Mínimo de 8 caracteres"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setFormError("");
                  }}
                  secureTextEntry={!isPasswordVisible}
                  autoComplete="new-password"
                  startElement={<KeyRound size={18} color="#817B73" />}
                  endElement={
                    <TouchableOpacity
                      onPress={() => setIsPasswordVisible((visible) => !visible)}
                      accessibilityRole="button"
                      accessibilityLabel={
                        isPasswordVisible ? "Ocultar senha" : "Mostrar senha"
                      }
                    >
                      {isPasswordVisible ? (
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

              <AnimatedBox animation="slide-right" delay={260} className="mt-4">
                <InputGroup.Input
                  label="Confirmar nova senha"
                  placeholder="Digite a senha novamente"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    setFormError("");
                  }}
                  secureTextEntry={!isConfirmPasswordVisible}
                  autoComplete="new-password"
                  startElement={<KeyRound size={18} color="#817B73" />}
                  endElement={
                    <TouchableOpacity
                      onPress={() =>
                        setIsConfirmPasswordVisible((visible) => !visible)
                      }
                      accessibilityRole="button"
                      accessibilityLabel={
                        isConfirmPasswordVisible
                          ? "Ocultar confirmação de senha"
                          : "Mostrar confirmação de senha"
                      }
                    >
                      {isConfirmPasswordVisible ? (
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

              {formError ? (
                <Text className="mt-3 text-sm text-red-600">{formError}</Text>
              ) : null}
            </ScrollView>

            <View className="px-6 pb-8 pt-3">
              <AnimatedBox animation="slide-up" delay={340}>
                <Button
                  onPress={handleResetPassword}
                  isLoading={isLoading}
                  disabled={isLoading}
                  loadingText="Salvando senha..."
                  className="h-14 rounded-full bg-[#E4412A] shadow-none"
                >
                  <Text className="font-inter-bold text-white">
                    Redefinir senha
                  </Text>
                </Button>
              </AnimatedBox>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
}
